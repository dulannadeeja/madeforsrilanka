import { describe, expect, it } from "vitest";
import { monthSpan, offSeasonExtra, tripMonths } from "./seasons";

const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], name = (m: number) => M[m];

describe("extras out of the trip's season (decisions.md 2026-12-06)", () => {
  const winter = tripMonths({ code: "W", greatMonths: [11, 0, 1, 2, 3], okMonths: [4, 9, 10], okNote: null, badNote: null });
  it("the elephant gathering (Jul–Oct) on a Dec–Apr trip gets a warning", () => {
    expect(offSeasonExtra([6, 7, 8, 9], winter)).toEqual([6, 7, 8, 9]);
  });
  it("Sri Pada (Dec–May) on a Jan–Apr + Jul–Sep trip: a warning for the July guest", () => {
    expect(offSeasonExtra([11, 0, 1, 2, 3, 4], [0, 1, 2, 3, 6, 7, 8])).toEqual([11, 0, 1, 2, 3, 4]);
  });
  it("no warning when the extra runs in every month of the trip, runs all year, or the trip is all year", () => {
    expect(offSeasonExtra([10, 11, 0, 1, 2, 3], winter)).toBeNull(); // Mirissa whales on a Dec–Apr trip
    expect(offSeasonExtra(null, winter)).toBeNull();
    expect(offSeasonExtra([6, 7], null)).toBeNull();
  });
  it("months read as short runs, also over the new year", () => {
    expect(monthSpan([6, 7, 8, 9], name)).toBe("Jul–Oct");
    expect(monthSpan([11, 0, 1, 2, 3, 4], name)).toBe("Dec–May");
    expect(monthSpan([0, 2], name)).toBe("Jan, Mar");
  });
});
