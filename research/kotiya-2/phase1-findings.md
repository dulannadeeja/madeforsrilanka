# Kotiya 1 findings from the Phase 1 property test

Test: `app/src/lib/kotiya/validate/ready-trips.property.test.ts`, 2000 random answer sets, seed 42, rules 2.0.0 (checked 2026-12-17).
Each answer set goes through today's planner, then the new checker. 676 of 2000 sets still show something below: 556 with a failing rule (rows 2 to 5) and, together with those, 152 with the "closest trip" case (row 1). 32 sets are in both groups.
Exact "known" cases are in `app/src/lib/kotiya/validate/known-violations.json` (24 keys). Kotiya 2.0 must not repeat any of them.

Words: an "answer set" is one made-up guest: who, month, nights and what they like. A "violation" is one broken rule in one trip. One answer set can have several violations, so the two counts differ.
Words: "beach tail" = the extra beach nights Kotiya 1 adds at the end of a trip, after the last stop.

| # | Rule | Trips | Count (violations in answer sets) | Example answers | What Kotiya 1 does | What Kotiya 2.0 does |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | askedNights | slow-coast-healing 33, summer-family 26, full-island 51, wildlife-whales 17, green-season-east 10, ayurveda-retreat 7, ramayana-trail 3, kandy-perahera 2, the-classic 1, winter-sun 1, family-island 1 | 152 violations in 152 sets | friends, Jan, 3 nights, tiles Ayurveda + Wildlife: slow-coast-healing, 6 nights. Family, Aug, 34 nights, tile Adventure: summer-family, 28 nights. | Answers with the closest trip and says so. Not an error. | Does the same, with a stated reason (S07-15). Not a known-violation: the test counts askedNights only when Kotiya 1 offers the trip at the asked nights (`fitsFor`). |
| 2 | beachStay | winter-sun (tangalle, mirissa, galle, trinco, arugam), ayurveda-retreat (bentota) | 1117 violations in 501 sets | Couple, Aug, 28 nights, tile Wildlife: winter-sun east route, Arugam 7 and Trincomalee 8 nights. | The trip is designed with more than 6 nights at one beach. Dulan confirmed 2026-12-17: the designed stays of the ready trip are kept. Kotiya 1's own tests allow max(6, the trip's own nights) (`nights-edges.test.ts:394`). decisions.md 2026-12-14 says "at most 6 nights in one beach hotel, also on very long trips". | Each stop has its own max nights. Listed as designed stays (controller ruling R1). |
| 3 | beachStay | big-kids-island (arugam) | 1 violation in 1 set | Family, Jun, 24 nights, tiles Adventure + Beach: Arugam 5 nights in the route, then 2 more in the beach tail = 7. | Real fault: the beach tail pushes one beach to 7 nights. | Never plans a stop above its max nights. |
| 4 | openInMonth | wildlife-whales, wildlife-birds (whales), family-island (snorkel) | 13 violations in 13 sets | Slow, May, 6 nights: wildlife-whales with whale watching, which is closed in May. | Keeps the closed thing and has no open nearby thing to offer. (Minneriya has one: Kaudulla or Hurulu. The adapter swaps it, as the page tells the guest.) | Never plans a closed thing; leaves free time or an open alternative (S06-07). |
| 5 | dayLimit | summer-family (11 days), summer-honeymoon (2), big-kids-island (2), surf-chill (1) | 43 violations in 42 sets | Solo, May, 17 nights, tiles Beach + Wildlife, no hard climbs: surf-chill, day 13, Yala to Trincomalee 530 min. Family, Jun, 24 nights: day 18, Udawalawe to Trincomalee 520 min. | The beach tail starts with the drive from the last stop to the first beach. It is not checked against the 6 hour driving limit. | Checks every move, also the one to the beach tail, and picks a nearer beach (S05-03). |

Rules that check nothing yet, because the data is empty: ageLimit (every min_age is empty), stopNights (no stop has min or max nights), legAllowed (every leg is allowed; it only checks that a leg exists), openInMonth for stops (location_months is empty) and mustDoKept (the test never draws a must-do). So "no violations" for these is not proof. They start to work in Phase 2.

Counts above: beachStay in all is 1118 violations in 502 sets (rows 2 and 3); in total 676 sets show something.

Checker fix found on the way: the checker first had no map points, so it counted side trips too long (surf-chill day 2 showed as over the limit while the trip page says it is fine). Fixed in commit "fix(kotiya): checker uses coordinates like the trip page".


## Phase 2: stopNights on today's trips

