/**
 * Kotiya's rules table (the rules clean-up, Dulan 2026-12-14). Every number Kotiya uses to pick a trip and set its nights lives here,
 * with a plain name, what it does, and who decided it when (decisions.md has the full lines). No other file holds these numbers.
 * Bans (a trip is left out) are in `BANS` in match.ts (stage 1, the filter); this table holds the scores and limits (stage 2).
 */
type Rule<T> = { value: T; says: string; decided: string };
const r = <T,>(value: T, says: string, decided: string): Rule<T> => ({ value, says, decided });

export const RULES = {
  // --- How well a trip fits the tiles (home and Kotiya, one engine) ---
  tileWeights: r([1, 0.6, 0.4], "The 1st, 2nd and 3rd tile count 100%, 60% and 40%.", "Dulan, 2026-12-10"),
  tileFull: r(6, "Points for a full fit of one tile.", "Dulan, 2026-12-05"),
  thingIncluded: r(2, "Points for an included thing with the tile's tag.", "Dulan, 2026-12-05"),
  thingExtra: r(1, "Points for an extra (add-on) with the tile's tag.", "Dulan, 2026-12-05"),
  treatmentDay: r(2, "Ayurveda tile: points for each treatment night.", "Dulan, 2026-12-10"),
  focusBase: r(0.6, "A trip with no day for the tiles keeps 60% of its score (the rest grows with the share of fitting days).", "builder, 2026-12-05 (tested over 1,110 asks)"),
  // --- Group, season and length ---
  groupNotListed: r(0.5, "A trip not listed for the guest's group scores half.", "Dulan, 2026-12-05"),
  monthOk: r(0.7, "A trip in an \"OK\" month (not great).", "Dulan, 2026-12-05"),
  shortSeasonNoMonth: r(0.6, "No month given: a trip great in only 1–2 months.", "Dulan, 2026-12-05"),
  shortSeasonWider: r(0.6, "A trip great in only 1–2 months, when the guest's time has other months too.", "Dulan, 2026-12-06"),
  shortTrip: r({ under: 5, factor: 0.8 }, "Home only: a trip under 5 nights.", "Dulan, 2026-12-05"),
  longTrip: r({ over: 16, factor: 0.85 }, "Home only: a trip over 16 nights.", "Dulan, 2026-12-05"),
  closedThing: r(0.85, "Each included thing closed in all the guest's months.", "Dulan, 2026-12-06"),
  octoberWetShare: r(2, "October, no Beaches tile: a trip loses twice its share of nights on the wet coast.", "Dulan, 2026-12-13 (number: builder)"),
  roughSea: r({ nights: 4, factor: 0.5 }, "May–Sep: a trip with 4+ south-west beach nights scores half.", "Dulan, 2026-12-14"),
  // --- Pace and the guest's own answers ---
  fewerHotelChanges: r(0.4, "\"Fewer hotel changes\": a trip with mostly one-night stops.", "Dulan, 2026-12-14 (x0.4, was x0.6)"),
  noHardClimbs: r(0.6, "\"No hard climbs\": a trip with a Hard day.", "Dulan, 2026-12-06"),
  beenBefore: r(0.6, "\"Been here before\": a trip on the classic loop.", "Dulan, 2026-12-06"),
  favourite: r(1.05, "Kotiya's favourite trip.", "Dulan, 2026-12-05"),
  romance: r(0.25, "Honeymooners: up to +25% for the share of romantic days.", "Dulan, 2026-12-10"),
  // --- Nights (Kotiya only) ---
  nightChange: r({ perNight: 0.05, floor: 0.5 }, "Each night added or taken off costs 5% of the score (at most half).", "Dulan, 2026-12-06"),
  stretch: r(2, "A trip is stretched to at most double its own nights.", "Dulan, 2026-12-14"),
  shrink: r(0.5, "A trip is cut to at least half its own nights (the closest-trip fallback and Ayurveda \"any nights\" entries aside).", "Dulan, 2026-12-15"),
  familyNamed: r({ trips: ["family-adventure", "family-island", "summer-family", "little-trackers"], who: ["solo", "friends"] },
    "Solo travellers and friends get a family-named trip only when no other trip fits.", "Dulan, 2026-12-15"),
  maxLonger: r(14, "At most 14 nights added to a trip.", "Dulan, 2026-12-06"),
  addedPerStop: r(3, "At most 3 nights added at one stop.", "Dulan, 2026-12-06"),
  beachStay: r(6, "At most 6 nights in one beach hotel.", "Dulan, 2026-12-11"),
  // --- Where the nights go (Kotiya only; liking.ts) ---
  tickedThing: r(3, "A ticked thing is worth 3 when Kotiya places nights (a tile's thing: its tile weight, 1, 0.6 or 0.4).", "Dulan, 2026-12-11"),
  popularLiked: r(0.5, "A liked thing gains up to 0.5 more by its popularity (0–100); popularity alone never decides.", "Dulan, 2026-12-11"),
  surfTail: r(1, "The Surf chip makes the beach after the trip worth 1, like Beaches as the first tile.", "Dulan, 2026-12-11"),
  newBeachNights: r(2, "Beaches first, when the only night by the sea would be 1 night at a new beach: with 2+ extra nights, 2 go to that beach.", "Dulan, 2026-12-12"),
} as const;
