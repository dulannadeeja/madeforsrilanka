// Knowledge the Kotiya 2.0 engine plans with: plain data, no dates (plan 2026-12-17, task 3).

export type KStop = {
  id: string;
  // the name guests see ("Hikkaduwa"); guest texts name a stop by it, never by its id (Dulan 2026-12-19, answer 4)
  name: string;
  region: string | null;
  cluster: string | null;
  roles: string[];
  kind: "beach" | "hill" | "other";
  coast: "east" | "south-west" | null;
  minNights: number | null;
  idealNights: number | null;
  maxNights: number | null;
  maxStrict: boolean;
  // map point (decimal degrees), as the trip page's coordinates; null = none. The day-load rule needs it for side
  // trips.
  lat: number | null;
  lng: number | null;
  // month 0-11 -> suitability 0-100 and whether it is closed; empty until location_months has rows
  months: Record<number, { score: number; closed: boolean }>;
};

// km 0 means the distance was not measured
export type KLeg = { a: string; b: string; minutes: number; km: number; allowed: boolean };

export type KThing = {
  id: string;
  // the name guests see; guest texts name a thing by it, never by its id (Dulan 2026-12-19, answer 4)
  name: string;
  // false = hidden: still loaded so old trips are checked and priced; new plans use only live things
  live: boolean;
  stop: string | null;
  minutes: number | null;
  timeText: string | null;
  // the label is the whole day trip from the pickup town, road included: no road is added (experiences.road_included;
  // interim for 4 day trips until Dulan gives their time at the place, WP1-15 review)
  roadIncluded?: boolean;
  // months it runs, 0-11; null = all year
  months: number[] | null;
  effort: "Easy" | "Moderate" | "Hard" | null;
  minAge: number | null;
  driveStop: string | null;
  driveMinutes: number | null;
  // map point of the thing (decimal degrees); null = none. The day-load rule needs it for side trips.
  lat: number | null;
  lng: number | null;
  // where it happens (experiences.place_kind, Dulan 2026-12-29): "place" needs a map point; "stay" = where the guest
  // stays or all over the island (no point, no nearest stop); missing = "place"
  placeKind?: "place" | "stay";
  // month 0-11 -> score 0-100 and whether it is closed; empty when experience_months has no rows for the thing
  monthScores: Record<number, { score: number; closed: boolean }>;
  // tag id -> how strongly the thing fits it (thing_tags strength 2 = primary, 1 = secondary)
  tags: Record<string, "primary" | "secondary">;
  // Catalogue layers (migration 0064). offer: what we do with it; facts: whether its facts are approved.
  offer: "paid" | "discovery" | "specialist" | "editorial" | "withheld";
  facts: "checked" | "draft" | "withheld";
  // a variant's main thing; null = none
  parent: string | null;
  needsBooking: boolean;
  // editorial only, never used by the planner
  pillar: string | null;
  // stop id -> one-way drive minutes from that stop (thing_drives); {} when none
  drives: Record<string, number>;
  // how popular it is, 0-100
  popularity: number;
  iconic: boolean;
  // time slot of a day (sunrise, morning, midday, afternoon, evening); null = none
  slot: string | null;
  slotFixed: boolean;
  // another slot that works (experiences.slot_alt, seed/slots.json; e.g. a safari's afternoon drive); a fixed time may
  // be either
  slotAlt: string | null;
  // good with kids
  kids: boolean;
  // the "Anything special?" chip it answers; null = none
  chip: string | null;
  // things to do instead when this one is closed
  openInstead: string[];
  dayTrip: boolean;
  // feeling words (experiences.feelings), for the romantic check
  feelings: string[];
};

/**
 * True when the thing does not run in month m (0–11). Kotiya 2 month rows win (rafting is open all year, Dulan
 * 2026-12-17); Kotiya 1 months are the fallback.
 */
export const closedIn = (t: KThing, m: number): boolean =>
  Object.keys(t.monthScores).length ? !!t.monthScores[m]?.closed : t.months != null && !t.months.includes(m);

/**
 * A thing that runs in only a few months of the year (a festival: Esala Perahera, the Vesak lanterns). With no month
 * from the guest it is not planned: the trip may be in any month (WP3 finish check, 2027-01-01; builder, to confirm
 * with Dulan). The data has a gap here: the others run in 4 months or more.
 */
export const SHORT_SEASON = 3;
export const shortSeason = (t: KThing): boolean =>
  Array.from({ length: 12 }, (_, m) => m).filter((m) => !closedIn(t, m)).length <= SHORT_SEASON;

/** Only these are planned: live, facts checked, and offered as paid or discovery. A missing fact is never a pass. */
export function plannable(t: KThing): boolean {
  return t.live && t.facts === "checked" && (t.offer === "paid" || t.offer === "discovery");
}

/**
 * A guest under this age is a young child (decisions.md 2026-12-17 Q5: families with a child under 12 start on
 * Relaxed).
 */
export const CHILD_UNDER = 12;

/**
 * With a guest under 12, only things good with kids, or with a set minimum age the youngest meets (Kotiya 1's `(!ch ||
 * x.kids)`, carry-over row 90; final review I2). Unknown is never safe: `kids` not true and no minimum age is not OK.
 */
export function kidsOk(t: KThing, ages: number[]): boolean {
  const youngest = ages.length ? Math.min(...ages) : Infinity;
  // a stated minimum age wins over the kids flag and the CHILD_UNDER line (rafting from 14 for a 12-year-old; fix 8)
  if (t.minAge != null) return t.minAge <= youngest;
  return youngest >= CHILD_UNDER || t.kids === true;
}

// A thing to do on the way between two stops, entered by hand: quick, short or excursion detour
export type KLegStop = { a: string; b: string; thing: string; band: "quick" | "short" | "excursion"; extra: number };

// A stage of a route skeleton: a region, whether it is needed and its nights
export type SkeletonStage = { region: string; required: boolean; minNights: number; maxNights: number };

// A cluster: stops close together in one region (Kotiya picks one base and visits the others as day trips)
export type KCluster = { region: string; stops: string[] };

export type KSkeleton = {
  name: string;
  plainLine: string;
  nights: { min: number; max: number };
  stages: SkeletonStage[];
  directions: string[];
  months: number[];
  whoFor: string[];
  /**
   * For some guests only (N10; Dulan 2027-01-01): a guest whose first tile is `forTile`, or who asks for a stop in
   * `forRegion`; a Relaxed guest only by the asked stop. Unset: for every guest.
   */
  forTile?: string;
  forRegion?: string;
};

// kind: feeling (the 8 tiles), chip or need
export type KTag = { kind: string; name: string };

export type Knowledge = {
  stops: Record<string, KStop>;
  legs: KLeg[];
  things: Record<string, KThing>;
  clusters: Record<string, KCluster>;
  skeletons: Record<string, KSkeleton>;
  tags: Record<string, KTag>;
  legStops: KLegStop[];
  // Hotels a stay may name, by id, with their stop (WP1-07, checker rule knownHotel). Not loaded yet: Kotiya 2.0
  // chooses no hotel (every stay's hotel is null) until the commercial work (WP4) gives hotels ids; until then a named
  // hotel fails.
  hotels?: Record<string, { stop: string }>;
  version: string;
};