Test: the same property test (2000 answer sets, seed 42). With the approved Phase 2 stop nights loaded (decisions.md 2026-12-17), the `stopNights` rule now judges today's trips. It found 120 new keys (`stopNights|<trip>|<stop>`), all in `known-violations.json`. No other rule changed. The stop nights were not changed and the rule was not weakened.

Dulan widened 9 stop limits on 2026-12-17 (decisions.md). After that, 81 `stopNights` keys remain (was 120; 39 were never seen again and were removed), so `known-violations.json` has 105 keys (was 144). The Min-max column in the table below shows the old limits; the counts above are the current ones.

Words: "min-max" are the stop's nights from the approved data. "Nights seen" are the nights at the stop in the trips the test built (all visits added together). "Designed" = the nights on the ready trip's own page.

Checked first for an adapter bug (wrong night count, a pass-through stop counted as a night, a stay split in two): none. The adapter counts the same days the trip page shows (`derive()`), so the numbers match what a guest sees. No adapter change.

Causes:
- designed stay over the max: nights seen = nights on the trip page. The ready trip designs this stay. To confirm with Dulan (he confirmed 2026-12-17 only the 6-night beach limit).
- designed stay under the min: same, to confirm with Dulan.
- Kotiya 1 adds beach nights over the max: Kotiya 1 adds up to 6 nights at one beach (its own cap) when the guest asks for more nights. Kotiya 2.0 max is 5 (Trincomalee 4).
- Kotiya 1 stretches a stay over the max: Kotiya 1 gives the extra nights to hill, culture and park stops with no limit. Kotiya 2.0 stops at the max.
- Kotiya 1 shortens a stay under the min: Kotiya 1 cuts nights when the guest asks for fewer nights. Kotiya 2.0 keeps the min.

| Trip(s) | Stop | Nights seen | Min-max | Cause | Keys |
| --- | --- | --- | --- | --- | --- |
| ayurveda-retreat | bentota | 11 | 2-5 | designed stay over the max | 1 |
| winter-sun | galle | 4-7 | 1-3 | designed stay over the max + Kotiya 1 adds beach nights over the max | 1 |
| winter-sun | kandy | 4-7 | 1-3 | designed stay over the max + Kotiya 1 stretches a stay over the max | 1 |
| grand-island | mirissa | 1-6 | 2-5 | designed stay over the max + Kotiya 1 shortens a stay under the min | 1 |
| winter-sun | mirissa | 6-7 | 2-5 | designed stay over the max + Kotiya 1 adds beach nights over the max | 1 |
| wildlife-birds | sinharaja | 3-5 | 1-2 | designed stay over the max + Kotiya 1 stretches a stay over the max | 1 |
| winter-sun | tangalle | 6-7 | 2-5 | designed stay over the max + Kotiya 1 adds beach nights over the max | 1 |
| summer-honeymoon | trinco | 1-6 | 2-4 | designed stay over the max + Kotiya 1 adds beach nights over the max + Kotiya 1 shortens a stay under the min | 1 |
| summer-family | udawalawe | 2-5 | 1-1 | designed stay over the max + Kotiya 1 stretches a stay over the max | 1 |
| big-kids-island | udawalawe | 2 | 1-1 | designed stay over the max | 1 |
| wildlife-birds | yala | 3-6 | 1-2 | designed stay over the max + Kotiya 1 stretches a stay over the max | 1 |
| ramayana-trail, wildlife-whales | mirissa | 1 | 2-5 | designed stay under the min | 2 |
| culture-calm, full-island, grand-island, rapids-peaks-mist, slow-gentle, summer-family, summer-island, surf-chill | arugam | 6 | 2-5 | Kotiya 1 adds beach nights over the max | 8 |
| big-kids-island, winter-sun | arugam | 1-7 | 2-5 | Kotiya 1 adds beach nights over the max + Kotiya 1 shortens a stay under the min | 2 |
| ayurveda-retreat, beach-romance, full-island, grand-island, little-trackers, slow-gentle, surf-chill, wildlife-birds | galle | 4-6 | 1-3 | Kotiya 1 adds beach nights over the max | 8 |
| ayurveda-retreat, christmas, full-island, grand-island, surf-chill, winter-sun | hikkaduwa | 4-6 | 1-3 | Kotiya 1 adds beach nights over the max | 6 |
| ayurveda-retreat, christmas, full-island, rapids-peaks-mist | mirissa | 6 | 2-5 | Kotiya 1 adds beach nights over the max | 4 |
| slow-gentle, surf-chill, wildlife-birds | mirissa | 1-6 | 2-5 | Kotiya 1 adds beach nights over the max + Kotiya 1 shortens a stay under the min | 3 |
| big-kids-island, culture-calm, full-island, grand-island, summer-family, surf-chill, winter-sun | trinco | 5-8 | 2-4 | Kotiya 1 adds beach nights over the max | 7 |
| green-season-east, slow-gentle, summer-island | trinco | 1-6 | 2-4 | Kotiya 1 adds beach nights over the max + Kotiya 1 shortens a stay under the min | 3 |
| grand-island | anuradhapura | 3-5 | 0-2 | Kotiya 1 stretches a stay over the max | 1 |
| big-kids-island, full-island, grand-island, hills-sea-breeze, honeymoon, rapids-peaks-mist, slow-gentle, summer-family, summer-island, surf-chill, tea-hills-trains, winter-sun | ella | 4-7 | 1-3 | Kotiya 1 stretches a stay over the max | 12 |
| big-kids-island, culture-calm, culture-temples, family-island, full-island, giants-at-the-water, grand-island, kandy-perahera, kandy-stopover, kings-temples-tea, little-trackers, ramayana-trail, rapids-peaks-mist, slow-gentle, summer-family, summer-honeymoon, summer-island, tea-hills-trains | kandy | 4-6 | 1-3 | Kotiya 1 stretches a stay over the max | 18 |
| culture-calm, family-island, full-island, ramayana-trail, rapids-peaks-mist, slow-gentle, summer-island | nuwara | 3-5 | 1-2 | Kotiya 1 stretches a stay over the max | 7 |
| full-island, winter-sun | polonnaruwa | 3-5 | 0-2 | Kotiya 1 stretches a stay over the max | 2 |
| deep-dive, family-island, full-island, giants-at-the-water, grand-island, green-season-east, honeymoon, kandy-perahera, kings-temples-tea, little-trackers, summer-family, summer-island, winter-sun | sigiriya | 4-7 | 1-3 | Kotiya 1 stretches a stay over the max | 13 |
| wildlife-birds, wildlife-whales | udawalawe | 2-3 | 1-1 | Kotiya 1 stretches a stay over the max | 2 |
| christmas, family-island, full-island, giants-at-the-water, grand-island, surf-chill, wildlife-whales | yala | 3-5 | 1-2 | Kotiya 1 stretches a stay over the max | 7 |
| beach-romance, culture-calm, honeymoon | mirissa | 1 | 2-5 | Kotiya 1 shortens a stay under the min | 3 |
| family-island | trinco | 1 | 2-4 | Kotiya 1 shortens a stay under the min | 1 |

