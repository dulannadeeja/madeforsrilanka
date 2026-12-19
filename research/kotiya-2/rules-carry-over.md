# Kotiya rule carry-over table (for Dulan, 2026-12-17)

This table lists every rule of today's Kotiya (Kotiya 1) and what happens to it in Kotiya 2.0. You decide each row; the last column is builder advice only, Dulan decides. (Dulan, 2026-12-16: "every current Kotiya rule carries over as a hard rule or a soft wish".)
The 2.0 type says how the rule lives in 2.0: **hard** = always enforced; **conditional** = enforced unless a stated reason; **soft** = a preference that changes ranking; **replaced** = a 2.0 part does the job differently; **drop** = not needed.
"Where it goes" names a 2.0 folder (`validate/` checker, `rank/` scoring, `routing/` stop order, `nights/` night split, `schedule/` day filling, `profile/` answers, `explain/` guest reasons) or data. A row that says `validate/` plus a rule id is already built in Phase 1 (`app/src/lib/kotiya/validate/rules.ts`).
"207" is the matching id of `research/kotiya-2/chatgpt-207-decisions-2026-12-16.md` (— = none matches). Phase 1 findings (`research/kotiya-2/phase1-findings.md`) are used where Kotiya 1 misbehaves.
A date after "Dulan" is a line in `decisions.md`; "builder" means the builder chose it and Dulan has not confirmed it.

