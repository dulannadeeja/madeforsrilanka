import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { dayNotes, dayTitle } from "./month-words";

// The second expert audit, a different group of guests (Dulan, 2026-12-14, decisions.md).
const W = en.Trip.Days as Record<string, string>, w = (k: string) => W[k];
const day = (o: Partial<Parameters<typeof dayTitle>[0]>) => ({ title: "Temple drums; the Perahera in August", dayLabel: "Day 8–9", included: ["tooth"], to: "kandy", ...o });

describe("second expert audit fixes (Dulan, 2026-12-14)", () => {
  it("Perahera words only in Jul–Aug, and the festival day says the dates are checked", () => {
    expect(dayTitle(day({}), 8, w)).toBe("Temple drums");
    expect(dayTitle(day({}), 7, w)).toBe("Temple drums; the Perahera in August");
    expect(dayTitle(day({}), undefined, w)).toBe("Temple drums; the Perahera in August"); // no month: the trip's own words
    expect(dayNotes(day({ included: ["esala-perahera"], title: "Perahera night: the great parade", dayLabel: "Day 3" }), 6)).toEqual(["perahera"]);
    expect(dayNotes(day({}), 7)).toEqual([]);
    expect(en.InTrip.perahera).toBe(W.perahera);
  });

});