Total 120 keys. Kotiya 2.0 must not repeat any of them.

Which rules now check real data (Phase 2 Task 6a): `ageLimit` (min ages are loaded), `stopNights` (nights per stop are loaded) and `openInMonth` for stops (`location_months` has 12 months for each of the 24 stops). `legAllowed` also sees the new roads (128 legs). `mustDoKept` is still not drawn by the test.

## Phase 3 list

- ~~The loader does not read `thing_drives` yet.~~ Done in Phase 3 Task 1: `KThing.drives` (stop id to one-way minutes) comes from `thing_drives`. `KThing.driveMinutes` still comes from `experiences`.
- ~~Ahangama keeps its old town map point (80.37).~~ Done in Phase 3 Task 1: migration 0065 and the seed use the approved draft point (5.973, 80.364).
- ~~The 0060 replay test no longer compares region names.~~ Done in Phase 3 Task 1: it compares the names to 0060's own SQL.

## Phase 3: built trips

Tests (Phase 3 Task 10, 2026-12-18, rules 2.5.0):

| Test | What it does | Result |
| --- | --- | --- |
| Property test (`app/src/lib/kotiya/plan.property.test.ts`) | Random guests: group, ages, 0–3 tiles, month or none, 3–35 nights, pace, needs, 0–1 must-do, 0–1 excluded stop. Every trip Kotiya 2.0 returns must pass the checker. | 100 guests in every `npm run check`: all pass. 2000 guests (`npm run test:kotiya-property`, seed 42): all pass; every guest gets at least one trip (21 minutes). A first full run found one planner fault: a guest who excluded the airport got no trip after 55–90 seconds. Now Kotiya refuses that answer (every trip starts and ends at the airport). |
| Benchmarks (`app/src/lib/kotiya/benchmarks.test.ts`) | For each of today's 31 ready trips: the guest who would want it (its main feeling, its nights, its first great month). | 31 of 31 get at least one trip (100 %; the goal is 95 %). |
| Metamorphic tests (same file as the property test) | Close a planned thing in the month: it leaves the trip. Add a draft thing: nothing changes. Change only the pace, or the order of the tiles: every trip still passes. | All pass. |
| Speed | Time of each `planTrips` call in the property test. Goal: 2 s for a normal request, 5 s for a big one (a must-do, or 21+ nights). | Slowest in the 2000 run: 1.3 s for a normal request (honeymoon, 17 nights, March), 3.3 s for a big one (family, 30 nights, March, a must-do). Both under the goal. |

