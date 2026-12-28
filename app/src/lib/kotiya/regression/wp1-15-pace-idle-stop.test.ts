// Regression WP1-15 add-on (Dulan 2026-12-28, "Skip such stops"): Relaxed guests (families with young children, slow travellers)
// who pick Local life got a Sinharaja stay with nothing planned: the stop is there for the Ratnapura gem mines (6 h), and a Relaxed
// full day allows 5 h (6 h minus 1 h free). Kotiya now does not choose a stop when nothing there that serves the guest's feelings
// fits their pace; it picks another trip, unless no other trip is left (the honest last-resort order of WP1-13).
// Review 1 (Dulan 2026-12-28, "Only for beach guests"): skipping such a stop never costs Best match a tile it served, and a stop with
// nothing at all near it for the feelings counts too (Udawalawe and Kitulgala for History + Local life).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const family = { who: "family" as const, ages: [40, 38, 10, 7] }, slow = { who: "slow" as const, ages: [68, 66] };
// the 8 answers of the 766 grid with an empty Sinharaja stay (a10e34f)
const CASES: Answers[] = [
  { ...family, tiles: ["loc"], nights: 10, month: 6, start: null },
  { ...family, tiles: ["loc"], nights: 10, month: 7, start: null },
  { ...family, tiles: ["loc"], nights: 10, month: 8, start: null },
  { ...family, tiles: ["loc"], nights: 12, month: 7, start: null, chips: ["train"] },
  { ...slow, tiles: ["loc"], nights: 12, month: 6, start: null },
  { ...slow, tiles: ["loc"], nights: 12, month: 7, start: null },
  { ...slow, tiles: ["loc"], nights: 12, month: 8, start: null },
  { ...slow, tiles: ["loc"], nights: 12, month: 7, start: null, chips: ["train"] },
];
/** The stays (not the airport) where no day of the stay plans anything. */
const emptyStays = (it: ReturnType<typeof planTrips>["options"][number]["itinerary"]) => {
  const out: string[] = [];
  let n = 1;
  for (const s of it.stays) {
    const days = it.days.filter((d) => d.n >= n && d.n < n + s.nights);
    if (s.stop !== "airport" && s.nights > 0 && !days.some((d) => d.items.some((i) => i.kind !== "free"))) out.push(s.stop);
    n += s.nights;
  }
  return out;
};

