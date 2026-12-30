# Kotiya 2.0 — tourism panel review (WP0)

> **AI-generated opinions. This is NOT a verified human expert review.** One AI played four reviewers (Sri Lankan tourism product, driver-guide and transport logistics, hospitality, customer experience). No real guide, hotelier or traveller checked it. Nothing here is a confirmed opening hour, price, safety fact or road time. Anything I could not confirm from the engine's own data is marked **unverified**.

- Code reviewed: PR #125 head, `/home/user/mfsl-p3/app`, `planTrips(answers, knowledge)`. No production code changed, nothing committed.
- Scratch test (delete before any commit): `/home/user/mfsl-p3/app/src/zz-scratch/panel-dump.test.ts`
- Raw outputs, 24 scenarios, each with a mechanical audit line: `06-panel-outputs.md`
- Data dumps from the loaded knowledge: `.../wp0/things.txt`, `.../wp0/stops.txt`
- "Engine data" below means the loaded knowledge (things, stops, skeletons). "Audit" means my heuristic script in the scratch test. The audit flags are hints. I checked each one quoted below by reading the day line.
- I did not use the engine's own score. Scores below are my judgement.

## 1. Score table (1–10, higher is better)

F = feasibility (can it be driven and done), S = season fit, R = rhythm and rest, I = interest match, V = variety between the options, C = value and clarity (honest, plain wording).

| # | Scenario | Status shown | F | S | R | I | V | C | One-line verdict |
|---|---|---|---|---|---|---|---|---|---|
| S01 | First-timers 10N Jan | exact | 6 | 8 | 5 | 4 | 3 | 4 | Two of three options skip the iconic old cities; reason says "Tea hills 6 days" |
| S02 | First-timers 10N Jul | provisional | 6 | 7 | 5 | 6 | 6 | 5 | Three transfer days in a row, 5–6 h drives; Yala in July is a fair pick |
| S03 | First-timers 14N Jan | exact | 6 | 8 | 6 | 5 | 3 | 4 | Two options share a name and most stops |
| S04 | First-timers 14N Jul | provisional | 7 | 9 | 6 | 7 | 5 | 6 | Best season fit seen (east coast in July) |
| S05 | Couple beach-only 7N Jun | exact | 4 | 3 | 2 | 1 | 1 | 2 | Beach guest gets old cities and tea hills; 6 of 8 days empty |
| S06 | Family, 4-year-old, wildlife+beach, 12N Aug | exact | 5 | 6 | 3 | 3 | 4 | 3 | Almost nothing to do; safari-free Udawalawe |
| S07 | Teens adventure 8N Apr | exact | 3 | 4 | 3 | 4 | 6 | 3 | Impossible sunrise stacks; "Wilpattu safari" trip has no Wilpattu |
| S08 | Slow travellers 68/66 hist+tea 10N Feb | exact | 4 | 8 | 4 | 4 | 3 | 5 | Hard climb for 68-year-olds; 5.5–6 h drives; no Cultural Triangle |
| S09 | Honeymoon beach+tea 9N Dec | exact | 6 | 8 | 6 | 5 | 5 | 4 | Tea tile silently dropped, still "exact" |
| S10 | Solo surf 8N Jul | alternatives | 4 | 2 | 4 | 2 | 4 | 6 | Surfs the wrong coast in July; honest about the missing chip |
| S11 | Ayurveda 14N Mar | exact | 7 | 7 | 2 | 1 | 2 | 2 | One 90-minute massage in 14 nights; 14 of 15 days empty |
| S12 | 3 nights Nov, beach | exact | 6 | 5 | 5 | 6 | 6 | 5 | Option 1 is sensible; Option 2 is two airport nights and one Galle night |
| S13 | 35 nights Feb | provisional | 6 | 8 | 4 | 6 | 1 | 4 | Only one option; 12 stays |
| S14 | Arrival 28 Dec, beach+hist 7N | exact | 7 | 9 | 6 | 4 | 5 | 4 | History tile dropped, still "exact"; no new-year awareness |
| S15 | Coastal Living 21N Jan | provisional | 7 | 8 | 3 | 4 | 4 | 4 | Only Option 2 is really coastal; 14–15 of 22 days empty |
| S16 | Must-do Yala, Sep, 10N | provisional | 6 | 3 | 4 | 3 | 3 | 2 | Sleeps up to 3 nights beside a park the data says is closed; no conflict shown |
| S17 | Friends adv+beach 9N Mar, early flight | exact | 4 | 7 | 3 | 5 | 4 | 4 | Two sunrise hikes at once, arrival-day scuba |
| S18 | Family with teens, been before, hist+wild 10N Aug | exact | 6 | 8 | 5 | 5 | 5 | 5 | Same Sigiriya and Dambulla as a first visit |
| B1 | Ready `ayurveda-retreat` answers | exact | 6 | 6 | 2 | 1 | 1 | 2 | Ready trip: 2 hotels, rest. Built: 6 stays, 1 massage |
| B2 | Ready `culture-temples` answers | alternatives | 7 | 5 | 5 | 1 | 2 | 6 | Honest conflict, but offers south coast and safari to a temples guest |
| B3 | Ready `grand-island` answers | exact | 5 | 4 | 5 | 5 | 4 | 4 | Hard climbs for age 68; Anuradhapura and Yala missing |
| B4 | Ready `kings-temples-tea` answers | exact | 6 | 5 | 5 | 5 | 4 | 4 | Season verdict disagrees with the ready trip |
| B5 | Ready `summer-family` answers | exact | 5 | 8 | 5 | 4 | 5 | 5 | Arugam Bay 4n for a family with kids of 10 and 7; no Trincomalee |
| B6 | Ready `wildlife-birds` answers | exact | 4 | 6 | 4 | 6 | 5 | 4 | Option 2 has a 1,000-minute Yala day |

