import { describe, it, expect, beforeAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { DAY_LIMIT, spreadLoad } from "@/lib/trips/day-load";
import { legOf, loadKnowledge, type Db } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers, type Profile } from "../profile/profile";
import { candidateRoutes, type Route } from "../routing/routes";
import { loadData, thingLoad } from "../schedule/load";
import { validate } from "../validate/validate";
import type { Itinerary, ItineraryDay } from "../types";
import { ALGO_VERSION, RULES_VERSION, itineraryId } from "../version";
import { LEOPARD_PARKS, SAFARI_THINGS, actsPlanned, buildItinerary, falseClaims, regionLine, repair } from "./repair";
import { plannable } from "../knowledge/types";
import { scheduleDays } from "../schedule/days";
import { made as opsMade, replayOps, contentOf, type OpKind } from "../ops";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

// A test can make splitNights return its own splits (the later-split test); otherwise the real one runs.
const splits = vi.hoisted(() => ({ override: null as number[][] | null }));
vi.mock("../nights/split", async (orig) => {
  const real = await orig<typeof import("../nights/split")>();
  return { ...real, splitNights: (...a: Parameters<typeof real.splitNights>) => splits.override ?? real.splitNights(...a) };
});

let k: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
}, 60_000);

const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 12, month: 0, start: null };
const prof = (o: Partial<Answers> = {}) => toProfile({ ...answers, ...o });

/** A route of one stage per stop (as in schedule/days.test.ts). */
function route(stops: string[]): Route {
  const bases = stops.map((s, stage) => {
    const st = k.stops[s];
    const [minN, maxN] = s === "airport" ? [1, 1] : [Math.max(1, st.minNights ?? 1), Math.min(st.maxNights ?? 1, st.kind === "beach" ? 6 : Infinity)];
    return { stop: s, stage, minN, maxN };
  });
  return {
    skeleton: "island-classic", direction: "clockwise", airportNight: stops[0] === "airport", airportLastNight: stops[stops.length - 1] === "airport",
    bases, stageNights: bases.map((b) => ({ min: b.minN, max: b.maxN })), preScore: 0, inSeason: true,
  };
}

/** The same itinerary with new days, its id counted again; a test trip starts its own change log (operation 0). */
function withDays(it: Itinerary, days: ItineraryDay[], o: Partial<Itinerary> = {}): Itinerary {
  const rest: Omit<Itinerary, "id"> & { id?: string } = { ...it, days, ...o };
  delete rest.id;
  return { id: itineraryId(rest), ...opsMade(rest, "build", "test") };
}
/**
 * WP2-05: repair logged each round as one operation with its step and the rules that asked for it, and the operations
 * replay to the repaired trip.
 */
function expectLogged(fixed: Itinerary, why: string, rule: string, kinds: OpKind[]) {
  expect(fixed.revision).toBe(fixed.ops.length - 1);
  expect(replayOps(fixed.ops)).toEqual(contentOf(fixed));
  const op = fixed.ops.find((x) => x.why === why && x.rules.some((y) => y.startsWith(`${rule} `)));
  expect(op, `an operation "${why}" for ${rule}: ${JSON.stringify(fixed.ops.map((x) => [x.kind, x.why, x.rules]))}`).toBeDefined();
  expect(kinds).toContain(op!.kind);
}
/** The route scheduled with these nights, in the Itinerary shape, without any repair. */
function made(r: Route, nights: number[], p: Profile): Itinerary {
  const s = scheduleDays(r, nights, p, k);
  const it: Omit<Itinerary, "id"> = {
    source: { kind: "built", skeleton: r.skeleton }, name: "x", plainLine: "", start: null, month: p.month,
    totalNights: nights.reduce((a, n) => a + n, 0), stays: s.stays, days: s.days, provisional: s.provisional, substitutions: s.substitutions, unresolved: s.unresolved,
    rulesVersion: RULES_VERSION, dataVersion: k.version, algoVersion: ALGO_VERSION, revision: 0, ops: [],
  };
  return { id: itineraryId(it), ...opsMade(it, "build", "test") };
}
const nightsOf = (it: Itinerary, stop: string) => it.stays.filter((s) => s.stop === stop).reduce((a, s) => a + s.nights, 0);
const thingsOf = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));
const firstBuilt = (p: Profile) => {
  for (const r of candidateRoutes(p, k)) { const b = buildItinerary(r, p, k); if (b) return { r, ...b }; }
  throw new Error("no route built");
};

