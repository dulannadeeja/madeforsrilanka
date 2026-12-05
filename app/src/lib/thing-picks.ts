import { FEEL_TAGS, type Feel, type Who } from "./planner";

/** What a thing needs for Kotiya's picks (Things to do page). */
export type PickThing = { id: string; feelings: string[]; months: number[] | null; kids: boolean; effort: string | null; image: string | null; region: string | null; popularity: number; peakMonths?: number[] | null };
export type PickAsk = { feel?: Feel[]; who?: Who; mon?: number };

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05): match first, then the most popular.
 * - leave out a thing not running in the month (months null = all year), and for families Hard or not-for-kids things,
 *   for slow travellers anything but Easy;
 * - a thing's first feeling is its main one: for each feeling, things with it as the main one come first, then those with it as an extra;
 * - with 2 feelings: first the things matching both, then turns: first feeling, second, first… so both always show; then the rest;
 * - inside each step the most popular first: popularity 0–100 from research, +10 in its best months; a tie goes to the one with a photo, then list order;
 * - variety: at most 2 from one region among the matches, then more matches, and only then things that don't match.
 */
export function pickThings(ask: PickAsk, things: PickThing[], n = 5): PickThing[] {
  const feel = (ask.feel ?? []).slice(0, 2);
  const ok = (x: PickThing) => (ask.mon == null || !x.months || x.months.includes(ask.mon))
    && (ask.who !== "family" || (x.kids && x.effort !== "Hard")) && (ask.who !== "slow" || x.effort === "Easy");
  const has = (x: PickThing, f: Feel) => FEEL_TAGS[f].some((g) => x.feelings.includes(g));
  const main = (x: PickThing, f: Feel) => FEEL_TAGS[f].includes(x.feelings[0]);
  const pop = (x: PickThing) => x.popularity + (ask.mon != null && x.peakMonths?.includes(ask.mon) ? 10 : 0);
  const ranked = things.map((x, i) => ({ x, i })).filter((r) => ok(r.x))
    .sort((a, b) => pop(b.x) - pop(a.x) || Number(!!b.x.image) - Number(!!a.x.image) || a.i - b.i).map((r) => r.x);
  const mainFirst = (L: PickThing[], f: Feel) => [...L.filter((x) => main(x, f)), ...L.filter((x) => !main(x, f))];
  const both = feel.length === 2 ? mainFirst(ranked.filter((x) => has(x, feel[0]) && has(x, feel[1])), feel[0]) : [];
  const only = feel.map((f) => mainFirst(ranked.filter((x) => has(x, f) && !both.includes(x)), f));
  const matches = [...both];
  for (let k = 0; only.some((l) => k < l.length); k++) for (const l of only) if (k < l.length) matches.push(l[k]);
  const rest = ranked.filter((x) => !matches.includes(x));
  const out: PickThing[] = [], perRegion = new Map<string, number>();
  const take = (L: PickThing[], cap: boolean) => {
    for (const x of L) {
      if (out.length === n) return;
      const r = x.region ?? "";
      if (out.includes(x) || (cap && (perRegion.get(r) ?? 0) >= 2)) continue;
      out.push(x); perRegion.set(r, (perRegion.get(r) ?? 0) + 1);
    }
  };
  take(matches, true); take(matches, false); take(rest, true); take(rest, false);
  return out;
}
