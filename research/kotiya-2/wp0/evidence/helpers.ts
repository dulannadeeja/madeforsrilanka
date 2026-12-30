// WP0 scratch helpers (QA reproduction of the historical audit). Not production code.
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import type { Answers } from "@/lib/kotiya/profile/profile";

let cache: Promise<Knowledge> | null = null;
export const knowledge = () => (cache ??= getDb().then((db) => loadKnowledge(db)));

export const base = (over: Partial<Answers> = {}): Answers => ({
  who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...over,
});

import type { KThing } from "@/lib/kotiya/knowledge/types";
import type { Itinerary } from "@/lib/kotiya/types";
/** Month (0-11) of day n of a trip that starts on ISO date `start` (day 1 = arrival). */
export const monthOfDay = (start: string, n: number) => {
  const d = new Date(start + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n - 1);
  return d.getUTCMonth();
};
export const isoOfDay = (start: string, n: number) => {
  const d = new Date(start + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n - 1);
  return d.toISOString().slice(0, 10);
};
export const closedIn = (t: KThing, m: number) => (Object.keys(t.monthScores).length ? !!t.monthScores[m]?.closed : t.months != null && !t.months.includes(m));
/** Things planned on a day whose own calendar month is closed for them. */
export function closedByDate(it: Itinerary, k: import("@/lib/kotiya/knowledge/types").Knowledge) {
  const out: string[] = [];
  if (!it.start) return out;
  for (const d of it.days) for (const i of d.items) {
    const t = k.things[i.thing];
    if (t && closedIn(t, monthOfDay(it.start, d.n))) out.push(`day ${d.n} (${isoOfDay(it.start, d.n)}) ${i.thing}`);
  }
  return out;
}
/** A deep copy of an itinerary. */
export const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export const WHO: [import("@/lib/planner").Who, number[]][] = [["couple", [35, 33]], ["family", [40, 38, 10, 7]], ["slow", [68, 66]], ["friends", [28, 29, 30]], ["honeymoon", [30, 29]], ["solo", [30]]];
export const TILES = [["hist"], ["wild"], ["beach"], ["tea"], ["adv"], ["loc"], ["ayur"], ["coastal"], ["hist", "wild", "beach"], ["tea", "adv"], ["wild", "beach"], []];
/** A fixed, deterministic grid of answers (no random). */
export function grid(n = 200): Answers[] {
  const out: Answers[] = [];
  const nights = [3, 5, 7, 8, 10, 12, 14, 18, 21];
  let i = 0;
  for (const m of [0, 2, 4, 6, 7, 8, 10, 11]) for (const t of TILES) for (const [who, ages] of WHO) {
    out.push({ who, ages, tiles: t, nights: nights[i % nights.length], month: m, start: null });
    i++;
  }
  // spread evenly
  const step = Math.max(1, Math.floor(out.length / n));
  return out.filter((_, j) => j % step === 0).slice(0, n);
}
