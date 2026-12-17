// The Itinerary contract: one format for ready and built trips, saved as a
// snapshot (spec §4; S07-17, S10-17).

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
  driveMin: number;
  items: DayItem[];
};

export type Itinerary = {
  id: string;
  source: { kind: "ready"; trip: string; variant: string } | { kind: "built"; skeleton: string };
  name: string;
  plainLine: string;
  // start = arrival date when known (S06-05, S06-06)
  start: string | null;
  month: number | null;
  totalNights: number;
  stays: ItineraryStay[];
  days: ItineraryDay[];
  // missing data that makes the trip provisional (S10-10)
  provisional: string[];
  rulesVersion: string;
  dataVersion: string;
  algoVersion: string;
};