Overall: the engine is good at **region-level season fit** (S04, S09, S14, S15) and honest in a few places (S10, B2). It is weak at **what happens on each day**, at **dropping a second tile silently**, and at **one-tile guests**, who get stops with nothing in them.

## 2. Faults, with the scenario, option, day and quoted output

IDs: F-nn. "Opt" is the option number. Quoted lines are copied from `panel-outputs.md`.

### A. Daily feasibility and transport

**F-01 Sunrise things on a day you drive to the place (all scenarios, many options).** A sunrise slot cannot be done at the destination on the day you travel there. Examples:
- S01 Opt1 Day 7: `Day 7 @ Haputale (from Hiriketiya) drive 210 min | Watch the sun rise at Lipton's Seat [included,sunrise,180m]`. Audit: the thing is 50 min from Haputale, so it is a destination sunrise.
- S03 Opt1/2 Day 8: `Day 8 @ Ella (from Hiriketiya) drive 190 min | Sunrise hike, Little Adam's Peak [included,sunrise,120m]`.
- S04 Opt1 Day 12: `Day 12 @ Udawalawe (from Ella) drive 170 min | Elephant safari at Udawalawe [included,sunrise,300m]`.
- S07 Opt1 Day 2: `Day 2 @ Sigiriya (from Airport (Negombo)) drive 230 min | Climb a mountain of pink quartz [sunrise]; Sunrise on Pidurangala Rock [sunrise]`.
- S09 Opt2 Day 4: `Day 4 @ Mirissa (from Bentota) drive 110 min | Watch sunrise from Coconut Tree Hill; Meet a blue whale at dawn [sunrise,300m]`.
- S13 Day 15 and Day 18: `Walk in the wet rainforest [sunrise]` after a 210-min drive; `Elephant safari at Udawalawe [sunrise]` after a 170-min drive.
- B6 Opt2 Day 4: `Day 4 @ Yala (from Hiriketiya) drive 160 min | Spot a leopard at sunrise [included,sunrise,720m]`.

