// What a trip keeps of the guest's asks: must-dos, chips, tiles, and the guest line of a must-do it leaves out. Split
// out of plan.ts (Phase B, 2026-12-29; no change).
import type { Knowledge, KThing } from "../knowledge/types";
import type { Itinerary, Unresolved } from "../types";
import type { Cand } from "./budget";

export const planned = (it: Itinerary) =>
  it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));
/**
 * A must-do is kept only by a real planned occurrence: itself, or its typed stand-in that is in the days (WP1-05, audit
 * A04). Every candidate here passed the checker, which tests the substitution's reason and alternative.
 */
export const mustKept = (it: Itinerary, m: string) => {
  const ids = planned(it);
  return ids.includes(m) || it.substitutions.some((s) => s.ref === m && ids.includes(s.replacedBy));
};
/**
 * The line of a must-do done as its stand-in, by the swap's reason (gate review I2; re-review: "no open day fits" is
 * not "closed").
 */
export const swapKey = (r: string) =>
  r === "closed" ? "mustDoSwapped" : r === "noOpenDay" ? "mustDoSwappedNoDay" : "mustDoSwappedGroup";
/**
 * The guest line of a must-do Best match leaves out, by its typed record (gate review I2, M5; wording: builder, to
 * confirm with Dulan): "does not fit" only for a true noFit; a stand-in that was tried for a closed must-do (`via`)
 * says the must-do is closed.
 */
export function mustKey(u: Unresolved | undefined, t: KThing | undefined, exclude: readonly string[]): string {
  if (!u) return "mustDoMissing";
  if (u.via != null || u.reason === "closed") return "mustDoClosed";
  if (u.reason === "age" || u.reason === "kids") return "mustDoKids";
  if (u.reason === "tooHard") return "mustDoTooHard";
  if (u.reason === "alreadyIn" && u.other) return "mustDoAlreadyIn";
  if (u.reason === "notOffered") return "mustDoNotOffered";
  return u.reason === "noFit" && t && onlyAt(t, exclude) ? "mustDoExcluded" : "mustDoMissing";
}
/** Every stop the thing is listed at is one the guest asked us to skip. */
export const onlyAt = (t: KThing, exclude: readonly string[]) => {
  const at = [t.stop, t.driveStop, ...Object.keys(t.drives)].filter((x): x is string => !!x);
  return at.length > 0 && at.every((x) => exclude.includes(x));
};
/** A ticked chip ("chip-surf") is kept when one of its things is in the days. */
export const chipKept = (it: Itinerary, c: string, k: Knowledge) =>
  planned(it).some((id) => `chip-${k.things[id]?.chip}` === c);
/**
 * The tiles the guest picked that the trip does not serve, as their typed records (WP1-12), in the guest's tile order.
 */
export const tileMisses = (c: Cand) =>
  c.p.tiles.flatMap((t) => c.it.unresolved.filter((u) => u.kind === "tile" && u.ref === t));
/** The guest text of each tile reason, under Kotiya2.reason in messages/en.json. */
export const TILE_KEY: Partial<Record<Unresolved["reason"], string>> = {
  noStop: "tileNoStop",
  noneNear: "tileNoneNear",
  noFit: "tileNoFit",
};
/** Every mandatory thing the guest asked for (must-dos, ticked chips) is in the trip. */
export const keepsAll = (c: Cand, k: Knowledge) =>
  c.p.mustDo.every((m) => mustKept(c.it, m)) && c.p.chips.every((ch) => chipKept(c.it, ch, k));
