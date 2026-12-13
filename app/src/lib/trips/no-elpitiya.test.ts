import { describe, expect, it } from "vitest";
import data from "@/db/seed/mockup-data.json";
import roads from "@/db/seed/roads.json";
import { dayPlaces, placeOf, stayNights, stopNumbers, tripFacts, type Day, type LatLng, type Leg } from "./days";

// No Elpitiya (Dulan, 2026-12-12): no days, nights or things in or around Elpitiya. Its nights moved to a named town per trip.
// Beach Romance no longer stops in Hikkaduwa (answer 8, Dulan 2026-12-13): its nights are in Galle and Mirissa.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
const TOWN: Record<string, string> = {
  "deep-dive": "galle", "south-coast-escape": "hikkaduwa", "adventure-4x4": "galle", "beach-romance": "galle", "family-island": "hikkaduwa",
  "surf-chill": "galle", "ayurveda-beach": "bentota", "ayurveda-retreat": "bentota", "grand-island": "tangalle", "winter-sun": "tangalle",
  "culture-calm": "tangalle", "wildlife-birds": "sinharaja", "little-trackers": "galle",
};
const GONE = ["cook", "falls", "homestay", "tube"];
const legs: Record<string, Leg> = {};
for (const [k, v] of Object.entries<[number, number]>(D.LEGS)) { const key = k.split("|").sort().join("|"); legs[key] ??= { km: v[0], minutes: v[1] }; }
const coords: Record<string, LatLng> = { ...D.PLL, ...D.PLLX };
type Raw = [string, string, string, Day["effort"], string[], string[]];
const toDays = (l: Raw[]): Day[] => l.map((d) => ({ dayLabel: d[0], placeText: d[1], title: d[2], effort: d[3], included: d[4], addOns: d[5] }));
/** Every route a trip has: its main route, or each season route. */
const routes = (slug: string): { route: string[]; days: Day[] }[] => {
  const x = D.TRIPS.find((t: { slug: string }) => t.slug === slug);
  if (x.alt) return Object.values<{ r: string[]; d: Raw[] }>(x.alt).map((a) => ({ route: a.r, days: toDays(a.d) }));
  return [{ route: D.TROUTE[slug] ?? [], days: toDays(D.TDAYS[slug] ?? []) }]; // The Classic is built from its stops (checked by its own tests)
};

describe("no Elpitiya (Dulan, 2026-12-12)", () => {
  it("no stop, road, hotel, place word or trip text names Elpitiya, our home or our village", () => {
    for (const k of ["PNAME", "PLL", "PIMG", "HOT"]) expect(D[k]).not.toHaveProperty("elpitiya");
    expect(Object.keys(D.LEGS).filter((k) => k.includes("elpitiya"))).toEqual([]);
    expect(Object.keys(roads.legs).filter((k) => k.includes("elpitiya"))).toEqual([]);
    expect(JSON.stringify([D.TRIPS, D.TDAYS, D.TROUTE, D.TNAME, D.TWHY, D.GUIDES, D.TPLACE])).not.toMatch(/elpitiya|our village|our home/i);
    expect(placeOf("Elpitiya")).toBeNull();
  });
  it("no trip day includes or offers the 4 Elpitiya things", () => {
    const all = Object.keys(TOWN).concat(D.TRIPS.map((t: { slug: string }) => t.slug));
    for (const slug of new Set(all)) for (const { days } of routes(slug)) for (const d of days)
      expect([...d.included, ...d.addOns].filter((x) => GONE.includes(x)), `${slug} ${d.dayLabel}`).toEqual([]);
    expect(D.CADDS.flat().filter((x: string) => GONE.includes(x))).toEqual([]);
  });
  for (const [slug, town] of Object.entries(TOWN)) {
    it(`${slug}: the nights are in ${town}, every day has a known place, and every road is measured`, () => {
      const trip = D.TRIPS.find((t: { slug: string }) => t.slug === slug);
      for (const { route, days } of routes(slug)) {
        expect(new Set(route).size).toBe(route.length); // a stop once, in order
        // A day that moves names both towns; a day with no known town stays where you were (a day trip, like Kaudulla).
        for (const d of days) if (d.placeText.includes(" to ")) for (const p of d.placeText.split(" to ")) expect(placeOf(p), `${slug} ${d.placeText}`).not.toBeNull();
        expect(stopNumbers(route, days).filter((n) => n > 0).length).toBe(route.length - (route[0] === "airport" ? 1 : 0));
        for (const [a, b] of dayPlaces(days)) if (a !== b) expect(legs[[a, b].sort().join("|")], `${slug} ${a}–${b}`).toBeDefined();
        const f = tripFacts(days, legs, coords);
        expect(f.km).toBeGreaterThan(0);
      }
      // The season route the trip page shows first (Ride the Waves: the south route, where the Elpitiya night was).
      const main = routes(slug)[0];
      expect(main.route).toContain(town);
      const n = stayNights(main.days);
      expect(n[town]).toBeGreaterThan(0);
      if (!trip.alt) expect(Object.values(n).reduce((a, x) => a + x, 0)).toBe(trip.n); // same nights as before
    });
  }
});
