# WP3 step 1: how many panel faults still happen (today's engine)

> **All judgements and scores here are AI opinion. This is not an expert review.** No guide, hotelier or traveller checked it. Drive times and activity times are the engine's own data. Nothing about opening hours, prices or facts was added.

What was run: the same 24 scenarios (18 + 6 ready-trip answer sets), 54 trip options. Code: branch head `ad92c26`, in-memory sample database.

## Summary

**Faults F-01 to F-26**

| Status | Count | Which |
|---|---|---|
| FIXED | 3 | F-01, F-17, F-19 |
| PARTLY | 8 | F-02, F-03, F-04, F-10, F-11, F-18, F-24, F-25 |
| STILL | 13 | F-05, 06, 07, 08, 09, 12, 13, 16, 20, 21, 22, 23, 26 |
| NEEDS-DATA | 2 | F-14, F-15 |

**What got better**

- No sunrise thing at a place you drive to that day (0 cases in 54 options).
- No day is over 10 hours. The longest is 573 minutes. No day has more than 360 minutes of road.
- Arrival day has nothing before 12 noon.
- The trip now says when a picked interest is missing (S09, S14) and when Yala is swapped (S16).
- The false "Wilpattu" trip name is gone (S07).
- Temple guests with 5 nights now get culture trips (B2).

**Top remaining problems** (ranked by how many of the 24 test guests they hurt; the ranking is AI opinion)

| Rank | Problem | How big |
|---|---|---|
| 1 | Empty days | 266 of 559 middle days have nothing planned (48%). 28 hotel stays have nothing at all. All 24 scenarios. |
| 2 | Long drives | 99 days are over the guest's preferred drive limit (20 scenarios). 126 middle days are only a drive. 7 options have 3 or more empty drives of 4 hours or more. |
| 3 | Options too alike, or too few | 17 of 24 answers get fewer than 3 options. 12 show two options with the same name. 7 have two options sharing 2/3 or more of nights. |
| 4 | Too many hotels | 19 options change between neighbour south-coast hotels. 32 of 54 options have 2 airport nights. |
| 5 | Slow, older and young-family guests | 6 scenarios are Relaxed pace. Big activities can drop out (safari). 9 Hard climbs are given to guests of 65+. |
| 6 | Beach guests in May to September | S05 (7 nights) and S10 (8 nights) never reach the east coast. |

**One new finding (not in the panel list): the Relaxed limit removes safaris.**

- A Relaxed full day may hold 300 minutes (360 minus 60 free, `schedule/days.ts:501`).
- The Udawalawe safari counts 320 minutes (300 plus a 10-minute drive each way). So it never fits a full day.
- S06 (child of 4) gets "baby elephants" but no safari. I ran S06 again with Balanced pace: the safari appears.
- The summer-family benchmark, run with Balanced pace, also gets the Udawalawe safari.
- This is a rule choice for Dulan, not a clear bug.

## F-table

Paths are under `app/src/lib/kotiya/`.

