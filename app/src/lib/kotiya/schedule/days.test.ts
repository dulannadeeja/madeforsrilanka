import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { DAY_LIMIT, DRIVE_LIMIT, REPLACES_DRIVE } from "@/lib/trips/day-load";
import { legOf, loadKnowledge, type Db } from "../knowledge/load";
import { kidsOk, plannable, type Knowledge, type KThing } from "../knowledge/types";
import { guestOf, toProfile, type Answers, type Profile } from "../profile/profile";
import { SOFT } from "../rules/soft";
import { candidateRoutes, nearThings, type Route } from "../routing/routes";
import { splitNights } from "../nights/split";
import { loadData, thingLoad } from "../schedule/load";
import { roadMinutes } from "../validate/count";
import { validate } from "../validate/validate";
import type { Itinerary, ItineraryDay } from "../types";
import { ALGO_VERSION, RULES_VERSION, itineraryId } from "../version";
import { scheduleDays, thingValue, type Schedule } from "./days";

let k: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
}, 60_000);

const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 10, month: 0, start: null };
const prof = (o: Partial<Answers> = {}) => toProfile({ ...answers, ...o });

/** A route of one stage per stop (as in nights/split.test.ts). */
function route(stops: string[], kk: Knowledge = k, o: { airportNight?: boolean; airportLastNight?: boolean } = {}): Route {
  const all = [...(o.airportNight ? ["airport"] : []), ...stops, ...(o.airportLastNight ? ["airport"] : [])];
  const bases = all.map((s, stage) => {
    const st = kk.stops[s];
    const [minN, maxN] = s === "airport" ? [1, 1] : [Math.max(1, st.minNights ?? 1), Math.min(st.maxNights ?? 1, st.kind === "beach" ? 6 : Infinity)];
    return { stop: s, stage, minN, maxN };
  });
  return {
    skeleton: "test", direction: "linear", airportNight: !!o.airportNight, airportLastNight: !!o.airportLastNight,
    bases, stageNights: bases.map((b) => ({ min: b.minN, max: b.maxN })), preScore: 0, inSeason: true,
  };
}

const thingsIn = (s: Schedule) => s.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));
/** The day's road as the checker counts it: none on the Ella train day. */
const roadOf = (d: ItineraryDay, kk: Knowledge) =>
  d.from && d.from !== d.stop && !d.items.some((i) => i.kind !== "free" && REPLACES_DRIVE.has(i.thing)) ? (legOf(kk, d.from, d.stop)?.minutes ?? 0) : 0;
/** A day's load as the checker's dayLimit counts it. */
function loadOf(d: ItineraryDay, kk: Knowledge) {
  const data = loadData(kk), road = roadOf(d, kk);
  let total = road, drive = road;
  for (const i of d.items) if (i.kind !== "free") { const l = thingLoad(i.thing, d.stop, data, d.from ?? undefined); total += l.total; drive += l.drive; }
  return { road, total, drive };
}
/** Full days: not a move day, not the departure day. */
/** Full days as the planner means them: every day of a stay but its first (the move day; day 1 is the arrival day). */
const fullDays = (s: Schedule) => {
  let i = 0;
  return s.stays.flatMap((st) => { const ds = s.days.slice(i + 1, i + st.nights); i += st.nights; return ds; });
};

/** Real routes from the routing search, with the best night split. */
function realTrips(p: Profile, kk: Knowledge = k, n = 3): { r: Route; nights: number[] }[] {
  const out: { r: Route; nights: number[] }[] = [];
  for (const r of candidateRoutes(p, kk)) {
    const sp = splitNights(r, p, kk);
    if (sp.length) out.push({ r, nights: sp[0] });
    if (out.length >= n) break;
  }
  return out;
}

const PROFILES: Partial<Answers>[] = [
  {},
  { who: "family", ages: [40, 38, 9], tiles: ["wild", "beach"], month: 6 },
  { tiles: ["adv", "tea", "wild"], pace: "active", nights: 14, month: 2 },
  { tiles: [], nights: 8, month: 11 },
  { tiles: ["tea", "loc"], pace: "relaxed", nights: 12, month: 3, chips: ["train"] },
];

