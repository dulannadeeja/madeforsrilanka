# WP3 finish check: the 24 panel guests on today's engine (2027-01-01)

> **All scores and judgements are AI opinion, not an expert review.** A fresh Sonnet reviewer (it wrote none of the code) scored today's answers; a different AI gave the earlier scores in `17-wp3-panel-today.md`. The builder checked the 3 regressions by hand (below). Code: `feat/kotiya-2-wp3` at 76868bf, in-memory sample database.

## Verdict

**The WP3 exit gate ("no hard regression; panel scores improve") was not met at first:** scores improved on average, but 3 answers got worse. After the fixes below (same day), 2 are fixed and the third is kept by Dulan's choice, so the gate is met (the scores were not re-scored by an AI after the fixes).

| Average | F | S | R | I | V | C |
|---|---|---|---|---|---|---|
| WP0 (old code) | 5.5 | 6.3 | 4.2 | 4.0 | 3.8 | 4.0 |
| 2026-12-31 (17-) | 6.1 | 6.4 | 4.7 | 4.4 | 4.0 | 4.3 |
| 2027-01-01 | 6.0 | 7.0 | 4.7 | 5.0 | 4.2 | 4.2 |

## The 3 regressions (checked by the builder)

| # | What | Evidence |
|---|---|---|
| 1 | Two sunrise things on one day | S14 Best day 4 (Hiriketiya > Galle): Coconut Tree Hill and the whale trip, both at sunrise. S02 Another idea day 9: Coconut Tree Hill and the stilt fishermen, both at sunrise. Coconut Tree Hill is not in the built trip; a later step adds it and the checker lets the clash pass. |
| 2 | Esala Perahera with no month | The ready culture-temples answers (no month): Best day 5 plans `esala-perahera` (July–August only). The home page lets a guest skip the season. |
| 3 | 35 nights asked, 33 given, no line says why | S13: status `alternatives`, options at 33 nights, no conflict (17-: 35 nights, `provisional`). |

## Fixes after the check (2027-01-01)

| # | State |
|---|---|
| 1 Two sunrise things | **Fixed**: one dawn a day, in the day planner and the checker (rules 2.36.0, algorithm 2.38.0). 766 answers: days with 2+ sunrise things 23 → 0 |
| 2 Festival with no month | **Fixed**: with no month, no thing that runs 3 months or fewer a year. 766 answers: 1 → 0 |
| 3 35 nights → 33 | **Not a fault**: the trip says "the closest trip is 33 nights" (the reviewer missed the line). Fix 6 took away the 2 airport nights, and every other stop is at its most nights (Galle 6, Mirissa 6). Dulan 2027-01-01: "Keep 33 with the line" |

25 of 766 answers change; none loses an option.

## Counts (builder's script, the same for both runs)

| Measure (24 guests) | 2026-12-31 | 2027-01-01 |
|---|---|---|
| Hard things planned for guests 65+ | 9 | 0 |
| Options with 2 airport nights | 32 | 2 |
| Answers with fewer than 3 options | 17 | 13 |
| Middle days with nothing planned | 266 | 236 |
| … drive-only days | 126 | 104 |
| … stay days at a non-beach stop | 49 | 16 |
| … beach days (fine by Dulan) | 91 | 116 |
| Hotel stays in all options | 278 | 243 |
| Arrival days with things planned | 33 | 44 |

The reviewer's full report (F-01 to F-26, the 24 scores, the top 5 problems) follows.

---

# WP3 finish check: the 24 test guests, today's engine

> **All scores and judgements here are AI opinion, not an expert review.** The old scores (17-) were given by a **different AI**. So a change of 1 point means little.