| ID | Old finding | Status | Evidence today |
|---|---|---|---|
| F-01 | Sunrise at a place you drive to | FIXED | 0 cases. Rule: nothing at the night's stop starts before arrival (`validate/rules.ts:793` timeline). 12 sunrise things are done before leaving, some far: S10 opt1 day 6 `ella>ahangama drive 230 \| lipton-seat@sunrise` (3 h, 90 min from Ella). |
| F-02 | Two sunrise things a day | PARTLY | 1 case left: culture-temples opt1 day 4 `sigiriya>wilpattu drive 170 \| aukana@sunrise; pidurangala@sunrise`. Likely cause: flexible things on a drive day are not checked for clashes (`schedule/timeline.ts:89`). Balloon then the Sigiriya climb on one morning also remains (S07, S17). |
| F-03 | Arrival day filled | PARTLY | No morning or sunrise things on day 1 (`schedule/timeline.ts:19`). But 33 of 54 options plan things on day 1. S17 opt1: `drive 170 \| hikkaduwa-snorkel@midday; south-diving@afternoon`. The time line assumes the car leaves at 8 am (`timeline.ts:13`). We do not know flight times. |
| F-04 | Very long days and day trips | PARTLY | No day over 600 min; the 840 and 1,000-minute days are gone. But 29 side trips are 90 min or more each way (e.g. S01 opt1 day 6 `Swim at a palm beach near the fort`, 90 min). The Yala item still shows 720 min; the day counts it as 300. |
| F-05 | Evening thing at the base you left | STILL | S12 opt2 day 3 `galle>airport drive 200 \| Dance on the beach at night [evening]`. Same in S10 opt1 day 8. S02 opt2 day 10 `galle>airport \| Galle Fort at sunset`. |
| F-06 | Long drives for slow guests | STILL | S08 opt1 day 2 `airport>nuwara drive 330`. S08 opt3 day 7 `nuwara>tangalle drive 360`. Relaxed prefers 180. |
| F-07 | Many empty transfer days | STILL | S02 opt1 days 2, 5, 7: `drive 350 / 270 / 360 \| (nothing)`. S18 opt1: 360, 270, 350. |
| F-08 | Hard climb at 68 | STILL | S08 opt1 day 9 `Climb to the Mulkirigala rock temple [Hard]`. culture-temples day 3 `Climb the palace on a rock [Hard]`. Only the guest's own walking choice removes them (`schedule/days.ts` suitable). |
| F-09 | Two airport nights | STILL | 32 of 54 options. Day 1 and the last day allow 180 min of road (`validate/rules.ts:986`, a Dulan rule), which causes many of these. S04 opt1 day 14 `udawalawe>airport drive 340 \| (nothing)`. |
| F-10 | Kalpitiya in April, all closed | PARTLY | S07 no longer picks Kalpitiya. But the fault can still happen: I asked for Kalpitiya in April and got `kalpitiya 3 nights []` with status `exact`. Only a closed *stop* is blocked (`routing/routes.ts:235`), not a stop whose things are all closed. |
| F-11 | Yala closed in September | PARTLY | Now a conflict line `mustDoSwapped` (S16). But opt1 still sleeps 2 nights and opt2 3 nights at Yala. |
| F-12 | No short east-coast trips | STILL | S05 June beach: `polonnaruwa 2n > ella 2n > bentota 2n`. S10 July surf: `chipMissing`. When a guest asks for Pasikudah, the engine does offer an 11-night option. |
| F-13 | Season verdict differs from ready trip | STILL | B1, B3, B4 December: `seasonPoor` on all options. Needs Dulan's decision. |
| F-14 | No dates, festivals, peak weeks | NEEDS-DATA | The database has an `events` table (`app/src/db/schema.ts:599`), but `knowledge/load.ts` does not read it. S14 shows no new-year note. `esala-perahera` can be put on any day of July or August (S04 opt2 day 3). |
| F-15 | No iconic or hidden flag | NEEDS-DATA | 0 of 107 things are `iconic`. 0 are `discovery`. |
| F-16 | One-interest guests get empty stops | STILL | S11 opt1: one item (`ayurveda` massage) in 14 nights; Yala 2n, Ahangama 4n with nothing. Data has only one bookable-by-day Ayurveda thing near a stop, so this also needs data. |
| F-17 | Second interest dropped, still "exact" | FIXED | S09 and S14 are now `alternatives` with `tileNoStop` (`planner/lines.ts:157,176`). Tea is still not in S09; the guest is just told. |
| F-18 | Wrong reason line | PARTLY | Days are now counted from main tags (`explain/explain.ts:137`). But a guest with no interests still reads one, e.g. S01 `Coastal Living, 5 days`. |
| F-19 | Trip name promises what it lacks | FIXED | No false Wilpattu trip. Names are checked against the trip (`repair/repair.ts:209`). |
| F-20 | Weak child rules | STILL | S06 opt2 (age 4): `Walk in the wet rainforest [sunrise, 240 min, Moderate]`, turtle night watch. 0 things have a minimum age (needs data). |
| F-21 | "Been before" is weak | STILL | S18 opt1 keeps Sigiriya rock and Pidurangala. Only a score factor (`rank/score.ts:75`). |
| F-22 | Many hotel changes | STILL | S03 opt1: `ahangama > hiriketiya > ella > hikkaduwa > bentota`. S13: 12 stays. 9 one-night stays outside the airport. |
| F-23 | Options not different | STILL | S01 opt1/opt2 share 78% of nights and the name. S08 75%. S13 has 1 option. |
| F-24 | Names and plain lines | PARTLY | Plain lines now name real regions. But `Island Days, Your Way` is on 15 of 54 options, from many route types (`repair/repair.ts:209`). |
| F-25 | "exact" when it is not | PARTLY | Missing interests now change the status. S05 (beach guest, 1 or 2 beach things) and S11 are still `exact`. |
| F-26 | Everything "included" | STILL | 471 planned items are `included`, 48 are `free`, 0 are `extra`. |

## Counts (24 scenarios, all 54 options)

| Measure | Total | Scenarios hit |
|---|---|---|
| Middle days (not arrival or departure) | 559 | 24 |
| Middle days with no planned thing | 266 | 24 |
| ... of these, marked free day | 48 | 15 |
| ... of these, drive only | 126 | 21 |
| ... of these, staying put with nothing | 92 | 18 |
| Sunrise thing at a place driven to that day | 0 | 0 |
| Sunrise thing done before leaving on a drive day | 12 | 8 |
| Days with 2+ sunrise items | 1 | 1 |
| Longest road in one day | 360 min | - |
| Days over the guest's preferred drive limit (180 / 240 / 300) | 99 of 667 | 20 |
| Days over 360 min driving (side trips counted) | 0 | 0 |
| Longest day in all (road, things, side trips) | 573 min | - |
| Hard things for guests 65+ | 9 | 3 (S08, culture-temples, grand-island) |
| Side trips of 90+ min each way | 29 | 10 |
| Options with 2 airport nights | 32 of 54 | - |
| Evening things at the base just left | 2 | 2 |
| Option pairs sharing 2/3+ of nights (airport not counted) | - | 7 (S01, S08, S14, S17, ayurveda, culture-temples, kings-temples-tea) |
| Second or third tile with nothing planned | 3 options | 2 (S06 opt2 beach; S09 both, tea) |
| Second or third option with zero planned things in the whole trip | 0 | 0 |
| First-arrival day with things | 33 of 54 options | 17 |