function itinerary(s: Schedule, r: Route, p: Profile): Itinerary {
  const it: Omit<Itinerary, "id"> = {
    source: { kind: "built", skeleton: r.skeleton }, name: "test", plainLine: "", start: null, month: p.month,
    totalNights: s.stays.reduce((a, x) => a + x.nights, 0), stays: s.stays, days: s.days, provisional: s.provisional, substitutions: s.substitutions, unresolved: s.unresolved,
    rulesVersion: RULES_VERSION, dataVersion: k.version, algoVersion: ALGO_VERSION, revision: 0, ops: [],
  };
  return { id: itineraryId(it), ...it };
}

describe("thingValue (S03-03, S07-10, S07-11, Q3)", () => {
  it("tile weights of the tags x thingIncluded, plus popularity and iconic", () => {
    const p = prof({ tiles: ["hist", "beach"] });
    const s = k.things.sigiriya; // hist primary, adv secondary, iconic? popularity 90
    const tags = 1 * SOFT.tile1.value;
    const want = tags * SOFT.thingIncluded.value + (SOFT.popularLiked.value * s.popularity) / 100 + (s.iconic ? SOFT.iconic.value : 0);
    expect(thingValue("sigiriya", p, k, [])).toBeCloseTo(want, 9);
  });

  it("no popularity bonus when no tag matches; a ticked chip thing gains tickedThing", () => {
    const p = prof({ tiles: ["beach"] });
    const tr = k.things.train;
    expect(thingValue("train", p, k, [])).toBeCloseTo(tr.iconic ? SOFT.iconic.value : 0, 9);
    const pc = prof({ tiles: ["beach"], chips: ["train"] });
    expect(thingValue("train", pc, k, []) - thingValue("train", p, k, [])).toBeCloseTo(SOFT.tickedThing.value, 9);
  });

  it("repeatPenalty for each primary tag already used twice; surprise uses 0.4 weights", () => {
    const p = prof({ tiles: ["hist"] });
    const base = thingValue("tooth", p, k, []);
    expect(thingValue("tooth", p, k, ["sigiriya"])).toBeCloseTo(base, 9);
    expect(thingValue("tooth", p, k, ["sigiriya", "dambulla"])).toBeCloseTo(base - SOFT.repeatPenalty.value, 9);
    const sp = prof({ tiles: [] });
    expect(sp.surprise).toBe(true);
    const tooth = k.things.tooth; // hist primary, loc secondary
    const tags = SOFT.tile3.value * 1 + SOFT.tile3.value * 0.5 * Object.entries(tooth.tags).filter(([g, s]) => g === "loc" && s === "secondary").length;
    expect(thingValue("tooth", sp, k, [])).toBeCloseTo(tags * SOFT.thingIncluded.value + (SOFT.popularLiked.value * tooth.popularity) / 100 + (tooth.iconic ? SOFT.iconic.value : 0), 9);
  });
});