describe("buildItinerary (plan 2026-12-17 phase 3 task 7)", () => {
  it("a built 12-night trip passes validate with [], with the skeleton's name, built source and versions", () => {
    const p = prof();
    const { r, itinerary: it, extras } = firstBuilt(p);
    expect(validate(it, k, guestOf(p))).toEqual([]);
    expect(it.totalNights).toBe(12);
    expect(it.source).toEqual({ kind: "built", skeleton: r.skeleton });
    expect(it.name).toBe(k.skeletons[r.skeleton].name);
    expect(it.plainLine).toBe(k.skeletons[r.skeleton].plainLine);
    expect(it.month).toBe(0);
    expect([it.rulesVersion, it.dataVersion, it.algoVersion]).toEqual([RULES_VERSION, k.version, ALGO_VERSION]);
    const { id, ...rest } = it;
    expect(id).toBe(itineraryId(rest));
    expect(Object.keys(extras).length).toBeGreaterThan(0);
    expect(it.provisional).not.toContain("month: unknown");
  });

  it("no month: provisional says \"month: unknown\" (S06-06, S10-10)", () => {
    const p = prof({ month: null });
    const { itinerary: it } = firstBuilt(p);
    expect(it.provisional).toContain("month: unknown");
    expect(validate(it, k, guestOf(p))).toEqual([]);
  });

  it("falseClaims: each route type's own line is true when every stage has a stay; an optional stage left out is found (Dulan 2026-12-19, answer 3)", () => {
    for (const [id, sk] of Object.entries(k.skeletons)) expect(falseClaims(sk.plainLine, new Set(sk.stages.map((g) => g.region))), id).toEqual([]);
    const tt = k.skeletons["trails-and-thrills"].plainLine;
    expect(falseClaims(tt, new Set(["gateway", "rainforest", "hills", "wildlife"]))).toEqual(["surf", "coast"]);
    expect(falseClaims(tt, new Set(["gateway", "rainforest", "hills", "south-coast"]))).toEqual([]);
    // "the old cities or hills": a stay in either is enough
    const wild = k.skeletons["into-the-wild"].plainLine;
    expect(falseClaims(wild, new Set(["wildlife", "rainforest", "hills"]))).toEqual([]);
    expect(falseClaims(wild, new Set(["wildlife", "rainforest", "culture"]))).toEqual([]);
    expect(falseClaims(wild, new Set(["wildlife", "rainforest"]))).toEqual(["old cities", "hills"]);
    // a word for something to do needs a planned thing that does it, not a night or a busy day in the region (WP1-12 review, F-19)
    const ll = k.skeletons["leopards-and-lagoons"];
    const stays = new Set(["gateway", "north-west", "culture"]);
    expect(falseClaims(ll.plainLine, stays, new Set())).toEqual(["Wilpattu", "safari", "lagoon"]);
    // a whale trip or a forest walk is wildlife, not a safari (review 2)
    expect(falseClaims(ll.plainLine, stays, new Set(["wild"]))).toEqual(["Wilpattu", "safari", "lagoon"]);
    expect(falseClaims(ll.plainLine, stays, new Set(["safari", "wilpattu", "lagoon"]))).toEqual([]);
    expect(falseClaims(ll.name, stays, new Set(["safari"]))).toEqual(["Leopards", "Lagoons"]);
    expect(falseClaims(ll.name, stays, new Set(["leopard", "lagoon"]))).toEqual([]);
    expect(falseClaims(wild, new Set(["wildlife", "rainforest", "hills"]), new Set(["wild", "rainforest"]))).toEqual(["Safaris", "elephants"]);
    expect(falseClaims(wild, new Set(["wildlife", "rainforest", "hills"]), new Set(["safari", "elephant", "rainforest"]))).toEqual([]);
    expect(falseClaims(k.skeletons["the-whole-island-slowly"].plainLine, new Set(["culture", "hills", "wildlife", "south-coast"]), new Set(["wild"]))).toEqual(["safari"]);
    // places need only the night ("Kalpitiya", "the old cities")
    expect(falseClaims("Kalpitiya and the old cities", stays, new Set())).toEqual([]);
  });

  it("SAFARI_THINGS and LEOPARD_PARKS match the data: wildlife things, every thing whose id or name says safari is one, leopard parks say leopard", () => {
    for (const id of SAFARI_THINGS) if (k.things[id]) expect(k.things[id].tags.wild, id).toBe("primary");
    for (const t of Object.values(k.things)) if (t.tags.wild === "primary" && /safari/i.test(`${t.id} ${t.name}`)) expect(SAFARI_THINGS, t.id).toContain(t.id);
    for (const id of LEOPARD_PARKS) expect(SAFARI_THINGS).toContain(id);
    for (const id of SAFARI_THINGS) if (k.things[id] && /leopard/i.test(`${id} ${k.things[id].name}`)) expect(LEOPARD_PARKS, id).toContain(id);
  });

  it("actsPlanned: a safari thing keeps a safari, a leopard park leopards, the Wilpattu safari Wilpattu, a lagoon thing in the north-west a lagoon", () => {
    const d = (ids: string[], stop = "kalpitiya") => [{ n: 1, stop, from: stop, items: ids.map((thing) => ({ thing, slot: "any", minutes: 0, kind: "included" as const })) }] as unknown as Parameters<typeof actsPlanned>[0];
    const live = (id: string) => !!k.things[id];
    if (live("wilpattu-leopard-safari")) expect([...actsPlanned(d(["wilpattu-leopard-safari"]), k)].sort()).toEqual(["leopard", "safari", "wild", "wilpattu"]);
    if (live("kalpitiya-kitesurfing")) expect([...actsPlanned(d(["kalpitiya-kitesurfing"]), k)]).toEqual(["lagoon"]);
    // the Negombo lagoon on the arrival day is not "Kalpitiya lagoon days"
    if (live("negombo-lagoon-catamaran")) expect([...actsPlanned(d(["negombo-lagoon-catamaran"], "airport"), k)]).toEqual([]);
    if (live("whales")) expect([...actsPlanned(d(["whales"], "mirissa"), k)]).toEqual(["wild"]);
    if (live("sinharaja")) expect([...actsPlanned(d(["sinharaja"], "sinharaja"), k)].sort()).toEqual(["rainforest", "wild"]);
    if (live("elephant-transit-home")) expect([...actsPlanned(d(["elephant-transit-home"], "udawalawe"), k)].sort()).toEqual(["elephant", "wild"]);
    if (live("udawalawe")) expect([...actsPlanned(d(["udawalawe"], "udawalawe"), k)].sort()).toEqual(["elephant", "safari", "wild"]);
    expect([...actsPlanned(d([]), k)]).toEqual([]);
  });

  it("regionLine: \"in\" for inland regions, \"on\" for a coast, said again only when it changes (review M-1)", () => {
    expect(regionLine(14, ["south-coast", "hills"])).toBe("14 nights on the south coast and in the hills.");
    expect(regionLine(10, ["culture", "hills", "south-coast"])).toBe("10 nights in the old cities, the hills and on the south coast.");
    expect(regionLine(7, ["south-coast"])).toBe("7 nights on the south coast.");
    expect(regionLine(7, ["rainforest", "hills", "wildlife"])).toBe("7 nights in the rainforest, the hills and the safari parks.");
    expect(regionLine(12, ["culture", "east-coast", "hills", "wildlife"])).toBe("12 nights in the old cities, on the east coast, in the hills and the safari parks.");
    expect(regionLine(5, [])).toBe("5 nights.");
    // no safari planned: the parks by name (WP1-12 review, F-19)
    expect(regionLine(7, ["hills", "wildlife"], { wildlife: "Udawalawe" })).toBe("7 nights in the hills and Udawalawe.");
  });

  it("a short route (3 nights) is named from its regions", () => {
    const p = prof({ nights: 3 });
    const { r, itinerary: it } = firstBuilt(p);
    expect(r.skeleton.startsWith("short:")).toBe(true);
    expect(it.name).toBe("A Short Escape");
    expect(it.plainLine).toMatch(/^3 nights (in|on) the (old cities|hills|south coast)( and (in |on )?the (old cities|hills|south coast))?\.$/);
    expect(it.plainLine).not.toContain("airport");
    expect(validate(it, k, guestOf(p))).toEqual([]);
  });

  it("same input twice gives the same itinerary and id", () => {
    const p = prof({ tiles: ["wild", "tea"], nights: 9, month: 4 });
    const r = candidateRoutes(p, k)[0];
    expect(buildItinerary(r, p, k)).toEqual(buildItinerary(r, p, k));
  });

  it("needs the trip's nights", () => {
    const p = prof({ nights: null });
    expect(() => buildItinerary(route(["kandy"]), p, k)).toThrow(RangeError);
  });

  it("real routes across months and tiles: every returned itinerary validates to [] (or is null)", () => {
    const cases: Partial<Answers>[] = [
      { tiles: ["hist", "beach"], nights: 7, month: 0 },
      { tiles: ["wild", "beach"], who: "family", ages: [40, 38, 9], nights: 10, month: 6 },
      { tiles: ["adv", "tea", "wild"], pace: "active", nights: 14, month: 2 },
      { tiles: [], nights: 8, month: 11 },
      { tiles: ["tea", "loc"], pace: "relaxed", nights: 12, month: 3, chips: ["train"] },
      { tiles: ["coastal", "ayur"], nights: 5, month: 8 },
      { tiles: ["hist"], nights: 21, month: 1, needs: ["noclimb"], mustDo: ["sigiriya"] },
      { tiles: ["beach", "wild"], nights: 4, month: 7 },
      { tiles: ["loc", "hist", "tea"], nights: 16, month: 10, who: "slow" },
      { tiles: ["wild"], nights: 6, month: 5, earlyFlight: true },
    ];
    let built = 0, none = 0;
    for (const o of cases) {
      const p = prof(o);
      for (const r of candidateRoutes(p, k).slice(0, 2)) {
        const b = buildItinerary(r, p, k);
        if (!b) { none++; continue; }
        built++;
        expect(validate(b.itinerary, k, guestOf(p)), `${r.skeleton} ${r.bases.map((x) => x.stop).join(",")}`).toEqual([]);
        expect(b.itinerary.totalNights).toBe(p.nights);
      }
    }
    expect(built + none).toBe(20);
    // on the seeded data all 20 build (2026-12-18); a few may become null after a data change, never a failing trip
    expect(built).toBeGreaterThanOrEqual(18);
  });
});