| # | Rule id | What it says | Decided | 2.0 type | Where it goes | 207 | Builder advice (advice only, Dulan decides) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `RULES.tileWeights` | The 1st, 2nd and 3rd tile count 100%, 60%, 40%. | Dulan, 2026-12-10 | soft | `rank/` | S09-05 | keep: Dulan kept the same weights on 2026-12-17 (point 4). |
| 2 | `RULES.tileFull` | 6 points is a full fit of one tile. | Dulan, 2026-12-05 | replaced | `rank/` (tile fit measured on the built days) | S08-11 | change: the points were made for ready trips; 2.0 scores the days it built. Re-tune the number on the 100 test cases. |
| 3 | `RULES.thingIncluded` | An included thing with the tile's tag scores 2. | Dulan, 2026-12-05 | soft | `schedule/` and `rank/` | S03-03, S03-04 | keep: an included thing should count more than an extra. |
| 4 | `RULES.thingExtra` | An extra (add-on) with the tile's tag scores 1. | Dulan, 2026-12-05 | soft | `schedule/` and `rank/` | S03-04 | keep. |
| 5 | `RULES.treatmentDay` | Ayurveda tile: each treatment night scores 2. | Dulan, 2026-12-10 | soft | `rank/` (treatment days are things with the Ayurveda tag) | S03-02 | change: count a treatment day like an included thing, so there is one rule, not two. |
| 6 | `RULES.tileBase` | Every trip starts its tile score at 0.15, so a trip with no fit can still be ranked. | builder, 2026-12-05 | drop | none | — | drop: it only exists so a ready trip with no fit can still be listed. 2.0 builds from the tiles, so there is no "no fit" trip (code: `tiles` part = tileBase + fit). |
| 7 | `RULES.focusBase` | A trip with no day for the tiles keeps 60% of its score; the rest grows with the share of fitting days. | builder, 2026-12-05 (tested over 1,110 asks) | soft | `rank/` | S03-03, S08-11 | keep the idea (share of days that fit the tiles); the 0.6 may change once the scheduler fills the days. |
| 8 | `RULES.groupNotListed` | A trip not listed for the guest's group scores x0.5. | Dulan, 2026-12-05 | soft | `rank/`; data: "suits" tags on stops, things and skeletons | S09-06 | change: 2.0 has no "trip lists its groups". Move it to tags on stops and things. Ready trips keep the list. |
| 9 | `RULES.monthOk` | A trip in an "OK" month (not great) scores x0.7. | Dulan, 2026-12-05 | replaced | data: monthly 0–100 suitability per stop and thing; `rank/` | S06-01, S06-02 | change: "great / OK" becomes a 0–100 number per month. |
| 10 | `RULES.shortSeasonNoMonth` | No month given: a trip great in only 1–2 months scores x0.6. | Dulan, 2026-12-05 | replaced | `profile/`: a provisional trip, checked again when the month is known | S06-06 | change: with no month, 2.0 builds a provisional trip and checks it when the month is known. |
| 11 | `RULES.shortSeasonWider` | A trip great in only 1–2 months, when the guest's time has other months too, scores x0.6. | Dulan, 2026-12-06 | replaced | data: monthly suitability on the real planned dates | S06-05 | change: 2.0 checks each stay on its own dates, so no "wider time" rule is needed. |
| 12 | `RULES.shortTrip` | Home only: a trip under 5 nights scores x0.8. | Dulan, 2026-12-05 | soft | `rank/` (only for home's ready trips) | — | change: built trips have exactly the asked nights, so only home's ready trips need it. Decide with the Phase 6 home page. |
| 13 | `RULES.longTrip` | Home only: a trip over 16 nights scores x0.85. | Dulan, 2026-12-05 | soft | `rank/` (only for home's ready trips) | — | change: same as shortTrip. |
| 14 | `RULES.closedThing` | Each included thing closed in all the guest's months: x0.85. | Dulan, 2026-12-06 | hard | `validate/` `openInMonth` (built in Phase 1); `schedule/` leaves free time or picks an open thing | S06-07 | change: a penalty becomes a rule. A closed thing is never planned. Phase 1 finding 4 (13 cases): Kotiya 1 keeps a closed whale trip in May. |
| 15 | `RULES.octoberWetShare` | October, no Beaches tile: a trip loses 2 times its share of nights on the wet coast. | Dulan, 2026-12-13 (number: builder) | replaced | data: monthly coast suitability; `routing/` picks the coast that suits the dates | S06-04 | change: say it as data (a south-west beach scores low in October), not as a trip penalty. |
| 16 | `RULES.roughSea` | May–Sep: a trip with 4+ south-west beach nights scores x0.5. | Dulan, 2026-12-14 | replaced | data: monthly coast suitability; `routing/` | S06-04, S06-08 | change: same as octoberWetShare. S06-08 says a guest may still choose a poor season, with clear words. |
| 17 | `RULES.winterSunSummer` | With Ayurveda in May–Sep, A Month in the Sun only from 29 nights. | Dulan, 2026-12-13 | replaced | data: stop and skeleton suitability; the flag stays on the ready trip | S06-01 | change: it names one ready trip. For built trips the monthly suitability and the stop's minimum nights do the job. |
| 18 | `RULES.fewerHotelChanges` | "Fewer hotel changes": a trip with mostly one-night stops scores x0.4. | Dulan, 2026-12-14 | replaced | `nights/` (penalty for needless one-night stops) and the Relaxed pace | S07-07 | change: Dulan, 2026-12-17 (point 5) made "fewer hotel changes" part of Relaxed. |
| 19 | `RULES.noHardClimbs` | "No hard climbs": a trip with a Hard day scores x0.6. | Dulan, 2026-12-06 | hard | `validate/` (new rule: no Hard thing when ticked; not in Phase 1); `schedule/` | S09-16 | change: when ticked, a Hard thing is never planned. Kotiya 1 already takes every Hard thing off (decisions.md 2026-12-14, "No hard climbs means no climbs"). |
| 20 | `RULES.beenBefore` | "Been here before": a trip on the classic loop scores x0.6. | Dulan, 2026-12-06 | soft | `rank/` | — | change: 2.0 has no "classic loop" trip. Ask Dulan what it means for a built trip (for example, avoid the most visited stops). |
| 21 | `RULES.favourite` | Kotiya's favourite trip scores x1.05. | Dulan, 2026-12-05 | drop | none | — | drop: it needs a trip with a favourite mark (`trip.isPick`). Built trips have none. Keep it only if home still ranks ready trips. |
| 22 | `RULES.romance` | Honeymooners: up to +25% for the share of romantic days. | Dulan, 2026-12-10 | soft | `schedule/` and `rank/` | S09-06 | keep: count romantic things on the built days. |
| 23 | `RULES.otherTrips` | Other trips shown fit at least 50% as well as the best; home's shorter and longer cards differ by 2+ nights. | Dulan, 2026-12-05 (the nights: builder) | replaced | `rank/` (Best match, Slower pace, Alternative) | S01-06, S08-14 | change: Dulan, 2026-12-16 ("ChatGPT way: 3 built") replaced "one ready trip + Also good". |
| 24 | `RULES.nightChange` | Each night added or taken off costs 5% of the score (at most 50%). | Dulan, 2026-12-06 | replaced | `nights/` (builds the asked nights; no penalty) | S07-04, S07-05 | change: the number goes away. 2.0 builds the asked nights, so no ready trip is stretched. |
| 25 | `RULES.mainFeelChange` | The first tile's main-feeling trip wins only when its nights change by at most 20% (1 night is always fine). | Dulan, 2026-12-15 (1 night: builder, to confirm with Dulan) | replaced | `routing/` and `rank/` (the first tile has weight 1.0) | S09-04, S09-05 | change: it chooses between ready trips; 2.0 has no such choice. |
| 26 | `RULES.stretch` | A trip is stretched to at most 2 times its own nights. | Dulan, 2026-12-14 | replaced | data: min, ideal and max nights per stop; `validate/` `stopNights` | S02-04, S07-15 | change: replaced by Dulan, 2026-12-16 ("Replaces 'stretch to 2×, cut to half'"). |
| 27 | `RULES.shrink` | A trip is cut to at least 50% of its own nights. | Dulan, 2026-12-15 | replaced | data: min, ideal and max nights per stop; `validate/` `stopNights` | S02-04, S07-15 | change: replaced by Dulan, 2026-12-16 (same line as stretch). |
| 28 | `RULES.familyNamed` | Solo, friends, couples, honeymoon, slow and no-group guests get a family-named trip only when no other trip fits. | Dulan, 2026-12-15 | replaced | data flag `family-named` on the 4 ready trips; `rank/` for home | — | change: built trips are named per skeleton (Dulan, 2026-12-16), so there are no family names to hide. Keep for home's ready trips only. |
| 29 | `RULES.pillHalf` | A season of several months: a trip is shown only when it is great or OK in at least half of them. | Dulan, 2026-12-15 (the share: builder, to confirm with Dulan) | replaced | data: monthly suitability on the real dates; home's ready trips | S06-05 | change: built trips are checked on their real dates. Keep the half-rule only for home's season pills. |
| 30 | `RULES.maxLonger` | At most 14 nights added to a trip. | Dulan, 2026-12-06 | replaced | `nights/` with the 3–35 range and per-stop max | S01-02, S07-15 | change: the number goes away. 2.0 builds to 3–35 nights directly. |
| 31 | `RULES.addedPerStop` | At most 3 nights added at one stop. | Dulan, 2026-12-06 | replaced | `validate/` `stopNights` (each stop's own max) | S02-04, S02-05 | change: a flat 3 becomes each stop's own limit from the data. |
| 32 | `RULES.beachStay` | At most 6 nights in one beach hotel. | Dulan, 2026-12-11 | hard | `validate/` `beachStay` (built in Phase 1) | — | keep: on built trips. Phase 1 finding 2: 1,117 violations in 501 of 2,000 answer sets (an answer set is one made-up guest; a violation is one broken rule in one trip) have ready trips designed above 6. Builder reading, to confirm with Dulan: the designed stays of the ready trip are kept; Kotiya 1's own tests allow max(6, the trip's own nights) (`nights-edges.test.ts:394`); finding 3: one real fault (beach tail made 7). Each stop gets its own max nights; Dulan decides if 6 stays as a global cap. |
| 33 | `RULES.tickedThing` | A ticked thing is worth 3 when Kotiya places nights. | Dulan, 2026-12-11 | soft | `nights/` and `schedule/` | S03-03 | keep. A tick is a wish, not a must-do (a must-do is the hard rule `mustDoKept`). |
| 34 | `RULES.popularLiked` | A liked thing gains up to 0.5 more by popularity; popularity alone never decides. | Dulan, 2026-12-11 | soft | `schedule/` and `rank/` | S03-03 | keep. |
| 35 | `RULES.surfTail` | The Surf chip makes the beach after the trip worth 1, like Beaches as first tile. | Dulan, 2026-12-11 | replaced | `routing/` (a beach is a normal stop in the route, no "tail") | S05-14 | change: the "beach tail" caused Phase 1 findings 3 and 5 (7 nights at one beach; a 530-minute drive). |
| 36 | `RULES.newBeachNights` | Beaches first, only night by the sea would be 1 night at a new beach: with 2+ extra nights, 2 go to that beach. | Dulan, 2026-12-12 | replaced | `routing/` and `nights/` (min nights per stop) | S02-04, S07-07 | change: same reason as surfTail. |
| 37 | `BANS.ayurveda` | Trips with Ayurveda treatments only when Ayurveda is the first tile (or ticked), unless the treatments are an option. | Dulan, 2026-12-10, 2026-12-14 | replaced | `profile/` and `schedule/` (treatment days only with the Ayurveda tile); flag on the ready trips | — | keep the meaning: a guest who did not choose Ayurveda gets no treatment days. |
| 38 | `BANS.honeymoon` | Honeymoon trips only for honeymooners. | Dulan, 2026-12-10 | replaced | flag `honeymoon-only` on ready trips; built trips use the soft romance rule | S09-06 | change: 2.0 has no honeymoon package to ban. |
| 39 | `BANS.winterSunSummer` | Winter Sun with Ayurveda in May–Sep under 29 nights is left out. | Dulan, 2026-12-13 | replaced | same as `RULES.winterSunSummer` | S06-01 | change: see row 17. |
| 40 | `BANS.teaHills` | Tea Hills first: only trips that sleep in the hills. | Dulan, 2026-12-14 | conditional | `routing/` and `validate/` (new rule: the first tile needs a stop that serves it; not in Phase 1) | S09-04, S09-12 | keep as a general rule: the first tile needs at least one night at a matching stop, unless that stop is closed in the month. |
| 41 | `BANS.families` | Families get only trips listed for families. | Dulan, 2026-12-05 | replaced | `validate/` `ageLimit` (Phase 1) for ages; "suits families" tags on stops and things | S09-06, S09-07 | change: ages are a hard check on things; the rest becomes a soft tag. |
| 42 | `BANS.month` | A trip with a season is left out in a month that is neither great nor OK; several months: fewer than half. | Dulan, 2026-12-05; several months: Dulan, 2026-12-15 | replaced | `validate/` `openInMonth` for closed things and stops; monthly suitability in `rank/` | S06-02, S06-07, S06-08 | change: only closed or unsafe things are banned; a poor season is allowed with clear words. |
| 43 | `SCORE.fewerHotelChanges` | Score part: x0.4 when more than half the stops are one night (calm guests). | Dulan, 2026-12-14 | replaced | see row 18 | S07-07 | change: see row 18. |
| 44 | `SCORE.noHardClimbs` | Score part: x0.6 for a trip with a Hard day (when ticked). | Dulan, 2026-12-06 | hard | see row 19 | S09-16 | change: see row 19. |
| 45 | `SCORE.october` | Score part: October, no Beaches tile: loses twice its share of nights at a coast out of season. | Dulan, 2026-12-13 (number: builder) | replaced | see row 15 | S06-04 | change: see row 15. |
| 46 | `SCORE.roughSea` | Score part: x0.5 for 4+ south-west beach nights in May–Sep. | Dulan, 2026-12-14 | replaced | see row 16 | S06-04 | change: see row 16. |
| 47 | `SCORE.tiles` | Score part: 0.15 + how well the trip fills the tiles (weights 1 / 0.6 / 0.4). | Dulan, 2026-12-05, 2026-12-10 | soft | `rank/` | S09-05, S08-11 | keep. |
| 48 | `SCORE.focus` | Score part: the share of days with something for a tapped tile. | Dulan, 2026-12-05 | soft | `rank/` | S03-03 | keep (see row 7). |
| 49 | `SCORE.group` | Score part: x0.5 when the trip is not listed for the guest's group. | Dulan, 2026-12-05 | soft | see row 8 | S09-06 | change: see row 8. |
| 50 | `SCORE.month` | Score part: x0.7 in an OK month; x0.6 with no month for a short-season trip. | Dulan, 2026-12-05 | replaced | see rows 9 and 10 | S06-01, S06-06 | change: see rows 9 and 10. |
| 51 | `SCORE.shortSeason` | Score part: x0.6 for a short-season trip shown for a wider time. | Dulan, 2026-12-06 | replaced | see row 11 | S06-05 | change: see row 11. |
| 52 | `SCORE.tripLength` | Score part: x0.8 under 5 nights, x0.85 over 16 nights (home). | Dulan, 2026-12-05 | soft | see rows 12 and 13 | — | change: see rows 12 and 13. |
| 53 | `SCORE.closedThings` | Score part: x0.85 for each included thing closed in the guest's months. | Dulan, 2026-12-06 | hard | `validate/` `openInMonth` (Phase 1) | S06-07 | change: see row 14. |
| 54 | `SCORE.favourite` | Score part: x1.05 for Kotiya's favourite trip. | Dulan, 2026-12-05 | drop | none | — | drop: see row 21. |
| 55 | `SCORE.romance` | Score part: honeymooners get up to +25% for romantic days. | Dulan, 2026-12-10 | soft | see row 22 | S09-06 | keep. |
| 56 | `NIGHT_STEPS.beachFull` | At most 6 nights in each beach; the rest go to liked stops with room. | Dulan, 2026-12-14 | replaced | `nights/` with each stop's max nights; `validate/` `beachStay` | S02-04, S07-04 | change: spec section 6 lists NIGHT_STEPS as replaced by design. |
| 57 | `NIGHT_STEPS.beachHome` | A beach night after the trip at a beach the trip slept at goes back into that stop. | builder, 2026-12-14 (third review); confirmed by Dulan, 2026-12-15 | replaced | `nights/` (no "beach after the trip") | S07-04 | change: 2.0 has no tail, so nothing to move back. |
| 58 | `NIGHT_STEPS.noLoneNewBeach` | A new beach never gets just 1 night. | Dulan, 2026-12-12 | replaced | `validate/` `stopNights` (set the beach's minimum nights to 2 in the data) | S02-04, S07-02, S07-07 | change: check in Phase 2 that every beach stop has a minimum of 2. |
| 59 | `FUNCTION.pickTrip` | The one choice of trip: "good for" entry, then first tile's main feeling, then best score. | Dulan, 2026-12-15 (review step D) | replaced | `routing/` and `rank/` (spec section 6) | S08-01, S08-11 | change: the number goes away for built trips (2.0 does not pick a package). Home's ready trips may still need a pick. |
| 60 | `FUNCTION.goodPick` | The first tile picks the trip with a "good for" entry that fits nights and months. | Dulan, 2026-12-14 | replaced | the 31 trips become expert reference benchmarks (S08-16); `rank/` | S08-16 | change: use the entries as test cases, not as picks. |
| 61 | `FUNCTION.firstPick` | The first tile picks the best trip with its main feeling that no season rule marks down. | Dulan, 2026-12-14; nights limit 2026-12-15 | replaced | `rank/` (first tile weight 1.0) | S09-04, S09-05 | change: see row 25. |
| 62 | `FUNCTION.familyLast` | Family-named trips go last for every group but families. | Dulan, 2026-12-15 | replaced | see row 28 | — | change: see row 28. |
| 63 | `FUNCTION.groupCalm` | Slow travellers and families with a child under 12 get fewer hotel changes; slow travellers get no hard climbs before the pace question. | Dulan, 2026-12-06; one engine 2026-12-10 | replaced | `profile/` (pace default) | S09-08 | change: pace is Relaxed / Balanced / Active (Dulan, 2026-12-17, point 5). Ask Dulan if these groups start on Relaxed. |
| 64 | `FUNCTION.routeFor` | A trip with a route per season uses the route that runs in most of the guest's months. | Dulan, 2026-12-12 | replaced | `routing/` and data: seasonal routes made on the fly | S06-15, S06-04 | change: no fixed summer and winter routes; 2.0 picks the coast for the dates. |
| 65 | `PLANNER.fitsFor` | Only trips that can be set to the guest's nights, 2x at most and 50% at least, 5% off per night changed, family-named last. | Dulan, 2026-12-14, 2026-12-15 | replaced | `nights/` (builds the asked nights) | S07-15 | change: same as rows 24, 26 and 27. |
| 66 | `PLANNER.canHold` | A trip is offered only if it can hold the extra nights (each stop up to its limit). | Dulan, 2026-12-12 (PR #104 review) | replaced | `validate/` `askedNights` and `stopNights` | S07-15 | change: the check is that the built trip has the asked nights. |
| 67 | `PLANNER.canCut` | A trip can be cut only where the things still fit and never removes a stop. | Dulan, 2026-12-11 | replaced | `nights/` (min nights per stop) and `validate/` `stopNights` | S07-02, S07-15 | change: the minimum comes from data, not from the day text. |
| 68 | `PLANNER.startTrip` | Before the nights are known, show the shortest start trip. | Dulan, 2026-12-15 | drop | none | S09-10 | drop: Kotiya 2.0 builds only after the questions give group, feelings, nights and dates (S09-10). Code: `startTrip` is used only when no nights are known (`planner.ts`, "no nights yet"). |
| 69 | `PLANNER.alsoTrips` | "Also good for you": 2 more trips, each at least half as good a fit. | Dulan, 2026-12-05; honeymoon 2026-12-15 | replaced | `rank/` (Best match, Slower pace, Alternative) | S01-06, S08-14 | change: see row 23. |
| 70 | `PLANNER.chipAdds` | A chip pre-ticks its thing when the trip can add it; else "ask your guide". | Dulan, 2026-12-14, 2026-12-15 | soft | `schedule/` (prefer the chip's things) | S03-05, S03-12 | change: Dulan decides if a chip is a wish or a must-do (S09-12). |
| 71 | `NIGHTS.planLonger` | Extra nights go to the liked stops, up to 3 each, a beach up to 6; each night added counts less. | Dulan, 2026-12-11, 2026-12-14 | replaced | `nights/` (best split with falling value per extra night) | S07-04, S07-05 | keep the idea (falling value); the code is replaced. |
| 72 | `NIGHTS.planShorter` | Nights are taken off the least-liked stop with 2+ nights, only where the things still fit. | Dulan, 2026-12-11 | replaced | `nights/` | S07-04 | keep the idea. |
| 73 | `NIGHTS.cutBlocker` | A ticked thing that blocks a shorter trip keeps the trip; Kotiya says "To keep {thing}, this trip needs at least {n} nights." | Dulan, 2026-12-11 | replaced | `explain/` | S07-15, S10-16 | change: say the reason in 2.0's own words. |
| 74 | `NIGHTS.planHeld` | A trip that cannot hold the nights stops 1 short and is not offered. | Dulan, 2026-12-12 (PR #104 review) | replaced | `nights/`: closest feasible nights with a reason | S07-15 | change: 2.0 never shows nights that do not add up (hard rule `nightsAddUp`). |
| 75 | `NIGHTS.seaFirst` | Beaches first: at least 1 extra night by the sea. | Dulan, 2026-12-12 | conditional | `routing/` and `validate/` (the first tile needs a matching stop; see row 40) | S09-04 | change: make it the general first-tile rule from row 40. |
| 76 | `CHIP.surf` | Chip "Surf": ticks the surf thing when the trip can add it. | Dulan, 2026-12-06 (the chip list), 2026-12-15 | soft | `schedule/` | S03-05 | change: see row 70. |
| 77 | `CHIP.birds` | Chip "Birds": ticks the bird-watching thing. | Dulan, 2026-12-06, 2026-12-15 | soft | `schedule/` | S03-05 | change: see row 70. |
| 78 | `CHIP.train` | Chip "Train rides": ticks the train thing. | Dulan, 2026-12-06, 2026-12-15 | soft | `schedule/` | S05-11, S03-05 | change: see row 70. Trains are also transport in 2.0. |
| 79 | `CHIP.snorkel` | Chip "Snorkelling": ticks the snorkelling thing. | Dulan, 2026-12-06, 2026-12-15 | soft | `schedule/` | S03-05 | change: see row 70. |
| 80 | `CHIP.ramayana` | Chip "Ramayana places": ticks the Ramayana things. | Dulan, 2026-12-06, 2026-12-15 | soft | `schedule/` | S03-05 | change: see row 70. |
| 81 | `CHIP.diving` | Chip "Scuba diving": ticks the diving thing. | Dulan, 2026-12-06, 2026-12-15 | soft | `schedule/` | S03-05 | change: see row 70. |
| 82 | `CHIP.north` | Chip "The north (Jaffna)": ticks the north things. | Dulan, 2026-12-06, 2026-12-15 | soft | `schedule/`; `routing/` (north stops) | S03-05 | change: see row 70. |
| 83 | `CHIP.been` | Chip "Been here before": lowers trips on the classic loop. The only chip that changes the trip. | Dulan, 2026-12-06; 2026-12-15 ("Been here before wins") | soft | `rank/` | — | change: see row 20. |
| 84 | `NEED.stepfree` | Need "step-free room": a line in "Good to know" and `needs=` in the link. | Dulan, 2026-12-06 | conditional | `validate/` and hotel data (Phase 4): enforced when a hotel's step-free data is verified, else a note | S09-16, S10-10 | change: Kotiya 1 only shows a line. 2.0 should enforce verified facts. |
| 85 | `NEED.vegan` | Need "vegan food": a line in "Good to know". | Dulan, 2026-12-06 | conditional | hotel meal data (Phase 4); `explain/` | S09-16, S04-13 | change: same as stepfree. |
| 86 | `NEED.pool` | Need "a pool": a line in "Good to know". | Dulan, 2026-12-06 | conditional | hotel data (Phase 4) | S09-16 | change: same as stepfree. |
| 87 | `PACE.fewer` | "Fewer hotel changes" tick. | Dulan, 2026-12-06 | replaced | `profile/`: part of Relaxed pace | S09-08 | change: Dulan, 2026-12-17 (point 5) made it part of Relaxed. |
| 88 | `PACE.noclimb` | "No hard climbs" tick: a trip with a Hard day loses; Hard things come off. | Dulan, 2026-12-06 | hard | see row 19 | S09-16 | keep: Dulan, 2026-12-17 (point 5) kept this tick. |
| 89 | `PACE.easy` | "Easy walking only" tick: counts like "no hard climbs" in `groupCalm`. | Dulan, 2026-12-06 | hard | see row 19 | S09-16 | keep the tick (Dulan, 2026-12-17, point 5). Ask Dulan what "easy walking" adds beyond "no hard climbs": Kotiya 1 treats them the same. |
| 90 | `FUNCTION.addOk` (children) | With a child in the group, Kotiya adds only things marked good with kids (`planner.ts` addOk: `!ch \|\| x.kids`). | Kotiya 1 code; carried over 2026-12-18 (final review I2) | hard | `validate/` `kidsOnly`; `schedule/` and `explain/` (`kidsOk`) | S09-07 | change: in 2.0 it counts when a guest is under 12 (the Q5 age); a thing with a minimum age the youngest guest meets is also allowed; unknown is never safe. Builder; to confirm with Dulan. |

## Summary

90 rows.

| 2.0 type | Rows |
| --- | --- |
| hard | 8 |
| conditional | 5 |
| soft | 26 |
| replaced | 47 |
| drop | 4 |

| Builder advice | Rows |
| --- | --- |
| keep | 17 |
| change | 69 |
| drop | 4 |

Open points for Dulan (from the advice column):
- Does "easy walking" mean more than "no hard climbs"? Kotiya 1 treats them the same (rows 88, 89).
- Is a chip a wish or a must-do in 2.0 (rows 70, 76–83)? And what does "Been here before" mean for a built trip (rows 20, 83)?
- Do slow travellers and families with a child under 12 start on the Relaxed pace (row 63)?
- Does home still rank the 31 ready trips with the old length, favourite and family-name rules (rows 12, 13, 21, 28)?
- Rules that live in data or day text, not in these lists (not counted): the Yala swap in Sep–Oct, the Perahera only in Jul–Aug, "no extras on the landing day", the Ella train day. Phase 2 puts them in the knowledge data.

## Footer: how the list was made

The 89 ids come from a script, not from memory. The script is shown below. To run it, paste it into a file (for example `rules-list.sh`) in the repo root and run `bash rules-list.sh | wc -l`: it gives **89**. The table above has **89** rows.
The script reads: the keys of `RULES` (`app/src/lib/kotiya-rules.ts`, 36), the ids of `BANS` (6) and `SCORE` (13) in `app/src/lib/match.ts`, the ids of `NIGHT_STEPS` (3) in `app/src/lib/trips/liking.ts`, the named choice and night functions (`match.ts` 6, `planner.ts` 6, `liking.ts` 5), the planner chips `SPECIALS` (8), the needs `NEEDS` (3, `trips/tiles.ts`) and the pace ticks `PACES` (3).
A rule that appears twice (a `RULES` number and the `SCORE` part that uses it) has two rows with the same advice. `tooFast`, `tripAllowed` and `beachInSeason` are helpers of rows above and have no row of their own.

```bash
L=app/src/lib
sed -n '/^export const RULES = {/,/^};/p' $L/kotiya-rules.ts | grep -oE '^  [a-zA-Z]+: r\(' | sed -E 's/^  ([a-zA-Z]+): r\(/RULES|\1/'
sed -n '/^export const BANS = /,/^\]);/p' $L/match.ts | grep -oE '^  \{ id: "[a-zA-Z]+"' | sed -E 's/.*"(.*)"/BANS|\1/'
sed -n '/^export const SCORE = /,/^\]);/p' $L/match.ts | grep -oE '^  \{ id: "[a-zA-Z]+"' | sed -E 's/.*"(.*)"/SCORE|\1/'
sed -n '/^export const NIGHT_STEPS/,/^\];/p' $L/trips/liking.ts | grep -oE '^  \{ id: "[a-zA-Z]+"' | sed -E 's/.*"(.*)"/NIGHT_STEPS|\1/'
for f in pickTrip goodPick firstPick familyLast groupCalm routeFor; do grep -qE "^export (function|const) $f\b" $L/match.ts && echo "FUNCTION|$f"; done
for f in fitsFor canHold canCut startTrip alsoTrips chipAdds; do grep -qE "^export (function|const) $f\b" $L/planner.ts && echo "PLANNER|$f"; done
for f in planLonger planShorter cutBlocker planHeld seaFirst; do grep -qE "^export (function|const) $f\b" $L/trips/liking.ts && echo "NIGHTS|$f"; done
grep -E '^export const SPECIALS' $L/planner.ts | grep -oE '"[a-z]+"' | tr -d '"' | sed 's/^/CHIP|/'
grep -E '^export const NEEDS' $L/trips/tiles.ts | grep -oE '"[a-z]+"' | tr -d '"' | sed 's/^/NEED|/'
grep -E '^export const PACES' $L/planner.ts | grep -oE '"[a-z]+"' | tr -d '"' | sed 's/^/PACE|/'
```
