import { FEEL_TAGS, type Feel, type Who } from "./planner";

/** What a thing needs for Kotiya's picks (Things to do page). */
export type PickThing = { id: string; feelings: string[]; months: number[] | null; kids: boolean; effort: string | null; image: string | null; isDayTrip: boolean; region: string | null };
export type PickAsk = { feel?: Feel[]; who?: Who; mon?: number };

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05), with the match engine's rules for one thing:
 * - season: a thing not running in the month is left out (months null = all year);
 * - group: families get no Hard and no not-for-kids things, slow travellers Easy only;
 * - feeling fit: first tile 1, second 0.6; no match 0.15; with no feeling every thing fits 1;
 * - a thing with a photo counts 1, without 0.7; a day trip 1, otherwise 0.9;
 * - ties keep the list order; variety: at most 2 from one region, and with no feeling one per first feeling, then the rest fill up.
 */
export function pickThings(ask: PickAsk, things: PickThing[], n = 5): PickThing[] {
  const feel = (ask.feel ?? []).slice(0, 2);
  const ok = (x: PickThing) => (ask.mon == null || !x.months || x.months.includes(ask.mon))
    && (ask.who !== "family" || (x.kids && x.effort !== "Hard")) && (ask.who !== "slow" || x.effort === "Easy");
  const fit = (x: PickThing) => {
    if (!feel.length) return 1;
    const s = feel.reduce((a, f, i) => a + (FEEL_TAGS[f].some((g) => x.feelings.includes(g)) ? (i ? 0.6 : 1) : 0), 0);
    return s || 0.15;
  };
  const scored = things.map((x, i) => ({ x, i, s: fit(x) * (x.image ? 1 : 0.7) * (x.isDayTrip ? 1 : 0.9) }))
    .filter((r) => ok(r.x)).sort((a, b) => b.s - a.s || a.i - b.i);
  const out: PickThing[] = [], perRegion = new Map<string, number>(), firstFeel = new Set<string>();
  for (const { x } of scored) {
    if (out.length === n) break;
    const r = x.region ?? "", f = x.feelings[0] ?? "";
    if ((perRegion.get(r) ?? 0) >= 2 || (!feel.length && firstFeel.has(f))) continue;
    out.push(x); perRegion.set(r, (perRegion.get(r) ?? 0) + 1); firstFeel.add(f);
  }
  for (const { x } of scored) { if (out.length === n) break; if (!out.includes(x)) out.push(x); }
  return out;
}
