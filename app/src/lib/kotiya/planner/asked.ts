// The asked-stop search (WP1-14; "First interest wins", "Must-do wins", Dulan 2026-12-28) and its evidence (audit C).
// Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Reason } from "../explain/explain";
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { RESERVE, cutAt, limit, over, proven, spent, work, type Acc, type Cand } from "./budget";
import type { Policy } from "./policy";
import { stays } from "./pace";
import { attempt, search, subsets } from "./search";

/** What the asked-stop search found and proved; later steps (the longer trip, the lines) read and add to it. */
export type Asked = {
  cands: Cand[];
  closest: Reason | null;
  /** The trips found with some of the asked stops (emptied when the nights moved). */
  found: Cand[];
  /**
   * Asked stops some trip at the asked nights stays at; asked stops tried alone at the asked nights in a search that
   * was not cut (audit C: only that proves "no trip fits"); asked stops tried alone at all (each is tried once).
   */
  fitsAsked: Set<string>;
  triedAlone: Set<string>;
  aloneRan: Set<string>;
  /** The asked-stop search ran (no trip with every asked stop, or every such trip leaves out a must-do). */
  askedRan: boolean;
  /** The trips with only `keep` of the asked stops (recorded in the evidence above). */
  tryAlone: (keep: string[]) => Cand[];
};

/**
 * Nothing builds with every asked stop (WP1-14, defects N2 and T2; Dulan 2026-12-19, "Plan without it" and "Offer a
 * longer option"; Dulan 2026-12-28, "First interest wins"): the nights stay the asked ones.
 * (1) As before (bfae7ce): every asked stop we know but one, each in turn (a stop we do not know, or closed, never
 *     fits), with the whole budget: a few searches for 3-4 stops.
 * (2) While no trip found keeps the first choice: each asked stop not yet seen in a trip is tried alone, so a stop that
 *     never fits is left out at once; then the stops that fit, one fewer at a time, until a trip keeps the first
 *     choice. Trips found before a cut are kept. At most half the work left (share); a cut says so.
 * (3) Still no trip that keeps the first choice: the trip without asked stops too.
 * Best match is the trip that keeps the first choice with the most asked stops (plan.ts); the "most places" trip keeps
 * the most.
 */
export function askedStops(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  cands: Cand[],
  closest: Reason | null,
): Asked {
  const { st, find, note } = askedState(p, k, acc, cands, closest);
  // "Must-do wins" (Dulan 2026-12-28): when every trip with all the asked stops leaves out a must-do, the asked-stop
  // search runs too, so Best match keeps the must-do with as many asked stops as fit (WP1-16 review I2); the trips with
  // every asked stop stay in the pool (for the other options).
  const all = cands;
  const mustLostAll =
    p.mustDo.length > 0 && cands.length > 0 && !cands.some((c) => pol.mustCount(c) === p.mustDo.length);
  st.askedRan = (!cands.length || mustLostAll) && p.include.length > 0 && !over(acc);
  if (!st.askedRan) return st;
  note(all);
  // the first search, with every asked stop, as a record (proved only when no search so far was cut or trimmed)
  acc.tries.push({
    of: "asked",
    keep: [...p.include].sort(),
    nights: p.nights,
    cut: !proven(acc),
    stays: staysOf(p, all),
  });
  // one asked stop was already tried alone, with every asked stop (proved only when no search so far was cut or
  // trimmed)
  if (p.include.length === 1) {
    st.aloneRan.add(p.include[0]);
    if (proven(acc)) st.triedAlone.add(p.include[0]);
  }
  const known = p.include.filter(pol.canStay);
  const tryKeep = keeper(st, p.include);
  // (1) when some asked stop cannot stay, all the ones that can, together; else every asked stop but one, each in turn
  const top = known.length < p.include.length ? known.length : known.length - 1;
  if (top >= 1)
    for (const keep of subsets(known, top)) {
      if (spent(acc)) break;
      tryKeep(keep);
    }
  fewerTogether(p, acc, pol, st, known, top, tryKeep);
  withoutAsked(p, k, acc, pol, st, find, all);
  return st;
}