The engine's own data gives these things a "drive from the stop" figure, so the engine knows where they are. It still treats "sunrise" as a free slot on any day. A few sunrise items are on the road you are already driving (Coconut Tree Hill between Hiriketiya and Hikkaduwa in S14 Opt1 Day 6), so the rule must look at *where* the item is, not only at the slot.

**F-02 Two or more sunrise things on one day.**
- S07 Opt1 Day 6 and S17 Opt1 Day 5: `Sunrise hike, Little Adam's Peak [sunrise,120m]; Hike to the top of Ella Rock [sunrise,300m,Hard]`.
- S07 Opt1 Day 4: `Float over the jungle at sunrise [180m]; Climb the palace on a rock [morning,240m,Hard]`, so a 3-hour balloon and a Hard climb in one morning.
- S18 Opt2 Day 4: `See wild elephants, fewer jeeps [sunrise,180m]; Sunrise on Pidurangala Rock [sunrise,120m]`.

**F-03 Arrival day is filled as if the guest were fresh.** Day 1 is the arrival day (flight time unknown).
- S07, S10, S17 Opt1 Day 1: `Cycle through villages near Colombo [included,sunrise,240m,Moderate]`.
- S01 Opt1 Day 1: `Glide on the lagoon at sunrise [sunrise,180m]; Visit a temple full of treasures [morning,90m]`.
- S12 Opt1 Day 1 (arrives straight to Hikkaduwa, 170-min drive): `Snorkel over the coral at Hikkaduwa [morning,120m]; Snorkel with turtles [morning,180m]`.
- S17 Opt2 Day 1: `Snorkel over the coral [120m]; Try scuba diving for the first time [morning,180m,Moderate]`.
- The ready trips keep arrival and departure days empty (for example `R-Day 1 | Airport to Bentota | included: (none)`). The built trips do not.

