# Kotiya 2.0 traceability: research rules → our rules → tests

Made by `app/scripts/traceability.ts` (`npm run traceability` in `app/`); do not edit by hand. Rules version 2.6.0.
Research ids: `research/kotiya-2/master-discussion-2026-12-18.md` §17. Our rules: `app/src/lib/kotiya/rules/registry.ts`.
Tests: Kotiya 2.0 test titles that start with the rule id (file under `app/src/lib/kotiya/`).

| Research id | What it asks | Our rule (kind) | Tests | Note |
| --- | --- | --- | --- | --- |
| H01 | Nights = asked nights (3-35); stays add up | `nightsAddUp` (hard)<br>`askedNights` (hard) | validate/validate.test.ts: nightsAddUp: stays must add up to totalNights<br>validate/validate.test.ts: askedNights: the trip has the nights the guest asked for |  |
| H02 | Each night has a real base | `knownStops` (hard) | validate/validate.test.ts: knownStops: every stay and day stop is in the knowledge |  |
| H03 | Every move is possible | `legAllowed` (hard) | validate/validate.test.ts: legAllowed: each move needs an allowed road leg |  |
| H04 | At most 360 minutes of driving a day | `dayLimit` (hard) | validate/validate.test.ts: dayLimit: a side trip is counted with coordinates like the trip page (Adam's Peak on the Kandy to Ella day is not over)<br>validate/validate.test.ts: dayLimit: a train on a day not into Ella replaces nothing (train on Airport -> Nuwara Eliya)<br>validate/validate.test.ts: dayLimit: at most 360 minutes of driving: 360 passes, 370 fails; a day from or to the airport is exempt<br>validate/validate.test.ts: dayLimit: at most 600 minutes a day: 600 passes, 610 fails<br>validate/validate.test.ts: dayLimit: on the day into Ella the train replaces the drive after the station near Nuwara Eliya; an airport day is judged like any day |  |
| H05 | At most 600 minutes a day | `dayLimit` (hard) | validate/validate.test.ts: dayLimit: a side trip is counted with coordinates like the trip page (Adam's Peak on the Kandy to Ella day is not over)<br>validate/validate.test.ts: dayLimit: a train on a day not into Ella replaces nothing (train on Airport -> Nuwara Eliya)<br>validate/validate.test.ts: dayLimit: at most 360 minutes of driving: 360 passes, 370 fails; a day from or to the airport is exempt<br>validate/validate.test.ts: dayLimit: at most 600 minutes a day: 600 passes, 610 fails<br>validate/validate.test.ts: dayLimit: on the day into Ella the train replaces the drive after the station near Nuwara Eliya; an airport day is judged like any day |  |
| H06 | Events do not overlap | — | — | no registry rule; the scheduler gives each thing its own slot and the day limit counts them one after another |
| H07 | Closed or unsafe things left out | `openInMonth` (hard) | validate/validate.test.ts: openInMonth: a thing with month rows uses them, not Kotiya 1 months (rafting open all year)<br>validate/validate.test.ts: openInMonth: no thing in a month it is closed; no stop in a month it is closed |  |
| H08 | Age and ability limits met | `ageLimit` (hard)<br>`kidsOnly` (hard) | validate/validate.test.ts: ageLimit: a guest younger than a thing's minimum age is a violation<br>plan.test.ts: kidsOnly: a family with a 2-year-old (adventure + wildlife, February, 10 nights) gets only things good with kids (final review I2)<br>validate/validate.test.ts: kidsOnly: with a guest under 12 only things good with kids, or with a minimum age the youngest meets (final review I2) |  |
| H09 | Rooms, seats and luggage fit the group | — | — | Phase 4/5 (rooms and seats) |
| H10 | Accessibility needs met | `noHardClimbs` (hard) | validate/validate.test.ts: noHardClimbs: noclimb allows Easy and Moderate, easy allows only Easy; Hard fails both |  |
| H11 | Excluded places absent; asked places present | `excludedStops` (hard)<br>`includedStops` (hard) | validate/validate.test.ts: excludedStops: a stop the guest excluded is not in the trip<br>validate/validate.test.ts: includedStops: each included stop has a night, or provisional says why |  |
| H12 | Must-dos included | `mustDoKept` (hard)<br>`chipKept` (conditional) | validate/validate.test.ts: mustDoKept and includedStops: a thing and a stop with the same id (yala) never stand in for each other (final review M1)<br>validate/validate.test.ts: mustDoKept: each must-do appears, or the itinerary says why it does not<br>validate/validate.test.ts: chipKept: each chip's thing is in the trip, or provisional says chip-<x>: why (chips are the Profile's chip-x tags)<br>validate/validate.test.ts: chipKept: guestOf(toProfile(...chips: ['train'])) with the train planned passes |  |
| H13 | Strict budget kept | — | — | Phase 4/5 (budget) |
| H14 | Flight times and airport days fit | `airportDays` (hard)<br>`airportDrive` (soft) | validate/validate.test.ts: airportDays: the arrival day and the departure day have at most 180 minutes of road; an early flight needs the last night at the airport | Phase 4/5 (flight times); light airport days now |
| H15 | Time slots and opening hours fit | — | — | no registry rule; the scheduler uses each thing's time slot; opening hours are not in the data yet |
| H16 | Booked transport works | — | — | Phase 4/5 (booked transport) |
| H17 | Nothing unchecked shown as confirmed | `plannableOnly` (hard) | validate/validate.test.ts: plannableOnly: every included or extra item is plannable (live, checked, paid or discovery) | Phase 4/5 (availability); only checked things planned now |
| H18 | Payment and booking integrity | — | — | Phase 4/5 (payments) |
| C01 | Minimum stay at a place | `stopNights` (conditional) | validate/validate.test.ts: stopNights: the airport is checked per stay (a night at both ends passes; 2 nights in one airport stay fails)<br>validate/validate.test.ts: stopNights: within min and max; over max only when not strict and the stay says why |  |
| C02 | Maximum stay at a place | `stopNights` (conditional)<br>`beachStay` (hard) | validate/validate.test.ts: stopNights: the airport is checked per stay (a night at both ends passes; 2 nights in one airport stay fails)<br>validate/validate.test.ts: stopNights: within min and max; over max only when not strict and the stay says why<br>validate/validate.test.ts: beachStay: at most 6 nights in one beach stop: 6 passes, 7 fails |  |
| C03 | One-night stops only when needed | `oneNightPenalty` (soft)<br>`oneNightPenaltyRelaxed` (soft) | — | no test named after the rule yet |
| C04 | One base per cluster | — | — | no registry rule; routing takes one base per region stage, a second only for a second cluster or the nights (Q2) |
| C05 | Backtracking only when needed | `backtrack` (soft)<br>`basesOutside` (soft) | routing/routes.test.ts: backtrack costs exactly 0.3 per extra hour: same hotels in another order differ by 0.3 x extra minutes / 60 |  |
| C06 | Hotel swaps stay in the area | — | — | Phase 4/5 (hotels) |
| C07 | Transfer-only transport only when approved | — | — | Phase 4 (transfer-only stays come with their price; decisions.md 2026-12-17 point 6) |
| C08 | Repeats only on purpose | `variantOnce` (hard) | validate/validate.test.ts: variantOnce: a thing and its parent are never both in one trip |  |
| C09 | Margin exceptions need approval | — | — | Phase 4/5 (margins) |
| S01 | Preferred driving by pace (180 / 240 / 300) | `paceDriveRelaxed` (soft)<br>`paceDriveBalanced` (soft)<br>`paceDriveActive` (soft)<br>`wPace` (soft) | — | no test named after the rule yet |
| S02 | Interest match | `firstTileStop` (conditional)<br>`tile1` (soft)<br>`tile2` (soft)<br>`tile3` (soft)<br>`thingIncluded` (soft)<br>`tickedThing` (soft)<br>`popularLiked` (soft)<br>`romance` (soft)<br>`beenBefore` (soft)<br>`firstTileLead` (soft)<br>`otherTrips` (soft)<br>`wInterest` (soft) | plan.test.ts: firstTileStop: beach then hist, January, 10 nights: Best match is still led by the beach (Dulan 2026-12-19, answer 2)<br>plan.test.ts: firstTileStop: hist then beach, January, 7 and 10 nights: every option has a night in the old cities (Dulan 2026-12-19, answer 2)<br>plan.test.ts: firstTileStop: when no trip has a stop for the first tile, the trips say why, the guest is told, status alternatives (Dulan 2026-12-19, answer 2)<br>plan.test.ts: firstTileStop: wild then beach, January, 7 nights: every option has a night at a safari base (Dulan 2026-12-19, answer 2)<br>validate/validate.test.ts: firstTileStop: hist, wild, tea and beach first need a night at their kind of stop, or the trip says why (Dulan 2026-12-19, answer 2)<br>plan.test.ts: firstTileLead: hist then beach, January, 10 nights: Best match stays in the ancient cities or Kandy (final review I1) |  |
| S03 | Season fit | `seasonWeight` (soft)<br>`outOfSeason` (soft)<br>`wSeason` (soft) | — | no test named after the rule yet |
| S04 | Efficient route | `sideTripMax` (soft)<br>`legStopsMax` (soft)<br>`wEfficiency` (soft) | — | no test named after the rule yet |
| S05 | Free time, night value, variety | `paceDayRelaxed` (soft)<br>`paceDayBalanced` (soft)<br>`paceDayActive` (soft)<br>`repeatPenalty` (soft)<br>`decayToIdeal` (soft)<br>`decayAfterIdeal` (soft)<br>`relaxNight` (soft)<br>`relaxedFreeMinutes` (soft)<br>`wStay` (soft)<br>`wDiversity` (soft) | schedule/days.test.ts: repeatPenalty for each primary tag already used twice; surprise uses 0.4 weights |  |
| S06 | Iconic things, quality, value | `iconic` (soft)<br>`wCommercial` (soft) | — | no test named after the rule yet |

## Our rules with no research id

| Our rule (kind) | Tests |
| --- | --- |
| `candidateLimit` (soft) | — |
| `beamWidth` (soft) | — |
| `nightSplits` (soft) | — |
