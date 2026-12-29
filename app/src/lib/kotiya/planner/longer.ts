// The longer trip with the asked stops Best match lacks (Dulan 2026-12-19, "Offer a longer option"; "Up to 2 × nights",
// Dulan 2026-12-28; WP1-14). Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { pickThree } from "../rank/pick";
import { SOFT } from "../rules/soft";
import type { Reason } from "../explain/explain";
import { cutAt, limit, over, spent, type Acc, type Cand } from "./budget";
import type { Asked } from "./asked";
import type { Policy } from "./policy";
import { MAX_NIGHTS, attempt, subsets } from "./search";

/**
 * `lc`: the longer trip (null: none); `needsMore`: an asked stop that does not fit at the asked nights (tried alone,
 * proven).
 */
export function longerTrip(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  st: Asked,
  first: Cand | null,
  closest: Reason | null,
  lacks: string[],
): { lc: Cand | null; needsMore: (s: string) => boolean } {
  const { canStay } = pol;
  const { fitsAsked, aloneRan, triedAlone } = st;
  // Does a stop Best match lacks fit at the asked nights at all? Each one not yet known is tried alone, so "needs more
  // nights" is said only of a stop that does not fit at the asked nights (WP1-14 review 2), and "no trip fits" only of
  // a stop tried alone in a search that was not cut (audit C); a stop the budget did not reach is "not checked".
  const lackKnown = lacks.filter(canStay);
  if (first && st.askedRan) {
    for (const s of lackKnown) if (!fitsAsked.has(s) && !aloneRan.has(s) && !spent(acc)) st.tryAlone([s]);
  }
  const needsMore = (s: string) => p.nights != null && triedAlone.has(s) && !fitsAsked.has(s);

  const longer =
    first && p.nights != null && !closest && lackKnown.length
      ? searchLonger(p, k, acc, pol, first, lackKnown, needsMore)
      : [];
  return { lc: pickLonger(pol, longer), needsMore };
}

/**
 * The longer trip (Dulan 2026-12-19, "Offer a longer option": "another option adds the nights the stop needs"; the
 * cap "Up to 2 × nights", Dulan 2026-12-28): Best match's trip plus the asked stops it lacks, at the fewest extra
 * nights up to SOFT.askedStopFactor × the asked nights (an unknown or closed stop never blocks the others). It keeps
 * the asked stops Best match keeps and the first interest (WP1-14 review 3). Only when no such trip fits: (1) the
 * asked stops Best match keeps are let go, the fewest first; (2) then each lacking stop that does not fit at the
 * asked nights, on its own, again with the kept stops first;
 * (3) the first interest is let go only when no trip keeps it, and the trip says so (longerForStopNoFirst).
 */
function searchLonger(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  first: Cand,
  lackKnown: string[],
  needsMore: (s: string) => boolean,
): Cand[] {
  const { keepsFirst, mustCount, stays } = pol;
  const nights = p.nights!;
  const longer: Cand[] = [];
  const cut = cutAt(acc, p.include, limit(), "the search for a longer trip");
  const top = Math.min(MAX_NIGHTS, Math.floor(nights * SOFT.askedStopFactor.value));
  const kept = p.include.filter((s) => stays(first, s));
  const needFirst = keepsFirst(first);
  // the longer trip keeps the must-dos Best match keeps ("Must-do wins", Dulan 2026-12-28; WP1-16 review M2)
  const needMust = mustCount(first);
  const alone = lackKnown.filter(needsMore);
  const groups: string[][] = [lackKnown, ...(lackKnown.length > 1 ? alone.map((s) => [s]) : [])];
  let fallback: Cand[] = [],
    fallbackAny: Cand[] = [];
  search: for (const add of groups) {
    for (let drop = 0; drop <= kept.length; drop++) {
      const sets = subsets(kept, kept.length - drop).map((ks) => [...ks, ...add]);
      for (let n = nights + 1; n <= top; n++) {
        const got: Cand[] = [];
        for (const set of sets) {
          if (cut()) break search;
          got.push(...attempt({ ...p, include: set }, n, k, acc));
        }
        const good = got.filter((c) => (!needFirst || keepsFirst(c)) && mustCount(c) >= needMust);
        if (good.length) {
          longer.push(...good);
          acc.diagnostics.push({
            stage: "nights",
            at: `include ${p.include.join(",")}`,
            detail: `a longer trip at ${n} nights${drop ? `, without ${drop} of the asked stops Best match keeps` : ""}`,
          });
          break search;
        }
        const withMust = got.filter((c) => mustCount(c) >= needMust);
        if (withMust.length && !fallback.length) fallback = withMust;
        if (got.length && !fallbackAny.length) fallbackAny = got;
      }
    }
  }
  return longer.length ? longer : fallbackOf(p, acc, fallback, fallbackAny, top);
}

/** The longer trip to show: the most asked stops first, then the usual order. */
function pickLonger(pol: Policy, longer: Cand[]): Cand | null {
  const { count, narrow, poolOf } = pol;
  const lmax = Math.max(0, ...longer.map(count));
  const lpool = poolOf(
    narrow(
      longer.filter((c) => count(c) === lmax),
      ", longer trip",
    ),
  );
  const lbest = pickThree(lpool.map((c) => ({ it: c.it, route: c.route, score: c.score })))[0];
  return lbest ? lpool.find((c) => c.it.id === lbest.it.id)! : null;
}

/**
 * No longer trip keeps both the first interest and the must-dos: one that keeps the must-dos (it says it lacks the
 * first interest), else any longer trip (it says it lacks a must-do Best match keeps).
 */
function fallbackOf(p: Profile, acc: Acc, fallback: Cand[], fallbackAny: Cand[], top: number): Cand[] {
  const longer: Cand[] = [];
  if (fallback.length) {
    longer.push(...fallback);
    acc.diagnostics.push({
      stage: "nights",
      at: `include ${p.include.join(",")}`,
      detail: "a longer trip only without the first interest",
    });
  }
  // last: a longer trip without a must-do Best match keeps; it says so (longerForStopNoMust; WP1-16 review M2)
  if (!longer.length && fallbackAny.length) {
    longer.push(...fallbackAny);
    acc.diagnostics.push({
      stage: "nights",
      at: `include ${p.include.join(",")}`,
      detail: "a longer trip only without a must-do Best match keeps",
    });
  }
  if (!longer.length && !over(acc))
    acc.diagnostics.push({
      stage: "nights",
      at: `include ${p.include.join(",")}`,
      detail: `no longer trip with an asked stop Best match lacks, up to ${top} nights`,
    });
  return longer;
}
