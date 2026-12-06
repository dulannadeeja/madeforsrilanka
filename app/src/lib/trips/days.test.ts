import { describe, expect, it } from "vitest";
import golden from "./golden.test-data.json";
import data from "@/db/seed/mockup-data.json";
import { dayLength, dayPlaces, driveTime, maxShorter, shorten, stayNights, stopNumbers, tripFacts, type Day, type Leg, type LatLng } from "./days";
import { sayEn } from "@/i18n/say";

// Golden results from the mockup's own functions (website/fresh-short.html), made by loading it in a browser.
type G = { days: [string, string, string, Day["effort"], string[], string[]][]; places: [string, string][]; stops: number[] | null; route: string[]; max: number;
  short: Record<string, { labels: string[]; ch: [string, number, number][]; done: number }>; stay: Record<string, Record<string, number>>;
  facts: { hard: number; km: number; longest: [string, string, number] | null } };
const G = golden as unknown as Record<string, G>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
const legs: Record<string, Leg> = {};
for (const [k, v] of Object.entries<[number, number]>(D.LEGS)) {
  const [a, b] = k.split("|"), key = [a, b].sort().join("|");
  if (!legs[key]) legs[key] = { km: v[0], minutes: v[1] }; // first value wins, as in the seed
}
const coords: Record<string, LatLng> = { ...D.PLL, ...D.PLLX };
const toDays = (g: G): Day[] => g.days.map((d) => ({ dayLabel: d[0], placeText: d[1], title: d[2], effort: d[3], included: d[4] ?? [], addOns: d[5] ?? [] }));

describe("trip days match the mockup", () => {
  for (const [slug, g] of Object.entries(G)) {
    it(slug, () => {
      const days = toDays(g);
      expect(dayPlaces(days)).toEqual(g.places);
      if (g.stops) expect(stopNumbers(g.route, days)).toEqual(g.stops);
      expect(maxShorter(days)).toBe(g.max);
      for (const [k, s] of Object.entries(g.short)) {
        const r = shorten(days, +k);
        expect(r.days.map((x) => x.dayLabel)).toEqual(s.labels);
        expect(r.changes.map((c) => [c.place, c.from, c.to])).toEqual(s.ch);
        expect(r.done).toBe(s.done);
      }
      const east = D.TFT[slug] === "S";
      for (const [key, want] of Object.entries(g.stay)) {
        const [bn, fly] = key.split("-");
        const got = stayNights(days, { beachNights: +bn, east, flyOn: fly === "true" });
        expect(got).toEqual(want);
        expect(Object.keys(got)).toEqual(Object.keys(want)); // trip order matters for "flying on"
      }
      const f = tripFacts(days, legs, coords);
      expect(f.hard).toBe(g.facts.hard);
      expect(f.km).toBe(g.facts.km);
      expect(f.longest ? [f.longest.from, f.longest.to, f.longest.leg.minutes] : null).toEqual(g.facts.longest);
      const gf = g.facts as { arrive?: number | null; depart?: number | null };
      expect([f.arrive, f.depart]).toEqual([gf.arrive, gf.depart]);
    });
  }
});

describe("day helpers", () => {
  it("day length", () => { expect(dayLength("Day 4–5")).toBe(2); expect(dayLength("Day 3")).toBe(1); expect(dayLength("Night 7")).toBe(0); });
  it("drive time", () => { const s = sayEn("Drive"); expect(driveTime(178, s)).toBe("3 h"); expect(driveTime(163, s)).toBe("2 h 40"); expect(driveTime(37, s)).toBe("40 min"); expect(driveTime(60, s)).toBe("1 h"); });
});