**F-04 Day trips that are long, by the engine's own data.** `Galle Fort at sunset` is 90 min one-way from Hiriketiya; `Swim at a palm beach near the fort` is 90 min one-way from Hiriketiya; `See World's End cliff at dawn` is 90 min one-way from Haputale; `Wade in the shallowest bay` is 110 min one-way from Polonnaruwa.
- S03 Opt1 Day 5 (Hiriketiya): `Watch sunrise from Coconut Tree Hill; See the stilt fishermen at sea; Galle Fort at sunset` = about 810 min once side-trip drives are counted (audit). A sunset at a place 90 min away means a night drive back.
- B6 Opt2 Day 4: about 1,000 min (leopard safari 720 min + 160-min drive + side trips).
- S02 Opt1 Day 3, S13 Day 21, S18 Opt1 Day 9, B5 Opt1 Day 13: `Spot a leopard at sunrise [720m]` plus a drive or a side trip: 840 min in the audit. Whether a 720-minute safari block is real is **unverified**.

**F-05 Evening thing at the base the guest has just left.**
- B4 Opt1 Day 8: `Day 8 @ Hiriketiya (from Yala) drive 160 min | Climb to the Mulkirigala rock temple [morning,Hard]; Join the evening puja at Kataragama [evening,120m]`. Kataragama is 70 min from Yala by the data; the guest ends the day in Hiriketiya.
- S12 Opt2 Day 3: `Day 3 @ Airport (Negombo) (from Galle) drive 200 min | Dance on the beach at night [evening,180m]`.
- S10 Opt1 Day 8: `Dance on the beach at night [evening]` on the 190-min drive to the airport.
- S02 Opt2 Day 10: `Galle Fort at sunset [afternoon,180m]` on the 200-min drive Galle to the airport.

**F-06 Long drives for slow travellers.** The engine's own soft rule says Relaxed prefers 180 min a day (hard cap 360).
- S08 Opt1/2 Day 2: `Nuwara Eliya (from Airport (Negombo)) drive 330 min`, the first road day after the flight, to the coldest, highest base in the trip (altitude and cold: general knowledge, **unverified** for this trip).
- S08 Opt3 Day 7: `Tangalle (from Nuwara Eliya) drive 360 min`.
- B3 and S18 Opt1: Sigiriya to Sinharaja 360 min (`Day 5 @ Sinharaja (from Sigiriya) drive 360 min`).

**F-07 Three transfer days in a row, with nothing planned.** S02 Opt1: Days 2, 5, 7 are 350, 270 and 360 min with `(nothing planned)`, so 16 hours of the 10 nights are in the car on those days; whole-trip drive is 1,210 min. S18 Opt1: 360, 270, 350 min.

**F-08 Hard climb for 68-year-olds.** The guests were not asked about climbing, but the engine set them to Relaxed pace.
- S08 all three options: `Climb to the Mulkirigala rock temple [included,morning,120m,Hard]` (Day 9, 7, 8).
- B3 Opt1 Day 9: `Climb the palace on a rock [Hard,240m]` and Day 18 Mulkirigala.
- Gap: age is used for children, not for elders. **Recommendation (not an approved rule):** age 65 or more, or a "slow" group, should default to the same "easy" filter that a guest can pick.

**F-09 Arrival-night and departure-night share.** Many trips spend 2 nights at the airport (Negombo): S02, S04, S06, S18, S16 (2 of 10); S07 Opt2 (2 of 8). In S04 Opt1: `Day 14 @ Airport (Negombo) (from Udawalawe) drive 340 min | (nothing planned)` then `Day 15 ... (nothing planned)`. That is a full day lost to the drive and a night in Negombo, which the guest may not need if the flights are not early or late (flight times are unknown; `earlyFlight` is in the answers but the first-night airport stay is not tied to arrival time).

### B. Season and data

**F-10 Kalpitiya in April: every Kalpitiya thing is closed.** S07 Opt2: `stays: Airport 1n → Kalpitiya 3n → Sigiriya 3n`. Days 2–4 at Kalpitiya read `(nothing planned)`. Engine data: `kalpitiya-dolphins months=[0,1,2,10,11]`, `kalpitiya-kitesurfing months=[0,1,2,4,5,...]` (April = index 3 is missing from both). The engine itself scored April as `seasonPoor` for all three options, yet the lagoon stop was built.

**F-11 Yala in September (S16).** The engine data closes `yala` in Sep and Oct (`months=[0..7,10,11]`) and `provisional` says `"yala: closed in the trip's month, udawalawe instead"`. But:
- `conflicts: []` and status `provisional`. The guest asked for Yala as a must-do and the conflict list is empty.
- Opt1: `stays: ... Haputale 2n → Yala 1n ...` with `Day 6 @ Yala (from Haputale) drive 190 min | Elephant safari at Udawalawe [included,sunrise,300m]`. The guest sleeps in Yala to do a safari in Udawalawe.
- Opt2: `Yala 3n` with `Elephant safari at Udawalawe`, `Spot flamingos and birds`, then `Day 9 @ Yala ... (nothing planned)`. Three nights next to a park the data says is closed.
- The stop's own Sep score is 38/100 (`stops.txt`).

**F-12 East-coast beach trips only exist from 10 nights.** The skeleton file gives `summer-on-the-other-coast` `nights min 10`. So:
- S05 (beach-only, June, 7N): the engine says `seasonPoor June` and falls back to `A Little Island Magic`, "old cities and the tea hills". The stop scores in June are Pasikudah 90, Trincomalee 90, Arugam Bay 92 against Bentota 24, Hikkaduwa 20. The data knows where the beach is; no 7-night skeleton can use it.
- S10 (surf, July, 8N): `conflicts: [{"key":"chipMissing","params":{"chip":"Surf","month":"July"}}]` and `provisional: ["chip-surf: no open place in July"]`. Yet the engine data has `arugam-bay-surf months=[3..9]` (open in July) and Arugam Bay scores 94 in July. The thing exists; no 8-night route reaches it. Whether an 8-night Arugam Bay trip is practical from the airport is **unverified** (the drive is long; I did not check the leg).

**F-13 Season verdict disagrees with the ready trip.** B4: the ready trip `kings-temples-tea` lists December as a **great** month (`season {"great":[11,0,1,2,3],...}`). The built trips for the same answers say `{"key":"seasonPoor","params":{"month":"December"}}` for all three options. The stop scores in `stops.txt` for December are low for the culture stops (Sigiriya 42, Polonnaruwa 36, Anuradhapura 40). One of the two data sets is wrong, or they mean different things. The ready trips are owner-confirmed; the stop scores have unknown origin (**unverified**). This needs Dulan.

**F-14 No dates, no festivals, no peak weeks.** `grep` for poya, holiday, peak, christmas, new year, festival, perahera in `src/lib/kotiya` finds nothing outside tests. S14 (arrive 28 Dec) shows `month: 11` only. The itinerary has no per-day dates, so Dec 31 and Jan 1 cannot be shown or planned for, and I found no sign of a peak-week price or availability warning. How Sri Lanka's poya days or the year-end peak affect hotels, trains or the Kandy temple is **unverified** here; the point is that the engine cannot represent them.

**F-15 Iconic versus hidden cannot be told apart.** `iconic=true` appears on 0 of 96 live things in `things.txt`. All 97 things are `offer=paid`; none are `discovery` or `specialist`. The engine cannot favour "iconic for a first-timer, hidden for a repeat visitor" by thing. It uses only a rule that counts "most visited stops" for `been=true` (`rank/score.ts`, soft rule `beenBefore`, 0.6).

### C. Interest match, tiles and rhythm

**F-16 One-tile guests get stops with nothing in them.** When the guest picks one tile, only things tagged for it are planned.
- S11 (ayurveda): `Option 1 ... Ella 3n ... Yala 2n ... Ahangama 4n`, `empty days 14/15`. The only item: `Day 2 @ Sigiriya ... Melt into an ayurveda massage [afternoon,90m]`. Yala 2 nights with no safari in March, though `yala months` includes March (index 2).
- B1: same with `slow 68/66, ayur, 14N, Dec`: `The Island Classic` again, `empty days 14/15`. The ready trip is `Bentota 10 nights + Galle 3` with `Glide through mangroves by boat`.
- S05 (beach): 6 of 8 days empty. S06 (family): 10 of 13 days empty in Opt1.
- The skeleton data for `rest-and-renew` says "Calm days with Ayurveda, yoga and the sea". The itinerary shows `plainLine: "10 nights on the south coast and in the hills."`, and S01/S03 ("Rest and Renew") contain no Ayurveda item at all.

**F-17 Second tile dropped, status still "exact".**
- S09 (honeymoon, beach+tea): no hill stop in either option; `status=exact`, `conflicts: []`.
- S14 (beach+hist): Option 1 history is only Day 1 `See the old kings' throne and masks; Visit a temple full of treasures` near the airport. `status=exact`.
- B2 shows the engine can say it (`firstTileMissing`), but only for the first tile.