/** The search's shared state, and `find` (the trips with only some asked stops) and `note` (record what they keep). */
function askedState(p: Profile, k: Knowledge, acc: Acc, cands: Cand[], closest: Reason | null) {
  // one asked stop alone counts as tried only when no part of its search was cut or trimmed (beam, candidateLimit:
  // audit C review I1)
  function tryAlone(keep: string[]): Cand[] {
    const before = acc.cuts + acc.trims;
    const got = note(find(keep));
    const cut = acc.cuts + acc.trims !== before;
    acc.tries.push({ of: "asked", keep: [...keep].sort(), nights: p.nights, cut, stays: staysOf(p, got) });
    if (keep.length === 1) {
      st.aloneRan.add(keep[0]);
      if (acc.cuts + acc.trims === before) st.triedAlone.add(keep[0]);
    }
    return got;
  }
  const st: Asked = {
    cands,
    closest,
    found: [],
    fitsAsked: new Set(),
    triedAlone: new Set(),
    aloneRan: new Set(),
    askedRan: false,
    tryAlone,
  };
  const find = (keep: string[]) => {
    const q: Profile = { ...p, include: keep };
    return p.nights != null ? attempt(q, p.nights, k, acc) : search(q, k, acc).cands;
  };
  const note = (got: Cand[]) => {
    for (const c of got) for (const s of p.include) if (stays(c, s)) st.fitsAsked.add(s);
    st.found.push(...got);
    return got;
  };
  return { st, find, note };
}

/** The asked stops the trips stay at, sorted (a search's record). */
const staysOf = (p: Profile, got: Cand[]) => p.include.filter((s) => got.some((c) => stays(c, s))).sort();

/** Tries each set of asked stops once (the set of every asked stop counts as tried). */
function keeper(st: Asked, include: string[]): (keep: string[]) => void {
  const tried = new Set<string>([[...include].sort().join(",")]);
  return (keep: string[]) => {
    const key = [...keep].sort().join(",");
    if (tried.has(key)) return;
    tried.add(key);
    st.tryAlone(keep);
  };
}

/**
 * (2) While no trip found keeps the first choice: each asked stop not yet seen in a trip alone, then the stops that
 * fit, one fewer at a time, within the search's share of the work.
 */
function fewerTogether(
  p: Profile,
  acc: Acc,
  pol: Policy,
  st: Asked,
  known: string[],
  top: number,
  tryKeep: (keep: string[]) => void,
): void {
  const { goal, count } = pol;
  // The asked-stop search after the plain one may use half the work left (RESERVE; builder, to confirm with Dulan): the
  // trip without asked stops and the longer trip always get the other half. A normal answer of 3-4 asked stops needs
  // far less.
  const share = () => work(acc) + (limit() - work(acc)) * RESERVE;
  const firstWith = (size: number) => st.found.some((c) => goal(c) && count(c) >= size);
  if (!firstWith(1) && top >= 2) {
    const cut = cutAt(acc, p.include, share(), "the search for the asked stops that fit");
    const fit: string[] = [];
    for (const s of known) {
      if (st.fitsAsked.has(s)) {
        fit.push(s);
        continue;
      }
      if (st.aloneRan.has(s)) continue;
      if (cut()) break;
      if (st.tryAlone([s]).length) fit.push(s);
    }
    outer: for (let size = Math.min(fit.length, top - 1); size >= 2 && !firstWith(size); size--) {
      for (const keep of subsets(fit, size)) {
        if (cut()) break outer;
        tryKeep(keep);
      }
    }
  }
}

/**
 * (3) The trip without the asked stops, when no trip with them keeps the first choice; with no trip at the asked
 * nights at all, the nights near them.
 */
function withoutAsked(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  st: Asked,
  find: (keep: string[]) => Cand[],
  all: Cand[],
): void {
  const { goal, count } = pol;
  // the first choice wins over asked stops (Dulan 2026-12-28), and the must-dos over the first choice (Q5, WP1-16): the
  // trip without them, when no trip with them keeps both
  const plain = !st.found.some(goal) && !spent(acc) ? find([]) : [];
  st.cands = [...st.found, ...plain];
  if (st.cands.length && !all.length)
    acc.diagnostics.push({
      stage: "routing",
      at: `include ${p.include.join(",")}`,
      detail: `no trip with every asked stop; planned with ${st.found.length ? `at most ${Math.max(...st.found.map(count))} of them` : "none of them"}${plain.length ? ", and without them" : ""}`,
    });
  // no trip at the asked nights even without the asked stops: the nights near them, as before (with the stops, then
  // without)
  if (!st.cands.length && p.nights != null && !over(acc)) {
    ({ cands: st.cands, closest: st.closest } = search(p, k, acc, true));
    if (!st.cands.length && !over(acc)) {
      ({ cands: st.cands, closest: st.closest } = search({ ...p, include: [] }, k, acc));
      if (st.cands.length)
        acc.diagnostics.push({
          stage: "routing",
          at: `include ${p.include.join(",")}`,
          detail: "no trip with the asked stops; planned without them",
        });
    }
    st.found = [];
  }
}
