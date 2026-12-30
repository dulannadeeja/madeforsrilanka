// The Itinerary contract: one format for ready and built trips, saved as a
// snapshot (spec §4; S07-17, S10-17).
import type { Op } from "./ops";

export type DayItem = {
  thing: string;
  slot: string;
  minutes: number;
  kind: "included" | "extra" | "free";
};

export type ItineraryStay = {
  stop: string;
  nights: number;
  transport: "driver" | "transfer";
  hotel: string | null;
};

export type ItineraryDay = {
  n: number;
  stop: string;
  from: string | null;
  // the minutes of road the car drives the guests: on the day into Ella with the train, only the drive to the station
  // (WP1-08, A08)
  driveMin: number;
  // the minutes on the Ella train, only on the day into Ella with the train; left out on every other day (WP1-08, A08)
  trainMin?: number;
  items: DayItem[];
};

export type Itinerary = {
  id: string;
  /**
   * `paidDays`: a ready trip's extension thing done every day (the wellness treatment, E3; Dulan 2026-12-30, one a
   * night): planned on one day (onceATrip) and paid for this many days.
   */
  source:
    | { kind: "ready"; trip: string; variant: string; paidDays?: Record<string, number> }
    | { kind: "built"; skeleton: string };
  name: string;
  plainLine: string;
  // start = arrival date when known (S06-05, S06-06)
  start: string | null;
  month: number | null;
  totalNights: number;
  stays: ItineraryStay[];
  days: ItineraryDay[];
  // missing data that makes the trip provisional (S10-10); words for people only: no rule reads them (WP1-05, A04)
  provisional: string[];
  // a must-do done as another thing, by a rule (WP1-05; R10.05, Q12.5, A04)
  substitutions: Substitution[];
  // a commitment the trip does not keep, with a reason key the checker can test (WP1-05, A04)
  unresolved: Unresolved[];
  rulesVersion: string;
  dataVersion: string;
  algoVersion: string;
  /** The number of changes since the trip was made (WP2-05, audit H): `id` and `revision` name one exact state. */
  revision: number;
  /** Every change, in order (ops.ts): replaying them gives this trip. */
  ops: Op[];
};

/** Why a must-do is done as another thing: the rule that took it out (repair step 2, or closed at planning). */
// "noOpenDay": open on some days it could be done, closed on the others, and no open day fits it (gate re-review
// 2026-12-29)
export type SwapReason = "closed" | "noOpenDay" | "age" | "kids" | "tooHard";
export type Substitution = { kind: "mustDo"; ref: string; replacedBy: string; reason: SwapReason; authority: "rule" };

/** What the guest asked for and the trip does not keep. */
export type CommitKind = "mustDo" | "chip" | "include" | "firstTile" | "stopNights" | "tile";
export type MissReason =
  | "notOffered"
  | "closed"
  | "age"
  | "kids"
  | "tooHard"
  | "ayurTileOnly"
  | "alreadyIn"
  | "noFit" // must-do
  | "noOpenPlace"
  | "notForGroup"
  | "noPlaceOnRoute" // chip (and noFit)
  | "noTripFits" // asked stop, first tile
  | "needsNights" // asked stop: it fits only at more nights than asked; the Alternative has it (WP1-14)
  | "notWithOthers" // asked stop, first tile: a checked trip has it, not with the other answers (audit C)
  // asked stop, first tile: the search was cut before it could check it (audit C; Dulan 2026-12-28, "Search longer")
  | "notChecked"
  // asked stop: not in this trip with the other answers; another shown option stays there (WP1-14 review 3); first
  // tile: another shown option keeps it (WP1-16)
  | "otherOption"
  | "longStay" // a stop over its (not strict) maximum
  | "noStop"
  | "noneNear"; // a picked tile (and noFit): no night at a stop for it; nothing for it near the stays (WP1-12)
/**
 * `via`: the open alternative that was tried for a closed must-do; `other`: the thing already in the trip (alreadyIn).
 */
export type Unresolved = { kind: CommitKind; ref: string; reason: MissReason; via?: string; other?: string };