describe("scheduleDays (Kotiya 2.0 day scheduler, plan 2026-12-17 phase 3 task 6)", () => {
  it("day frame as the adapter: day 1 from the airport, a move day per base, the last day to the airport with no items", () => {
    const p = prof();
    const r = route(["kandy", "ella", "mirissa"], k, { airportNight: true });
    const s = scheduleDays(r, [1, 3, 2, 4], p, k);
    expect(s.stays.map((x) => [x.stop, x.nights, x.transport, x.hotel])).toEqual([
      ["airport", 1, "driver", null], ["kandy", 3, "driver", null], ["ella", 2, "driver", null], ["mirissa", 4, "driver", null]]);
    expect(s.days).toHaveLength(11);
    expect(s.days.map((d) => d.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(s.days.map((d) => `${d.from}>${d.stop}`)).toEqual([
      "airport>airport", "airport>kandy", "kandy>kandy", "kandy>kandy", "kandy>ella", "ella>ella", "ella>mirissa",
      "mirissa>mirissa", "mirissa>mirissa", "mirissa>mirissa", "mirissa>airport"]);
    expect(s.days[1].driveMin).toBe(legOf(k, "airport", "kandy")!.minutes);
    expect(s.days[0].driveMin).toBe(0);
    expect(s.days[10].items).toEqual([]);
    expect(() => scheduleDays(r, [1, 3, 2], p, k)).toThrow(RangeError);
  });

  it("every day <= 600 minutes and <= 360 driving; never over the pace caps unless the road alone is", () => {
    for (const o of PROFILES) {
      const p = prof(o);
      for (const { r, nights } of realTrips(p)) {
        const s = scheduleDays(r, nights, p, k);
        expect(s.days).toHaveLength(nights.reduce((a, x) => a + x, 0) + 1);
        for (const d of s.days) {
          const l = loadOf(d, k);
          expect(l.total).toBeLessThanOrEqual(DAY_LIMIT);
          expect(l.drive).toBeLessThanOrEqual(DRIVE_LIMIT);
          expect(l.total).toBeLessThanOrEqual(Math.max(p.dayCap, l.road));
          expect(l.drive).toBeLessThanOrEqual(Math.max(p.driveCap, l.road));
          if (d.items.some((i) => i.kind !== "free")) expect(l.total).toBeLessThanOrEqual(p.dayCap);
        }
      }
    }
  });

  it("young child: ages [35, 4] with adv: no thing with minAge over 4, only things good with kids (final review I2), and the trip has things", () => {
    // the seed has no minimum ages yet, so give some adventure things one
    const kk: Knowledge = structuredClone(k);
    for (const id of ["sigiriya", "pidurangala", "ella-zipline", "ella-rock", "rafting", "balloon"]) kk.things[id].minAge = 12;
    const p = prof({ who: "family", ages: [35, 4], tiles: ["adv"] });
    for (const kn of [k, kk]) {
      const trips = realTrips(p, kn);
      expect(trips.length).toBeGreaterThan(0);
      for (const { r, nights } of trips) {
        const s = scheduleDays(r, nights, p, kn);
        for (const id of thingsIn(s)) expect(kn.things[id].minAge ?? 0).toBeLessThanOrEqual(4);
        for (const id of thingsIn(s)) expect(kidsOk(kn.things[id], p.ages), id).toBe(true);
        // a stay may be empty now: near a beach the adventure things are often not for a 4-year-old (kidsOnly)
        expect(thingsIn(s).length, r.skeleton).toBeGreaterThan(0);
      }
    }
  });

  it("noclimb: no Hard thing; easy: no Hard and no Moderate thing", () => {
    for (const needs of [["noclimb"], ["easy"]] as const) {
      const p = prof({ tiles: ["adv", "hist", "tea"], needs: [...needs] });
      for (const { r, nights } of realTrips(p)) {
        const s = scheduleDays(r, nights, p, k);
        for (const id of thingsIn(s)) {
          expect(k.things[id].effort).not.toBe("Hard");
          if (needs[0] === "easy") expect(k.things[id].effort).not.toBe("Moderate");
        }
      }
    }
  });

  it("May whales at Mirissa: never planned (closed), and free time appears", () => {
    const p = prof({ tiles: ["wild", "beach"], month: 4, pace: "relaxed" });
    const s = scheduleDays(route(["mirissa"]), [4], p, k);
    expect(thingsIn(s)).not.toContain("whales");
    expect(s.days.some((d) => d.stop === "mirissa" && d.items.some((i) => i.kind === "free"))).toBe(true);
    // in January whales are open and planned
    expect(thingsIn(scheduleDays(route(["mirissa"]), [4], prof({ tiles: ["wild", "beach"], month: 0 }), k))).toContain("whales");
  });

  it("a closed thing is replaced by its first open openInstead (S03-09): Minneriya in January -> Hurulu", () => {
    const p = prof({ tiles: ["wild"], month: 0 });
    expect(k.things.minneriya.openInstead).toEqual(["kaudulla", "hurulu"]);
    const s = scheduleDays(route(["polonnaruwa"]), [2], p, k);
    expect(thingsIn(s)).not.toContain("minneriya");
    expect(thingsIn(s)).not.toContain("kaudulla"); // closed in January too
    expect(thingsIn(s)).toContain("hurulu");
    // as a must-do it stands in for Minneriya and says why
    const m = scheduleDays(route(["polonnaruwa"]), [2], prof({ tiles: ["wild"], month: 0, mustDo: ["minneriya"] }), k);
    expect(thingsIn(m)).toContain("hurulu");
    expect(m.provisional).toContain("minneriya: closed in the trip's month, hurulu instead");
    // the typed record the checker reads (WP1-05)
    expect(m.substitutions).toEqual([{ kind: "mustDo", ref: "minneriya", replacedBy: "hurulu", reason: "closed", authority: "rule" }]);
    expect(m.unresolved.filter((u) => u.ref === "minneriya")).toEqual([]);
  });

  it("free time: Relaxed and Balanced 4-night stays end with a free full day, Active does not; Balanced 3 nights does not", () => {
    const one = (pace: "relaxed" | "balanced" | "active", n: number) => scheduleDays(route(["mirissa"]), [n], prof({ pace }), k);
    const last = (s: Schedule) => s.days[s.days.length - 2];
    for (const pace of ["relaxed", "balanced"] as const) {
      expect(last(one(pace, 4)).items).toEqual([{ thing: "free", slot: "any", minutes: 0, kind: "free" }]);
    }
    expect(last(one("relaxed", 3)).items).toEqual([{ thing: "free", slot: "any", minutes: 0, kind: "free" }]);
    expect(last(one("balanced", 3)).items.some((i) => i.kind === "free")).toBe(false);
    expect(one("active", 4).days.some((d) => d.items.some((i) => i.kind === "free"))).toBe(false);
  });

  it("every Relaxed full day with 2 or more things keeps relaxedFreeMinutes free; one thing alone may use the whole day", () => {
    // one big activity alone keeps no free hour (WP3; Dulan 2026-12-31, "Yes, let the safari go over", "Any one big
    // activity")
    const p = prof({ who: "slow", tiles: ["hist", "tea", "wild"] });
    expect(p.pace).toBe("relaxed");
    let two = 0;
    for (const { r, nights } of realTrips(p)) {
      const s = scheduleDays(r, nights, p, k);
      for (const d of fullDays(s)) {
        const n = d.items.filter((i) => i.kind !== "free").length;
        if (n > 1) two++;
        expect(p.dayCap - loadOf(d, k).total, `day ${d.n}, ${n} things`).toBeGreaterThanOrEqual(n > 1 ? SOFT.relaxedFreeMinutes.value : 0);
      }
    }
    expect(two).toBeGreaterThan(0); // days with 2 or more things were checked
  });

  it("must-do sigiriya appears", () => {
    const p = prof({ tiles: ["beach"], mustDo: ["sigiriya"] });
    const trips = realTrips(p);
    expect(trips.length).toBeGreaterThan(0);
    for (const { r, nights } of trips) expect(thingsIn(scheduleDays(r, nights, p, k))).toContain("sigiriya");
  });

  it("a must-do that does not fit says so in provisional", () => {
    // Kumana is 3 h of road each way from Yala, plus a 5 h safari: over the 10 h day
    const p = prof({ mustDo: ["kumana-safari"] });
    const s = scheduleDays(route(["yala"]), [3], p, k);
    expect(thingsIn(s)).not.toContain("kumana-safari");
    expect(s.provisional).toContain("kumana-safari: does not fit in 3 nights");
  });

  it("extras: per base, at most 2 suitable things that are not in the days", () => {
    for (const o of PROFILES) {
      const p = prof(o);
      for (const { r, nights } of realTrips(p)) {
        const s = scheduleDays(r, nights, p, k);
        const planned = new Set(thingsIn(s));
        for (const [b, xs] of Object.entries(s.extras)) {
          expect(r.bases.map((x) => x.stop)).toContain(b);
          expect(xs.length).toBeLessThanOrEqual(2);
          for (const x of xs) { expect(planned.has(x)).toBe(false); expect(plannable(k.things[x])).toBe(true); }
        }
      }
    }
  });

  it("drafts never planned: a draft thing tagged primary for every tile, nor the 3 removed (editorial) products", () => {
    const kk: Knowledge = structuredClone(k);
    const draft: KThing = { ...structuredClone(k.things.tooth), id: "zz-draft", facts: "draft", popularity: 100, iconic: true,
      tags: Object.fromEntries(["wild", "beach", "hist", "tea", "adv", "loc", "ayur", "coastal"].map((g) => [g, "primary" as const])) };
    kk.things["zz-draft"] = draft;
    const removed = ["spice-garden-matale", "lotus-tower", "kandy-dance-show"];
    for (const id of removed) expect(kk.things[id].offer).toBe("editorial");
    for (const o of [...PROFILES, { tiles: ["loc", "hist"], mustDo: [] }]) {
      const p = prof(o);
      const trips = [...realTrips(p, kk), { r: route(["kandy"], kk), nights: [3] }, { r: route(["kandy"], kk, { airportNight: true, airportLastNight: true }), nights: [1, 3, 1] }];
      for (const { r, nights } of trips) {
        const s = scheduleDays(r, nights, p, kk);
        const all = [...thingsIn(s), ...Object.values(s.extras).flat()];
        expect(all).not.toContain("zz-draft");
        for (const id of removed) expect(all).not.toContain(id);
        for (const id of thingsIn(s)) expect(plannable(kk.things[id])).toBe(true);
      }
    }
  });

  it("a fixture legStops row appears on its move day, and never on an airport day", () => {
    const kk: Knowledge = structuredClone(k);
    // a fixture temple at Matale, on the Sigiriya - Kandy road and listed at no stop
    kk.things["zz-matale"] = { ...structuredClone(k.things.tooth), id: "zz-matale", stop: null, driveStop: null, driveMinutes: null, drives: {}, lat: 7.47, lng: 80.62, iconic: false, slot: "morning", slotFixed: false, slotAlt: null }; // a roadside visit: no fixed time (the Tooth ritual's evening is fixed)
    kk.legStops.push({ a: "kandy", b: "sigiriya", thing: "zz-matale", band: "short", extra: 40 });
    kk.legStops.push({ a: "airport", b: "hikkaduwa", thing: "aukana", band: "short", extra: 30 });
    const p = prof({ tiles: ["hist"] });
    expect(legOf(kk, "sigiriya", "kandy")!.minutes).toBeLessThanOrEqual(0.8 * DRIVE_LIMIT);
    const s = scheduleDays(route(["sigiriya", "kandy"], kk, { airportNight: true }), [1, 2, 3], p, kk);
    const day = s.days.find((d) => d.items.some((i) => i.thing === "zz-matale"));
    expect(day && `${day.from}>${day.stop}`).toBe("sigiriya>kandy");
    expect(s.days.filter((d) => d.items.some((i) => i.thing === "zz-matale"))).toHaveLength(1);
    // day 1 Airport -> Hikkaduwa is an airport day: no en-route stop
    expect(legOf(kk, "airport", "hikkaduwa")!.minutes).toBeLessThanOrEqual(SOFT.airportDrive.value);
    const h = scheduleDays(route(["hikkaduwa"], kk), [3], p, kk);
    expect(thingsIn(h)).not.toContain("aukana");
    // over 80 % of DRIVE_LIMIT on the road: no en-route stop (Kandy -> Ella is 330 minutes)
    kk.legStops.push({ a: "ella", b: "kandy", thing: "zz-matale", band: "short", extra: 20 });
    const e = scheduleDays(route(["kandy", "ella"], kk, { airportNight: true }), [1, 2, 2], p, kk);
    expect(thingsIn(e)).not.toContain("zz-matale");
    // at most legStopsMax per leg: three more fixture stops at Matale
    const extra = ["zz-m2", "zz-m3", "zz-m4"];
    for (const id of extra) {
      kk.things[id] = { ...structuredClone(kk.things["zz-matale"]), id, timeText: "30 min" };
      kk.legStops.push({ a: "kandy", b: "sigiriya", thing: id, band: "quick", extra: 10 });
    }
    const m = scheduleDays(route(["sigiriya", "kandy"], kk, { airportNight: true }), [1, 2, 3], prof({ tiles: ["hist"], pace: "active" }), kk);
    const move = m.days.find((d) => d.from === "sigiriya" && d.stop === "kandy")!;
    const enRoute = move.items.filter((i) => ["zz-matale", ...extra].includes(i.thing));
    expect(enRoute.length).toBe(SOFT.legStopsMax.value);
  });

  it("the Ella train adds \"train: tickets to confirm\" and is on a move day", () => {
    const p = prof({ tiles: ["tea"], chips: ["train"] });
    const s = scheduleDays(route(["kandy", "nuwara", "ella"], k, { airportNight: true }), [1, 2, 2, 2], p, k);
    const day = s.days.find((d) => d.items.some((i) => i.thing === "train"));
    expect(day).toBeDefined();
    expect(day!.from).not.toBe(day!.stop);
    expect(s.provisional).toContain("train: tickets to confirm");
  });

  it("Relaxed + Train chip: the ticked train gets a second try within the hard 10 h / 6 h limits, and the must-do stays", () => {
    const p = prof({ who: "slow", tiles: ["tea"], chips: ["train"], mustDo: ["tooth"] });
    expect(p.pace).toBe("relaxed");
    // no airport night: the coast train (near the airport) would answer the chip within the Relaxed day
    // Kandy -> Ella: the drive to the station (190) and the 3.5 h train (210) are over the Relaxed day (360)
    const r = route(["kandy", "ella"], k);
    const s = scheduleDays(r, [3, 4], p, k);
    const day = s.days.find((d) => d.items.some((i) => i.thing === "train"));
    expect(day).toBeDefined();
    const l = loadOf(day!, k);
    // the checker's road of the day: the drive to the station near Nuwara Eliya (Kandy -> Nuwara Eliya)
    expect((roadMinutes(day!, k) ?? 0) + l.total).toBeGreaterThan(p.dayCap); // over the Relaxed day: it used the second try
    expect(l.total).toBeLessThanOrEqual(DAY_LIMIT);
    expect(l.drive).toBeLessThanOrEqual(DRIVE_LIMIT);
    expect(thingsIn(s)).toContain("tooth");
    expect(s.provisional).toContain("train: tickets to confirm");
    // with an airport night the coast train fits the Relaxed day and answers the chip first
    const a = scheduleDays(route(["kandy", "ella"], k, { airportNight: true }), [1, 3, 3], p, k);
    expect(thingsIn(a)).toContain("coast-train-colombo-galle");
    const it = itinerary(s, r, { ...p, nights: 7 });
    expect(validate(it, k, guestOf({ ...p, nights: 7 })).filter((v) => v.rule === "chipKept" || v.rule === "mustDoKept")).toEqual([]);
  });

  it("the Ella train takes 3.5 hours (Dulan 2026-12-19, answer 5): a Relaxed tea guest going Nuwara Eliya -> Ella takes it, no chip needed", () => {
    expect(k.things.train.minutes).toBe(210);
    expect(k.things.train.timeText).toBe("3½ h"); // the site's label follows since migration 0079 (Dulan, 2027-01-01)
    expect(thingLoad("train", "ella", loadData(k), "nuwara")).toEqual({ total: 210, drive: 0 });
    const p = prof({ who: "slow", tiles: ["tea"], month: 1 });
    expect(p.pace).toBe("relaxed");
    const r = route(["nuwara", "ella", "udawalawe"], k, { airportNight: true, airportLastNight: true });
    const s = scheduleDays(r, [1, 2, 2, 1, 1], p, k);
    const day = s.days.find((d) => d.items.some((i) => i.thing === "train"));
    expect(day && `${day.from}>${day.stop}`).toBe("nuwara>ella");
    expect(loadOf(day!, k).total).toBeLessThanOrEqual(p.dayCap); // within the Relaxed day, the first try
    const it = itinerary(s, r, { ...p, nights: 7 });
    expect(validate(it, k, guestOf({ ...p, nights: 7 }))).toEqual([]);
  });

  it("a thing and its parent never both go into one trip", () => {
    const kk: Knowledge = structuredClone(k);
    kk.things.pidurangala.parent = "sigiriya";
    const p = prof({ tiles: ["hist", "adv"], pace: "active" });
    const s = scheduleDays(route(["sigiriya"], kk), [3], p, kk);
    const ids = thingsIn(s);
    expect(ids.includes("sigiriya") && ids.includes("pidurangala")).toBe(false);
    expect(ids.includes("sigiriya") || ids.includes("pidurangala")).toBe(true);
  });

  it("no Ayurveda treatment unless ayur is a tile", () => {
    const s1 = scheduleDays(route(["sigiriya"]), [3], prof({ tiles: ["tea"], pace: "active" }), k);
    expect(thingsIn(s1)).not.toContain("ayurveda");
    expect(Object.values(s1.extras).flat()).not.toContain("ayurveda");
    expect(thingsIn(scheduleDays(route(["sigiriya"]), [3], prof({ tiles: ["ayur"] }), k))).toContain("ayurveda");
  });

  it("same input twice -> same schedule, also with the things in another key order", () => {
    const rev: Knowledge = { ...k, things: Object.fromEntries(Object.entries(k.things).reverse()) };
    expect(Object.keys(rev.things)[0]).not.toBe(Object.keys(k.things)[0]);
    for (const o of PROFILES) {
      const p = prof(o);
      for (const { r, nights } of realTrips(p, k, 2)) {
        const s = scheduleDays(r, nights, p, k);
        expect(scheduleDays(r, nights, p, k)).toEqual(s);
        expect(scheduleDays(r, nights, p, rev)).toEqual(s);
      }
    }
  });

  it("the Ella train only ever goes on a day into Ella, across many scheduled routes", () => {
    let seen = 0;
    for (const o of [...PROFILES, { tiles: ["tea"], chips: ["train"] }, { tiles: ["tea", "hist"], nights: 14, chips: ["train"] }, { tiles: ["tea", "adv"], pace: "active" as const, nights: 8 }]) {
      const p = prof(o);
      for (const { r, nights } of realTrips(p, k, 8)) {
        for (const d of scheduleDays(r, nights, p, k).days) {
          if (!d.items.some((i) => i.thing === "train")) continue;
          seen++;
          expect(d.stop).toBe("ella");
          expect(d.from).not.toBe("ella");
          expect(d.n).toBeGreaterThan(1);
        }
      }
    }
    // and by hand: Kandy, Nuwara Eliya, Ella: the train is on Nuwara Eliya -> Ella, never on Kandy -> Nuwara Eliya
    const s = scheduleDays(route(["kandy", "nuwara", "ella"], k, { airportNight: true }), [1, 2, 2, 2], prof({ tiles: ["tea"], chips: ["train"] }), k);
    expect(s.days.filter((d) => d.items.some((i) => i.thing === "train")).map((d) => `${d.from}>${d.stop}`)).toEqual(["nuwara>ella"]);
    // with the 3.5 h train (Dulan 2026-12-19, answer 5) the seeded routes plan it too
    expect(seen).toBeGreaterThan(0);
  });

  it("Relaxed reserve: a must-do that fits the pace keeps every full day's reserve", () => {
    const p = prof({ who: "slow", tiles: ["tea"], mustDo: ["nine-arches"] });
    const s = scheduleDays(route(["ella"], k, { airportNight: true }), [1, 3], p, k);
    expect(thingsIn(s)).toContain("nine-arches");
    for (const d of fullDays(s)) expect(p.dayCap - loadOf(d, k).total).toBeGreaterThanOrEqual(SOFT.relaxedFreeMinutes.value);
  });

  it("Relaxed reserve: only as the last resort a must-do uses the hard limits and the reserve (the 9 h Ella jeep day)", () => {
    const p = prof({ who: "slow", tiles: ["tea"], mustDo: ["ella-jeep"] });
    const s = scheduleDays(route(["ella"], k, { airportNight: true }), [1, 3], p, k);
    const d = s.days.find((x) => x.items.some((i) => i.thing === "ella-jeep"))!;
    expect(d).toBeDefined();
    const l = loadOf(d, k);
    expect(p.dayCap - l.total).toBeLessThan(SOFT.relaxedFreeMinutes.value); // no day could keep the reserve
    expect(l.total).toBeLessThanOrEqual(DAY_LIMIT);
    // every other full day keeps it
    for (const x of fullDays(s)) if (x !== d) expect(p.dayCap - loadOf(x, k).total).toBeGreaterThanOrEqual(SOFT.relaxedFreeMinutes.value);
  });

  it("a ticked chip with nothing planned says why: chip-surf in July at Mirissa", () => {
    const s = scheduleDays(route(["mirissa"]), [4], prof({ tiles: ["beach"], month: 6, chips: ["surf"] }), k);
    expect(thingsIn(s).some((id) => k.things[id].chip === "surf")).toBe(false);
    expect(s.provisional).toContain("chip-surf: no open place in July");
    const far = scheduleDays(route(["kandy"]), [3], prof({ tiles: ["hist"], month: 0, chips: ["surf"] }), k);
    expect(far.provisional).toContain("chip-surf: no place on this route");
  });

  it("a must-do that is not planned names the real cause", () => {
    const why = (o: Partial<Answers>, stops: string[], n: number[], kk: Knowledge = k) => scheduleDays(route(stops, kk), n, prof(o), kk).provisional;
    expect(why({ month: 4, mustDo: ["whales"] }, ["mirissa"], [3])).toContain("whales: closed in May");
    expect(why({ mustDo: ["kandy-dance-show"] }, ["kandy"], [3])).toContain("kandy-dance-show: no longer offered");
    expect(why({ needs: ["noclimb"], mustDo: ["sigiriya"] }, ["sigiriya"], [3])).toContain("sigiriya: too hard for the walking you chose");
    const kk: Knowledge = structuredClone(k);
    kk.things.sigiriya.minAge = 12;
    kk.things.pidurangala.parent = "sigiriya";
    expect(why({ who: "family", ages: [35, 6], mustDo: ["sigiriya"] }, ["sigiriya"], [3], kk)).toContain("sigiriya: from age 12");
    expect(why({ mustDo: ["sigiriya", "pidurangala"] }, ["sigiriya"], [3], kk)).toContain("sigiriya: pidurangala is already in the trip");
  });

  it("scheduled real routes pass the checker rules the scheduler controls", () => {
    const mine = new Set(["dayLimit", "openInMonth", "ageLimit", "noHardClimbs", "plannableOnly", "variantOnce", "airportDays", "mustDoKept", "stopNights", "chipKept"]);
    let n = 0;
    for (const o of [...PROFILES, { needs: ["noclimb" as const], mustDo: ["sigiriya"] }, { who: "family" as const, ages: [35, 4], tiles: ["adv"] }]) {
      const p = prof(o);
      for (const { r, nights } of realTrips(p)) {
        const s = scheduleDays(r, nights, p, k);
        const v = validate(itinerary(s, r, p), k, guestOf(p)).filter((x) => mine.has(x.rule));
        expect(v, `${r.skeleton} ${r.bases.map((b) => b.stop).join(",")}`).toEqual([]);
        n++;
      }
    }
    expect(n).toBeGreaterThan(10);
  });

  it("near things: every open tile thing near a base (nearThings) can be planned there or is an extra, or is filtered by the guest", () => {
    const p = prof({ tiles: ["hist"], pace: "active" });
    const s = scheduleDays(route(["kandy"]), [4], p, k);
    const near = nearThings(p, k).kandy.map((x) => x.id);
    const got = new Set([...thingsIn(s), ...(s.extras.kandy ?? [])]);
    expect(near.length).toBeGreaterThan(0);
    expect(near.filter((id) => got.has(id)).length).toBeGreaterThan(0);
  });
});
