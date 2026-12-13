import { describe, expect, it } from "vitest";
import D from "@/db/seed/mockup-data.json";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { dayLength, isDeparture, PLACE_WORDS } from "./days";

// Answer 8 (Dulan, 2026-12-13): trips for slow guests have no 1-night stops. Every hotel stay is 2 nights or more.
const WHO = D.TG as Record<string, string[]>;
// Waiting for new routes that Dulan approves (decisions.md 2026-12-13). Take a trip off this list when its route is built.
const WAITING = ["deep-dive", "slow-gentle", "beach-romance", "grand-island", "winter-sun", "ayurveda-retreat", "summer-family", "culture-calm"];
const TRIPS = (D.TRIPS as { slug: string; hide?: boolean }[]).filter((t) => !t.hide && WHO[t.slug]?.includes("slow")).map((t) => t.slug);

/** Hotel stays in order, as the match engine reads them (`paceOf`): a day "A to B" sleeps in B's stop (Minneriya and Dambulla sleep at Sigiriya); the drive to the airport has no night. */
export function staysOf(days: { dayLabel: string; placeText: string }[]) {
  const out: [string, number][] = [];
  let last = "airport";
  for (const d of days) {
    if (isDeparture(d)) continue;
    const p = d.placeText.split(" to "), place = PLACE_WORDS.find((x) => p[p.length - 1].includes(x[0]))?.[1] ?? last;
    last = place;
    const prev = out[out.length - 1];
    if (prev && prev[0] === place) prev[1] += dayLength(d.dayLabel); else out.push([place, dayLength(d.dayLabel)]);
  }
  return out;
}

describe("slow trips have no 1-night stops (answer 8)", () => {
  it("there are slow trips to check", () => expect(TRIPS.length).toBeGreaterThan(5));
  for (const slug of TRIPS) {
    it(`${slug}: every stay is 2 nights or more, on every route${WAITING.includes(slug) ? " (waiting for its new route)" : ""}`, async () => {
      const t = (await getTripDetail(slug)) as TripDetail;
      for (const r of t.routes) {
        const ones = staysOf(r.days).filter(([, n]) => n < 2);
        if (WAITING.includes(slug)) expect(ones.length, `${slug} is fixed: take it off WAITING`).toBeGreaterThan(0);
        else expect(ones, `${slug} ${r.variant}`).toEqual([]);
      }
    }, 60_000);
  }
});
