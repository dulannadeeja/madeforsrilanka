import { afterAll, describe, expect, it } from "vitest";
import { RULES } from "@/lib/kotiya-rules";
/** Stay cases the second-beach rule changed on purpose (Dulan, 2026-12-11). */
const RESPREAD = 13; // 20 before the trips with Elpitiya nights left this check (2026-12-12)
import golden from "./golden.test-data.json";
import data from "@/db/seed/mockup-data.json";
import { BEACH_ORDER, beachPlan, dayLength, dayPlaces, driveTime, cutNights, maxShorter, shorten, stayNights, stopNumbers, tripFacts, type Day, type Leg, type LatLng } from "./days";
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

let respread = 0;
describe("trip days match the mockup", () => {
  afterAll(() => expect(respread).toBe(RESPREAD));
  // No Elpitiya (Dulan, 2026-12-12): the mockup's days of these trips slept in Elpitiya, which is no longer a stop. Their new days are checked in no-elpitiya.test.ts.
  for (const [slug, g] of Object.entries(G).filter(([, x]) => !x.days.some((d) => /Elpitiya/.test(d[1])))) {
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
        // Second beach (Dulan, 2026-12-11): the mockup put every extra night in one beach; now at most 6 there, then the next beach.
        // Those cases are counted (RESPREAD), and checked by the rule: same nights, same other stops, extra nights fill each beach to 6 in order.
        const sum = (m: Record<string, number>) => Object.values(m).reduce((a, x) => a + x, 0);
        if (JSON.stringify(got) === JSON.stringify(want)) continue;
        respread++;
        expect(sum(got)).toBe(sum(want));
        const own = stayNights(days), order = east ? BEACH_ORDER.east : BEACH_ORDER.south;
        // Other stops keep their nights; flying on, the mockup took the last night from the trip's last stop, now from the last beach.
        for (const p of Object.keys({ ...got, ...want })) if (!(order as readonly string[]).includes(p) && p !== "airport") expect(got[p] ?? 0).toBe((want[p] ?? 0) + (fly === "true" && p === Object.keys(own).pop() ? 1 : 0));
        const parts = beachPlan(own, +bn, east);
        expect(parts.reduce((a, x) => a + x[1], 0)).toBe(+bn);
        parts.slice(0, -1).forEach(([b, n]) => expect((own[b] ?? 0) + n).toBeLessThanOrEqual(RULES.beachStay.value));
      }
      const f = tripFacts(days, legs, coords);
      expect(f.hard).toBe(g.facts.hard);
      expect(f.km).toBe(g.facts.km);
      // On a train day the guest drives only to the station (review 2026-12-14): the mockup's "Kandy to Ella, 5 h 30" is not a drive.
      if (days.some((d) => d.included.includes("train")) && (g.facts.longest as unknown[] | null)?.[1] === "ella") expect(f.longest!.leg.minutes).toBeLessThan((g.facts.longest as number[])[2]);
      else expect(f.longest ? [f.longest.from, f.longest.to, f.longest.leg.minutes] : null).toEqual(g.facts.longest);
      const gf = g.facts as { arrive?: number | null; depart?: number | null };
      expect([f.arrive, f.depart]).toEqual([gf.arrive, gf.depart]);
    });
  }
});

describe("day helpers", () => {
  it("day length", () => { expect(dayLength("Day 4–5")).toBe(2); expect(dayLength("Day 3")).toBe(1); expect(dayLength("Night 7")).toBe(0); });
  it("drive time", () => { const s = sayEn("Drive"); expect(driveTime(178, s)).toBe("3 h"); expect(driveTime(163, s)).toBe("2 h 40"); expect(driveTime(37, s)).toBe("40 min"); expect(driveTime(60, s)).toBe("1 h"); });
});

describe("cutNights", () => {
  const d = (dayLabel: string, placeText: string, title = "x"): Day => ({ dayLabel, placeText, title, effort: "Easy", included: [], addOns: [] });
  const days = [d("Day 1", "Negombo airport to Kandy"), d("Day 2–4", "Kandy"), d("Day 5–6", "Ayurveda stay", "Ayurveda treatment"), d("Day 7–9", "Ella"), d("Day 10", "Ella to the airport")];
  it("takes a night off the day and relabels like shorten", () => {
    const r = cutNights(days, { 3: 1 });
    expect(r.days.map((x) => x.dayLabel)).toEqual(["Day 1", "Day 2–4", "Day 5–6", "Day 7–8", "Day 9"]);
    expect(r.changes).toEqual([{ place: "Ella", from: 3, to: 2 }]);
    expect(r.done).toBe(1);
    expect(days[3].dayLabel).toBe("Day 7–9");
  });
  it("never below 1 night, never a treatment day, ignores 1-night days", () => {
    const r = cutNights(days, { 0: 1, 1: 5, 2: 1, 3: 9 });
    expect(r.days.map((x) => x.dayLabel)).toEqual(["Day 1", "Day 2", "Day 3–4", "Day 5", "Day 6"]);
    expect(r.changes).toEqual([{ place: "Kandy", from: 3, to: 1 }, { place: "Ella", from: 3, to: 1 }]);
    expect(r.done).toBe(4);
  });
  it("matches shorten when one night is cut from the day shorten picks", () => {
    const s = shorten(days, 1);
    const i = days.findIndex((x, j) => x.dayLabel !== s.days[j].dayLabel);
    expect(cutNights(days, { [i]: 1 })).toEqual(s);
  });
});