**F-18 The "reasons" line can be wrong.**
- S01 Opt1: `reasons: Tea hills, days 6`. The trip has 2 nights in Haputale and tea items on 2 days. The no-tile guest is shown a tile chosen from all eight.
- S01 Opt3 `Tea hills days 9` with `Ella 2n`; S13 `Tea hills days 13`.
- B2 Opt1 `Temples and kings days 3` for `Day 1 Visit a temple full of treasures; Galle Fort at sunset; Walk in a famous garden`, the same trip for which `conflicts` says `firstTileMissing`.
- S16 Opt1 `Wildlife days 8` for stays in Sinharaja, Haputale, Yala (closed), Ahangama.

**F-19 "Leopards and Lagoons — Wilpattu safari and Kalpitiya lagoon days" has no Wilpattu and no lagoon day.** S07 Opt2 (see F-10). `wilpattu-leopard-safari` exists in the data (`drive=anuradhapura:260`), not used.

**F-20 Child suitability is thin.**
- S06 Opt2 (4-year-old): `Walk in the wet rainforest [sunrise,240m,Moderate]` (Day 3), `Watch a turtle lay eggs at night [evening,180m]` (Day 8), and 4 nights at Hiriketiya in August where the engine says `seasonPoor August`. Hiriketiya stop score in August: 26. The audit found no thing with a `minAge` at all (`minAge=null` on every line in `things.txt`), so there is no age rule on activities for a young child.
- S06 Opt1: Udawalawe 2 nights with no safari, only `Watch baby elephants at feeding time [midday,60m]`. For the adult-only S04 the same stop gets `Elephant safari at Udawalawe [sunrise,300m]`. Why the safari dropped is **unverified** (I did not trace the rule).
- No family is offered Trincomalee, which the ready `summer-family` trip uses for 4 nights.

