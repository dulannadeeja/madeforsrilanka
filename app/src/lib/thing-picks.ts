import { inSeason } from "./calendar";
import { FEEL_TAGS, type Feel, type Who } from "./planner";

/** What a thing needs for Kotiya's picks (Things to do page). */
export type PickThing = { id: string; feelings: string[]; months: number[] | null; kids: boolean; effort: string | null; image: string | null; region: string | null; popularity: number; peakMonths?: number[] | null };
/** Long boat trips on open sea (3–6 h, often choppy): family guides say older children only, so families see them after other matches (Dulan, 2026-12-05). */
export const FAMILY_LATER = ["whales", "trinco-whales"];
export type PickAsk = { feel?: Feel[]; who?: Who; mon?: number; noClimb?: boolean };

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05): match first, then the most popular.
 * - leave out a thing not running in the month (months null = all year), and for families Hard or not-for-kids things,
 *   for slow travellers anything but Easy;
 * - monsoon (Dulan, 2026-12-05): beach and sea things on the south and west coast are left out May–Sep, on the east coast Nov–Mar,
 *   unless those are its best months (e.g. kitesurfing in the windy season);
 * - families: long whale-watching boat trips come after the other matches (FAMILY_LATER);
 * - a thing's first feeling is its main one: for each feeling, things with it as the main one come first, then those with it as an extra;
 * - with 2 feelings: first the things matching both, then turns: first feeling, second, first… so both always show; then the rest;
 * - inside each step the most popular first: popularity 0–100 from research, +10 in its best months; a tie goes to the one with a photo, then list order;
 * - 2 "only now" slots (Dulan, 2026-12-05): with a month, up to 2 of the 5 go to the most popular matching things with a short season
 *   (it runs only 6 months or less) that includes the month, e.g. the Perahera in August; the rest stay most popular;
 * - no region limit: the most popular matches, even all from one region (Dulan, 2026-12-05); then things that don't match.
 */
export function pickThings(ask: PickAsk, things: PickThing[], n = 5): PickThing[] {
  const feel = (ask.feel ?? []).slice(0, 2);
  const ok = (x: PickThing) => (ask.mon == null || !x.months || x.months.includes(ask.mon))
    && (ask.who !== "family" || (x.kids && x.effort !== "Hard")) && (ask.who !== "slow" || x.effort === "Easy") && (!ask.noClimb || x.effort !== "Hard");
  const monsoon = (x: PickThing) => ask.mon != null && x.feelings.includes("beach") && !x.peakMonths?.includes(ask.mon)
    && ((["south", "west"].includes(x.region ?? "") && inSeason("south-west-monsoon", ask.mon)) || (x.region === "east" && inSeason("east-monsoon", ask.mon)));
  const has = (x: PickThing, f: Feel) => FEEL_TAGS[f].some((g) => x.feelings.includes(g));
  const main = (x: PickThing, f: Feel) => FEEL_TAGS[f].includes(x.feelings[0]);
  const pop = (x: PickThing) => x.popularity + (ask.mon != null && x.peakMonths?.includes(ask.mon) ? 10 : 0);
  const later = (x: PickThing) => Number(ask.who === "family" && FAMILY_LATER.includes(x.id));
  const ranked = things.map((x, i) => ({ x, i })).filter((r) => ok(r.x) && !monsoon(r.x))
    .sort((a, b) => later(a.x) - later(b.x) || pop(b.x) - pop(a.x) || Number(!!b.x.image) - Number(!!a.x.image) || a.i - b.i).map((r) => r.x);
  const mainFirst = (L: PickThing[], f: Feel) => [...L.filter((x) => main(x, f)), ...L.filter((x) => !main(x, f))];
  // Famous first, then special (Dulan, 2026-12-06): "both interests" and "only now" need popularity 30 or more.
  const strong = (x: PickThing) => x.popularity >= 30;
  const both = feel.length === 2 ? mainFirst(ranked.filter((x) => has(x, feel[0]) && has(x, feel[1]) && strong(x)), feel[0]) : [];
  const only = feel.map((f) => mainFirst(ranked.filter((x) => has(x, f) && !both.includes(x)), f));
  const matches = [...both];
  for (let k = 0; only.some((l) => k < l.length); k++) for (const l of only) if (k < l.length && !matches.includes(l[k])) matches.push(l[k]);
  const rest = ranked.filter((x) => !matches.includes(x));
  const seq = [...matches, ...rest], m = ask.mon;
  // The 2 most popular matching things always come first, main interest first (ranked is already in popularity order).
  // 1 interest: its 2 most popular (main interest first, 2026-12-05); 2 interests: the most popular of each; none: the 2 most popular.
  const bestOf = (f: Feel, not: PickThing[] = []) => mainFirst(ranked.filter((x) => has(x, f) && !not.includes(x)), f);
  const top = !feel.length ? ranked.slice(0, 2) : feel.length === 1 ? bestOf(feel[0]).slice(0, 2)
    : (() => { const a = bestOf(feel[0]).slice(0, 1); return [...a, ...bestOf(feel[1], a).slice(0, 1)]; })();
  const short = (x: PickThing) => m != null && !!x.months && x.months.length <= 6 && x.months.includes(m) && strong(x);
  const now = seq.filter((x) => !top.includes(x) && short(x) && (!feel.length || matches.includes(x))).slice(0, 2);
  const others = seq.filter((x) => !top.includes(x) && !now.includes(x)).slice(0, Math.max(0, n - top.length - now.length));
  const chosen = new Set([...now, ...others]);
  return [...top, ...seq.filter((x) => chosen.has(x))].slice(0, n);
}
