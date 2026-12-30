// Must-do policy: the trips that keep the most must-dos come first ("Must-do wins"; WP1-16, audit D). Split out of
// plan.ts (Phase B, 2026-12-29; no change).
import type { Profile } from "../profile/profile";
import type { Cand } from "./budget";
import { mustKept, planned } from "./kept";

/** The must-do rules of one guest. */
export function mustDo(p: Profile) {
  // The must-dos come before the first choice (Dulan 2026-12-19, WP0 question 2, "Show both as options"; WP1-16, defect
  // T1): when some trips keep more of the guest's must-dos than others, only those go on to the first-choice order
  // below, so Best match keeps the must-do; another option keeps the first choice (firstChoice, below). The must-dos
  // are counted by name (a typed stand-in counts, as in mustKept). Ticked chips keep their place after the first choice
  // (poolOf).
  const mustCount = (c: Cand) => p.mustDo.filter((m) => mustKept(c.it, m)).length;
  /** The must-dos planned as themselves (not as an open alternative). */
  const mustOwn = (c: Cand) => {
    const ids = planned(c.it);
    return p.mustDo.filter((m) => ids.includes(m)).length;
  };
  // the trips that keep the most must-dos; among them, those that plan the most must-dos as themselves: a must-do
  // closed on some days is planned on an open day first, its open alternative only when no trip has an open day for it
  // (audit D, Dulan 2026-12-28, "Plan Yala on open day"; builder reading for the choice between trips, to confirm with
  // Dulan)
  const mustFirst = (cs: Cand[]): Cand[] => {
    const top = Math.max(0, ...cs.map(mustCount));
    const most = top ? cs.filter((c) => mustCount(c) === top) : cs;
    const own = Math.max(0, ...most.map(mustOwn));
    return own ? most.filter((c) => mustOwn(c) === own) : most;
  };
  return { mustCount, mustFirst };
}
