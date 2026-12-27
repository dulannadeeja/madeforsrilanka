import { createHash } from "node:crypto";
import type { Itinerary } from "./types";

export const ALGO_VERSION = "2.8.0"; // 2.1.1: plain lines never name a region the trip has no stay in; region lines in plain words (Dulan 2026-12-19, answer 3); 2.1.2: guest texts name stops and things, not ids (answer 4); 2.1.3: a cut route list with no first-tile stop is searched again with one needed (review I-1); 2.1.4: region lines say "on" for a coast (review M-1); 2.1.5: the first choice wins over the season, the search for a first-tile stop runs whenever no trip has one (N-1); 2.2.0: each day keeps a time line: things get real slots (slot_alt too), nothing at the stop before arriving, repair keeps it (WP1-04); 2.3.0: must-do swaps and unkept commitments are typed records; an extra is offered only when a day of its stay can take it (WP1-05, audits A04, A13); 2.4.0: one work budget across all searches, an optional time limit, searchComplete with truncation reasons (WP1-06, audits A05, A07); 2.5.0: on the train day driveMin is the road actually driven (to the station) and trainMin the train; Slower pace compares road + train (WP1-08, audit A08); 2.6.0: when no route of a route family passes the checker, the search goes on to the next family, until a checked trip or the work budget ends (WP1-09, audit A09); 2.7.0: each picked tile the trip does not serve gets a typed record and costs "exact"; a picked tile with nothing planned for it gets its best near thing within the hard limits (second try); the tile reason counts only things whose main tag is the tile; the season reason says when the route type is out of season; a name or plain line promises a safari, Wilpattu or lagoon days only with something planned there (WP1-12, tourism panel F-16 to F-19, defect N9); 2.7.1: a safari, wildlife, leopards or elephants need a planned thing whose main tag is wildlife, "Wilpattu" the Wilpattu safari, a lagoon a planned lagoon thing; else the neutral name and a line that names the parks; no second try beyond the guest's pace (Dulan 2026-12-27, "Keep Relaxed limits"); no month in the tile lines (WP1-12 review); 2.7.2: a safari needs a safari thing (SAFARI_THINGS), leopards a leopard park, elephants an elephant thing, the rainforest a rainforest thing, a lagoon a lagoon thing in the north-west; region lines name the parks and the rainforest by their stops when nothing there does it; repaired trips keep the extras that serve a tile said not to fit (WP1-12 review 2); 2.8.0: when no trip has a stop for the first tile after the search with one needed, a last search uses short routes up to 6 nights, also in the needed stops' regions; a short route over 4 nights is "Island Days, Your Way" (WP1-13, defects N1, A14)
export const RULES_VERSION = "2.14.1"; // 2.2.0: airportDays checks only the arrival and departure days (2026-12-18); 2.3.0: stopNights checks each airport stay on its own, chipKept reads chip-x tags (2026-12-18); 2.4.0: the Ella train replaces the road only on the day into Ella (2026-12-18); 2.5.0: score numbers outOfSeason and basesOutside join the registry (2026-12-18); 2.5.1: firstTileLead, one shared interest denominator (final review I1, 2026-12-18); 2.5.2: kidsOnly (final review I2); 2.5.3: why lines by kind, "stop <id>" for stops (final review M1); 2.6.0: firstTileStop reads the stop data: hist, wild, tea and beach first need their kind of stop, or "first <tile>: …" (Dulan 2026-12-19, answer 2); 2.6.1: day loads read a thing's own minutes before its label (the Ella train 210, answer 5); 2.7.0: timeline: fixed times kept, no slot over its minutes, nothing at the stop before the guest arrives, no thing twice a day (WP1-04, audit A02); 2.8.0: mustDoKept, includedStops, firstTileStop, chipKept and stopNights read only typed records; free text never counts; reasons the checker can test are tested (WP1-05, audit A04); 2.9.0: workBudget 2000 joins the registry (WP1-06, audit A05); 2.10.0: the checker counts days and roads on its own (validate/count.ts) and checks the trip's shape: dayCount, dayNumbers, daysFollowStays, continuity, oneEachDay (out of timeline), freeDayFree, departureDayEmpty, knownHotel, monthRange, roadKnown (an unknown road is never 0), driveMinTrue (train-day exception until WP1-08) (WP1-07, audits A10, N5); 2.11.0: driveMinTrue has no train-day exception (the drive to the station), trainMinTrue checks the train minutes (WP1-08, audit A08); 2.12.0: freeDayFree: a thing marked as free time is a thing on a free day (WP1-10, corruption suite); 2.13.0: the beach limit (6 nights) is the registry value SOFT.beachStay, in the hash; Kotiya 1's run-time RULES.beachStay no longer moves Kotiya 2.0 (WP1-11, Q01.5); 2.14.0: tileServed: every picked tile is served (its kind of stop and a planned thing with it as main tag; Beaches: the stop), or a true typed reason (noStop, noneNear, noFit) (WP1-12, tourism panel F-16/F-17); 2.14.1: tileServed's "noneNear" counts a thing whose main tag is Ayurveda only for a guest who picked Ayurveda, as the scheduler plans (WP1-12 review)

// JSON with object keys sorted recursively; array order is kept.
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const parts = Object.keys(obj)
      .sort()
      .filter((k) => obj[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`);
    return `{${parts.join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function hash12(value: unknown): string {
  return createHash("sha256").update(stableStringify(value)).digest("hex").slice(0, 12);
}

// Version of the knowledge data: first 12 hex chars of SHA-256 of stable JSON.
export function dataVersion(k: unknown): string {
  return hash12(k);
}

// Same trip content gives the same id; names and text do not count.
export function itineraryId(it: Omit<Itinerary, "id">): string {
  return hash12({ stays: it.stays, days: it.days, month: it.month, start: it.start });
}