describe("repair (S10-07, S10-08, S10-09)", () => {
  it("an 11-hour day is repaired to [] with the same stays; the id changes and the versions are set", () => {
    const p = prof({ tiles: ["hist", "loc"], pace: "active", nights: 6 });
    const r = route(["sigiriya", "kandy"]);
    const b = buildItinerary(r, p, k);
    expect(b).not.toBeNull();
    const it0 = b!.itinerary;
    // move every thing of the trip that is near the day's stop onto one full day, then add more until it is over 10 hours
    const data = loadData(k);
    const day = it0.days.find((d) => d.from === d.stop && d.stop === "kandy")!;
    // (the scheduler now keeps each day's time line, so it places fewer things: the plannable things of Kandy fill the day)
    const kandy = Object.values(k.things).filter((x) => plannable(x) && (x.stop === "kandy" || x.driveStop === "kandy" || (x.drives.kandy ?? Infinity) <= 120) && !x.slotFixed && x.effort !== "Hard").map((x) => x.id).sort();
    const extra = [...new Set([...thingsOf(it0).filter((id) => it0.days.some((d) => d.stop === "kandy" && d.n !== day.n && d.items.some((i) => i.thing === id))), ...b!.extras.kandy, ...kandy])];
    const items = [...day.items.filter((i) => i.kind !== "free")];
    for (const id of extra) if (!items.some((i) => i.thing === id)) items.push({ thing: id, slot: k.things[id].slot ?? "any", minutes: k.things[id].minutes ?? 0, kind: "included" });
    const load = spreadLoad(0, items.map((i) => thingLoad(i.thing, "kandy", data)), 1);
    expect(load.minutes, "the test day must be over 10 hours").toBeGreaterThan(DAY_LIMIT);
    const bad = withDays(it0, it0.days.map((d) => (d.n === day.n ? { ...d, items } : d.stop === "kandy" ? { ...d, items: d.items.filter((i) => !extra.includes(i.thing)) } : d)));
    expect(validate(bad, k, guestOf(p)).map((v) => v.rule)).toContain("dayLimit");
    const fixed = repair(bad, r, p, k);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, k, guestOf(p))).toEqual([]);
    expect(fixed!.stays).toEqual(bad.stays);
    expect(fixed!.id).not.toBe(bad.id);
    const { id, ...rest } = fixed!;
    expect(id).toBe(itineraryId(rest));
    expect([fixed!.rulesVersion, fixed!.dataVersion, fixed!.algoVersion]).toEqual([RULES_VERSION, k.version, ALGO_VERSION]);
    expectLogged(fixed!, "repair day", "dayLimit", ["move", "cut", "slot"]);
  });

  it("a closed thing gets its open alternative: Minneriya in January -> Hurulu", () => {
    expect(k.things.minneriya.monthScores[0].closed).toBe(true);
    const alt = k.things.minneriya.openInstead.find((id) => !k.things[id].monthScores[0]?.closed);
    expect(alt).toBe("hurulu");
    const p = prof({ tiles: ["wild", "hist"], nights: 4 });
    const r = route(["sigiriya", "polonnaruwa"]);
    const b = buildItinerary(r, p, k);
    expect(b).not.toBeNull();
    const it0 = b!.itinerary;
    const day = it0.days.find((d) => d.stop === "polonnaruwa")!;
    const days = it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== alt) }));
    days[day.n - 1] = { ...days[day.n - 1], items: [{ thing: "minneriya", slot: "afternoon", minutes: 240, kind: "included" }] };
    const bad = withDays(it0, days, { provisional: it0.provisional.filter((x) => !x.startsWith(`${alt}:`)) });
    expect(validate(bad, k, guestOf(p)).map((v) => v.rule)).toContain("openInMonth");
    const fixed = repair(bad, r, p, k);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, k, guestOf(p))).toEqual([]);
    expect(fixed!.days[day.n - 1].items.map((i) => i.thing)).toEqual([alt]);
    expect(thingsOf(fixed!)).not.toContain("minneriya");
    expectLogged(fixed!, "repair thing", "openInMonth", ["swap"]);
  });

  it("step 2 for a must-do: the swap is a typed substitution the checker tests (WP1-05, audit A04)", () => {
    const pm = prof({ tiles: ["wild", "hist"], nights: 4, mustDo: ["minneriya"] });
    const r = route(["sigiriya", "polonnaruwa"]);
    const it0 = buildItinerary(r, pm, k)!.itinerary;
    const day = it0.days.find((d) => d.stop === "polonnaruwa")!;
    const days = it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== "hurulu") }));
    days[day.n - 1] = { ...days[day.n - 1], items: [{ thing: "minneriya", slot: "afternoon", minutes: 240, kind: "included" }] };
    const bad = withDays(it0, days, { substitutions: [], provisional: [] });
    expect(validate(bad, k, guestOf(pm)).map((v) => v.rule)).toContain("openInMonth");
    const fixed = repair(bad, r, pm, k)!;
    expect(fixed.substitutions).toEqual([{ kind: "mustDo", ref: "minneriya", replacedBy: "hurulu", reason: "closed", authority: "rule" }]);
    expect(validate(fixed, k, guestOf(pm))).toEqual([]);
    // without the record the same days fail: the line alone does not keep the must-do
    expect(validate({ ...fixed, substitutions: [] }, k, guestOf(pm)).map((v) => v.rule)).toEqual(["mustDoKept"]);
    expectLogged(fixed, "repair thing", "openInMonth", ["swap"]);
    expect(fixed.ops.find((x) => x.kind === "swap")!.things).toEqual(["hurulu", "minneriya"]);
  });

  it("a far alternative (over sideTripMax one way) is never swapped in: the thing is dropped, or null for a must-do", () => {
    const kk = structuredClone(k);
    const data = loadData(kk);
    const far = Object.values(kk.things).sort((a, b) => (a.id < b.id ? -1 : 1))
      .find((x) => {
        const l = thingLoad(x.id, "polonnaruwa", data);
        // far (over 120 minutes one way) but a day that would still pass dayLimit, so only the side-trip test keeps it out
        return plannable(x) && x.effort !== "Hard" && x.tags.ayur !== "primary" && !x.monthScores[0]?.closed && (x.months == null || x.months.includes(0))
          && l.drive > 240 && l.drive <= 360 && l.total <= 600;
      })!;
    expect(far).toBeDefined();
    kk.things.minneriya.openInstead = [far.id];
    const p = prof({ tiles: ["wild", "hist"], nights: 4 });
    const r = route(["sigiriya", "polonnaruwa"]);
    const b = buildItinerary(r, p, kk)!;
    const day = b.itinerary.days.find((d) => d.stop === "polonnaruwa")!;
    const days = b.itinerary.days.map((d) => (d.n === day.n ? { ...d, items: [{ thing: "minneriya", slot: "afternoon", minutes: 240, kind: "included" as const }] } : d));
    const bad = withDays(b.itinerary, days);
    const fixed = repair(bad, r, p, kk);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, kk, guestOf(p))).toEqual([]);
    expect(thingsOf(fixed!)).not.toContain(far.id);
    expect(thingsOf(fixed!)).not.toContain("minneriya");
    const pm = prof({ tiles: ["wild", "hist"], nights: 4, mustDo: ["minneriya"] });
    expect(repair(withDays(b.itinerary, days, { provisional: b.itinerary.provisional.filter((x) => !x.startsWith("minneriya:")), unresolved: b.itinerary.unresolved.filter((u) => u.ref !== "minneriya") }), r, pm, kk)).toBeNull();
  });

  it("a day over the limit never moves a thing onto a day it is a far side trip from (over sideTripMax; final review M3)", () => {
    const kk = structuredClone(k);
    const sig = kk.stops.sigiriya;
    // a thing at Sigiriya only (no tag: the lowest value, so it is the one repair moves) and a long thing that makes the day too long
    kk.things["zz-far"] = { ...structuredClone(kk.things.sigiriya), id: "zz-far", timeText: "1 h", minutes: 60, lat: sig.lat, lng: sig.lng, driveStop: null, driveMinutes: null,
      drives: {}, stop: "sigiriya", tags: {}, chip: null, parent: null, openInstead: [], needsBooking: false, iconic: false, popularity: 0, kids: true, minAge: null, monthScores: {}, months: null };
    kk.things["zz-long"] = { ...structuredClone(kk.things["zz-far"]), id: "zz-long", timeText: "9 h", minutes: 540, tags: { hist: "primary" } };
    const data = loadData(kk);
    expect(thingLoad("zz-far", "kandy", data).drive, "a far side trip from Kandy").toBeGreaterThan(2 * 120);
    expect(thingLoad("zz-far", "kandy", data).total, "a day that would still pass the limit").toBeLessThanOrEqual(DAY_LIMIT);
    const p = prof({ tiles: ["hist"], nights: 7, pace: "active" });
    // airport nights at both ends, so the light airport days hold and only the long day is wrong
    const r = route(["airport", "sigiriya", "kandy", "airport"]);
    const it0 = made(r, [1, 2, 3, 1], p);
    const move = it0.days.find((d) => d.stop === "kandy" && d.from === "sigiriya")!;
    const item = (id: string) => ({ thing: id, slot: "morning", minutes: kk.things[id].minutes ?? 0, kind: "included" as const });
    // the Kandy full days are empty, so the far thing would fit there by the day limit alone
    const days = it0.days.map((d) => (d.n === move.n ? { ...d, items: [item("zz-far"), item("zz-long")] } : d.stop === "kandy" ? { ...d, items: [] } : d));
    const bad = withDays(it0, days, { provisional: [] });
    expect([...new Set(validate(bad, kk, guestOf(p)).map((v) => v.rule))]).toEqual(["dayLimit"]);
    const fixed = repair(bad, r, p, kk);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, kk, guestOf(p))).toEqual([]);
    expect(fixed!.stays).toEqual(bad.stays);
    for (const d of fixed!.days) if (d.stop === "kandy" && d.from === "kandy") expect(d.items.map((i) => i.thing), `day ${d.n}`).not.toContain("zz-far");
  });

  it("dropping a thing removes every provisional line about it", () => {
    const p = prof({ tiles: ["wild", "hist"], nights: 4 });
    const r = route(["sigiriya", "polonnaruwa"]);
    const b = buildItinerary(r, p, k)!;
    const day = b.itinerary.days.find((d) => d.stop === "polonnaruwa")!;
    const kk = structuredClone(k);
    kk.things.minneriya.openInstead = [];
    const days = b.itinerary.days.map((d) => (d.n === day.n ? { ...d, items: [{ thing: "minneriya", slot: "afternoon", minutes: 240, kind: "included" as const }] } : d));
    const bad = withDays(b.itinerary, days, { provisional: [...b.itinerary.provisional, "minneriya: tickets to confirm", "minneriya: a note"] });
    const fixed = repair(bad, r, p, kk)!;
    expect(fixed.provisional.filter((x) => x.startsWith("minneriya:"))).toEqual([]);
  });

  it("step 3 stopNights: a stay over its max is split again with that base's max lowered by one", () => {
    const p = prof({ tiles: ["hist"], nights: 8 });
    const r0 = route(["airport", "sigiriya", "kandy", "airport"]);
    // a route that lies about Sigiriya's max (3): 4 nights there fail stopNights (no reason given)
    const r = { ...r0, bases: r0.bases.map((x) => (x.stop === "sigiriya" ? { ...x, maxN: 4 } : x)), stageNights: r0.bases.map((x) => ({ min: x.minN, max: x.stop === "sigiriya" ? 4 : x.maxN })) };
    const bad = made(r, [1, 4, 2, 1], p);
    expect(validate(bad, k, guestOf(p)).map((v) => v.rule)).toContain("stopNights");
    const fixed = repair(bad, r, p, k);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, k, guestOf(p))).toEqual([]);
    expect(nightsOf(fixed!, "sigiriya")).toBeLessThanOrEqual(3);
    expect(fixed!.totalNights).toBe(8);
    expectLogged(fixed!, "repair nights", "stopNights", ["restay"]);
  });

  it("step 3 beachStay: 7 nights at Mirissa are split again to at most 6 (then step 4 adds the airport nights)", () => {
    const p = prof({ tiles: ["beach"], nights: 9 });
    const r0 = route(["mirissa", "galle"]);
    const r = { ...r0, bases: r0.bases.map((x) => (x.stop === "mirissa" ? { ...x, maxN: 7 } : x)), stageNights: r0.bases.map((x) => ({ min: x.minN, max: x.stop === "mirissa" ? 7 : x.maxN })) };
    const bad = made(r, [7, 2], p);
    expect(validate(bad, k, guestOf(p)).map((v) => v.rule)).toContain("beachStay");
    const fixed = repair(bad, r, p, k);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, k, guestOf(p))).toEqual([]);
    expect(nightsOf(fixed!, "mirissa")).toBeLessThanOrEqual(6);
    expect(fixed!.totalNights).toBe(9);
    expectLogged(fixed!, "repair nights", "beachStay", ["restay"]);
    expectLogged(fixed!, "repair airport", "airportDays", ["restay"]);
  });

  it("a later night split wins when the first fails even after repair", () => {
    const p = prof({ tiles: ["hist"], nights: 8 });
    const r0 = route(["airport", "sigiriya", "kandy", "airport"]);
    const r = { ...r0, bases: r0.bases.map((x) => (x.stop === "sigiriya" ? { ...x, maxN: 4 } : x)) };
    // the first split always fails stopNights (repair re-splits and gets it again); the second passes
    splits.override = [[1, 4, 2, 1], [1, 3, 3, 1]];
    try {
      const b = buildItinerary(r, p, k);
      expect(b).not.toBeNull();
      expect(b!.itinerary.stays.map((s) => s.nights)).toEqual([1, 3, 3, 1]);
      expect(validate(b!.itinerary, k, guestOf(p))).toEqual([]);
    } finally {
      splits.override = null;
    }
  });

  it("a trip that only works by dropping a must-do returns null (S10-09)", () => {
    const p = prof({ tiles: ["hist"], nights: 4, needs: ["noclimb"], mustDo: ["sigiriya"] });
    const r = route(["sigiriya", "kandy"]);
    const b = buildItinerary(r, p, k);
    expect(b).not.toBeNull();
    // Sigiriya is Hard and has no open alternative: the scheduler leaves it out and says why; put it back without the reason
    expect(b!.itinerary.provisional.some((x) => x.startsWith("sigiriya:"))).toBe(true);
    expect(b!.itinerary.unresolved.some((u) => u.kind === "mustDo" && u.ref === "sigiriya" && u.reason === "tooHard")).toBe(true);
    const it0 = b!.itinerary;
    const day = it0.days.find((d) => d.stop === "sigiriya" && d.from === "sigiriya") ?? it0.days[1];
    const days = it0.days.map((d) => (d.n === day.n ? { ...d, items: [{ thing: "sigiriya", slot: "morning", minutes: 180, kind: "included" as const }] } : d));
    const bad = withDays(it0, days, { provisional: it0.provisional.filter((x) => !x.startsWith("sigiriya:")), unresolved: it0.unresolved.filter((u) => u.ref !== "sigiriya") });
    expect(validate(bad, k, guestOf(p)).map((v) => v.rule)).toContain("noHardClimbs");
    expect(repair(bad, r, p, k)).toBeNull();
  });

  it("a rule repair cannot fix (a stop the guest excluded) returns null", () => {
    const p = prof({ nights: 4 });
    const r = route(["sigiriya", "kandy"]);
    const b = buildItinerary(r, p, k)!;
    expect(repair(b.itinerary, r, { ...p, exclude: ["kandy"] }, k)).toBeNull();
  });

  it("an arrival day over 180 minutes is rebuilt with a first night at the airport", () => {
    const p = prof({ tiles: ["beach"], nights: 6 });
    expect(legOf(k, "airport", "mirissa")!.minutes).toBeGreaterThan(180);
    const r = route(["mirissa"]);
    const s = { ...r, bases: [{ ...r.bases[0], minN: 1, maxN: 6 }], stageNights: [{ min: 1, max: 6 }] };
    const it0: Omit<Itinerary, "id"> = {
      source: { kind: "built", skeleton: r.skeleton }, name: "x", plainLine: "", start: null, month: 0, totalNights: 6,
      stays: [{ stop: "mirissa", nights: 6, transport: "driver", hotel: null }],
      days: [...Array.from({ length: 6 }, (_, i) => ({ n: i + 1, stop: "mirissa", from: i ? "mirissa" : "airport", driveMin: i ? 0 : legOf(k, "airport", "mirissa")!.minutes, items: [] })),
        { n: 7, stop: "airport", from: "mirissa", driveMin: legOf(k, "airport", "mirissa")!.minutes, items: [] }],
      provisional: [], substitutions: [], unresolved: [], rulesVersion: RULES_VERSION, dataVersion: k.version, algoVersion: ALGO_VERSION, revision: 0, ops: [],
    };
    const bad = { id: itineraryId(it0), ...it0 };
    expect(validate(bad, k, guestOf(p)).map((v) => v.rule)).toContain("airportDays");
    const fixed = repair(bad, s, p, k);
    expect(fixed).not.toBeNull();
    expect(validate(fixed!, k, guestOf(p))).toEqual([]);
    expect(fixed!.stays[0]).toMatchObject({ stop: "airport", nights: 1 });
    expect(fixed!.stays[fixed!.stays.length - 1]).toMatchObject({ stop: "airport", nights: 1 });
  });
});
