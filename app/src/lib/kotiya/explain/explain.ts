// Explain (plan 2026-12-17 phase 3, task 9; S10-16, Q3): the 2 "why this trip" reasons of a built trip, the chips the
// guest may still add to it, and the result types of planTrips. Guest words live in messages/en.json under
// Kotiya2.reason; this file only gives the key and its params. Pure and deterministic: no clock, no random.
import { closedIn, plannable, type Knowledge } from "../knowledge/types";
import { FEELINGS, type Profile } from "../profile/profile";
import type { Role } from "../rank/pick";
import type { Score } from "../rank/score";
import { nearBase, suitable } from "../schedule/days";
import { loadData, thingLoad, type KLoadData } from "../schedule/load";
import type { Itinerary } from "../types";
import type { SearchEvidence, SearchTry } from "../validate/result";

/** A guest text: `key` under `Kotiya2.reason` in messages/en.json, with its params. */
export type Reason = { key: string; params: Record<string, string | number> };
/** Why a route or a night count gave no trip (for the crew and the tests, not for guests). */
export type Diagnostic = {
  stage: "routing" | "nights" | "schedule" | "validate" | "repair";
  at: string;
  detail: string;
};
/**
 * `longer`: on the Alternative with asked stops at more nights than asked (WP1-14; Kotiya2.reason.longerForStop, or
 * longerForStopNoFirst when it lets the first interest go, review 3); `keeps`: on the Alternative at Best match's
 * nights that keeps more asked stops than Best match (Dulan 2026-12-28, "First interest wins"; keepsAskedStops), or on
 * the Alternative that keeps the first choice when Best match keeps a must-do in its place (Dulan 2026-12-19, WP0
 * question 2, "Show both as options"; keepsFirstChoice; WP1-16). Both may be shown: Best match, then `keeps`, then
 * `longer` (Dulan 2026-12-28, "Drop Slower pace").
 */
export type PlanOption = {
  role: Role;
  itinerary: Itinerary;
  score: number;
  reasons: Reason[];
  extras: Record<string, string[]>;
  longer?: Reason;
  keeps?: Reason;
};
/**
 * * The fields the marketing team's events need (debate 2026-12-18). No personal data, no clock value: the same answers
 * and knowledge give the same trace, byte for byte (WP2-03 replay); the time a plan took is `planMs` (plan.ts).
 */
export type PlanTrace = {
  inputHash: string;
  who: string;
  tiles: string[];
  month: number | null;
  nights: number | null;
  routesTried: number;
  built: number;
  passed: number;
  // route searches run and the work units spent (planner/budget.ts WORK: what the plan really costs, counted), against
  // SOFT.workBudget
  searches: number;
  work: number;
  // the search went past SOFT.workBudget (a cut search searches longer, up to SOFT.workLonger times it; audit C)
  longer: boolean;
  // the work meter (audit C): the scheduler's tries, the nights the checker read, the partial routes made, the nights
  // built
  schedules: number;
  checks: number;
  searchSteps: number;
  routeNights: number;
};
/**
 * Why the search may have missed a trip (WP1-06; R08.19, R12.17, audits A05, A07): the found routes were cut to
 * candidateLimit, the beam dropped partial routes, the work budget ran out, or the caller's time limit passed. Empty =
 * the search was complete.
 */
export type Truncation = "candidateLimit" | "beam" | "workBudget" | "timeout";
/** Research §13 result shape. */
export type PlanResult = {
  status: "exact" | "provisional" | "alternatives" | "needs-assistance";
  options: PlanOption[];
  asked: number | null;
  nights: number;
  closest: Reason | null;
  conflicts: Reason[];
  // true only when `truncation` is empty
  searchComplete: boolean;
  // what the search proved, for the result check (audit C): read, never searched again
  evidence: SearchEvidence;
  // the searches the evidence rests on, as records (WP2-05 part 3); the result check tests the evidence against them
  tries: SearchTry[];
  truncation: Truncation[];
  versions: { algo: string; rules: string; data: string };
  trace: PlanTrace;
  diagnostics: Diagnostic[];
};

