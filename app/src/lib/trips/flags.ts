/**
 * A trip's flags (Dulan, 2026-12-15: the lists of trips live in data, `trips.flags`, filled from seed/trip-flags.json by migration 0055).
 * The rules stay in the code; which trips they touch is data, so a new trip needs no code change.
 */
export type TripFlag = "honeymoon-only" | "honeymoon-trip" | "family-named" | "classic-loop" | "start-summer" | "start-main"
  | "treatment-optional" | "ayur-summer-long" | "ayurveda" | "fixed-nights" | "ayur-shortest";
export type Flagged = { flags?: readonly string[] | null };
export const hasFlag = (t: Flagged | null | undefined, f: TripFlag) => !!t?.flags?.includes(f);