describe("WP1-15 add-on: skip a stop whose activity does not fit the pace (Dulan 2026-12-28)", () => {
  it("the gem mines do not fit a Relaxed full day (6 h > 5 h), so Sinharaja has nothing for Local life at that pace", () => {
    expect(toProfile(CASES[0]).pace).toBe("relaxed");
    expect(k.things["ratnapura-gem-mining"].timeText).toBe("6 h");
  });

  for (const a of CASES) {
    it(`${a.who} Local life ${a.nights} N month ${a.month}${a.chips?.length ? " +train" : ""}: no option has an empty Sinharaja stay; nights kept; the checker passes`, () => {
      const r = planTrips(a, k);
      expect(r.options.length).toBeGreaterThan(0);
      for (const o of r.options) {
        expect(emptyStays(o.itinerary), `${o.role}: ${o.itinerary.stays.map((s) => s.stop + s.nights).join(" ")}`).not.toContain("sinharaja");
        expect(o.itinerary.totalNights).toBe(a.nights);
        expect(validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights }))).toEqual([]);
      }
    }, 120_000);
  }

  it("a Balanced guest still gets Sinharaja with the gem mines (they fit a Balanced day)", () => {
    const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["loc"], nights: 10, month: 0, start: null, chips: [] }, k);
    const o = r.options[0].itinerary;
    expect(o.stays.map((s) => s.stop)).toContain("sinharaja");
    expect(o.days.some((d) => d.items.some((i) => i.thing === "ratnapura-gem-mining"))).toBe(true);
  }, 120_000);

  /** Stays at a stop the guest did not ask for, far from the airport (over 3 h), not a beach, where no day that ends there or
   * leaves from it plans a thing for the tiles. A 1-night stay counts only when the trip has no other answer (see below). */
  const idleStays = (a: Answers, it: ReturnType<typeof planTrips>["options"][number]["itinerary"]) => {
    const p = toProfile(a);
    const air = (s: string) => k.legs.find((l) => (l.a === "airport" && l.b === s) || (l.b === "airport" && l.a === s))?.minutes ?? Infinity;
    return it.stays.filter((s) => s.stop !== "airport" && s.nights > 1 && air(s.stop) > 180 && k.stops[s.stop]?.kind !== "beach" &&
      !it.days.some((d) => (d.stop === s.stop || d.from === s.stop) && d.items.some((i) => i.kind !== "free" && p.tiles.some((g) => k.things[i.thing]?.tags[g] === "primary"))))
      .map((s) => s.stop + s.nights);
  };
  // a10e34f: Best = yala3 sinharaja2 haputale2 sigiriya3, every tile served, exact; 50c4a53 swapped Haputale for Nuwara Eliya and
  // lost Local life (alternatives), Sinharaja still empty
  for (const who of [family, slow]) {
    it(`review: History + Local life, ${who.who}, 12 N October: Best match keeps every tile and "exact", without an empty stop`, () => {
      const a: Answers = { ...who, tiles: ["hist", "loc"], nights: 12, month: 9, start: null };
      const r = planTrips(a, k);
      const best = r.options[0].itinerary;
      expect(best.unresolved).toEqual([]);
      expect(r.status).toBe("exact");
      expect(idleStays(a, best)).toEqual([]);
      for (const o of r.options) expect(validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights }))).toEqual([]);
    }, 120_000);
  }
  // 50c4a53: Sinharaja gave way to udawalawe2 + kitulgala1 or yala2, with nothing for Local life either (nothing near them at all)
  for (const nights of [9, 10]) {
    it(`review: History + Local life, family, ${nights} N October: no option has a stop of 2+ nights with nothing for the feelings`, () => {
      const a: Answers = { ...family, tiles: ["hist", "loc"], nights, month: 9, start: null };
      const r = planTrips(a, k);
      expect(r.options.length).toBeGreaterThan(0);
      for (const o of r.options) {
        expect(idleStays(a, o.itinerary), `${o.role}: ${o.itinerary.stays.map((s) => s.stop + s.nights).join(" ")}`).toEqual([]);
        expect(o.itinerary.totalNights).toBe(nights);
        expect(validate(o.itinerary, k, guestOf({ ...toProfile(a), nights }))).toEqual([]);
      }
    }, 120_000);
  }

  // review 2: when no trip keeps every must-do, a trip that keeps one gave way to a trip that keeps none ("keeps all or not"; the
  // reviewer's couple, Local life, 6 N, October, Minneriya + whales, showed it inside the filter). Shown here: c29c600 offered one
  // trip, with no must-do; now the trip with Minneriya is offered too.
  for (const who of [{ who: "couple" as const, ages: [35, 33] }, slow]) {
    it(`review 2: ${who.who}, Tea, 10 N, August, must-dos Minneriya and Trincomalee whales: an option keeps Minneriya`, () => {
      const a: Answers = { ...who, tiles: ["tea"], nights: 10, month: 7, start: null, mustDo: ["minneriya", "trinco-whales"] };
      const r = planTrips(a, k);
      expect(r.options.some((o) => o.itinerary.days.some((d) => d.items.some((i) => i.thing === "minneriya")))).toBe(true);
      for (const o of r.options) {
        expect(o.itinerary.totalNights).toBe(10);
        expect(validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: 10 }))).toEqual([]);
      }
    }, 120_000);
  }

  it("an asked stop stays allowed: a Relaxed Local life guest who asks for Sinharaja keeps it", () => {
    const r = planTrips({ ...slow, tiles: ["loc"], nights: 12, month: 7, start: null, include: ["sinharaja"] }, k);
    expect(r.options[0].itinerary.stays.map((s) => s.stop)).toContain("sinharaja");
  }, 120_000);
});
