// Best match's guest lines (conflicts) and the result's status. Split out of plan.ts (Phase B, 2026-12-29; no change).
import { MONTHS, chipName, type PlanOption, type PlanResult, type Reason } from "../explain/explain";
import { plannable, type Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import type { Cand } from "./budget";
import { TILE_KEY, chipKept, keepsAll, mustKept, mustKey, planned, swapKey, tileMisses } from "./kept";
import type { Policy } from "./policy";
import { join } from "./words";

export type LineInputs = {
  options: PlanOption[];
  byId: Map<string, Cand>;
  found: Cand[];
  shown: Cand | null;
  firstChoice: Cand | null;
  mustLost: string;
  needs: (s: string) => boolean;
};

/** Best match's lines, from the options as they ship, and the status. */
export function linesAndStatus(
  p: Profile,
  k: Knowledge,
  pol: Policy,
  inputs: LineInputs,
): { best: Cand | null; conflicts: Reason[]; status: PlanResult["status"] } {
  const { options, byId } = inputs;
  const best = options.length ? byId.get(options[0].itinerary.id)! : null;
  const conflicts: Reason[] = [];
  if (best) {
    conflicts.push(...mustDoLines(p, k, best), ...chipLines(p, k, best));
    conflicts.push(...stopLines(p, k, pol, inputs, best), ...tileLines(p, k, pol, inputs, best));
    if (p.month == null) conflicts.push({ key: "provisionalMonth", params: {} });
  }
  return { best, conflicts, status: statusOf(p, k, pol, inputs, best) };
}

/** A line for each must-do Best match does not plan as asked. */
function mustDoLines(p: Profile, k: Knowledge, best: Cand): Reason[] {
  const conflicts: Reason[] = [];
  for (const m of p.mustDo) {
    // the guest sees its name; a thing we do not know has only its id (Dulan 2026-12-19, answer 4)
    const thing = k.things[m]?.name ?? m;
    if (planned(best.it).includes(m)) continue;
    // done as its stand-in: the guest is told, with the true cause (gate review I2; wording: builder, to confirm with
    // Dulan)
    const swap = best.it.substitutions.find(
      (x) => x.kind === "mustDo" && x.ref === m && planned(best.it).includes(x.replacedBy),
    );
    if (swap) {
      conflicts.push({
        key: swapKey(swap.reason),
        params: { thing, other: k.things[swap.replacedBy]?.name ?? swap.replacedBy },
      });
      continue;
    }
    // a thing we do not plan is "no longer offered", not "does not fit" (final review M2); else the line names the
    // typed reason
    const offered = !!k.things[m] && plannable(k.things[m]);
    const u = best.it.unresolved.find((x) => x.kind === "mustDo" && x.ref === m);
    const key = !offered ? "mustDoNotOffered" : mustKey(u, k.things[m], p.exclude);
    conflicts.push(
      u?.reason === "alreadyIn" && u.other
        ? { key, params: { thing, other: k.things[u.other]?.name ?? u.other } }
        : { key, params: { thing } },
    );
  }
  return conflicts;
}

/** A line for each chip Best match does not keep. */
function chipLines(p: Profile, k: Knowledge, best: Cand): Reason[] {
  const conflicts: Reason[] = [];
  for (const c of p.chips) {
    if (!chipKept(best.it, c, k)) {
      const chip = chipName(c.slice("chip-".length), k);
      // no month known: the line names none (WP1-12 review)
      conflicts.push(
        p.month != null
          ? { key: "chipMissing", params: { chip, month: MONTHS[p.month] } }
          : { key: "chipMissingNoMonth", params: { chip } },
      );
    }
  }
  return conflicts;
}

/** A line for each asked stop Best match does not stay at, with its cause. */
function stopLines(p: Profile, k: Knowledge, pol: Policy, inputs: LineInputs, best: Cand): Reason[] {
  const { tile, mustCount, keepsFirst, stays, missingAt } = pol;
  const { options, found, shown, needs } = inputs;
  /**
   * needsNights in a guest line only while the longer trip is still shown (a dropped one is not; reviewer M1, M4):
   * `options` are the options as they ship, after the final check.
   */
  const needsShown = (x: string) => needs(x) && options.some((o) => o.itinerary.id === shown!.it.id);
  const conflicts: Reason[] = [];
  const mustNames = join(p.mustDo.filter((m) => mustKept(best.it, m)).map((m) => k.things[m]?.name ?? m));
  const mustBlocks = (s: string) =>
    mustCount(best) > 0 &&
    found.some((c) => stays(c, s) && c.it.totalNights === best.it.totalNights && mustCount(c) < mustCount(best));
  // the first choice is what blocks it only when a checked trip at Best match's nights stays there without the first
  // choice (audit C re-review: else the line names no cause, "another option has a stay there")
  const firstBlocks = (s: string) =>
    !!tile &&
    keepsFirst(best) &&
    found.some((c) => stays(c, s) && c.it.totalNights === best.it.totalNights && !keepsFirst(c));
  // from Best match's own stays (target T2: a stop that is in the trip is never said to be missing)
  for (const s of missingAt(best)) {
    const stop = k.stops[s]?.name ?? s;
    conflicts.push(
      needsShown(s)
        ? { key: "includeNeedsNights", params: { stop, asked: p.nights!, nights: shown!.it.totalNights } }
        : // the must-do is what blocks it: a trip at Best match's nights stays there with fewer must-dos
          // ("Must-do wins", WP1-16 review)
          options.some((o) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0))
          ? mustBlocks(s)
            ? { key: "includeOtherTripMust", params: { stop, things: mustNames } }
            : firstBlocks(s)
              ? { key: "includeOtherTrip", params: { stop } }
              : { key: "includeOtherOptionStay", params: { stop } }
          : best.it.unresolved.some((u) => u.kind === "include" && u.ref === s && u.reason === "notChecked")
            ? { key: "includeNotChecked", params: { stop } }
            : { key: "includeMissing", params: { stop } },
    );
  }
  return conflicts;
}