- Input: `panel-now.md` (branch `feat/kotiya-2-wp3`, `76868bf`), 55 trip options. "17-" had 54.
- I did not run the engine. I read its answers and data. Counts come from `panel-now.json` against `panel-today.json` (17-'s answers), with the same method for both. So some counts differ a little from 17-.
- B1–B6 = the six ready-trip answer sets (B1 ayurveda, B2 culture-temples, B3 grand-island, B4 kings-temples-tea, B5 summer-family, B6 wildlife-birds).

## 1. Exit gate: **NOT fully met**

| Gate part | Result |
|---|---|
| "panel scores improve on the 24 WP0 scenarios" | **Met on average.** Against the WP0 old-code scores, all six means rise (4.67 → 5.20 overall). Against 17-, S and I rise clearly, R is flat, F and C are 0.1 lower. |
| "no hard regression" | **Not met.** I see 3 clear cases (below). |

The plan (`05-plan.md`) does not define "hard regression". I used: "a guest gets a wrong or impossible result that they did not get in 17-".

### Regressions

| # | Guest | What is worse | Evidence |
|---|---|---|---|
| R1 | S13 | Asked 35 nights, got 33. 17- gave 35. `conflicts: []`, status `alternatives`. | "best: Island Days, Your Way \| 33 nights…". 17- had 35 with 2 airport nights. Those nights are gone and were not moved to other stops. Unsure: the page may say it in another way. |
| R2 | B2 (68/66, no month) | Kandy's August procession is planned with no month. It runs only in July–August in the data. | best, day 5: "Join Kandy's night of elephants [esala-perahera@evening]". 17- had no seasonal thing there. Unsure: can a real guest send no month? |
| R3 | S14, S02 | Two dawn things on one day. A guest cannot do both. | S14 best day 4: "Watch sunrise from Coconut Tree Hill [sunrise]; Meet a blue whale at dawn [sunrise, 300m]". S02 alternative day 9: Coconut Tree Hill and stilt fishermen, both sunrise. |

### Worse, but not "hard" (judgement)

| What | Evidence |
|---|---|
| Arrival days are fuller. 33 of 54 options had things on day 1; now 44 of 55. | S01 best day 1: drive 190, then a surf lesson and a boat. 17- day 1 was a rest near the airport with one temple. |
| Fewer options for some guests | S06 2→1, S15 2→1, B5 2→1, S17 3→2. |
| B2 Best fit lost the ancient city and drives further | best: Nuwara Eliya + Kandy, day 2 drive 330. 17- longest day was 230. The alternative (Anuradhapura, Wilpattu) is good. |
| More long middle days | Middle days of 5 h or more: 38 → 53. Over 4 h: 69 → 75. Partly by the owner's rule (keep long drives). |

### What clearly got better

| Measure | 17- | Today |
|---|---|---|
| Hard things planned for age 65+ | 9 | 0 |
| Things below the minimum age | 4 | 0 |
| Options with 2 airport nights | 32 | 2 |
| Empty full days at a non-beach stop | 49 | 16 (15 are marked "free"; one is not: S06 day 11 Udawalawe) |
| Empty middle days, all | 266 of 559 | 236 of 566 (116 at beaches: fine by owner) |
| Scenarios with fewer than 3 options | 17 | 13 |
| Option pairs sharing 2/3 or more of nights | 13 | 6 |
| Short beach trips reach the east coast (S05, S10) | no | yes |

## 2. Faults F-01 to F-26

| Status | Count | Which |
|---|---|---|
| FIXED | 5 | 01, 08, 09, 12, 17 |
| PARTLY | 12 | 02, 04, 05, 10, 11, 16, 18, 19, 20, 23, 24, 25 |
| STILL | 5 | 03, 13, 21, 22, 26 |
| NEEDS-DATA | 2 | 14, 15 |
| BY DESIGN | 2 | 06, 07 |

| ID | 17- → today | Evidence today |
|---|---|---|
| F-01 sunrise at a place you drive to | FIXED → FIXED | 15 dawn things on moving days; all are done near the place you leave. |
| F-02 two dawn things a day | PARTLY → PARTLY (worse) | Old culture-temples case is gone. New: S14 best day 4 and S02 alternative day 9 (see R3). |
| F-03 arrival day filled | PARTLY → STILL (worse) | S01 best day 1: drive 190, "Stand up on your first wave; Glide through mangroves". S07 best day 1: drive 230 + a Moderate climb. No dawn or morning things on day 1. |
| F-04 long day trips | PARTLY → PARTLY | S05 best day 3: "Wade in the shallowest bay" from Polonnaruwa (data: 110 min each way). Side trips of 90+ min: 24 → 32 by my count. |
| F-05 evening thing at the base you left | STILL → PARTLY | Departure-day cases are gone. But S01 best day 4: drive to Hiriketiya, then evening stilt fishermen 80 min back. B2 alternative day 4: Mihintale in the evening, 90 min from the new base. |
| F-06 long drives, slow guests | STILL → BY DESIGN | S08 best day 2: 330. B2 best day 2: 330. Owner: long drives between regions are kept. Slow middle days over 4 h: 11 → 18. |
| F-07 many empty transfer days | STILL → BY DESIGN | S02 slower days 4, 8, 10: 320, 360, 330, all empty. |
| F-08 hard climb at 68 | STILL → FIXED | No Hard thing is planned for 65+. Sigiriya is in "extras". |
| F-09 two airport nights | STILL → FIXED | 32 → 2 options. |
| F-10 Kalpitiya in April | PARTLY → PARTLY | No option uses Kalpitiya, so not tested. The code still blocks closed stops and closed things, not a stop where all things are closed (`routing/routes.ts:235`). Not re-run. |
| F-11 Yala closed in September | PARTLY → PARTLY | S16 now plans the Udawalawe safari and says the swap. Both options still sleep 2 nights at Yala. |
| F-12 no short east-coast trips | STILL → FIXED | S05: "Temples to the Tide", Trincomalee 3n. S10: Arugam Bay 3n. |
| F-13 season verdict differs from ready trip | STILL → STILL | B4 December: `seasonPoor` on all 3. The ready trip `kings-temples-tea` is "great" in December (`16-wp3-calculated-months.md`). |
| F-14 dates, festivals, peak weeks | NEEDS-DATA → NEEDS-DATA | The knowledge loader does not read events. The perahera is now limited to July–August, but not to its real dates (and see R2). |
| F-15 iconic / hidden flag | NEEDS-DATA → NEEDS-DATA | 0 of 107 things are iconic. |
| F-16 one-interest guests, empty stops | STILL → PARTLY | Highlights now fill most empty days. S11 best still has 1 massage in 14 nights. |
| F-17 second interest dropped, "exact" | FIXED → FIXED | S09 now has tea (Ella; tea factory in the alternative). S10 and S14 say what is missing. |
| F-18 wrong reason line | PARTLY → PARTLY | No-interest guests still read one: S01 "Coastal Living, 5 days"; S02 "Wildlife, 1 days". |
| F-19 name or line promises what is not there | FIXED → PARTLY | "Trails and Thrills: Rafting, hikes, surf and jungle days" has no rafting and no surf (S02 alternative, S16 best, B6 alternative). This is probably old and 17- missed it. |
| F-20 weak child rules | STILL → PARTLY | Minimum ages now work (36 of 107 things have one). S06 (age 4) gets no safari. But S06 day 9 has a dawn hike (Little Adam's Peak, no age limit in the data). |
| F-21 "been before" weak | STILL → STILL | S18 best day 1: "Climb the palace on a rock" (Sigiriya). |
| F-22 many hotel changes | STILL → STILL | S13: 10 stays. S03 best: 5 stays, Ahangama → Hiriketiya is 70 min. Non-airport 1-night stays: 9 → 9. |
| F-23 options not different | STILL → PARTLY | Pairs 13 → 6. S06, S13, S15, B5 have only 1 option. |
| F-24 names and plain lines | PARTLY → PARTLY | "Island Days, Your Way" is on 13 of 55 options (was 15). S07 has two options with this name. |
| F-25 "exact" when it is not | PARTLY → PARTLY | S11 status `exact`, its third option has no Ayurveda (`noneNear`). S13 see R1. |
| F-26 everything "included" | STILL → STILL | 523 planned items "included", 53 "free", 0 "extra". A separate extras list exists. No price data. |

## 3. Scores (AI opinion; a different AI gave the 17- scores)

F = can be done, S = season, R = rhythm and rest, I = interest match, V = variety, C = clear and honest. 1–10, higher is better.

| Scenario | 17- "Now" F S R I V C | Today F S R I V C | What moved |
|---|---|---|---|
| S01 First-timers 10N Jan | 7 8 6 4 4 4 | 6 8 5 5 6 5 | New third trip adds Kandy. But day 1 has surf and a boat after 190 min of road. |
| S02 First-timers 10N Jul | 6 7 5 6 6 5 | 5 8 4 5 7 4 | East coast now fits July. 340 min to a 1-night Udawalawe with nothing. "Trails and Thrills" has no rafting or surf. |
| S03 First-timers 14N Jan | 7 8 6 5 4 4 | 6 8 6 6 6 5 | Third option now has the old cities. Day 1 is busy. |
| S04 First-timers 14N Jul | 7 9 6 6 5 6 | 7 9 6 6 5 6 | Same level. Two clear options. |
| S05 Couple beach-only 7N Jun | 4 3 2 1 1 2 | 5 7 4 5 4 5 | Big gain: Trincomalee 3 nights. But a 110-min side trip to Pasikudah from Polonnaruwa. |
| S06 Family, 4-year-old, 12N Aug | 6 6 4 2 4 3 | 6 7 4 4 2 4 | East coast beach, no unsafe things by age. Only 1 option. A dawn hike with a child of 4. |
| S07 Teens adventure 8N Apr | 7 5 6 6 5 5 | 7 5 6 6 4 5 | Age limits work. The two options are now very near. |
| S08 Slow 68/66, history+tea 10N Feb | 4 8 4 5 4 5 | 6 8 4 5 5 5 | No Hard climbs. Drives of 330 and 340 min remain. |
| S09 Honeymoon beach+tea 9N Dec | 7 8 6 5 4 6 | 7 8 5 7 5 6 | Tea is now in the trip. More road (880 min, was 470). |
| S10 Solo surf 8N Jul | 5 2 4 2 4 6 | 5 7 3 4 4 5 | Now reaches Arugam Bay. Only 1 surf session, 1,120 min of road. |
| S11 Ayurveda 14N Mar | 7 7 2 1 2 2 | 7 7 3 1 3 2 | More things. Still 1 massage. One option has no Ayurveda. |
| S12 3 nights Nov beach | 6 5 5 6 6 5 | 6 5 5 6 5 5 | Best now one base. Arrival day still full. |
| S13 35 nights Feb | 7 8 5 6 1 4 | 5 8 5 6 1 2 | WORSE: 33 nights given for 35, no conflict message. |
| S14 Arrive 28 Dec, beach+history | 7 9 6 4 4 6 | 6 9 6 4 5 5 | Three options now. Two dawn things on day 4. |
| S15 Coastal Living 21N Jan | 7 8 3 5 4 4 | 7 8 4 5 2 4 | Only 1 option now (was 2). Beach free days are fine by owner. |
| S16 Must-do Yala Sep 10N | 6 3 4 3 4 4 | 6 3 5 5 4 3 | More wildlife. Still 2 nights at closed Yala. Name line is false. |
| S17 Friends 9N Mar early flight | 6 7 5 6 4 4 | 6 7 5 6 3 4 | Same trip. One option fewer. |
| S18 Teens, been before, 10N Aug | 6 8 5 5 6 5 | 6 8 5 5 6 5 | No real change. Sigiriya rock again. |
| B1 Ready ayurveda-retreat | 6 6 2 1 2 2 | 6 7 3 1 2 2 | A few more things. Still 1 massage in 14 nights. |
| B2 Ready culture-temples | 6 5 6 6 4 5 | 6 5 5 5 5 4 | WORSE in Best: no ancient city, 330-min day, perahera with no month. Alternative is good. |
| B3 Ready grand-island | 5 4 5 5 5 4 | 6 6 4 6 6 4 | No Hard climbs, 3 options. Very much road (1,510 min). |
| B4 Ready kings-temples-tea | 5 5 5 6 4 4 | 5 5 5 6 5 4 | Calmer second and third options. "Poor season" while ready trip says great. |
| B5 Ready summer-family | 6 8 4 3 4 4 | 6 8 4 5 2 4 | Safari and more things. Only 1 option. |
| B6 Ready wildlife-birds | 7 6 6 6 5 5 | 7 6 6 7 5 4 | More wildlife. "Trails and Thrills" line is false. |
| **Average (17- Now → today)** | **6.1 6.4 4.7 4.4 4.0 4.3** | **6.0 7.0 4.7 5.0 4.2 4.2** | mean of all six: 4.98 → 5.20 |
| Average, WP0 old code (copied from 17-) | 5.5 6.3 4.2 4.0 3.8 4.0 | | mean 4.67 |

- Up: 12 scenarios. Same: 4. Down: 8 (S02, S07, S12, S13, S14, S15, S17, B2). Most drops are 1–2 points in total and are inside the noise, except S13 and B2.
- The biggest gains are S (season), from the east coast and December changes, and I (interest).
- R did not move. C went down a little.

Against the WP0 old-code scores, 5 guests have a lower total today: S02 (35→33), S04 (40→39), S12 (33→32), S13 (29→27), B5 (32→29).

## 4. Top 5 problems left (ranked by guests hurt, of 24)

| Rank | Problem | Guests | Evidence | Type |
|---|---|---|---|---|
| 1 | Long drive days, many with nothing else | 21 have a middle day over 4 h; 19 have one of 5 h or more | 104 middle days are only a drive; 76 of them are 4 h+. S02 slower: 320, 360, 330. B3: 1,510 min in all. | **Owner decision** (kept: "long drives between regions"). It is still the biggest thing a guest feels. |
| 2 | Things planned on arrival day after a long drive | 19 (32 options: things after 170 min+ of road) | S01 best day 1; S07 best day 1 (230 min + climb). | **Code** (the day planner). Flight times are a **data gap**. Ask the owner: rest on day 1? |
| 3 | Side trips of 90+ min each way | 15 | S05 best day 3 (Pasikudah from Polonnaruwa); Galle and Unawatuna from Hiriketiya. | **Code** (limit or a lower score). The limit value is an **owner decision**. |
| 4 | Few options | 13 have fewer than 3; 4 have only 1 (S06, S13, S15, B5) | S06 family: one trip, no choice. | **Code / route types**. Some is by design (Slower pace road test, kept by the owner). |
| 5 | Words that do not match the trip | About 12 (union of the three cases) | "Trails and Thrills" line (S02, S16, B6); same name on two options (S04, S05, S07, S12, S17, B2); interest reason line for guests with no interest (S01–S04, S13). | **Code** (reason and line). New names are an **owner decision**. |

Also important, but few guests: R1–R3 (fix these first, they block the gate), Ayurveda content (S11, B1: **data gap**), closed Yala stay (S16).

## 5. Things I am not sure about

- Rafting in February (S13 day 21). The data's month list says May–December, but its month scores say "open". The code uses the scores. This is a **data conflict** to check. It was the same in 17-.
- R1: I see only the answers, not the page text.
- Status BY DESIGN for F-06 and F-07 is my reading of the owner rule.