Note: the thinnest options have only 1 planned thing (S05 opt2 in 7 nights; S11 and the ayurveda benchmark in 14 nights).

## Scores: panel (old code) vs now

F = can be done, S = season, R = rhythm and rest, I = interest match, V = variety, C = clear and honest. 1 to 10, higher is better. **The "Now" scores are my AI judgement.** A different AI scored the old ones, so a change of 1 point means little.

| # | Scenario | Old F S R I V C | Now F S R I V C | What moved |
|---|---|---|---|---|
| S01 | First-timers 10N Jan | 6 8 5 4 3 4 | 7 8 6 4 4 4 | No sunrise after a drive now. No option has the old cities. |
| S02 | First-timers 10N Jul | 6 7 5 6 6 5 | 6 7 5 6 6 5 | Same three long empty drives (350, 270, 360 min). |
| S03 | First-timers 14N Jan | 6 8 6 5 3 4 | 7 8 6 5 4 4 | Two options share a name. 5 hotels in the best one. |
| S04 | First-timers 14N Jul | 7 9 6 7 5 6 | 7 9 6 6 5 6 | Still the best season fit. |
| S05 | Couple beach-only 7N Jun | 4 3 2 1 1 2 | 4 3 2 1 1 2 | No change. Beach guest gets old cities and hills. |
| S06 | Family with 4-year-old 12N Aug | 5 6 3 3 4 3 | 6 6 4 2 4 3 | Lighter arrival. No elephant safari at all. |
| S07 | Teens adventure 8N Apr | 3 4 3 4 6 3 | 7 5 6 6 5 5 | Big gain. No sunrise stacks, no false Wilpattu name. |
| S08 | Slow 68/66 history+tea 10N Feb | 4 8 4 4 3 5 | 4 8 4 5 4 5 | Hard climb and 330-min first drive remain. |
| S09 | Honeymoon beach+tea 9N Dec | 6 8 6 5 5 4 | 7 8 6 5 4 6 | Now says tea is missing. |
| S10 | Solo surf 8N Jul | 4 2 4 2 4 6 | 5 2 4 2 4 6 | Still no surf coast. |
| S11 | Ayurveda 14N Mar | 7 7 2 1 2 2 | 7 7 2 1 2 2 | No change. One massage in 14 nights. |
| S12 | 3 nights Nov beach | 6 5 5 6 6 5 | 6 5 5 6 6 5 | Arrival day: 170-min drive and two snorkel trips. |
| S13 | 35 nights Feb | 6 8 4 6 1 4 | 7 8 5 6 1 4 | No more very long days. Still one option. |
| S14 | Arrive 28 Dec beach+history | 7 9 6 4 5 4 | 7 9 6 4 4 6 | Now says history is missing. |
| S15 | Coastal Living 21N Jan | 7 8 3 4 4 4 | 7 8 3 5 4 4 | Both options are coastal. Many empty days. |
| S16 | Must-do Yala Sep 10N | 6 3 4 3 3 2 | 6 3 4 3 4 4 | Now says the swap. Still sleeps beside Yala. |
| S17 | Friends 9N Mar early flight | 4 7 3 5 4 4 | 6 7 5 6 4 4 | No double hikes. Arrival day still busy. |
| S18 | Teens, been before, 10N Aug | 6 8 5 5 5 5 | 6 8 5 5 6 5 | Same old-city icons for a repeat guest. |
| B1 | Ready ayurveda-retreat answers | 6 6 2 1 1 2 | 6 6 2 1 2 2 | No change. |
| B2 | Ready culture-temples answers | 7 5 5 1 2 6 | 6 5 6 6 4 5 | Big gain: real culture trips now. Sigiriya climb at 68. |
| B3 | Ready grand-island answers | 5 4 5 5 4 4 | 5 4 5 5 5 4 | Anuradhapura is in one option now. Hard climbs remain. |
| B4 | Ready kings-temples-tea answers | 6 5 5 5 4 4 | 5 5 5 6 4 4 | Two 340-min drives in the best one. |
| B5 | Ready summer-family answers | 5 8 5 4 5 5 | 6 8 4 3 4 4 | Very few things planned. |
| B6 | Ready wildlife-birds answers | 4 6 4 6 5 4 | 7 6 6 6 5 5 | The 1,000-minute day is gone. |
| **Average** | | 5.5 6.3 4.2 4.0 3.8 4.0 | 6.1 6.4 4.7 4.4 4.0 4.3 | |

Raw outputs: `/tmp/claude-0/s/723317911714/scratchpad/wp3/panel-today.md`. Counts: `counts.json` in the same folder.
