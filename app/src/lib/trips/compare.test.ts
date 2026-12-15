import { describe, expect, it } from "vitest";
import golden from "./compare.test-data.json";
import data from "@/db/seed/mockup-data.json";
import { beachDays, hardDays, type Day } from "./days";

// [beach days, hard days] per trip, read from the mockup's compare sheet (website/fresh-short.html) in a browser.
// One change: the mockup counts Surf & chill from an older day list (9 beach days). The site counts the route
// the trip page shows (winter: Mirissa 4 nights + Galle 1 night = 5), so the compare sheet matches the trip page.
// Slow trips (decisions.md 2026-12-11): Heart of the Island no longer sleeps in Galle (a day trip from Elpitiya), Misty Hills
// no longer ends in Galle, and the new Misty Hills & Sea Breeze has 2 nights at Galle.
const G = { ...(golden as unknown as Record<string, [number, number]>), "surf-chill": [5, 0] as [number, number],
  "deep-dive": [0, 1] as [number, number], "tea-hills-trains": [0, 0] as [number, number], "hills-sea-breeze": [2, 0] as [number, number],
  "culture-temples": [0, 0] as [number, number], "little-trackers": [0, 1] as [number, number], // both go live (Dulan, 2026-12-12)
  // No Elpitiya (Dulan, 2026-12-12): its nights moved to a beach town (Galle, Hikkaduwa, Bentota, Tangalle), so they count as beach days now.
  ...({ "deep-dive": [3, 1], "family-island": [4, 1], "grand-island": [10, 1], "winter-sun": [22, 0], "culture-calm": [6, 0], "ayurveda-retreat": [14, 0],
    "surf-chill": [6, 0], "beach-romance": [4, 0], "little-trackers": [2, 1] } as Record<string, [number, number]>),
  "wildlife-birds": [3, 0] as [number, number], // ends with 3 nights in Mirissa (Dulan, 2026-12-13)
  // Slow trips have no 1-night stops (answer 8, Dulan 2026-12-13): Heart of the Island Galle 2; Gentle Island Mirissa 3 + Galle 3;
  // A Month in the Sun three beach weeks; Elephants & Sandcastles Trincomalee 4 + Bentota 2.
  ...({ "deep-dive": [2, 1], "slow-gentle": [6, 0], "winter-sun": [21, 0], "summer-family": [6, 0] } as Record<string, [number, number]>) };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
// The main route's days, built the same way as the seed.
 
const daysOf = (slug: string): Pick<Day, "dayLabel" | "placeText" | "effort">[] => {
  if (slug === "the-classic") return D.STOPS.map((s: any) => ({ dayLabel: s.d, placeText: s.n, effort: s.e })); // eslint-disable-line @typescript-eslint/no-explicit-any
  const x = D.TRIPS.find((t: { slug: string }) => t.slug === slug);
  const list = x?.alt ? (Object.values(x.alt)[0] as { d: unknown[] }).d : D.TDAYS[slug];
  return (list ?? []).map((d: [string, string, string, Day["effort"]]) => ({ dayLabel: d[0], placeText: d[1], effort: d[3] }));
};

describe("compare: beach days and hard days", () => {
  for (const [slug, [beach, hard]] of Object.entries(G)) {
    it(slug, () => { const d = daysOf(slug); expect([beachDays(d), hardDays(d)]).toEqual([beach, hard]); });
  }
});