**F-21 "Been before" is a weak signal.** S18 (`been: true`): both options keep `Climb the palace on a rock`, `Dambulla cave temple` and `Sunrise on Pidurangala Rock`. The rule only multiplies the score by 0.6 for a route with 3 or more "most visited" stops.

### D. Hotels, variety and wording

**F-22 Hotel changes.** Counting stays (each is a hotel unless a stay is merged):
- S01: 5 stays in 10 nights; S03 Opt3: 7 stays in 14; S13: 12 stays in 35 nights; S15 Opt3: 8 in 21.
- Ahangama then Hiriketiya (70 min in the data) then Hikkaduwa: three hotels on one south-coast stretch (S01 Opt1: `Ahangama 3n → Hiriketiya 2n → Haputale 2n → Hikkaduwa 2n`).
- Some stays are single nights: B4 Opt1 `Yala 1n`, S07 `Hikkaduwa 1n`, S13 `Kitulgala 1n`, S17 Opt2 `Hikkaduwa 1n`. The Kitulgala night has `(nothing planned)`.
- The ready trips also move a lot (summer-family has 7 stays in 14N), but the ready `ayurveda-retreat` is 2 hotels in 14 nights.

**F-23 The three options are often not meaningfully different.**
- S01 Opt1 and Opt2: same name `Rest and Renew`, same plain line, same first three stays; they differ in one stay.
- S03 Opt1/Opt2 same; S04 Opt1/Opt2 both `Summer on the Other Shore`; S08 Opt1/Opt2 both `Slow Hearts, Warm Sea`; S15 all three called `Island Days, Your Way`.
- S12 Opt2 `A Short Escape`: `Airport 1n → Galle 1n → Airport 1n`, three stays and 400 minutes of driving for 3 nights of beach.
- S13 and S02/S04/S05/S06/S09/S10/S11/S14/S16/S17/S18 give 1–2 options, not 3.

**F-24 Names and plain lines.**
- `Island Days, Your Way` is used for six different skeletons (a-little-island-magic, coastal-living, rest-and-renew, island-classic, slow-hearts-warm-sea, the-whole-island-slowly). The same skeleton `coastal-living` is `Salt, Surf and Sunsets` in S09 and `Island Days, Your Way` in S12; `rest-and-renew` is `Rest and Renew` in S01 and `Island Days, Your Way` in S15.
- The plain line is generated ("21 nights on the south coast and in the hills"), not the skeleton's own sentence.
- S05 Opt1 reads `A short trip of 5 to 7 nights: old cities and the tea hills.` for a beach-only guest, with `status=exact`.
- S02 Opt2 is shown with `seasonPoor July` and still ranked as a first-timer option: honest, but weak value.

**F-25 Status words.** `exact` is printed for S05 (beach-only guest, no beach), S09, S11, S14, S17. `provisional` is printed for S16 though the must-do is not met. I would not call these "exact".

