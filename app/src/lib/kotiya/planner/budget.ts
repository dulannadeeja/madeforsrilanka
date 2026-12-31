// The planner's work budget and what one plan counts (audit C; WP1-06). Split out of plan.ts (Phase B, 2026-12-29; no
// change).
import type { SearchTry } from "../validate/result";
import type { Diagnostic, Truncation } from "../explain/explain";
import type { Profile } from "../profile/profile";
import type { Score } from "../rank/score";
import type { Route } from "../routing/routes";
import { SOFT } from "../rules/soft";
import type { Itinerary } from "../types";
import type { Meter } from "../work";

/** A checked trip of one night count, with the route and profile it was built for. */
export type Cand = { it: Itinerary; route: Route; score: Score; extras: Record<string, string[]>; p: Profile };
export type Acc = {
  routesTried: number;
  built: number;
  passed: number;
  searches: number;
  diagnostics: Diagnostic[];
  // the partial routes of every route search (reported), and the nights of every route built times the guest's tiles,
  // at least 1 (its score's work; the work meter's plan side, audit C)
  searchSteps: number;
  routeNights: number;
  // the scheduler's and the checker's counts (work.ts)
  meter: Meter;
  // how often the work budget or the time limit stopped a part of the search (0: nothing was cut; audit C)
  cuts: number;
  // how many route searches were trimmed by their width (the found list cut to candidateLimit, partial routes dropped
  // by the beam): a trimmed search may have missed a trip, so it proves nothing (audit C review I1; Dulan 2026-12-28:
  // "no trip fits" only when proven); `firstTrimmed`: a search for a trip with a first-tile stop was trimmed or cut
  trims: number;
  firstTrimmed: boolean;
  // every search for asked stops or a first-tile stop, as a record (WP2-05 part 3, audit B)
  tries: SearchTry[];
  truncation: Set<Truncation>;
  // performance.now() after which the search stops (planTrips' optional timeoutMs); Infinity = no time limit
  deadline: number;
};

/** A new, empty count for one plan. */
export const newAcc = (meter: Meter, deadline: number): Acc => ({
  routesTried: 0,
  built: 0,
  passed: 0,
  searches: 0,
  searchSteps: 0,
  routeNights: 0,
  meter,
  cuts: 0,
  trims: 0,
  firstTrimmed: false,
  tries: [],
  diagnostics: [],
  truncation: new Set(),
  deadline,
});

/**
 * The work spent so far, in units of about a millisecond on the machine the budget was set on (audit C, the part of
 * audit F needed for "Search longer"; builder, to confirm with Dulan): what really costs time is counted, never the
 * clock, so the same answers give the same trips on any machine. WORK weighs each count (measured 2026-12-28 on 1,745
 * answers, decisions.md): a route search, a route built, each night of a built route for each tile the guest picked
 * (its score), each try of the scheduler (a thing tried on a day, a thing valued) and each night the checker reads.
 * Over the limit (SOFT.workBudget, and for a search that is cut there, up to SOFT.workLonger times it: Dulan
 * 2026-12-28, "Search longer", "Up to 5 seconds"), or past the deadline, the search stops; the truncation says why,
 * once.
 */
export const WORK = { search: 1.5, route: 0.75, night: 0.023, schedule: 0.0012, check: 0.004 } as const;
export const work = (acc: Acc) =>
  Math.round(
    WORK.search * acc.searches +
      WORK.route * acc.routesTried +
      WORK.night * acc.routeNights +
      WORK.schedule * acc.meter.schedules +
      WORK.check * acc.meter.checks,
  );
/**
 * The most work of a plan: the budget, and the longer search for a guest whose search the budget cuts (Dulan
 * 2026-12-28).
 */
export const limit = () => SOFT.workBudget.value * SOFT.workLonger.value;
/** The search was cut by the work budget or the time limit (not by the search's width: beam, candidateLimit). */
export const budgetCut = (acc: Acc) => acc.cuts > 0;
/** No route search so far was cut or trimmed: what it did not find, it proved (audit C review I1). */
export const proven = (acc: Acc) => acc.cuts === 0 && acc.trims === 0;
/**
 * The later route families of a search may use this share of the work budget (WP1-09 review; builder, to confirm with
 * Dulan).
 */
export const RESERVE = 0.5;
/**
 * The budget or the time is used up. A passed time limit is always recorded (as `spent` does): a search that skips a
 * step because of the clock says "timeout", so it never claims to be complete and a replay knows it cannot repeat it
 * (WP2-03 review). The work budget records nothing here: it is the same on every run.
 */
export const over = (acc: Acc) => work(acc) >= limit() || pastDeadline(acc);
/** The caller's time limit has passed: recorded once as a "timeout" truncation, counted as a cut each time. */
function pastDeadline(acc: Acc): boolean {
  if (performance.now() <= acc.deadline) return false;
  if (!acc.truncation.has("timeout"))
    acc.diagnostics.push({
      stage: "routing",
      at: "time limit",
      detail: `stopped after ${acc.searches} searches and ${acc.routesTried} routes`,
    });
  acc.truncation.add("timeout");
  acc.cuts++;
  return true;
}
/** Called only where work would be skipped: records why the search stops. */
export function spent(acc: Acc): boolean {
  if (work(acc) >= limit()) {
    if (!acc.truncation.has("workBudget"))
      acc.diagnostics.push({
        stage: "routing",
        at: "work budget",
        detail: `stopped after ${acc.searches} searches and ${acc.routesTried} routes, ${work(acc)} work units (workBudget ${SOFT.workBudget.value} × workLonger ${SOFT.workLonger.value})`,
      });
    acc.truncation.add("workBudget");
    acc.cuts++;
    return true;
  }
  return pastDeadline(acc);
}
/**
 * A search share: stop at `until` work units, and say the search was cut (workBudget), as the later route families do.
 */
export const cutAt = (acc: Acc, include: string[], until: number, what: string) => () => {
  if (spent(acc)) return true;
  if (work(acc) < until) return false;
  if (!acc.truncation.has("workBudget"))
    acc.diagnostics.push({
      stage: "routing",
      at: `include ${include.join(",")}`,
      detail: `${what} stopped at its share of the work budget (${work(acc)} of ${limit()})`,
    });
  acc.truncation.add("workBudget");
  acc.cuts++;
  return true;
};
