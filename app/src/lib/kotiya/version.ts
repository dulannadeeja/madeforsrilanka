import { createHash } from "node:crypto";
import type { Itinerary } from "./types";

// Algorithm versions, one entry each (oldest first; a long entry goes on over indented lines):
// 2.1.1: plain lines never name a region the trip has no stay in; region lines in plain words (Dulan 2026-12-19, answer
//   3)
// 2.1.2: guest texts name stops and things, not ids (answer 4)
// 2.1.3: a cut route list with no first-tile stop is searched again with one needed (review I-1)
// 2.1.4: region lines say "on" for a coast (review M-1)
// 2.1.5: the first choice wins over the season, the search for a first-tile stop runs whenever no trip has one (N-1)
// 2.2.0: each day keeps a time line: things get real slots (slot_alt too), nothing at the stop before arriving, repair
//   keeps it (WP1-04)
// 2.3.0: must-do swaps and unkept commitments are typed records; an extra is offered only when a day of its stay can
//   take it (WP1-05, audits A04, A13)
// 2.4.0: one work budget across all searches, an optional time limit, searchComplete with truncation reasons (WP1-06,
//   audits A05, A07)
// 2.5.0: on the train day driveMin is the road actually driven (to the station) and trainMin the train; Slower pace
//   compares road + train (WP1-08, audit A08)
// 2.6.0: when no route of a route family passes the checker, the search goes on to the next family, until a checked
//   trip or the work budget ends (WP1-09, audit A09)
// 2.7.0: each picked tile the trip does not serve gets a typed record and costs "exact"; a picked tile with nothing
//   planned for it gets its best near thing within the hard limits (second try); the tile reason counts only things
//   whose main tag is the tile; the season reason says when the route type is out of season; a name or plain line
//   promises a safari, Wilpattu or lagoon days only with something planned there (WP1-12, tourism panel F-16 to F-19,
//   defect N9)
// 2.7.1: a safari, wildlife, leopards or elephants need a planned thing whose main tag is wildlife, "Wilpattu" the
//   Wilpattu safari, a lagoon a planned lagoon thing; else the neutral name and a line that names the parks; no second
//   try beyond the guest's pace (Dulan 2026-12-27, "Keep Relaxed limits"); no month in the tile lines (WP1-12 review)
// 2.7.2: a safari needs a safari thing (SAFARI_THINGS), leopards a leopard park, elephants an elephant thing, the
//   rainforest a rainforest thing, a lagoon a lagoon thing in the north-west; region lines name the parks and the
//   rainforest by their stops when nothing there does it; repaired trips keep the extras that serve a tile said not to
//   fit (WP1-12 review 2)
// 2.8.0: when no trip has a stop for the first tile after the search with one needed, a last search uses short routes
//   up to 6 nights, also in the needed stops' regions; a short route over 4 nights is "Island Days, Your Way" (WP1-13,
//   defects N1, A14)
// 2.9.0: replaces the last search of 2.8.0: a short trip (3 to SOFT.shortTripMax nights) of a guest with tiles has one
//   or two stops in the areas of the tiles (stops with a thing near them whose main tag is a tile; Beaches: a beach
//   stop) or stops the guest asked for, in every search; a short trip counts only when it serves the first tile with a
//   planned thing, while some trip does (Dulan 2026-12-27, "Always, few stops"; WP1-13)
// 2.10.0: a trip of up to SOFT.shortTripMax nights that plans nothing for the first tile does not keep the first
//   choice: trips that keep it first, then trips without the stop, a thin trip last (Dulan 2026-12-27, "Park only if
//   activity"; WP1-13 review 2)
// 2.10.1: in a short route, a far interest stop (not asked, road from the airport over SOFT.airportDrive) must plan a
//   thing for one of the tiles, else the trip is thin; among trips without the first-tile stop, those that plan a
//   first-tile thing come first (WP1-13 review 3)
// 2.10.2: a 1-night stopover (straight from the stop before to the stop after would pass SOFT.airportDrive at the
//   airport, else DRIVE_LIMIT) is not an idle interest stop; thin trips are dropped while anything else is left (WP1-13
//   review 4)
// 2.10.3: a stopover must be on the way: through it at most SOFT.stopoverDetour longer than straight (WP1-13 review 5)
// 2.11.0: an asked stop that does not fit the asked nights: Best match keeps the nights and drops only the stops that
//   block (the smallest sets); each trip says why with a typed record; the Alternative is the trip with every asked
//   stop at the fewest extra nights, up to SOFT.askedStopFactor x the asked nights, labelled `longer`; the conflicts
//   come from Best match's own stays (WP1-14, defects N2, T2; Dulan 2026-12-19, "Offer a longer option")
// 2.12.0: the first choice wins over asked stops (Dulan 2026-12-28, "First interest wins"): each asked stop is tried
//   alone, then the most that fit together, then (when none of those keeps the first choice) the trip without them;
//   Best match keeps the first choice, the Alternative keeps the most asked stops (`keeps`) unless the longer trip has
//   more; the longer trip looks only for stops that can stay; each asked-stop search uses at most a quarter of the work
//   left and says when it is cut (WP1-14 review)
// 2.13.0: the asked-stop search starts as in 2.11.0 (every known asked stop but one, each in turn, with the whole
//   budget); only while no trip keeps the first choice are the other stops tried alone and then fewer together (half
//   the work left; trips found before a cut are kept); among trips that keep the first choice, Best match has the most
//   asked stops; "needs more nights" only for a stop that does not fit alone at the asked nights; the options are Best
//   match, the trip with the most asked stops at the same nights, then the longer trip; Slower pace only when a place
//   is free (Dulan 2026-12-28, "Drop Slower pace", "First interest wins"; WP1-14 review 2)
// 2.14.0: the longer trip is Best match's trip plus the asked stops it lacks: it keeps the asked stops Best match keeps
//   and the first interest, at the fewest extra nights; only when none fits, kept asked stops are let go (the fewest
//   first), then the first interest, said by longerForStopNoFirst; a stop another shown option stays at gets the record
//   otherOption (WP1-14 review 3)
// 2.15.0: every thing counts its road there and back from the night's stop (on a moving day its detour), a label of 6 h
//   or more too (it was a full day "road included", 0 driving); the Ella train and Yala keep their own counts (WP1-15,
//   defect N3)
// 2.15.1: a thing whose data says road_included (4 day trips whose label is the whole day from the pickup town:
//   Ratnapura gem mines, Mannar, Knuckles, the waterfalls by 4x4) counts its label and no road (WP1-15 review; interim
//   until Dulan gives their times)
// 2.16.0: a trip with a stop where nothing near it for the guest's feelings fits their pace (thingLoad, the pace caps)
//   and nothing for them is planned there comes after the trips without one, among trips with as many asked stops and
//   the same tiles served; asked, must-do, airport-near, stopover and beach stops are allowed (Dulan 2026-12-28, "Skip
//   such stops")
// 2.16.1: any stop where the trip plans nothing for the feelings counts, also one with nothing for them near; a beach
//   stop is allowed for a beach guest only (Dulan 2026-12-28, "Only for beach guests"); such a trip gives way only to a
//   trip that serves at least as much (asked stops, tiles, must-dos and chips), and Best match never serves less than
//   before (WP1-15 review)
// 2.16.2: the must-dos and chips are compared by name: the trip it gives way to keeps every one it keeps (WP1-15 review
//   2)
// 2.17.0: the must-dos come before the first choice; when Best match keeps a must-do in place of the first choice,
//   another option keeps the first choice (keepsFirstChoice, firstTileOtherTrip); a named Ayurveda must-do is planned
//   without the Ayurveda tile (Dulan 2026-12-19, WP0 questions 2 and 4; WP1-16, defects T1, T7)
// 2.18.0: "Must-do wins" (Dulan 2026-12-28): when every trip with all the asked stops leaves out a must-do, the
//   asked-stop search runs, so Best match keeps the must-do with as many asked stops as fit; the first-choice trip is
//   searched again at Best match's nights with routes that need no must-do stop; the longer trip keeps the must-dos
//   Best match keeps, else says what it lacks (longerForStopNoMust, longerForStopNoMustFirst), and says
//   longerForStopNoFirst whenever it lacks the first choice; includeOtherTripMust names the must-do that blocks an
//   asked stop; when Best match's first-tile record says another option has a stop for it, the line says so
//   (firstTileOtherOption, not firstTileMissing) (WP1-16 review I1, I2, M2)
// 2.19.0: a final check over every shipped option, as it ships (finalGate, validateResult): an option that fails is
//   dropped, a failing Best match leaves no option ("needs-assistance") (audit G, 2026-12-28; builder, to confirm with
//   Dulan)
// 2.20.0: after an option is dropped by the final check, a record of another option that pointed at it is said again
//   from what is shown (noTripFits, "does not fit in this trip with your other answers"), and "needs more nights" is a
//   guest line only while the longer trip is shown (audit G review M1, M4)
// 2.20.1: when the final check drops the option with the first tile's stop, Best match says "does not fit in this trip
//   with your other answers; ask our crew" (firstTileNotThisTrip), not "no trip … fits" (audit B review, minor 3)
// 2.21.0: "no trip fits" only with proof: an asked stop tried alone in a search that was not cut (triedAlone only
//   then), or one no one can stay at; a stop some checked trip stays at is notWithOthers; a stop or first tile the
//   search did not get to is notChecked ("We did not get to check …; ask our crew"); the result carries the evidence;
//   the work budget counts what the plan costs (route searches, routes built, their nights × tiles, the scheduler's
//   tries, the nights checked; units of about 1 ms), and a search it would cut goes on up to workLonger × the budget
//   (audit C, part of audit F; Dulan 2026-12-28, "Search longer", "Up to 5 seconds")
// 2.21.1: a route search trimmed by the beam or the candidate limit proves nothing either: an asked stop alone or the
//   first tile whose search was trimmed is notChecked; a first tile some checked trip has a stop for is notWithOthers
//   (audit C review I1)
// 2.22.0: open or closed is judged per day in the scheduler too: a must-do open on a later day of the trip is planned
//   on that day, its open alternative only when it is closed on every day it could be done; a thing open on a day of a
//   stay stays a candidate there (with no start date every day is in the arrival month, as before); an asked stop
//   another option has names no cause unless a checked trip shows the first choice blocks it (includeOtherOptionStay)
//   (audit D; audit C re-review)
// 2.23.0: fixed-time things on the road get slots of their own (none shared, none overlapping, each before the guest
//   arrives) (audit E); a must-do open on some days it could be done but fitting on none of them is done as its open
//   alternative, as when it is closed on all (audit D review, minor 1); "nothing near" for a tile counts a thing open
//   on some day at the stop (audit D review, minor 3); the knowledge is read in one read-only snapshot (audit I)
// 2.24.0: a chip's "no open place" is judged per day, as the must-dos (each day by its own date; no start date: the
//   arrival month, as before) (WP1-10 gaps)
// 2.25.0: a closed must-do's stand-in is never a thing already planned nor another of the guest's must-dos, in the
//   scheduler and repair (Dulan 2026-12-29, "No second safari")
// 2.26.0: the landing day plans nothing before the afternoon (Dulan 2026-12-29, "Nothing before afternoon"); a must-do
//   left out or done as its stand-in has a guest line with the true cause; the "at most N hours of driving" line counts
//   the side trips; the guest lines and status are checked as the result ships (gate review 2026-12-29: I2, I3, M1, M3,
//   M5)
// 2.27.0: the landing day plans its first thing from 12 noon (Dulan 2026-12-29, "From 12 noon"); a must-do open on some
//   days but with no open day that fits is swapped with its own reason, noOpenDay, and its own line (gate re-review)
// 2.28.0: the trace has no clock value (`ms` moved to planMs): the same answers and knowledge give the same result
//   byte for byte, so a saved plan can be replayed (WP2-03)
// 2.29.0: every change to a candidate trip is an operation with a revision and a reason (`ops`, `revision`, ops.ts;
//   WP2-05, audit H); trips and answers are the same
// 2.29.1: a record the final check points again at "no trip fits" gets that reason's words (WP2-05 part 2 review)
// 2.30.0: a Hard climb for the Slow and easy group is offered as an extra, not planned in the days, unless the guest
//   asked for it (WP3; Dulan 2026-12-31, "Offer as an extra")
// 2.31.0: one thing alone on a Relaxed full day keeps no free hour, so the Udawalawe safari fits (WP3; Dulan
//   2026-12-31, "Yes, let the safari go over", "Any one big activity")
// 2.32.0: an empty full day at a stop that is not a beach gets the stop's most popular thing that suits the guest
//   (WP3; Dulan 2026-12-31, "Beach free is fine", "Add the place's highlight")
// 2.33.0: a highlight for an empty day is never a second safari (Dulan 2026-12-31, "No second safari")
// 2.34.0: Another idea is first another route type than Best match and Slower pace with half its stops different;
//   the same route type gets its own plain line (planner/names.ts; Dulan 2026-12-31, "Strict, lower the bar", "Same
//   trip, new name line")
// 2.35.0: May to September a Beaches guest gets a trip with east-coast beach nights first (WP3 fix 7, Dulan 2026-12-31)
// 2.36.0: a stated minimum age wins over the kids flag and the under-12 line (kidsOk; WP3 fix 8, Dulan 2026-12-31);
//   a near stay (not a beach) of 2+ nights with nothing planned gives way (Dulan 2027-01-01, "Use the narrower one")
// 2.37.0: a route type may be for some guests only (skeletons.for_tile, for_region: the N10 east-coast short trips, for
//   a first tile Beaches or an asked east-coast stop; Relaxed only by the asked stop; Dulan 2027-01-01), and such a
//   route type is never stretched past its nights (Dulan 2027-01-01, "Keep the 9-night cap")
// 2.38.0: one dawn a day, on the road or at the stop; with no month no festival (3 months or fewer a year) is planned
//   (WP3 finish check, 2027-01-01)
export const ALGO_VERSION = "2.38.0";
// Rules versions, one entry each (oldest first; a long entry goes on over indented lines):
// 2.2.0: airportDays checks only the arrival and departure days (2026-12-18)
// 2.3.0: stopNights checks each airport stay on its own, chipKept reads chip-x tags (2026-12-18)
// 2.4.0: the Ella train replaces the road only on the day into Ella (2026-12-18)
// 2.5.0: score numbers outOfSeason and basesOutside join the registry (2026-12-18)
// 2.5.1: firstTileLead, one shared interest denominator (final review I1, 2026-12-18)
// 2.5.2: kidsOnly (final review I2)
// 2.5.3: why lines by kind, "stop <id>" for stops (final review M1)
// 2.6.0: firstTileStop reads the stop data: hist, wild, tea and beach first need their kind of stop, or "first <tile>:
//   …" (Dulan 2026-12-19, answer 2)
// 2.6.1: day loads read a thing's own minutes before its label (the Ella train 210, answer 5)
// 2.7.0: timeline: fixed times kept, no slot over its minutes, nothing at the stop before the guest arrives, no thing
//   twice a day (WP1-04, audit A02)
// 2.8.0: mustDoKept, includedStops, firstTileStop, chipKept and stopNights read only typed records; free text never
//   counts; reasons the checker can test are tested (WP1-05, audit A04)
// 2.9.0: workBudget 2000 joins the registry (WP1-06, audit A05)
// 2.10.0: the checker counts days and roads on its own (validate/count.ts) and checks the trip's shape: dayCount,
//   dayNumbers, daysFollowStays, continuity, oneEachDay (out of timeline), freeDayFree, departureDayEmpty, knownHotel,
//   monthRange, roadKnown (an unknown road is never 0), driveMinTrue (train-day exception until WP1-08) (WP1-07, audits
//   A10, N5)
// 2.11.0: driveMinTrue has no train-day exception (the drive to the station), trainMinTrue checks the train minutes
//   (WP1-08, audit A08)
// 2.12.0: freeDayFree: a thing marked as free time is a thing on a free day (WP1-10, corruption suite)
// 2.13.0: the beach limit (6 nights) is the registry value SOFT.beachStay, in the hash; Kotiya 1's run-time
//   RULES.beachStay no longer moves Kotiya 2.0 (WP1-11, Q01.5)
// 2.14.0: tileServed: every picked tile is served (its kind of stop and a planned thing with it as main tag; Beaches:
//   the stop), or a true typed reason (noStop, noneNear, noFit) (WP1-12, tourism panel F-16/F-17)
// 2.14.1: tileServed's "noneNear" counts a thing whose main tag is Ayurveda only for a guest who picked Ayurveda, as
//   the scheduler plans (WP1-12 review)
// 2.15.0: shortTripMax (6) joins the registry: short trips up to 6 nights in the areas of the guest\'s tiles (Dulan
//   2026-12-27, "Always, few stops"; WP1-13)
// 2.16.0: stopoverDetour (90) joins the registry: a stopover must be on the way (builder, to confirm with Dulan; WP1-13
//   review 5)
// 2.17.0: askedStopFactor (2) joins the registry; includedStops takes the reason needsNights (the stop fits only at
//   more nights; the Alternative has it) (WP1-14, Dulan 2026-12-19 "Offer a longer option"; the number: builder, to
//   confirm with Dulan)
// 2.17.1: askedStopFactor 2 decided by Dulan 2026-12-28 ("Up to 2 × nights")
// 2.18.0: includedStops takes the reason otherOption (another shown option stays at the asked stop; WP1-14 review 3)
// 2.19.0: dayLimit counts the road of a long thing (6 h or more) too: own time + the road there and back (WP1-15,
//   defect N3)
// 2.19.1: dayLimit reads road_included: such a thing counts its label alone (WP1-15 review, interim)
// 2.20.0: mustDoKept: "only with the Ayurveda tile" is false for a treatment the guest named as a must-do;
//   firstTileStop takes the reason otherOption (another shown option has a stop for the first tile) (WP1-16, Dulan
//   2026-12-19 WP0 questions 2 and 4)
// 2.21.0: the result rules join the registry (validate/result.ts): needsNightsLonger, includeOtherOption,
//   includeNoTripFits, firstTileOtherOption, firstTileNoTripFits test the records that point at the other shown options
//   (audit G, 2026-12-28; builder, to confirm with Dulan)
// 2.22.0: "does not fit" (noFit) is tested on the trip's own days: mustDoKept and chipKept refuse it when a day of the
//   trip takes the thing within the hard limits, tileServed when a thing for the tile fits a day at the guest's pace
//   (the Guest carries the pace) (audit B, 2026-12-28)
// 2.22.1: the noFit proof reads a day as the scheduler does: on a moving day a thing listed at the night's stop (a
//   named must-do at any distance) is done there with room in its slot, Relaxed keeps its free hour only on a full day
//   at a stop (not day 1), open or closed per day of the trip (audit B review, 2026-12-28)
// 2.23.0: an asked stop or the first tile not kept may say notWithOthers (a checked trip has it, not with the other
//   answers) or notChecked (the search was cut first); the result check tests noTripFits, notChecked and notWithOthers
//   against the search's evidence the result carries (includeNotChecked, includeNotWithOthers, firstTileNotChecked,
//   firstTileNotWithOthers); workLonger (audit C, Dulan 2026-12-28, "Search longer", "Up to 5 seconds"; reviewer M3)
// 2.23.1: the evidence is cross-checked against the result (evidenceAlone, evidenceFits, evidenceCut); a notChecked
//   record needs a result that is not searchComplete; a first tile "no trip fits" needs no checked trip with its stop
//   and an untrimmed first-tile search (SearchEvidence.firstChecked) (audit C review I2, I1)
// 2.24.0: a must-do is "closed" (its stand-in or its closed record) only when it is closed on every day it could be
//   done, each day by its own date (shutOnTrip: the days at a stop that lists it and the move days leaving one, not the
//   free day or the flight home) (audit D, Dulan 2026-12-28, "Plan Yala on open day")
// 2.25.0: timeline counts the fixed times on the road: two never share a slot or overlap (audit E); mustDoKept takes a
//   stand-in when the must-do is closed on some days it could be done and no open day takes it within the hard limits
//   (audit D review, minor 1, "only when no open day fits"); tileServed's noneNear reads open or closed per day at the
//   stop (audit D review, minor 3)
// 2.26.0: onceATrip (no thing on two days of one trip) and startMonth (a start date is a real date in the trip's month,
//   the guest's date and month) join the registry; a chip's noOpenPlace, notForGroup and noPlaceOnRoute are proved from
//   the data and the trip's days; unknown effort counts as easy, pinned (WP1-10 gaps; Dulan 2026-12-29, "Treat as
//   easy")
// 2.27.0: mustDoKept counts a stand-in only when it is not another of the guest's must-dos and stands in for that
//   must-do only (Dulan 2026-12-29, "No second safari")
// 2.28.0: landingAfternoon (Dulan 2026-12-29, "Nothing before afternoon"); a must-do record with `via` holds only for a
//   stand-in of a closed must-do, "does not fit" included (I1); Hard is too hard with any walking need (M2); result
//   rules paceHours, mustDoLine, bestNights, exactWhole (I2, I3, M1); onceATrip decided by Dulan (M6) (gate review
//   2026-12-29)
// 2.29.0: landingAfternoon allows midday (Dulan 2026-12-29, "From 12 noon"); swapKept: "closed" only when closed on
//   every day it could be done, "noOpenDay" when no open day fits (gate re-review)
// 2.30.0: result rule lineRecord: each guest line of a trip has the record that says it, in its words, and each record
//   the guest is told about has its line (WP2-05 part 2, audit M2)
// 2.31.0: result rule evidenceTries: the search's evidence (alone, fits, firstChecked) is what its records show
//   (PlanResult.tries; WP2-05 part 3, audit B)
// 2.32.0: the objective registry (rank/objectives.ts): each score signal has one owner; the first tile's share is read
//   again by firstTileLead on purpose (WP2-06; Dulan 2026-12-31, "Keep today's answers")
// 2.33.0: unknownMonth: a month score we do not have counts 75 (OK), not 100 (WP2-04; Dulan 2026-12-31, "Count it as
//   OK, 75"; 25 of the 766 golden answers moved, listed in research/kotiya-2/wp0/14-wp2-04-moved-answers.md)
// 2.34.0: paceDriveRelaxed 240 (4 h), not 180: Sri Lanka's roads (WP3 long drives; Dulan 2026-12-31, "Raise the
//   Relaxed limit", "Yes, Relaxed 4 h")
// 2.35.0: airportDrive 240 (4 h), not 180: guests drive straight to Kandy, Sigiriya, Galle or the south coast; a night
//   by the airport only when the first or last stop is further (WP3 fix 6; Dulan 2026-12-31, "4 h, airport night if
//   over")
// 2.36.0: timeline says one sunrise thing a day; openInMonth says no festival with no month (WP3 finish check)
export const RULES_VERSION = "2.36.0";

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
export function itineraryId(it: Pick<Itinerary, "stays" | "days" | "month" | "start">): string {
  return hash12({ stays: it.stays, days: it.days, month: it.month, start: it.start });
}
