// The options beside Best match: the first-choice trip, the "most places" trip and the longer trip, never more than 3
// (WP1-14, WP1-16; Dulan 2026-12-28, "Drop Slower pace", "Drop 'most places'"). Split out of plan.ts (Phase B,
// 2026-12-29; no change).
import type { PlanOption, Reason } from "../explain/explain";
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { hasFirstTileStop } from "../validate/rules";
import type { Acc, Cand } from "./budget";
import { mustKept } from "./kept";
import type { Policy } from "./policy";
import { join, names as stopNames } from "./words";

/** Options are shown in this order of roles. */
export const ROLE_ORDER = { best: 0, slower: 1, alternative: 2 } as const;

export type Shown = {
  options: PlanOption[];
  byId: Map<string, Cand>;
  option: (role: PlanOption["role"], c: Cand) => PlanOption;
  first: Cand | null;
  lacks: string[];
  firstChoice: Cand | null;
  mustLost: string;
  found: Cand[];
  lc: Cand | null;
};

/** Adds the other options to `s.options` (and `s.byId`); `shown`: the longer trip when it is shown. */
export function addOptions(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  s: Shown,
): { options: PlanOption[]; shown: Cand | null } {
  const { tile, noFirst, poolOf, count, stays, keepsFirst } = pol;
  const { byId, option, first, lacks, firstChoice, mustLost, found, lc } = s;
  let { options } = s;
  const names = (ss: string[]) => stopNames(ss, k);
  // The "most places" trip: at the asked nights, more asked stops than Best match (Dulan 2026-12-28, "First interest
  // wins": another option keeps as many asked stops as fit); the best score among them. When Best match says the first
  // tile's stop does not fit, no trip with that stop at the same nights is shown (the line stays true).
  const most =
    first && lacks.length
      ? (poolOf(found)
          .filter(
            (c) =>
              count(c) > count(first) &&
              c.it.totalNights === first.it.totalNights &&
              !(tile && noFirst(first) && hasFirstTileStop(c.it.stays, k, tile)),
          )
          .sort((x, y) => count(y) - count(x) || y.score.total - x.score.total || (x.it.id < y.it.id ? -1 : 1))[0] ??
        null)
      : null;
  // the longer trip only when it stays at an asked stop that no trip shown at the asked nights has Dulan 2026-12-28
  // ("Drop 'most places'"): when the first-choice trip is shown (a must-do clashes with the first choice) and a longer
  // trip has asked stops Best match lacks, the 3 trips are Best match, the first-choice trip and the longer trip: the
  // "most places" trip is dropped in this case only. Never more than 3 trips.
  const dropMost = !!firstChoice && !!most && !!lc && lacks.some((s) => stays(lc, s));
  if (dropMost)
    acc.diagnostics.push({
      stage: "routing",
      at: `include ${p.include.join(",")}`,
      detail:
        "the first-choice trip and the longer trip are shown; the trip with the most asked stops is not (Dulan 2026-12-28)",
    });
  const shown = lc && lacks.some((s) => stays(lc, s) && !(most && !dropMost && stays(most, s))) ? lc : null;
  // The options (Dulan 2026-12-28, "Drop Slower pace"): Best match, then the "most places" trip, then the longer trip,
  // in the Alternative's place; Slower pace keeps its place only while one is free.
  const extra: PlanOption[] = [];
  if (firstChoice && !options.some((o) => o.itinerary.id === firstChoice!.it.id)) {
    byId.set(firstChoice.it.id, firstChoice);
    extra.push({
      ...option("alternative", firstChoice),
      keeps: { key: "keepsFirstChoice", params: { tile: k.tags[tile!]?.name ?? tile!, things: mustLost } },
    });
  }
  if (
    most &&
    !dropMost &&
    !options.some((o) => o.itinerary.id === most.it.id) &&
    !extra.some((x) => x.itinerary.id === most.it.id)
  ) {
    byId.set(most.it.id, most);
    extra.push({
      ...option("alternative", most),
      keeps: { key: "keepsAskedStops", params: { stops: names(lacks.filter((s) => stays(most, s))) } },
    });
  }
  if (shown && p.nights != null && !extra.some((x) => x.itinerary.id === shown.it.id)) {
    byId.set(shown.it.id, shown);
    const params = {
      nights: shown.it.totalNights,
      extra: shown.it.totalNights - p.nights,
      stops: names(lacks.filter((s) => stays(shown, s))),
    };
    // without the first interest only when no longer trip keeps it, and then it says so (WP1-14 review 3) it says what
    // it lacks: a must-do Best match keeps (longerForStopNoMust), the first choice (longerForStopNoFirst), also when
    // Best match lacks the first choice (WP1-16 review M2)
    const lostMust = first
      ? p.mustDo.filter((m) => mustKept(first.it, m) && !mustKept(shown.it, m)).map((m) => k.things[m]?.name ?? m)
      : [];
    const noFirst1 = !!tile && !keepsFirst(shown);
    const tname = tile ? (k.tags[tile]?.name ?? tile) : "";
    const lkey: Reason = lostMust.length
      ? noFirst1 && tile
        ? { key: "longerForStopNoMustFirst", params: { ...params, things: join(lostMust), tile: tname } }
        : { key: "longerForStopNoMust", params: { ...params, things: join(lostMust) } }
      : noFirst1 && tile
        ? { key: "longerForStopNoFirst", params: { ...params, tile: tname } }
        : { key: "longerForStop", params };
    extra.push({ ...option("alternative", shown), longer: lkey });
  }
  if (extra.length) {
    const rest = options.filter((o) => o.role === "slower" && !extra.some((x) => x.itinerary.id === o.itinerary.id));
    options = [options[0], ...rest.slice(0, Math.max(0, 2 - extra.length)), ...extra.slice(0, 2)].sort(
      (x, y) => ROLE_ORDER[x.role] - ROLE_ORDER[y.role],
    );
  }
  return { options, shown };
}
