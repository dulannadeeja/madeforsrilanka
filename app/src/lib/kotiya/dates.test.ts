// WP1-02 (S06-05 "date every day", Q06.2, audit A01): each day of a trip has its own month.
import { describe, expect, it } from "vitest";
import { monthOfDay } from "./dates";

describe("S06-05 monthOfDay", () => {
  it("S06-05 day 1 is the start date; later days follow the calendar across a month end", () => {
    expect(monthOfDay("2027-04-28", null, 1)).toBe(3);
    expect(monthOfDay("2027-04-28", null, 3)).toBe(3); // 30 April
    expect(monthOfDay("2027-04-28", null, 4)).toBe(4); // 1 May
  });
  it("S06-05 across the year end and a leap day", () => {
    expect(monthOfDay("2026-12-30", null, 3)).toBe(0); // 1 January
    expect(monthOfDay("2028-02-28", null, 2)).toBe(1); // 29 February 2028
    expect(monthOfDay("2028-02-28", null, 3)).toBe(2); // 1 March
  });
  it("S06-05 without a start date every day has the month answer (or none)", () => {
    expect(monthOfDay(null, 6, 20)).toBe(6);
    expect(monthOfDay(null, null, 2)).toBeNull();
  });
});
