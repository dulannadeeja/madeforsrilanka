import { describe, expect, it } from "vitest";
import { RULES } from "@/lib/kotiya-rules";
import en from "../../../messages/en.json";
import { getPlannerData } from "@/lib/data/planner";
import { chooseTrip, fitsFor, type Answers, type Feel } from "@/lib/planner";
import { matchTrips } from "@/lib/match";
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

  it("Kotiya picks the Kandy Perahera trip only in July–August", async () => {
    const P = await getPlannerData();
    for (let mon = 0; mon < 12; mon++) {
      const r = matchTrips({ feel: ["loc", "hist"], when: [mon] }, P.match.trips, P.match.things).map((x) => x.slug);
      expect(r.includes("kandy-perahera"), String(mon)).toBe(mon === 6 || mon === 7);
    }
  });

  it("a trip is stretched to at most double its nights (48 Hours: up to 4)", async () => {
    const P = await getPlannerData();
    expect(RULES.stretch.value).toBe(2);
    const a: Answers = { who: "friends", size: 6, feel: ["loc", "ayur", "tea"] as Feel[], mon: 0, len: 5, level: "Luxury", do: [] }; // plan 24 of the audit
    expect(chooseTrip(a, P.trips, P.match, P.things).slug).not.toBe("kandy-stopover");
    for (const len of [3, 4, 5, 6, 9, 13, 20, 30]) for (const feel of [["loc"], ["hist", "tea"], ["beach", "wild"], ["adv"]] as Feel[][])
      for (const r of fitsFor({ who: "couple", feel, mon: 1, len, level: "Boutique", do: [] }, P.trips, P.match)) expect(len, r.slug).toBeLessThanOrEqual(2 * r.nights);
  });

  it("\"Fewer hotel changes\" scores a too-fast trip x0.4 (was x0.6)", () => {
    expect(RULES.fewerHotelChanges.value).toBe(0.4);
  });
});
