// Knowledge the Kotiya 2.0 engine plans with: plain data, no dates (plan 2026-12-17, task 3).

export type KStop = {
  id: string;
  region: string | null;
  cluster: string | null;
  roles: string[];
  kind: "beach" | "hill" | "other";
  coast: "east" | "south-west" | null;
  minNights: number | null;
  idealNights: number | null;
  maxNights: number | null;
  maxStrict: boolean;
  // map point (decimal degrees), as the trip page's coordinates; null = none. The day-load rule needs it for side trips.
  lat: number | null;
  lng: number | null;
  // month 0-11 -> suitability 0-100 and whether it is closed; empty until location_months has rows
  months: Record<number, { score: number; closed: boolean }>;
};

// km 0 means the distance was not measured
export type KLeg = { a: string; b: string; minutes: number; km: number; allowed: boolean };

export type KThing = {
  id: string;
  // false = hidden: still loaded so old trips are checked and priced; new plans use only live things
  live: boolean;
  stop: string | null;
  minutes: number | null;
  timeText: string | null;
  // months it runs, 0-11; null = all year
  months: number[] | null;
  effort: "Easy" | "Moderate" | "Hard" | null;
  minAge: number | null;
  driveStop: string | null;
  driveMinutes: number | null;
  // map point of the thing (decimal degrees); null = none. The day-load rule needs it for side trips.
  lat: number | null;
  lng: number | null;
  // month 0-11 -> score 0-100 and whether it is closed; empty when experience_months has no rows for the thing
  monthScores: Record<number, { score: number; closed: boolean }>;
};

export type Knowledge = {
  stops: Record<string, KStop>;
  legs: KLeg[];
  things: Record<string, KThing>;
  version: string;
};