/** The chips "Add to this trip" offers (Dulan 2026-12-17, Q3). Diving and the others are never offered. */
export const CHIPS_SHOWN = ["surf", "snorkel", "birds", "train"] as const;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
/**
 * A season part (0-1, the night-weighted month score / 100) at or over this is "a good month" (builder; to confirm with
 * Dulan).
 */
const SEASON_GOOD = 0.7;

const planned = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));

/** The chip's name as the guest saw it ("Surf"), else the bare id. */
export const chipName = (chip: string, k: Knowledge) => k.tags[`chip-${chip}`]?.name ?? chip;

/** The day-load data of the Knowledge, made once per Knowledge. */
const loads = new WeakMap<Knowledge, KLoadData>();
const dataOf = (k: Knowledge) => {
  let d = loads.get(k);
  if (!d) {
    d = loadData(k);
    loads.set(k, d);
  }
  return d;
};

/**
 * Exactly 2 reasons (S10-16): (1) the strongest tile: the tile with the most weight × days that hold a thing whose main
 * tag is the tile (WP1-12, tourism panel F-18: a side tag made "Tea hills on 6 days" of a trip with 2 days in the
 * hills); (2) the season of the trip's month: not the best when the trip's route type is out of season in it (WP1-12,
 * defect N9: "seasonRoute"), else by the stops' and things' month score (good or not); with no month the pace. With no
 * tile on any day, the pace comes first and the season (or, with no month, provisionalMonth) second.
 */
export function reasons(it: Itinerary, s: Score, p: Profile, k: Knowledge): Reason[] {
  const tiles = p.tiles.length ? p.tiles : [...FEELINGS];
  let tile: { t: string; days: number; v: number } | null = null;
  for (const t of tiles) {
    const days = it.days.filter((d) =>
      d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.tags[t] === "primary"),
    ).length;
    const v = (p.weights[t] ?? 0) * days;
    if (days > 0 && (!tile || v > tile.v)) tile = { t, days, v };
  }
  // the trip's own longest drive, rounded up, so the words are true for every day (final review M4: not the pace cap):
  // the road between stops and the driving to each thing and back (the side trips), as the checker counts a day's
  // driving (gate review I3)
  const data = dataOf(k);
  const drive = (d: Itinerary["days"][number]) =>
    d.driveMin +
    d.items.reduce(
      (a, i) =>
        a +
        (i.kind === "free"
          ? 0
          : thingLoad(i.thing, d.stop, data, d.from && d.from !== d.stop ? d.from : undefined).drive),
      0,
    );
  const longest = it.days.reduce((a, d) => Math.max(a, drive(d)), 0);
  const pace: Reason = { key: "pace", params: { hours: Math.max(1, Math.ceil(longest / 60)) } };
  const month = it.month ?? p.month;
  const sk = it.source.kind === "built" ? k.skeletons[it.source.skeleton] : undefined;
  const season: Reason | null =
    month == null
      ? null
      : {
          key:
            sk && !sk.months.includes(month) ? "seasonRoute" : s.parts.season >= SEASON_GOOD ? "season" : "seasonPoor",
          params: { month: MONTHS[month] },
        };
  if (tile)
    return [{ key: "tiles", params: { tile: k.tags[tile.t]?.name ?? tile.t, days: tile.days } }, season ?? pace];
  return [pace, season ?? { key: "provisionalMonth", params: {} }];
}

/**
 * The shown chips (Q3) not yet in the trip that have a thing at or near one of its bases (the stop, or a side trip of
 * at most sideTripMax) that is plannable, open in the trip's month and suits the guest. Tapping one calls planTrips
 * again with it.
 */
export function chipsFor(it: Itinerary, p: Profile, k: Knowledge): string[] {
  const inTrip = new Set(
    planned(it)
      .map((id) => k.things[id]?.chip)
      .filter((c): c is string => !!c),
  );
  const bases = [...new Set(it.stays.map((s) => s.stop))];
  const q: Profile = { ...p, month: it.month };
  return CHIPS_SHOWN.filter(
    (c) =>
      !inTrip.has(c) &&
      Object.values(k.things).some(
        (t) =>
          t.chip === c &&
          plannable(t) &&
          (it.month == null || !closedIn(t, it.month)) &&
          suitable(t, q) &&
          bases.some((b) => nearBase(t, b)),
      ),
  );
}