/** The first tile's line and a line for each other picked tile Best match does not serve. */
function tileLines(p: Profile, k: Knowledge, pol: Policy, inputs: LineInputs, best: Cand): Reason[] {
  const { tile, noFirst } = pol;
  const { options, firstChoice, mustLost } = inputs;
  const conflicts: Reason[] = [];
  // the first choice is in another option (WP1-16): said once, in place of the first tile's own line
  const shownFirst = !!firstChoice && options.some((o) => o.itinerary.id === firstChoice!.it.id);
  if (tile && shownFirst)
    conflicts.push({ key: "firstTileOtherTrip", params: { tile: k.tags[tile]?.name ?? tile, things: mustLost } });
  // Best match's own record says another option has a stop for it: the line says so, not "no trip … fits" (WP1-16
  // review)
  else if (tile && noFirst(best)) {
    // the line follows Best match's own record: another option has it; a trip with it was dropped by the final check
    // (audit B review, minor 3); the search was cut (audit C); else no trip fits
    const r = best.it.unresolved.find((u) => u.kind === "firstTile" && u.ref === tile)?.reason;
    const key =
      r === "otherOption"
        ? "firstTileOtherOption"
        : r === "notWithOthers"
          ? "firstTileNotThisTrip"
          : r === "notChecked"
            ? "firstTileNotChecked"
            : "firstTileMissing";
    conflicts.push({ key, params: { tile: k.tags[tile]?.name ?? tile } });
  }
  // every other tile the guest picked that Best match does not serve, with its typed reason (WP1-12, tourism panel
  // F-16/F-17); the first tile's missing stop is already said by firstTileMissing
  for (const u of tileMisses(best)) {
    if (u.ref === tile && (noFirst(best) || shownFirst)) continue;
    // no month in these lines: "noneNear" may come from the month, the children's ages or walking (WP1-12 review)
    conflicts.push({ key: TILE_KEY[u.reason] ?? "tileNoFit", params: { tile: k.tags[u.ref]?.name ?? u.ref } });
  }
  return conflicts;
}

/** The result's status, from the options as they ship. */
function statusOf(p: Profile, k: Knowledge, pol: Policy, inputs: LineInputs, best: Cand | null): PlanResult["status"] {
  const { noFirst, missingAt } = pol;
  const { options, byId } = inputs;
  const target = p.nights ?? best?.it.totalNights ?? null;
  const whole = options
    .map((o) => byId.get(o.itinerary.id)!)
    .filter((c) => c.it.totalNights === target && keepsAll(c, k));
  return !options.length
    ? "needs-assistance"
    : // a picked tile Best match does not serve costs "exact" (WP1-12, F-17; builder, to confirm with Dulan)
      (best != null && missingAt(best).length > 0) || (best != null && (noFirst(best) || tileMisses(best).length > 0))
      ? "alternatives"
      : whole.some((c) => !c.it.provisional.length)
        ? "exact"
        : whole.length
          ? "provisional"
          : "alternatives";
}
