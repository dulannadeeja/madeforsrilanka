// "Show both as options" (Dulan 2026-12-19, WP0 question 2; WP1-16, defect T1): the first-choice trip next to a Best
// match that keeps a must-do in its place. Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { pickThree } from "../rank/pick";
import { spent, type Acc, type Cand } from "./budget";
import { mustKept } from "./kept";
import type { Policy } from "./policy";
import { attempt } from "./search";
import { join } from "./words";

/**
 * Best match keeps the must-do; when it does not keep the first choice because of a must-do, another option keeps the
 * first choice: the best trip at Best match's nights that keeps it (in the usual order), shown with what it leaves out
 * ("keepsFirstChoice"). Best match says the first choice is in another option (firstTileOtherTrip; its typed record
 * otherOption). `mustLost`: the must-dos Best match keeps that the first-choice option leaves out, by name.
 */
export function showBoth(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  cands: Cand[],
  first: Cand | null,
): { firstChoice: Cand | null; mustLost: string } {
  const { tile, keepsFirst, poolOf, paceOk, mustCount, stays } = pol;
  let firstChoice: Cand | null = null;
  if (first && tile && p.mustDo.length && !keepsFirst(first)) {
    const cs = poolOf(
      paceOk(
        cands.filter(
          (c) => keepsFirst(c) && c.it.totalNights === first.it.totalNights && mustCount(c) < mustCount(first),
        ),
      ),
    );
    const pick = (cs: Cand[]) => {
      const x = pickThree(cs.map((c) => ({ it: c.it, route: c.route, score: c.score })))[0];
      return x ? cs.find((c) => c.it.id === x.it.id)! : null;
    };
    firstChoice = pick(cs);
    // none among the trips found: Best match's nights are searched again with routes that need no must-do stop, first
    // with the asked stops Best match keeps, then without asked stops (WP1-16 review I1: "show both" needs the
    // first-choice trip when one fits)
    const n0 = first.it.totalNights;
    for (const keep of [p.include.filter((s) => stays(first, s)), []]) {
      if (firstChoice || spent(acc)) break;
      const got = attempt({ ...p, include: keep }, n0, k, acc, undefined, true);
      firstChoice = pick(
        poolOf(paceOk(got.filter((c) => keepsFirst(c) && c.it.totalNights === n0 && mustCount(c) < mustCount(first)))),
      );
      if (!keep.length) break;
    }
  }
  const mustLost =
    firstChoice && first
      ? join(
          p.mustDo
            .filter((m) => mustKept(first.it, m) && !mustKept(firstChoice!.it, m))
            .map((m) => k.things[m]?.name ?? m),
        )
      : "";
  return { firstChoice, mustLost };
}
