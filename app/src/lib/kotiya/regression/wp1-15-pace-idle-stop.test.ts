// Regression WP1-15 add-on (Dulan 2026-12-28, "Skip such stops"): Relaxed guests (families with young children, slow travellers)
// who pick Local life got a Sinharaja stay with nothing planned: the stop is there for the Ratnapura gem mines (6 h), and a Relaxed
// full day allows 5 h (6 h minus 1 h free). Kotiya now does not choose a stop when nothing there that serves the guest's feelings
// fits their pace; it picks another trip, unless no other trip is left (the honest last-resort order of WP1-13).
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

  it("an asked stop stays allowed: a Relaxed Local life guest who asks for Sinharaja keeps it", () => {
    const r = planTrips({ ...slow, tiles: ["loc"], nights: 12, month: 7, start: null, include: ["sinharaja"] }, k);
    expect(r.options[0].itinerary.stays.map((s) => s.stop)).toContain("sinharaja");
  }, 120_000);
});
