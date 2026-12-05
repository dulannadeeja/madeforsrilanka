import { FEEL_TAGS, type Feel, type Who } from "./planner";

/** What a thing needs for Kotiya's picks (Things to do page). */
export type PickThing = { id: string; feelings: string[]; months: number[] | null; kids: boolean; effort: string | null; image: string | null; region: string | null; popularity: number };
export type PickAsk = { feel?: Feel[]; who?: Who; mon?: number };

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05): match first, then the most popular.
 * - leave out a thing not running in the month (months null = all year), and for families Hard or not-for-kids things,
 *   for slow travellers anything but Easy;
 * - then things matching the first feeling, most popular first; then the second feeling; then the most popular of the rest;
 * - popularity 0–100 comes from research (travel-guide lists, Wikipedia views, review counts); a tie goes to the one with a photo, then list order;
 * - variety: at most 2 from one region, unless there are not enough others to make 5.
 */
export function pickThings(ask: PickAsk, things: PickThing[], n = 5): PickThing[] {
  const feel = (ask.feel ?? []).slice(0, 2);
  const ok = (x: PickThing) => (ask.mon == null || !x.months || x.months.includes(ask.mon))
    && (ask.who !== "family" || (x.kids && x.effort !== "Hard")) && (ask.who !== "slow" || x.effort === "Easy");
  const tier = (x: PickThing) => { const i = feel.findIndex((f) => FEEL_TAGS[f].some((g) => x.feelings.includes(g))); return i < 0 ? feel.length : i; };
  const sorted = things.map((x, i) => ({ x, i, t: tier(x) })).filter((r) => ok(r.x))
    .sort((a, b) => a.t - b.t || b.x.popularity - a.x.popularity || Number(!!b.x.image) - Number(!!a.x.image) || a.i - b.i).map((r) => r.x);
  const out: PickThing[] = [], perRegion = new Map<string, number>();
  for (const x of sorted) {
    if (out.length === n) break;
    const r = x.region ?? "";
    if ((perRegion.get(r) ?? 0) >= 2) continue;
    out.push(x); perRegion.set(r, (perRegion.get(r) ?? 0) + 1);
  }
  for (const x of sorted) { if (out.length === n) break; if (!out.includes(x)) out.push(x); }
  return out;
}
