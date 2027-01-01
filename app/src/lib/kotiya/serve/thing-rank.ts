// Kotiya 2.0's list of things to do (switchover S5 planner, S7 Things to do).
// No server code: it also runs in the browser.
import { CHILD_UNDER, closedIn, plannable, type KThing } from "../knowledge/types";

/** What the list needs of a thing: a small copy, so the Things to do page can send it to the browser. */
export type RankThing = {
  id: string;
  /** the tiles this thing is a main thing for */
  main: string[];
  kids: boolean;
  minAge: number | null;
  effort: KThing["effort"];
  /** months (0-11) it is closed */
  closed: number[];
  popularity: number;
};
export type RankAsk = { tiles: string[]; ages: number[]; month: number | null; needs?: string[] };

/** The things that can be listed (live, planned, not a place to stay), as small copies. */
export function rankThings(things: Iterable<KThing>): RankThing[] {
  const out: RankThing[] = [];
  for (const t of things) {
    if (!plannable(t) || t.placeKind === "stay") continue;
    out.push({
      id: t.id,
      main: Object.keys(t.tags).filter((k) => t.tags[k] === "primary"),
      kids: t.kids,
      minAge: t.minAge,
      effort: t.effort,
      closed: Array.from({ length: 12 }, (_, m) => m).filter((m) => closedIn(t, m)),
      popularity: t.popularity,
    });
  }
  return out;
}

/** As kidsOk in knowledge/types.ts: fine for the youngest guest. */
const kidsFine = (t: RankThing, ages: number[]) => {
  const youngest = ages.length ? Math.min(...ages) : Infinity;
  if (t.minAge != null) return t.minAge <= youngest; // a stated minimum age wins (WP3 fix 8)
  return youngest >= CHILD_UNDER || t.kids;
};
/** Walking needs as noHardClimbs reads them: Hard is out with any need, Moderate with "easy". */
const tooHard = (t: RankThing, needs: string[]) =>
  (needs.length > 0 && t.effort === "Hard") || (needs.includes("easy") && t.effort === "Moderate");

/**
 * The list (S5, Dulan 2026-12-30): things that are main for one of the tiles (the first tile first), open in the month,
 * fine for the youngest guest and the walking needs, most popular first. With `fill` (Things to do, S7, Dulan
 * 2026-12-30) the most popular other things open in the month and fine for the group fill the list to `n`.
 */
export function pickRanked(list: RankThing[], a: RankAsk, n: number, fill = false): string[] {
  const needs = a.needs ?? [];
  const rank = (t: RankThing) => a.tiles.findIndex((tile) => t.main.includes(tile));
  const ok = list.filter(
    (t) => kidsFine(t, a.ages) && !tooHard(t, needs) && (a.month == null || !t.closed.includes(a.month)),
  );
  const byPop = (x: RankThing, y: RankThing) => y.popularity - x.popularity || x.id.localeCompare(y.id);
  const hits = ok.filter((t) => rank(t) >= 0).sort((x, y) => rank(x) - rank(y) || byPop(x, y));
  const rest = fill ? ok.filter((t) => rank(t) < 0).sort(byPop) : [];
  return [...hits, ...rest].slice(0, n).map((t) => t.id);
}
