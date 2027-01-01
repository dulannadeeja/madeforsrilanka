// Summer beach on the east coast (WP3 fix 7; Dulan 2026-12-31, "East coast first"): from May to September the sea on
// the south-west coast is rough. A guest who picked Beaches gets, first, a trip with beach nights on the east coast,
// whenever the search found one; a south-west beach only when none fits (the trip page then says the sea can be rough).
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import type { Candidate } from "../rank/pick";

/** May to September (months 4 to 8, 0 = January). */
export const EAST_SUMMER = [4, 5, 6, 7, 8];

const eastBeach = (c: Candidate, k: Knowledge) =>
  c.it.stays.some((s) => s.nights > 0 && k.stops[s.stop]?.kind === "beach" && k.stops[s.stop]?.coast === "east");

/** The trips that come first for this guest, or nothing when the rule does not apply or no trip has an east beach. */
export function summerFirst(p: Profile, k: Knowledge, c: Candidate[]): ((x: Candidate) => boolean) | undefined {
  if (p.month == null || !EAST_SUMMER.includes(p.month) || !p.tiles.includes("beach")) return undefined;
  return c.some((x) => eastBeach(x, k)) ? (x) => eastBeach(x, k) : undefined;
}
