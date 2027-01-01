// Tests written when the arrival and departure days allowed 3 h of road (Dulan 2026-12-18) build their trips with Kandy
// or Sigiriya as a stop too far for a light airport day. Since 2026-12-31 the days allow 4 h (WP3 fix 6, "4 h, airport
// night if over"). Those tests test other rules (must-dos, the search, the checker), so they keep the old value here;
// the 4 h trips are tested by the golden answers and plan.test.ts.
import { afterAll, beforeAll } from "vitest";
import { SOFT } from "../rules/soft";

export function oldAirportDrive(minutes = 180): void {
  let was = 0;
  beforeAll(() => {
    was = SOFT.airportDrive.value;
    SOFT.airportDrive.value = minutes;
  });
  afterAll(() => {
    SOFT.airportDrive.value = was;
  });
}
