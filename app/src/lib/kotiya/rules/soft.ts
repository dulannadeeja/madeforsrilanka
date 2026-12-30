// The soft numbers of the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 2). A soft rule never fails a trip; it moves a score
// or sets a search size. A few numbers here are also limits that a hard rule of the checker reads (sideTripMax, airportDrive,
// beachStay); they live here so the registry hash covers them (WP1-11). `decided` is a requirement id, a dated decisions.md line, or "builder; to confirm with Dulan".
// `ref` is the id in the research catalogue (research/kotiya-2/master-discussion-2026-12-18.md §17), or "—".
export type SoftRule = { id: string; says: string; decided: string; ref: string; value: number; min: number; max: number };

const B = "builder; to confirm with Dulan";
const rule = (id: string, value: number, min: number, max: number, says: string, decided: string, ref: string): [string, SoftRule] => [id, { id, says, decided, ref, value, min, max }];

export const SOFT: Record<string, SoftRule> = Object.fromEntries([
  rule("tile1", 1.0, 0, 2, "The first feeling tile counts 1.0.", "S09-05, Dulan 2026-12-10", "S02"),
  rule("tile2", 0.6, 0, 2, "The second feeling tile counts 0.6.", "S09-05, Dulan 2026-12-10", "S02"),
  rule("tile3", 0.4, 0, 2, "The third feeling tile counts 0.4.", "S09-05, Dulan 2026-12-10", "S02"),
  rule("paceDriveRelaxed", 180, 60, 360, "Preferred driving on Relaxed: minutes a day.", "S05-04, Dulan 2026-12-17 point 5", "S01"),
  rule("paceDriveBalanced", 240, 60, 360, "Preferred driving on Balanced: minutes a day.", "S05-04, Dulan 2026-12-17 point 5", "S01"),
  rule("paceDriveActive", 300, 60, 360, "Preferred driving on Active: minutes a day.", "S05-04, Dulan 2026-12-17 point 5", "S01"),
  rule("paceDayRelaxed", 360, 120, 600, "Planned minutes a day on Relaxed.", `S03-06; ${B}`, "S05"),
  rule("paceDayBalanced", 480, 120, 600, "Planned minutes a day on Balanced.", `S03-06; ${B}`, "S05"),
  rule("paceDayActive", 600, 120, 600, "Planned minutes a day on Active.", `S03-06; ${B}`, "S05"),
  rule("thingIncluded", 2, 0, 10, "A thing in the trip is worth this when Kotiya places nights.", "Dulan 2026-12-05", "S02"),
  rule("tickedThing", 3, 0, 10, "A ticked thing is worth this when Kotiya places nights.", "Dulan 2026-12-11", "S02"),
  rule("popularLiked", 0.5, 0, 2, "A liked thing gains up to this more by its popularity.", "Dulan 2026-12-11", "S02"),
  rule("iconic", 1, 0, 5, "An iconic thing adds this to a route's score.", "S07-10", "S06"),
  rule("repeatPenalty", 0.5, 0, 2, "A second visit to the same kind of place costs this.", "S07-11", "S05"),
  rule("decayToIdeal", 0.8, 0, 1, "Value of each night up to the stop's ideal nights.", "S07-05", "S05"),
  rule("decayAfterIdeal", 0.4, 0, 1, "Value of each night after the ideal nights.", "S07-05", "S05"),
  rule("relaxNight", 0.3, 0, 1, "A night of rest at a stop is worth this.", "S07-06", "S05"),
  rule("oneNightPenalty", 0.5, 0, 2, "A one-night stop costs this.", "S07-07", "C03"),
  rule("oneNightPenaltyRelaxed", 1.0, 0, 2, "A one-night stop costs this on Relaxed.", "S07-07, carry-over row 18", "C03"),
  rule("sideTripMax", 120, 30, 240, "Longest one-way drive for a day trip from a base, in minutes.", "S05-08", "S04"),
  rule("backtrack", 0.3, 0, 2, "Points off a route per extra hour of driving compared with the shortest order of the same hotels.", "S05-09; per hour: controller ruling 2026-12-18", "C05"),
  rule("seasonWeight", 1.0, 0, 2, "How much the month's score counts.", "S06-01", "S03"),
  rule("romance", 0.25, 0, 1, "A romantic thing gains this for couples.", "Dulan 2026-12-10", "S02"),
  rule("beenBefore", 0.6, 0, 1, "A route with 3 or more of the most visited stops counts this for guests who have been here before.", "Dulan 2026-12-17 Q6", "S02"),
  rule("firstTileLead", 0.3, 0, 1, "How much a trip's share of the best reachable things for the first tile scales its score.", "decisions.md 2026-12-18 (first tile leads; builder, to confirm with Dulan)", "S02"),
  rule("otherTrips", 0.5, 0, 1, "Weight of the other trips when Kotiya compares routes.", "Dulan 2026-12-05", "S02"),
  rule("candidateLimit", 300, 10, 2000, "The search keeps this many candidate trips and then stops.", "S08-09", "—"),
  rule("beamWidth", 40, 1, 500, "Partial routes kept per route type at each step of the search.", "research §16; builder, to confirm with Dulan", "—"),
  rule("workBudget", 2000, 1, 10000, "The work of a normal plan, in units of about 1 ms (plan.ts WORK counts the route searches, the routes built, their nights and tiles, the scheduler's tries and the nights checked: what the plan really costs, never the clock). A plan within it takes about 2 s at most.", "WP1-06 (R08.19, R12.17, Q11.8, audit A05); audit C: units weighed on 1,712 answers, 2026-12-28 (builder, to confirm with Dulan); Dulan 2026-12-28: normal guests under 2 s", "—"),
  rule("workLonger", 2, 1, 5, "A search the work budget would cut goes on, up to this many times the budget; then Kotiya returns the best checked trips found and says honestly what it did not get to check.", "Dulan 2026-12-28, \"Search longer\", \"Up to 5 seconds\"; 2 × 2000 units, about 4 s measured alone (builder, to confirm with Dulan)", "—"),
  rule("nightSplits", 3, 1, 10, "Best night splits kept for each route.", "research §16; builder, to confirm with Dulan", "—"),
  rule("stopoverDetour", 90, 0, 240, "A 1-night stop counts as a stopover (it breaks a long drive) only when going through it is at most this many minutes longer than driving straight from the stop before to the stop after.", "builder; to confirm with Dulan (WP1-13 review 5: 90, not 60, because airport > Kandy > Nuwara Eliya is 70 min longer than straight, a real stopover; airport > Wilpattu > Sigiriya is 170 min longer, a detour)", "—"),
  rule("askedStopFactor", 2, 1, 5, "When a stop the guest asked for does not fit the asked nights, Best match keeps the nights without it, and the Alternative is the trip with every asked stop at the fewest extra nights, at most this many times the asked nights (2: 3 nights asked, at most 6).", "Dulan 2026-12-19 (\"Offer a longer option\"); the number 2: Dulan 2026-12-28 (\"Up to 2 × nights\") (WP1-14, defect N2)", "—"),
  rule("shortTripMax", 6, 3, 14, "Short trips (no route type, one or two stops): up to this many nights; a guest with tiles stays in the regions of the tiles, a guest with none 3-4 nights near the airport.", "Dulan 2026-12-27 (asked about 3-6 night trips: \"Always, few stops\"; replaces the 2026-12-17 Q2 \"3-4 nights near the airport\" for guests with tiles; WP1-13)", "—"),
  rule("beachStay", 6, 1, 14, "Most nights at one beach stop: the route search plans no more, and the checker (hard rule beachStay) refuses more.", "decisions.md 2026-12-11 (the same decision as Kotiya 1's RULES.beachStay); a Kotiya 2.0 registry value since WP1-11 (Q01.5)", "C02"),
  rule("airportDrive", 180, 60, 360, "Most driving, in minutes, on the arrival day and on the departure day.", "Dulan 2026-12-18", "H14"),
  rule("legStopsMax", 2, 0, 5, "Most en-route stops on one road leg.", "debate 2026-12-18; builder, to confirm with Dulan", "S04"),
  rule("relaxedFreeMinutes", 60, 0, 240, "Free time a day on Relaxed, in minutes.", "debate 2026-12-18; builder, to confirm with Dulan", "S05"),
  rule("outOfSeason", 0.7, 0, 1, "A route out of season counts this of its score.", "carry-over row 9 meaning; builder, to confirm with Dulan", "S03"),
  rule("basesOutside", 0.1, 0, 1, "Points off the efficiency of a route whose hotel count is outside the preferred range.", "builder, to confirm with Dulan", "C05"),
  rule("wInterest", 0.35, 0, 1, "Score weight: interest match.", "research §16, experimental; builder, to confirm with Dulan", "S02"),
  rule("wSeason", 0.20, 0, 1, "Score weight: season.", "research §16, experimental; builder, to confirm with Dulan", "S03"),
  rule("wEfficiency", 0.15, 0, 1, "Score weight: efficient geography.", "research §16, experimental; builder, to confirm with Dulan", "S04"),
  rule("wStay", 0.10, 0, 1, "Score weight: length of stay at each stop.", "research §16, experimental; builder, to confirm with Dulan", "S05"),
  rule("wDiversity", 0.10, 0, 1, "Score weight: variety.", "research §16, experimental; builder, to confirm with Dulan", "S05"),
  rule("wPace", 0.05, 0, 1, "Score weight: fit to the pace.", "research §16, experimental; builder, to confirm with Dulan", "S01"),
  rule("wCommercial", 0.05, 0, 1, "Score weight: commercial fit (0 until Phase 4).", "research §16, experimental; builder, to confirm with Dulan", "S06"),
]);

/** Preferred number of hotels (bases) by trip length, a soft preference (Dulan 2026-12-18): the first row whose maxNights covers the trip. */
export const BASES_PREFERRED: { maxNights: number; min: number; max: number }[] = [
  { maxNights: 4, min: 1, max: 2 },
  { maxNights: 7, min: 2, max: 3 },
  { maxNights: 10, min: 3, max: 4 },
  { maxNights: 14, min: 4, max: 5 },
  { maxNights: 21, min: 5, max: 7 },
  { maxNights: 28, min: 6, max: 8 },
  { maxNights: 35, min: 7, max: 10 },
];
