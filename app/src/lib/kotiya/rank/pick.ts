// The 3 roles (plan 2026-12-17 phase 3, task 8; S01-06, S08-14, S08-15): Best match, Slower pace, Alternative.
import type { Route } from "../routing/routes";
import { SOFT } from "../rules/soft";
import type { Itinerary } from "../types";
import type { Score } from "./score";

export type Role = "best" | "slower" | "alternative";
export type Candidate = { it: Itinerary; route: Route; score: Score };

const hotels = (c: Candidate) => c.route.bases.filter((b) => b.stop !== "airport").length;
/**
 * The minutes the guests travel: the road actually driven + the Ella train on its day (WP1-08, audit A08: the train day
 * counted the whole road, though the car drives only to the station). The train is travel time, so a trip with it is
 * not calmer than one that drives (builder; to confirm with Dulan).
 */
const travelMinutes = (it: Itinerary) => it.days.reduce((a, d) => a + d.driveMin + (d.trainMin ?? 0), 0);

/**
 * Up to 3 trips, in role order. A role with no candidate is left out. Ties break by itinerary id (S08-12). `first`:
 * trips it holds come before the others, whatever their score (summer beach on the east coast, planner/summer.ts).
 */
export function pickThree(
  c: Candidate[],
  first?: (x: Candidate) => boolean,
): { role: Role; it: Itinerary; score: Score }[] {
  const tier = (x: Candidate) => (first?.(x) ? 1 : 0);
  const sorted = [...c].sort(
    (a, b) =>
      tier(b) - tier(a) || b.score.total - a.score.total || (a.it.id < b.it.id ? -1 : a.it.id > b.it.id ? 1 : 0),
  );
  if (!sorted.length) return [];
  const [best, ...rest] = sorted;
  const out: { role: Role; it: Itinerary; score: Score }[] = [{ role: "best", it: best.it, score: best.score }];
  // Slower pace: the best one with fewer bases than Best match and no more travel minutes (road + train).
  const slower = rest.find((x) => hotels(x) < hotels(best) && travelMinutes(x.it) <= travelMinutes(best.it));
  if (slower) out.push({ role: "slower", it: slower.it, score: slower.score });
  // Alternative: at least otherTrips x the best total. First another skeleton than Best match and Slower pace, with at
  // least half of its bases different (Dulan 2026-12-31, "Strict"); only when none, a trip of the same skeleton with at
  // least half of its bases different (it gets its own plain line, planner/names.ts, "Same trip, new name line"); last,
  // another skeleton with more bases in common (another name), so no guest gets fewer options than before.
  const bestStops = new Set(best.route.bases.map((b) => b.stop));
  const strong = (x: Candidate) => x !== slower && x.score.total >= SOFT.otherTrips.value * best.score.total;
  const otherSkeleton = (x: Candidate) => x.route.skeleton !== best.route.skeleton;
  const halfOther = (x: Candidate) =>
    x.route.bases.filter((b) => !bestStops.has(b.stop)).length * 2 >= x.route.bases.length;
  const notSlower = (x: Candidate) => !slower || x.route.skeleton !== slower.route.skeleton;
  const alt =
    rest.find((x) => strong(x) && otherSkeleton(x) && notSlower(x) && halfOther(x)) ??
    rest.find((x) => strong(x) && halfOther(x)) ??
    rest.find((x) => strong(x) && otherSkeleton(x));
  if (alt) out.push({ role: "alternative", it: alt.it, score: alt.score });
  return out;
}