Words: a "route type" is one of the 10 trip shapes (skeletons) Kotiya builds from, like "Coastal Living" or "Island Classic".

**Data gaps for Dulan.** Kotiya 2.0 never breaks a hard rule, so these show as trips it cannot build or things it never plans. None is fixed here (data or approved shapes; Dulan decides).

| # | What we see | Why | What could fix it (Dulan decides) |
| --- | --- | --- | --- |
| 1 | The route type "Summer on the other coast" (`summer-on-the-other-coast`) never builds, in any month, at 10–14 nights. | It ends on the east coast. Every east-coast stop is over 6 hours from the airport (Arugam Bay 470, Pasikudah 380, Trincomalee 420 minutes). An airport night does not help: the drive itself is too long. So "surf in July" gives "not this time", and July trips stay on the rough south coast. | Change its order so it ends in the south (culture → east coast → hills → wildlife), or allow one long airport day for this shape. **Fixed 2026-12-19 (Dulan, answer 6): new order, migration 0067.** |
| 2 | The Ella train (`train`) is almost never planned. | Its time is 7 hours, from Nanu Oya. A day with a 7-hour train and a drive to the station rarely fits 10 hours, except on Active pace or as a ticked chip or must-do. In a sample of 64 couple trips (every tile, 4 months, 7 and 12 nights) it was planned 0 times. | Check the real time: Nanu Oya to Ella is about 3 hours. **Fixed 2026-12-19 (Dulan, answer 5): 210 minutes for Kotiya 2.0, migration 0066; today's site keeps "7 h".** |
| 3 | "Leopards and Lagoons" (`leopards-and-lagoons`) builds only at 7–8 nights, never at 9–10, and in December to April only at 7–8. | Its two stages (north-west and culture) cannot hold more nights with each stop's max nights. | Raise the max nights of Kalpitiya or Wilpattu, or cut the shape's range to 7–8 nights. |
| 4 | "A Little Island Magic" (`a-little-island-magic`) never builds at 5 nights (its range is 5–7). | Culture 2 + hills 2 + light airport days need more nights. | Cut the range to 6–7, or let a 5-night trip skip a stage. |
| 5 | "Slow Hearts, Warm Sea" (`slow-hearts-warm-sea`) has almost no route at 7 nights (2 routes). | Hills 2 + south coast 4 + airport nights fill 7 nights with no room. | Cut the range to 8–12. |
| 6 | Polonnaruwa, Minneriya and Kaudulla are never planned from a Sigiriya base. | They are listed only at the Polonnaruwa stop (`thing_drives` has no Sigiriya row), so from Sigiriya they do not count as a day trip, although Polonnaruwa is a short drive from Sigiriya. | Add Sigiriya (and Habarana-side) drive times for them in `thing_drives`. |
| 7 | Some things have no stop or a very long label, so they are never planned: Yoga class (`yoga-class-lanka`, no stop at all), Ella jeep (`ella-jeep`, label 9 h), Knuckles trek (`knuckles-trek`, 8 h and 130 minutes from Kandy), Adam's Peak (`adams-peak`, 7 h and 190 minutes from Nuwara Eliya), Wasgamuwa (230 minutes from Polonnaruwa). | The 2-hour side-trip limit (`sideTripMax`) and the 10-hour day. | Give each its real stop and time, or keep them as "ask your guide" items. |
| 8 | The north (Jaffna, Delft, Mannar) and most east-coast things (Trincomalee whales, Pigeon Island, Nilaveli, Kumana, Arugam Bay surf) are never planned. | No route type goes north, and east-coast trips never build (row 1). | A northern route type later, and the row 1 fix (done 2026-12-19: east-coast trips now build in March to September). |

Benchmark readings (builder; to confirm with Dulan): the guest is the trip's first "who for" group (Honeymooners when the trip is picked for them and has no main feeling); the month is the first great month as stored (the start of the season, e.g. December); Kandy Stopover (2 nights) is asked at 3 nights, the shortest Kotiya 2.0 plans.

Planner note (not data): with no tiles, the route search keeps 300 routes and then stops (S08-09). At 10–12 nights "Rest and Renew" fills those 300, so "Coastal Living" routes at 10–12 nights are cut before building, although they exist (the search with no limit finds 600+). The trips are still good; Kotiya just sees fewer shapes. Already listed after Task 9 for the final review.

Traceability: `research/kotiya-2/traceability.md` (made by `npm run traceability` in `app/`) links each research rule (H01–H18, C01–C09, S01–S06) to our rule and its tests.
