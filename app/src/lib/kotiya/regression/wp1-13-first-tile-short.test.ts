// Regression WP1-13 (defects N1 and A14; research/kotiya-2/wp0/07-defects.md, evidence/new-first-tile-gap.test.ts). A couple with
// "history first", 5 nights in January or February, got no night in the old cities, and "wildlife first", 3 nights, no night at a
// safari base: short routes existed only up to 4 nights and only in the culture, south-coast and hills regions, and the 5-7 night
// route type with old cities needs 6 nights once the two airport nights are added (Dulan 2026-12-19, N-1: the first choice wins).
// The fix: when the search with a first-tile stop needed still gives no trip with one, a last search uses short routes up to 6 nights,
// in the needed stops' regions too. Last, so a guest whose first choice a route type already keeps gets the same trip.
// Here: N1's grid (couple, January and February, 4 first tiles) at the short nights 3-7, and the honest status when no trip can
// have the stop.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { OTHER_NAME, SHORT_NAME } from "../repair/repair";
import { validate } from "../validate/validate";
import en from "../../../../messages/en.json";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 5, month: 0, start: null, ...o });
/** The test's own reading of the first-tile stops (Dulan 2026-12-19, answer 2), from the stop data, not the engine's helper. */
const OWN: Record<string, (s: Knowledge["stops"][string]) => boolean> = {
  hist: (s) => s.region === "culture",
  wild: (s) => s.roles.includes("safari-base"),
  tea: (s) => s.region === "hills",
  beach: (s) => s.kind === "beach",
};
const hasStop = (stays: { stop: string; nights: number }[], tile: string) => stays.some((s) => s.nights > 0 && OWN[tile](k.stops[s.stop]));

describe("WP1-13 the first choice is kept on short trips (N1, A14)", () => {
  it("couple, January and February, 3-7 nights: every option has a stop for the first tile, at the asked nights", () => {
    const bad: string[] = [];
    for (const tile of ["hist", "wild", "tea", "beach"]) for (const month of [0, 1]) for (let nights = 3; nights <= 7; nights++) {
      const a = couple({ tiles: [tile], nights, month });
      const r = planTrips(a, k);
      const tag = `${tile} ${nights}N m${month}`;
      if (!r.options.length) { bad.push(`${tag}: no option`); continue; }
      if (r.nights !== nights) bad.push(`${tag}: ${r.nights} nights`);
      if (r.conflicts.some((c) => c.key === "firstTileMissing")) bad.push(`${tag}: firstTileMissing`);
      for (const o of r.options) {
        if (!hasStop(o.itinerary.stays, tile)) bad.push(`${tag} ${o.role}: ${o.itinerary.stays.map((s) => s.stop + s.nights).join(">")}`);
        // the independent checker passes every shown trip
        const v = validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights }));
        if (v.length) bad.push(`${tag} ${o.role}: ${v.map((x) => x.rule).join(",")}`);
      }
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("history first, 5 nights, January: a night in the old cities, named as a trip no route type fits", () => {
    const r = planTrips(couple({}), k);
    const best = r.options[0].itinerary;
    expect(hasStop(best.stays, "hist")).toBe(true);
    expect(best.totalNights).toBe(5);
    // a short route over 4 nights is not "A Short Escape" (Dulan 2026-12-19, question 3: that name is for 3-4 nights)
    for (const o of r.options) if (o.itinerary.source.kind === "built" && o.itinerary.source.skeleton.startsWith("short:")) {
      expect(o.itinerary.name).toBe(OTHER_NAME);
      expect(o.itinerary.name).not.toBe(SHORT_NAME);
    }
  }, 60_000);

  it("wildlife first, 3 nights, January: a night at a safari base", () => {
    const r = planTrips(couple({ tiles: ["wild"], nights: 3 }), k);
    expect(r.nights).toBe(3);
    expect(hasStop(r.options[0].itinerary.stays, "wild")).toBe(true);
    expect(r.options[0].itinerary.name).toBe(SHORT_NAME);
  }, 60_000);

  it("a guest whose first choice a route type already keeps gets no 5-6 night short route", () => {
    // family, Tea hills first, 5 nights, November: a route type has a night in the hills (the first version of the fix gave a
    // short route here, scored higher, provisional instead of exact)
    const r = planTrips({ who: "family", ages: [40, 38, 10, 7], tiles: ["tea"], nights: 5, month: 10, start: null }, k);
    expect(r.options.length).toBeGreaterThan(0);
    for (const o of r.options) {
      expect(hasStop(o.itinerary.stays, "tea")).toBe(true);
      expect(o.itinerary.source.kind === "built" && o.itinerary.source.skeleton.startsWith("short:")).toBe(false);
    }
    expect(r.diagnostics.some((d) => d.detail.includes("searched the short routes"))).toBe(false);
  }, 60_000);

  it("a trip that cannot have the stop says so: typed firstTileMissing, not exact, a guest line", () => {
    // every old-city stop excluded: no trip can have one
    const culture = Object.values(k.stops).filter((s) => s.region === "culture").map((s) => s.id);
    const r = planTrips(couple({ exclude: culture }), k);
    expect(r.options.length).toBeGreaterThan(0);
    expect(r.status).toBe("alternatives");
    expect(r.conflicts.some((c) => c.key === "firstTileMissing")).toBe(true);
    for (const o of r.options) {
      expect(hasStop(o.itinerary.stays, "hist")).toBe(false);
      expect(o.itinerary.unresolved.some((u) => u.kind === "firstTile" && u.ref === "hist")).toBe(true);
    }
    expect((en as { Kotiya2: { reason: Record<string, string> } }).Kotiya2.reason.firstTileMissing).toMatch(/first choice/);
  }, 60_000);
});
