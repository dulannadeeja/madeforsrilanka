import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { sayEn } from "@/i18n/say";
import { beachPlan, shorten, type Day } from "./days";
import { derive, planFromQuery } from "./plan";
import { bookedDays } from "./in-trip";

// Added beach nights (Dulan, 2026-12-11): at most 6 nights in one beach hotel, then a second beach.
// The trip page still reads an old link's kb=1 (keep beach nights in its own shorten).
const day = (dayLabel: string, placeText: string): Day => ({ dayLabel, placeText, title: placeText, effort: "Easy", included: [], addOns: [] });
const D3: Day[] = [day("Day 1", "Airport to Kandy"), day("Day 2–3", "Ella"), day("Day 4–5", "Mirissa"), day("Day 6", "Mirissa to the airport")];

describe("where extra beach nights go", () => {
  it("fills the first beach up to 6 nights, then the next", () => {
    expect(beachPlan({}, 4)).toEqual([["mirissa", 4]]);
    expect(beachPlan({}, 6)).toEqual([["mirissa", 6]]);
    expect(beachPlan({}, 10)).toEqual([["mirissa", 6], ["galle", 4]]);
    expect(beachPlan({ mirissa: 8 }, 2)).toEqual([["galle", 2]]); // the trip's own 8 nights count
    expect(beachPlan({}, 14)).toEqual([["mirissa", 6], ["galle", 6], ["hikkaduwa", 2]]);
    expect(beachPlan({ mirissa: 2, galle: 1 }, 8)).toEqual([["mirissa", 4], ["hikkaduwa", 4]]); // not back to Galle, already left
    expect(beachPlan({}, 8, true)).toEqual([["trinco", 6], ["arugam", 2]]);
    expect(beachPlan({}, 14, true)).toEqual([["trinco", 6], ["arugam", 8]]); // the last beach takes what is left
  });
  it("never starts a new beach for one night", () => {
    expect(beachPlan({ mirissa: 2 }, 5)).toEqual([["mirissa", 3], ["galle", 2]]);
    expect(beachPlan({}, 7)).toEqual([["mirissa", 5], ["galle", 2]]);
  });
});

describe("a shorter trip", () => {
  it("the trip page's shorten cuts the beach first, or last with an old kb=1 link", () => {
    expect(shorten(D3, 1).changes.map((c) => c.place)).toEqual(["Mirissa"]);
    expect(shorten(D3, 1, { keepBeach: true }).changes.map((c) => c.place)).toEqual(["Ella"]);
    expect(shorten(D3, 2, { keepBeach: true }).changes.map((c) => [c.place, c.to])).toEqual([["Ella", 1], ["Mirissa", 1]]); // nothing else left to cut
  });
});

describe("on the real trips", () => {
  it("over 6 beach nights the trip page and Your trip show a second beach", async () => {
    const t = (await getTripDetail("grand-island")) as TripDetail; // 8 nights in Mirissa and 1 in Galle already: the second beach is Hikkaduwa
    const d = derive(t, planFromQuery(t, "adults=2&nd=4"));
    expect(d.beachParts).toEqual([["hikkaduwa", 4]]);
    const two = derive(t, planFromQuery(t, "adults=2&nd=0"));
    expect(d.stay.hikkaduwa).toBe(4);
    expect(d.stay.galle).toBe(two.stay.galle);
    const lines = bookedDays(t, planFromQuery(t, "adults=2&nd=4"), sayEn("InTrip"));
    expect(lines.filter((x) => /by the sea/.test(x.title)).map((x) => [x.place, x.last - x.first + 1])).toEqual([["The south coast", 4]]);
    expect(two.beachParts).toEqual([]);
  }, 60_000);

  it("two beaches: one line each, named, in order before the flight home", async () => {
    const t = (await getTripDetail("the-classic")) as TripDetail, p = planFromQuery(t, "adults=2&nd=10"), d = derive(t, p);
    const own = derive(t, planFromQuery(t, "adults=2")).stay;
    expect(d.beachParts.reduce((a, x) => a + x[1], 0)).toBe(10);
    expect(d.beachParts.length).toBe(2);
    d.beachParts.slice(0, -1).forEach(([b, n]) => expect((own[b] ?? 0) + n).toBeLessThanOrEqual(6));
    const sea = bookedDays(t, p, sayEn("InTrip")).filter((x) => /by the sea/.test(x.title));
    expect(sea.map((x) => x.place)).toEqual(d.beachParts.map(([b]) => t.places[b].name));
    expect(sea[1].first).toBe(sea[0].last + 1);
  }, 60_000);

});
