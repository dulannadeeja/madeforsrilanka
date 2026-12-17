import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { DAY_LIMIT, spreadLoad, thingLoad } from "@/lib/trips/day-load";
import { legOf, loadKnowledge, type Db } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers, type Profile } from "../profile/profile";
import { candidateRoutes, type Route } from "../routing/routes";
import { loadData } from "../validate/rules";
import { validate } from "../validate/validate";
import type { Itinerary, ItineraryDay } from "../types";
import { ALGO_VERSION, RULES_VERSION, itineraryId } from "../version";
import { buildItinerary, repair } from "./repair";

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

/** The same itinerary with new days, its id counted again. */
function withDays(it: Itinerary, days: ItineraryDay[], o: Partial<Itinerary> = {}): Itinerary {
  const rest: Omit<Itinerary, "id"> & { id?: string } = { ...it, days, ...o };
  delete rest.id;
  return { id: itineraryId(rest), ...rest };
}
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

  it("a short route (3 nights) is named from its regions", () => {
    const p = prof({ nights: 3 });
    const { r, itinerary: it } = firstBuilt(p);
    expect(r.skeleton.startsWith("short:")).toBe(true);
    expect(it.name).toBe("A Short Escape");
    expect(it.plainLine).toMatch(/^3 nights near the airport: /);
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
    const extra = [...thingsOf(it0).filter((id) => it0.days.some((d) => d.stop === "kandy" && d.n !== day.n && d.items.some((i) => i.thing === id))), ...b!.extras.kandy];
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
  });

  it("a trip that only works by dropping a must-do returns null (S10-09)", () => {
    const p = prof({ tiles: ["hist"], nights: 4, needs: ["noclimb"], mustDo: ["sigiriya"] });
    const r = route(["sigiriya", "kandy"]);
    const b = buildItinerary(r, p, k);
    expect(b).not.toBeNull();
    // Sigiriya is Hard and has no open alternative: the scheduler leaves it out and says why; put it back without the reason
    expect(b!.itinerary.provisional.some((x) => x.startsWith("sigiriya:"))).toBe(true);
    const it0 = b!.itinerary;
    const day = it0.days.find((d) => d.stop === "sigiriya" && d.from === "sigiriya") ?? it0.days[1];
    const days = it0.days.map((d) => (d.n === day.n ? { ...d, items: [{ thing: "sigiriya", slot: "morning", minutes: 180, kind: "included" as const }] } : d));
    const bad = withDays(it0, days, { provisional: it0.provisional.filter((x) => !x.startsWith("sigiriya:")) });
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
      days: [...Array.from({ length: 6 }, (_, i) => ({ n: i + 1, stop: "mirissa", from: i ? "mirissa" : "airport", driveMin: 0, items: [] })),
        { n: 7, stop: "airport", from: "mirissa", driveMin: 0, items: [] }],
      provisional: [], rulesVersion: RULES_VERSION, dataVersion: k.version, algoVersion: ALGO_VERSION,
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
