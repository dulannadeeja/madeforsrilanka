// The order of a plan's trips: must-dos first, then the first choice, then pace; one trip per id; what a trip keeps of
// the asked stops. Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import type { Acc, Cand } from "./budget";
import { keepsAll } from "./kept";
import { mustDo } from "./must-do";
import { pace, stays } from "./pace";

export type Policy = ReturnType<typeof policy>;

/** The ordering rules of one guest's plan. Diagnostics go to `acc`. */
export function policy(p: Profile, k: Knowledge, acc: Acc) {
  // The first tile's stop (Dulan 2026-12-19, answer 2): when some trips have a night at a stop for the first tile, only
  // those. The others carry "first <tile>: …" (repair's assemble) and are shown only when no trip has one. (pace rules:
  // planner/pace.ts)
  const tile = p.surprise ? null : (p.tiles[0] ?? null);
  const noFirst = (c: Cand) => !!tile && c.it.unresolved.some((u) => u.kind === "firstTile" && u.ref === tile);
  const { thin, paceOk } = pace(p, k, tile);
  const { mustCount, mustFirst } = mustDo(p);
  // the same order for the trips at the asked nights and for the longer trips with every asked stop (WP1-14)
  const narrow = (cands: Cand[], label: string): Cand[] => paceOk(narrowFirst(mustFirst(cands), label));
  const narrowFirst = (cands: Cand[], label: string): Cand[] => {
    if (cands.some((c) => !noFirst(c) && !thin(c))) return cands.filter((c) => !noFirst(c) && !thin(c));
    if (cands.length && tile)
      acc.diagnostics.push({
        stage: "routing",
        at: `first ${tile}`,
        detail: `no trip with a stop for the first tile and a planned thing for it; planned without it${label}`,
      });
    // order: trips without the stop that plan a thing for the first tile (Beaches: a beach stop), then other trips
    // without the stop, then a thin trip, only when nothing else is left
    const serves = (c: Cand) =>
      !thin(c) &&
      (tile === "beach"
        ? !noFirst(c)
        : c.it.days.some((d) =>
            d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.tags[tile!] === "primary"),
          ));
    if (cands.some(serves)) return cands.filter(serves);
    if (cands.some((c) => !thin(c))) return cands.filter((c) => !thin(c));
    // every trip is thin: the trips without the stop (they say so) before a trip with the stop and nothing planned for
    // the tile
    if (cands.some(noFirst)) return cands.filter(noFirst);
    return cands;
  };
  // one candidate per itinerary id (the first found); when some keep every must-do and chip, only those (research §13)
  const poolOf = (cs: Cand[]): Cand[] => {
    const seen = new Set<string>();
    const one = cs.filter((c) => (seen.has(c.it.id) ? false : (seen.add(c.it.id), true)));
    const keep = one.filter((c) => keepsAll(c, k));
    return keep.length ? keep : one;
  };
  /** The trip keeps the first choice: a night at its stop and a planned thing for it. */
  const keepsFirst = (c: Cand) => !noFirst(c) && !thin(c);
  /** What the asked-stop search looks for: a trip that keeps every must-do (Q5, WP1-16) and the first choice. */
  const goal = (c: Cand) => keepsFirst(c) && mustCount(c) === p.mustDo.length;
  const missingAt = (c: Cand) => p.include.filter((s) => !stays(c, s));
  /**
   * An asked stop that can have a night: a stay stop we know, not closed in the month. An unknown or closed stop never
   * fits.
   */
  const canStay = (s: string) =>
    !!k.stops[s]?.roles.includes("stay") && !(p.month != null && k.stops[s].months[p.month]?.closed);
  // the asked stops a trip stays at
  const count = (c: Cand) => p.include.length - missingAt(c).length;
  return { tile, noFirst, thin, paceOk, mustCount, narrow, poolOf, keepsFirst, goal, stays, missingAt, canStay, count };
}
