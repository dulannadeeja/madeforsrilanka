// planTrips: the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 9; research §13 result shape; S01-06/07, S03-05,
// S07-15, S08-19, S10-16, S10-21). answers -> profile -> routes -> built, checked and repaired trips -> score -> 3
// roles -> reasons. Pure and deterministic: no random and no clock value in the result (WP2-03). Only an optional time
// limit reads the clock, and a plan it stops says "timeout". This file is the coordinator: each step is in planner/
// (Phase B, 2026-12-29; the split changed no answer, the golden grid is the proof): budget (work and cuts), search
// (routes and nights), kept (what a trip keeps), pace and policy (the order of trips), must-do (must-dos first), asked
// (the asked-stop search), show-both (the first-choice trip), longer (the longer trip), options (the 3 options),
// records (records that point at other options), gate (the final check), lines (Best match's lines and the status).
import { reasons, type PlanOption, type PlanResult } from "./explain/explain";
import type { Knowledge } from "./knowledge/types";
import { guestOf, toProfile, type Answers, type Profile } from "./profile/profile";
import { pickThree } from "./rank/pick";
import { SOFT } from "./rules/soft";
import { hasFirstTileStop } from "./validate/rules";
import { resultLines, type SearchEvidence } from "./validate/result";
import { ALGO_VERSION, RULES_VERSION, dataVersion } from "./version";
import { metered, type Meter } from "./work";
import { askedStops, type Asked } from "./planner/asked";
import { budgetCut, newAcc, work, type Acc, type Cand } from "./planner/budget";
import { finalGate } from "./planner/gate";
import { linesAndStatus } from "./planner/lines";
import { longerTrip } from "./planner/longer";
import { ownLines } from "./planner/names";
import { summerFirst } from "./planner/summer";
import { addOptions } from "./planner/options";
import { policy, type Policy } from "./planner/policy";
import { sayRecords } from "./planner/records";
import { search } from "./planner/search";
import { showBoth } from "./planner/show-both";

export { CHIPS_SHOWN, chipsFor, reasons } from "./explain/explain";
export type { Diagnostic, PlanOption, PlanResult, PlanTrace, Reason, Truncation } from "./explain/explain";
export { WORK } from "./planner/budget";
export { finalGate } from "./planner/gate";

/**
 * Planner options. `timeoutMs`: a wall-clock limit, separate from the deterministic work budget (R12.17); off by
 * default, so the same answers always give the same result.
 */
export type PlanOptions = { timeoutMs?: number };

export function planTrips(a: Answers, k: Knowledge, opts: PlanOptions = {}): PlanResult {
  const meter: Meter = { schedules: 0, checks: 0 };
  const t0 = performance.now();
  const r = metered(meter, () => plan(a, k, opts, meter));
  took.set(r, performance.now() - t0);
  return r;
}

// The time each plan took, kept beside the result and never in it, so a replay gives the same result byte for byte
// (WP2-03). Only the speed checks read it.
const took = new WeakMap<PlanResult, number>();
/** How many milliseconds `planTrips` took to make this result (undefined for a result it did not make). */
export const planMs = (r: PlanResult): number | undefined => took.get(r);

