/**
 * Kotiya's rules table (the rules clean-up, Dulan 2026-12-14). Every number Kotiya uses to pick a trip and set its nights lives here,
 * with a plain name, what it does, and who decided it when (decisions.md has the full lines). No other file holds these numbers:
 * code reads `RULES.<name>.value` where it uses it, never a copy, so a changed value counts everywhere at once.
 * Bans (a trip is left out) are in `BANS` in match.ts (stage 1, the filter); this table holds the scores and limits (stage 2).
 * `says` is written from the value, so the words never disagree with the number. `setRules` changes values while the site runs
 * (for the admin screen, later); `resetRules` puts back the values below.
 */
type Rule<T> = { value: T; readonly says: string; readonly decided: string };
const r = <T,>(value: T, says: (v: T) => string, decided: string): Rule<T> => {
  const rule: Rule<T> = { value, decided, get says() { return says(rule.value); } };
  return rule;
};
const pct = (v: number) => `${Math.round(v * 100)}%`;
const times = (v: number) => `x${v}`;

export const RULES = {
  // --- How well a trip fits the tiles (home and Kotiya, one engine) ---
  tileWeights: r([1, 0.6, 0.4], (v) => `The 1st, 2nd and 3rd tile count ${v.map(pct).join(", ")}.`, "Dulan, 2026-12-10"),
  tileFull: r(6, (v) => `${v} points are a full fit of one tile.`, "Dulan, 2026-12-05"),
  thingIncluded: r(2, (v) => `An included thing with the tile's tag scores ${v} points.`, "Dulan, 2026-12-05"),
  thingExtra: r(1, (v) => `An extra (add-on) with the tile's tag scores ${v} point${v === 1 ? "" : "s"}.`, "Dulan, 2026-12-05"),
  treatmentDay: r(2, (v) => `Ayurveda tile: each treatment night scores ${v} points.`, "Dulan, 2026-12-10"),
  tileBase: r(0.15, (v) => `Every trip starts the tile score at ${v}, so a trip with no fit can still be ranked.`, "builder, 2026-12-05"),
  focusBase: r(0.6, (v) => `A trip with no day for the tiles keeps ${pct(v)} of its score (the rest grows with the share of fitting days).`,
    "builder, 2026-12-05 (tested over 1,110 asks)"),
  // --- Group, season and length ---
  groupNotListed: r(0.5, (v) => `A trip not listed for the guest's group scores ${times(v)}.`, "Dulan, 2026-12-05"),
  monthOk: r(0.7, (v) => `A trip in an "OK" month (not great) scores ${times(v)}.`, "Dulan, 2026-12-05"),
  shortSeasonNoMonth: r(0.6, (v) => `No month given: a trip great in only 1–2 months scores ${times(v)}.`, "Dulan, 2026-12-05"),
  shortSeasonWider: r(0.6, (v) => `A trip great in only 1–2 months, when the guest's time has other months too, scores ${times(v)}.`, "Dulan, 2026-12-06"),
  shortTrip: r({ under: 5, factor: 0.8 }, (v) => `Home only: a trip under ${v.under} nights scores ${times(v.factor)}.`, "Dulan, 2026-12-05"),
  longTrip: r({ over: 16, factor: 0.85 }, (v) => `Home only: a trip over ${v.over} nights scores ${times(v.factor)}.`, "Dulan, 2026-12-05"),
  closedThing: r(0.85, (v) => `Each included thing closed in all the guest's months: ${times(v)}.`, "Dulan, 2026-12-06"),
  octoberWetShare: r(2, (v) => `October, no Beaches tile: a trip loses ${v} times its share of nights on the wet coast.`, "Dulan, 2026-12-13 (number: builder)"),
  roughSea: r({ nights: 4, factor: 0.5 }, (v) => `May–Sep: a trip with ${v.nights}+ south-west beach nights scores ${times(v.factor)}.`, "Dulan, 2026-12-14"),
  winterSunSummer: r(29, (v) => `With Ayurveda in May–Sep, A Month in the Sun only from ${v} nights.`, "Dulan, 2026-12-13"),
  // --- Pace and the guest's own answers ---
  fewerHotelChanges: r(0.4, (v) => `"Fewer hotel changes": a trip with mostly one-night stops scores ${times(v)}.`, "Dulan, 2026-12-14"),
  noHardClimbs: r(0.6, (v) => `"No hard climbs": a trip with a Hard day scores ${times(v)}.`, "Dulan, 2026-12-06"),
  beenBefore: r(0.6, (v) => `"Been here before": a trip on the classic loop scores ${times(v)}.`, "Dulan, 2026-12-06"),
  favourite: r(1.05, (v) => `Kotiya's favourite trip scores ${times(v)}.`, "Dulan, 2026-12-05"),
  romance: r(0.25, (v) => `Honeymooners: up to +${pct(v)} for the share of romantic days.`, "Dulan, 2026-12-10"),
  // --- The other trips shown (home's shorter and longer cards, Kotiya's "Also good") ---
  otherTrips: r({ fit: 0.5, nights: 2 }, (v) => `Other trips shown fit at least ${pct(v.fit)} as well as the best; home's shorter and longer cards differ by ${v.nights}+ nights.`,
    "Dulan, 2026-12-05 (the nights: builder)"),
  // --- Nights (Kotiya only) ---
  nightChange: r({ perNight: 0.05, floor: 0.5 }, (v) => `Each night added or taken off costs ${pct(v.perNight)} of the score (at most ${pct(1 - v.floor)}).`, "Dulan, 2026-12-06"),
  mainFeelChange: r({ share: 0.2, nights: 1 }, (v) => `The first tile's main-feeling trip wins only when its nights change by at most ${pct(v.share)} of its own nights (${v.nights} night${v.nights === 1 ? " is" : "s are"} always fine); else the best trip within that limit whose main feeling is another of the guest's tiles (none: the main-feeling trip after all).`,
    "Dulan, 2026-12-15 (1 night always fine: builder, to confirm with Dulan)"),
  stretch: r(2, (v) => `A trip is stretched to at most ${v} times its own nights.`, "Dulan, 2026-12-14"),
  shrink: r(0.5, (v) => `A trip is cut to at least ${pct(v)} of its own nights (the closest-trip fallback and Ayurveda "any nights" entries aside).`, "Dulan, 2026-12-15"),
  familyNamed: r({ who: ["solo", "friends", "couples", "honeymoon", "slow", "none"] },
    (v) => `${v.who.map((w) => (w === "none" ? "guests who gave no group" : w)).join(", ")} get a family-named trip (the flag family-named) only when no other trip fits.`,
    "Dulan, 2026-12-15; all groups but families: Dulan, 2026-12-15, home-answers review"),
  pillHalf: r(0.5, (v) => `A season of several months: a trip is shown only when it is great or OK in at least ${pct(v)} of them, and is Best fit or scores as great only when it is great in at least ${pct(v)} of them.`,
    "Dulan, 2026-12-15, home-answers review (the share: builder; to confirm with Dulan)"),
  maxLonger: r(14, (v) => `At most ${v} nights added to a trip.`, "Dulan, 2026-12-06"),
  addedPerStop: r(3, (v) => `At most ${v} nights added at one stop.`, "Dulan, 2026-12-06"),
  beachStay: r(6, (v) => `At most ${v} nights in one beach hotel.`, "Dulan, 2026-12-11"),
  // --- Where the nights go (Kotiya only; liking.ts) ---
  tickedThing: r(3, (v) => `A ticked thing is worth ${v} when Kotiya places nights (a tile's thing: its tile weight).`, "Dulan, 2026-12-11"),
  popularLiked: r(0.5, (v) => `A liked thing gains up to ${v} more by its popularity (0–100); popularity alone never decides.`, "Dulan, 2026-12-11"),
  surfTail: r(1, (v) => `The Surf chip makes the beach after the trip worth ${v}, like Beaches as the first tile.`, "Dulan, 2026-12-11"),
  newBeachNights: r(2, (v) => `Beaches first, when the only night by the sea would be 1 night at a new beach: with ${v}+ extra nights, ${v} go to that beach.`,
    "Dulan, 2026-12-12"),
};

export type RuleName = keyof typeof RULES;
type Values = { [K in RuleName]: (typeof RULES)[K]["value"] };
const DEFAULTS = structuredClone(Object.fromEntries(Object.entries(RULES).map(([k, v]) => [k, v.value]))) as Values;

/** Change rule values while the site runs (the admin screen, later). An unknown name is an error, so a typo never passes quietly. */
export function setRules(values: Partial<Values>) {
  for (const [k, v] of Object.entries(values)) {
    if (!(k in RULES)) throw new Error(`Unknown Kotiya rule "${k}"`);
    (RULES[k as RuleName] as Rule<unknown>).value = structuredClone(v);
  }
}
/** Put every rule back to the value in this file (tests use it after setRules). */
export const resetRules = () => setRules(structuredClone(DEFAULTS));