**F-26 "Everything included".** Every built day item is `kind=included`; the `extras` list is separate and short. In the ready trips, most things are `optional`. The ready-trip compared to built-trip price story (included versus add-on) is **unverified**; I did not check pricing.

## 3. Strengths worth keeping

- Region-level season fit is good where a skeleton exists: S04 (July, east coast), S09 and S14 (Dec, south coast), S15 Opt2.
- Honest conflict lines exist: S10 `chipMissing`; B2 `firstTileMissing` with `provisional: ["first hist: no trip with a night at a stop for it fits the answers"]`; `provisionalMonth`.
- Early-flight guests (S17) get the airport night at the end.
- S15 Opt2 (`Bentota 6n → Tangalle 6n → Hiriketiya 4n → Ahangama 4n`) is the one real "coastal living" rhythm: long stays, `free` days, low driving (570 min over 21 nights).
- S04 handles the Yala swap, Yala closed in Sep-Oct, and the east-coast switch.
- Built long trips drive about as much as the ready ones would: B3 1,250–1,330 min, B4 1,300–1,350 min in total (the ready trips' own drive totals were not computed).

## 4. Ready trip versus built trip (the six benchmarks)

| Ready trip (answers) | Ready trip | Built trip | Panel view |
|---|---|---|---|
| `ayurveda-retreat`, 14N, slow 68/66, Dec | Bentota 10n, Galle 3n; mangrove boat; Galle Fort. Empty arrival and departure days. 2 hotels. | `The Island Classic`: Sigiriya, Ella, Udawalawe, Hiriketiya, Hikkaduwa; 6 stays; 1 massage; 14 of 15 days empty | Wrong product. The built trip loses the point of the ready one. |
| `culture-temples`, 5N, slow, no month | Anuradhapura, Kandy: Dambulla, Temple of the Tooth, tea | South coast (Galle, Bentota) or safari; `firstTileMissing` shown | Honest but useless. The ready trip is a fine 5-night culture route; the planner has none. |
| `grand-island`, 21N, hist, Dec | 10 stops incl. Anuradhapura, Yala, Tangalle, Mirissa, Galle | Nuwara Eliya, Kandy, Sigiriya, Bentota 6n, Ahangama 4n, two Hard climbs for age 68 | Built trip is narrower and harder for the age. |
| `kings-temples-tea`, 12N, hist, Dec | Sigiriya, Anuradhapura, Kandy, Ella, Mirissa | Sigiriya, Nuwara Eliya, Yala 1–2n, Hiriketiya, Bentota; no Anuradhapura, Kandy, Ella | The ready trip is the better "kings and temples". Season verdict conflicts (F-13). |
| `summer-family`, 14N, wild, Jun | Sigiriya, Trincomalee 4n, Kandy, Ella, Udawalawe, Bentota | Kandy, Arugam Bay 4n, Ella, Yala; or Sigiriya, Pasikudah | Trincomalee (family-friendly in the ready trip) is replaced by Arugam Bay (surf village; for a family with children of 10 and 7 this is a **judgement call**, I have not verified the suitability). |
| `wildlife-birds`, 10N, wild, Nov | Sinharaja, Udawalawe, Yala 3n, Mirissa 3n; easy flow | Sinharaja 1n, Haputale 2n, Yala 2n, Ahangama 3n; Opt2 has a 1,000-minute day | The ready trip is calmer. |

## 5. Improvement suggestions by intelligence area

These are recommendations, not approved requirements. None is a frozen business rule; I do not know Dulan's wishes on any of them.

**Traveller**
- Treat age 65 or more, and the `slow` group, as "easy, no Hard things" by default, with a switch (F-08).
- Use `been` to remove the most-visited *things* (Sigiriya rock, Dambulla), not only to scale the route score (F-21).
- Ask or infer the arrival and departure times; plan arrival day as a rest or short-walk day and tie the airport nights to the flight time (F-03, F-09).
- Add a guest-facing note when a young child (under 5) changes the plan, and an activity age rule that is filled in from real operators (F-20; the `minAge` field is empty today).

**Destination**
- Add short beach skeletons for the east coast (Trincomalee, Pasikudah, Arugam Bay) below 10 nights, for May–Sep (F-12). Check the transfer time from the airport first: **unverified**.
- Add a culture-only skeleton for 5–7 nights (B2): the ready `culture-temples` is the model.
- Add Anuradhapura and Polonnaruwa as normal "culture" stops in more skeletons (B3, B4, S08).

**Experience**
- A stop must never be chosen unless at least one thing there is open in the month (F-10). The same check should reject a stop whose only things are closed (Yala in Sep, Kalpitiya in Apr).
- Fill the `iconic` flag and use the `discovery` layer: first-timers get the icons, repeat guests get the hidden things (F-15).
- For a one-tile guest, still plan a short list of "anyone" things at each stop (F-16).
- Give the ayurveda guest a stay that has treatments on most days (the ready `ayurveda-retreat` shows how). Show "Ayurveda" only where it is.
- Rename or rebuild trips whose name promises a thing the route does not have (F-19).

**Season**
- Reconcile the stop scores with the ready-trip "great/ok" months and have Dulan confirm which one wins (F-13).
- When a must-do is closed (Yala, Sep), put it in `conflicts` with the plain words and offer the swap as a choice; do not book a stay beside the closed park (F-11).
- Keep the season line honest: "seasonPoor" for the *whole* trip should show up in the status, not only as a reason line.

**Transport**
- A thing's slot must fit the day: no "sunrise" at a destination on a transfer day, no "evening" at a base you have left, no two sunrise things (F-01, F-02, F-05).
- Count side-trip drives in the day load, and cap sunset or night items to a short return drive (F-04).
- Use the Relaxed 180-minute drive preference as a stronger limit for slow groups and for the first road day after landing (F-06).
- Show the guest each day's total drive time.

**Rhythm**
- Make arrival and departure days light (F-03).
- Limit one-night stays to the places where one night is the norm, and always give a one-night stay at least one thing (F-22).
- Avoid more than two long transfer days in a row, and a 6-hour day on a Relaxed trip (F-07).
- A free or rest day after each Hard or 700-minute day (B6 Opt2 Day 4).

**Accommodation**
- Merge neighbouring bases (Ahangama, Hiriketiya, Hikkaduwa) into one hotel stay with day trips, when they are under about 70–90 minutes apart (F-22).
- Show hotel changes as a number on the option card, and make fewer changes win for slow groups and families.
- For long stays (S13, S15), prefer 4–6 night bases; S15 Opt2 is the example.

**Commercial**
- Make the three options different on purpose: for example "fewer hotels", "more to see", "calmer", with different skeletons, not the same skeleton with one stay swapped (F-23).
- Use one name per skeleton and one plain line that says what is actually in the trip (F-24).
- Do not print `exact` unless every tile and must-do is met (F-25).
- Split "included" from "optional" in the built trips the way the ready trips do (F-26), so the price story is the same. I did not check any prices.
- Plan the peak weeks and public holidays as a flag on the trip once dates exist (F-14); the effect on supply and price is **unverified**.

## 6. Facts and claims I could not verify (all marked "unverified" above)

- Real road times (the engine's minutes were used as given), whether any drive is practical from the airport, and altitude or cold at Nuwara Eliya.
- Whether a 720-minute leopard safari block is realistic.
- Whether Arugam Bay or Trincomalee suit a family with children, and whether an 8-night Arugam Bay trip is practical.
- Which of the two season data sets is right (F-13).
- Why the Udawalawe safari was dropped for the 4-year-old (S06).
- How poya days, the year-end peak and Kandy temple events affect a trip.
- Opening hours, prices and safety rules: I made no claim about any of them.