function plan(a: Answers, k: Knowledge, opts: PlanOptions, meter: Meter): PlanResult {
  const t0 = performance.now();
  const p = toProfile(a); // bad input is refused, not changed (research §21)
  refuseBadInput(p, k);
  const acc = newAcc(meter, opts.timeoutMs != null ? t0 + opts.timeoutMs : Infinity);
  const searched = search(p, k, acc);
  const pol = policy(p, k, acc);
  const { tile, missingAt } = pol;
  const st = askedStops(p, k, acc, pol, searched.cands, searched.closest);
  const { cands, closest } = st;

  const pool = rankPool(pol, st);
  const byId = new Map(pool.map((c) => [c.it.id, c]));
  const option = (role: PlanOption["role"], c: Cand): PlanOption => ({
    role,
    itinerary: c.it,
    score: c.score.total,
    reasons: reasons(c.it, c.score, c.p, k),
    extras: c.extras,
  });
  const picks = pool.map((c) => ({ it: c.it, route: c.route, score: c.score }));
  let options: PlanOption[] = pickThree(picks, summerFirst(p, k, picks)).map((x) => option(x.role, byId.get(x.it.id)!));
  const first = options.length ? byId.get(options[0].itinerary.id)! : null;
  const lacks = first ? missingAt(first) : [];

  const { firstChoice, mustLost } = showBoth(p, k, acc, pol, cands, first);
  const { lc, needsMore } = longerTrip(p, k, acc, pol, st, first, closest, lacks);
  const added = addOptions(p, k, acc, pol, {
    options,
    byId,
    option,
    first,
    lacks,
    firstChoice,
    mustLost,
    found: st.found,
    lc,
  });
  const shown = added.shown;
  const said = sayRecords(k, acc, pol, st, added.options, byId, shown, needsMore);
  const { firstFits, needs } = said;
  options = ownLines(said.options, k); // no repeated names (WP3 fix 5)

  // The final check (audit G, 2026-12-28; builder, to confirm with Dulan): the options above were changed after the
  // checker passed them (records and lines added, checked then against a sub-search's asked stops). Every shipped
  // option is checked again as it ships, with the guest's full answers at its own nights, and the records that point at
  // the other options are tested (validateResult). An option that fails is dropped, never shipped (its earlier form was
  // checked against other answers, so it is no safe fallback); the others are checked again, since their records may
  // point at it. When Best match fails, nothing ships: "needs-assistance" (the other options' records and roles rest on
  // it).
  const evidence = searchEvidence(p, k, acc, st, options, tile, firstFits);
  options = finalGate(options, k, p, acc, evidence, {
    truncation: [...acc.truncation],
    searchComplete: acc.truncation.size === 0,
    tries: acc.tries,
  });
  // the options as they ship (a record said again after a drop: reviewer M1); the lines below read only shown options
  for (const o of options) byId.set(o.itinerary.id, { ...byId.get(o.itinerary.id)!, it: o.itinerary });

  const {
    best,
    conflicts,
    status: shippedStatus,
  } = linesAndStatus(p, k, pol, { options, byId, found: st.found, shown, firstChoice, mustLost, needs });
  let status = shippedStatus;

  // a result whose guest lines or status do not hold ships no option ("needs-assistance"), as when Best match fails
  // the final check
  if (!linesHold({ options, k, p, acc, evidence, status, asked: a.nights, closest, conflicts })) {
    options = [];
    status = "needs-assistance";
    conflicts.length = 0;
  }

  return {
    status,
    options,
    asked: a.nights,
    nights: best?.it.totalNights ?? a.nights ?? 0,
    closest,
    conflicts,
    searchComplete: acc.truncation.size === 0,
    evidence,
    tries: acc.tries,
    truncation: [...acc.truncation].sort(),
    versions: { algo: ALGO_VERSION, rules: RULES_VERSION, data: k.version },
    trace: traceOf(a, p, acc, meter),
    diagnostics: acc.diagnostics,
  };
}

/** Answers no trip can be planned for are refused (a RangeError), never changed. */
function refuseBadInput(p: Profile, k: Knowledge): void {
  // A chip comes from a fixed list on the page, so an unknown chip is bad input, refused (S01-02; WP1-01, audit A06); a
  // chip is known when some thing carries its chip tag. An unknown must-do or asked stop is NOT refused: an old link
  // may name one we no longer offer, and the trip says so (Dulan 2026-12-19, answer 4: "no longer offered; ask our
  // crew").
  for (const c of p.chips)
    if (!Object.values(k.things).some((t) => t.tags?.[c]))
      throw new RangeError(`unknown chip ${c.replace(/^chip-/, "")}`);
  // Every trip starts and ends at the airport (the gateway): excluding it is bad input, refused (research §21). Found
  // by the Task 10 property test: every night count failed, so one call took 55-90 s and gave no trip.
  for (const s of p.exclude)
    if (k.stops[s]?.region === "gateway")
      throw new RangeError(`${s} is where every trip starts and ends; it cannot be excluded`);
  // a stop both asked for and excluded is bad input, refused (final review I4)
  for (const s of p.include) if (p.exclude.includes(s)) throw new RangeError(`${s} is both asked for and excluded`);
}

