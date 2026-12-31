// The objective registry (WP2-06): each signal a trip's score reads, and the one part or multiplier that owns it.
// score.ts says which signals each part and multiplier reads (READS); objectives.test.ts fails a signal read by a
// reader that neither owns it nor is listed as a deliberate second reader. The trial of 2026-12-31 (research/kotiya-2/
// wp0/13-wp2-06-moved-answers.md) found one signal read twice (the first tile's share); Dulan kept it on purpose.

/** A part of the weighted total, or a multiplier on the total (score.ts). */
export type Reader =
  | "interest"
  | "season"
  | "efficiency"
  | "stay"
  | "diversity"
  | "pace"
  | "commercial"
  | "firstTileLead"
  | "romance"
  | "beenBefore"
  | "outOfSeason";

export type Signal = {
  id: string;
  says: string;
  owner: Reader;
  /** a deliberate second reader, with who decided it */
  alsoReadBy?: { reader: Reader; why: string; decided: string }[];
};

export const SIGNALS: Signal[] = [
  {
    id: "tileShare",
    says: "For each feeling the guest picked: the trip's planned value for it / the best value reachable in the month.",
    owner: "interest",
    alsoReadBy: [
      {
        reader: "firstTileLead",
        why: "the first feeling leads: its share scales the whole total (final review I1)",
        decided:
          'Dulan 2026-12-31 ("Keep today\'s answers": removing it moved 264 of 766 answers, 140 with less of the first feeling)',
      },
    ],
  },
  {
    id: "tileDays",
    says: "The share of days with a thing for each feeling, weighted like the feeling.",
    owner: "interest",
  },
  { id: "monthScore", says: "Each stop's score in the month of each night, weighted by nights.", owner: "season" },
  {
    id: "routeInSeason",
    says: "The route type is in its season in the month (a route out of season is searched only when no route in season works; the trial changed no answer without it).",
    owner: "outOfSeason",
  },
  { id: "detourMinutes", says: "Road minutes over the shortest order of the same stops.", owner: "efficiency" },
  {
    id: "hotelCount",
    says: "The number of hotels outside the preferred range for the trip's nights.",
    owner: "efficiency",
  },
  {
    id: "nightsPerHotel",
    says: "Each hotel's nights against its ideal nights, and the one-night stops.",
    owner: "stay",
  },
  { id: "driveOverCap", says: "Minutes driven over the guest's daily drive cap, summed over the days.", owner: "pace" },
  {
    id: "tagVariety",
    says: "Distinct main feelings among the planned things / the planned things.",
    owner: "diversity",
  },
  { id: "romanceDays", says: "The share of days with a romantic thing (honeymoon only).", owner: "romance" },
  {
    id: "mostVisited",
    says: "Three or more of the most visited stops for a guest who has been before.",
    owner: "beenBefore",
  },
  { id: "price", says: "Commercial fit (0 until prices come in).", owner: "commercial" },
];