/**
 * The search's evidence, carried in the result for the result check (audit C): it reads these flags, never runs the
 * search.
 */
function searchEvidence(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  st: Asked,
  options: PlanOption[],
  tile: Policy["tile"],
  firstFits: boolean,
): SearchEvidence {
  // the asked stops of the options as the final check gets them, as a record (WP2-05 part 3 review)
  const shown = p.include.filter((s) =>
    options.some((o) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0)),
  );
  acc.tries.push({ of: "shown", keep: [], nights: null, cut: false, stays: shown.sort() });
  return {
    cut: budgetCut(acc),
    firstChecked: !acc.firstTrimmed,
    nights: p.nights,
    alone: [...st.triedAlone].filter((s) => !st.fitsAsked.has(s)).sort(),
    fits: [
      ...new Set([
        ...st.fitsAsked,
        ...options.flatMap((o) =>
          o.itinerary.stays.filter((x) => x.nights > 0 && p.include.includes(x.stop)).map((x) => x.stop),
        ),
      ]),
    ].sort(),
    firstFits: !!tile && (options.some((o) => hasFirstTileStop(o.itinerary.stays, k, tile)) || firstFits),
  };
}

/** What the search did, for people and the speed tests; no clock value (WP2-03). */
function traceOf(a: Answers, p: Profile, acc: Acc, meter: Meter): PlanResult["trace"] {
  return {
    inputHash: dataVersion(a),
    who: p.who,
    tiles: p.tiles,
    month: p.month,
    nights: a.nights,
    routesTried: acc.routesTried,
    built: acc.built,
    passed: acc.passed,
    searches: acc.searches,
    work: work(acc),
    longer: work(acc) > SOFT.workBudget.value,
    schedules: meter.schedules,
    checks: meter.checks,
    searchSteps: acc.searchSteps,
    routeNights: acc.routeNights,
  };
}

/**
 * The trips to rank. "First interest wins" (Dulan 2026-12-28): among the trips that keep the first choice, only those
 * with the most asked stops.
 */
function rankPool(pol: Policy, st: Asked): Cand[] {
  const narrowed = pol.poolOf(pol.narrow(st.cands, ""));
  const topCount = Math.max(0, ...narrowed.map(pol.count));
  return st.found.length && narrowed.every(pol.keepsFirst)
    ? narrowed.filter((c) => pol.count(c) === topCount)
    : narrowed;
}

/**
 * The guest lines and the status, checked against the trips as they ship (gate review I2, M1). Each fault is a
 * diagnostic; true when there is none.
 */
function linesHold(x: {
  options: PlanOption[];
  k: Knowledge;
  p: Profile;
  acc: Acc;
  evidence: SearchEvidence;
  status: PlanResult["status"];
  asked: Answers["nights"];
  closest: PlanResult["closest"];
  conflicts: PlanResult["conflicts"];
}): boolean {
  const { options, k, p, acc } = x;
  const faults = options.length
    ? resultLines(options, k, guestOf({ ...p, nights: options[0].itinerary.totalNights }), x.evidence, {
        truncation: [...acc.truncation],
        searchComplete: acc.truncation.size === 0,
        tries: acc.tries,
        status: x.status,
        asked: x.asked,
        closest: x.closest,
        conflicts: x.conflicts,
      })
    : [];
  for (const v of faults)
    acc.diagnostics.push({ stage: "validate", at: `result option ${v.option}`, detail: `${v.rule} at ${v.at}` });
  return faults.length === 0;
}
