# Step 1 summary: the full Kotiya test (2026-12-16)

Plan: `../full-test-plan-2026-12-15.md` (Dulan's answers of 2026-12-15). Scripts only, no AI: `app/src/sweep/kotiya-full.sweep.ts` (layers), `app/src/sweep/full-lib.ts`, `app/scripts/kotiya-full.mjs` (runs the parts, writes these reports), `app/src/sweep/kotiya-groups.sweep.ts` (the Layer D runner). Kotiya is frozen: no engine file was changed.

## What was run

| Part | What | Answers | Saved (gzip) |
| --- | --- | ---: | ---: |
| 1a Home | every home answer (`home.sweep.ts`; reports in `home/`) | 9,099 | 0.0 MB |
| 1c Planner sample | the existing grid sample, part 7 of 200 (`baseline.sweep.ts`) | 31,416 | 0.1 MB |
| 1d Trip pages | every trip × route × month (`trip-pages.md`) | 468 | 0.0 MB |
| 1d extra | thin days and missing popular things (Dulan, 2026-12-16; `activities.md`, `activities.sweep.ts`) | 154 stay days | 0.0 MB |
| 1e Layer A | 23 group types × 49 tile choices (7 single + 42 ordered pairs) × 13 months (none + 12) × 33 lengths (3–35) | 483,483 | 3.5 MB |
| 1e Layer B | pairwise set (below) | 1,127 | 0.0 MB |
| 1e Layer B2 | 100 live things × 23 group types × 13 months × 7/10/14 nights | 89,700 (12,983 could be ticked) | 0.4 MB |
| 1e Layer C | every Layer A answer at one other size and one other level | 483,483 | 2.2 MB |
| Home vs planner | 23 group types × 49 tile choices × 13 months | 14,651 | 0.1 MB |
| 1e Layer D | 80 real-life groups: written later by the guest-panel expert; the runner is ready (below) | 0 | - |

## Run times per part (4 parts side by side on 4 cores)

| Part | Seconds |
| --- | ---: |
| 1a-home | 13 |
| 1c-sample | 114 |
| 1d-activities | 5 |
| A-part-00 | 86 |
| A-part-01 | 84 |
| A-part-02 | 84 |
| A-part-03 | 87 |
| A-part-04 | 87 |
| A-part-05 | 86 |
| A-part-06 | 85 |
| A-part-07 | 85 |
| A-part-08 | 86 |
| A-part-09 | 86 |
| A-part-10 | 85 |
| A-part-11 | 86 |
| A-part-12 | 85 |
| A-part-13 | 85 |
| A-part-14 | 85 |
| A-part-15 | 86 |
| B-part-00 | 19 |
| B2-part-00 | 77 |
| B2-part-01 | 78 |
| C-part-00 | 100 |
| C-part-01 | 100 |
| C-part-02 | 102 |
| C-part-03 | 101 |
| C-part-04 | 99 |
| C-part-05 | 100 |
| C-part-06 | 102 |
| C-part-07 | 100 |
| C-part-08 | 101 |
| C-part-09 | 101 |
| C-part-10 | 101 |
| C-part-11 | 101 |
| C-part-12 | 102 |
| C-part-13 | 100 |
| C-part-14 | 101 |
| C-part-15 | 101 |
| C-part-16 | 103 |
| C-part-17 | 102 |
| C-part-18 | 105 |
| C-part-19 | 108 |
| C-part-20 | 109 |
| C-part-21 | 110 |
| C-part-22 | 107 |
| C-part-23 | 106 |
| C-part-24 | 103 |
| C-part-25 | 106 |
| C-part-26 | 105 |
| C-part-27 | 104 |
| C-part-28 | 102 |
| C-part-29 | 100 |
| C-part-30 | 99 |
| C-part-31 | 98 |
| HP-part-00 | 41 |
| TP-part-00 | 7 |

Longest part: 114 s. All parts: 83.4 min of part time.

## Group types → the planner's real answers

Layer A to C run with pace: none ticked, hotel level Boutique, no chips. The "Anything you'd love to do?" step keeps Kotiya's pre-ticks (`chipAdds`: a chip's thing, the honeymoon extra), as a guest who taps on does.

| Group type | Planner answers (`Answers`) | Other size (Layer C) | Young (a child under 12) |
| --- | --- | --- | --- |
| couple | `{"who":"couple"}` | none in the planner | no |
| honeymoon | `{"who":"honeymoon"}` | none in the planner | no |
| solo | `{"who":"solo"}` | none in the planner | no |
| friends-2 | `{"who":"friends","size":2}` | `{"who":"friends","size":4}` | no |
| friends-4 | `{"who":"friends","size":4}` | `{"who":"friends","size":2}` | no |
| friends-6 | `{"who":"friends","size":6}` | `{"who":"friends","size":2}` | no |
| friends-8 | `{"who":"friends","size":8}` | `{"who":"friends","size":2}` | no |
| slow-1 | `{"who":"slow","ssize":1}` | `{"who":"slow","ssize":2}` | no |
| slow-2 | `{"who":"slow","ssize":2}` | `{"who":"slow","ssize":5}` | no |
| slow-5 | `{"who":"slow","ssize":5}` | `{"who":"slow","ssize":2}` | no |
| slow-8 | `{"who":"slow","ssize":8}` | `{"who":"slow","ssize":2}` | no |
| family-u5-1+1 | `{"who":"family","kids":"1,1","ages":"u5"}` | `{"who":"family","kids":"2,2","ages":"u5"}` | yes |
| family-u5-2+2 | `{"who":"family","kids":"2,2","ages":"u5"}` | `{"who":"family","kids":"4,3","ages":"u5"}` | yes |
| family-u5-4+3 | `{"who":"family","kids":"4,3","ages":"u5"}` | `{"who":"family","kids":"1,1","ages":"u5"}` | yes |
| family-5-12-1+1 | `{"who":"family","kids":"1,1","ages":"5-12"}` | `{"who":"family","kids":"2,2","ages":"5-12"}` | yes |
| family-5-12-2+2 | `{"who":"family","kids":"2,2","ages":"5-12"}` | `{"who":"family","kids":"4,3","ages":"5-12"}` | yes |
| family-5-12-4+3 | `{"who":"family","kids":"4,3","ages":"5-12"}` | `{"who":"family","kids":"1,1","ages":"5-12"}` | yes |
| family-teen-1+1 | `{"who":"family","kids":"1,1","ages":"teen"}` | `{"who":"family","kids":"2,2","ages":"teen"}` | no |
| family-teen-2+2 | `{"who":"family","kids":"2,2","ages":"teen"}` | `{"who":"family","kids":"4,3","ages":"teen"}` | no |
| family-teen-4+3 | `{"who":"family","kids":"4,3","ages":"teen"}` | `{"who":"family","kids":"1,1","ages":"teen"}` | no |
| family-mix-1+1 | `{"who":"family","kids":"1,1","ages":"mix"}` | `{"who":"family","kids":"2,2","ages":"mix"}` | yes |
| family-mix-2+2 | `{"who":"family","kids":"2,2","ages":"mix"}` | `{"who":"family","kids":"4,3","ages":"mix"}` | yes |
| family-mix-4+3 | `{"who":"family","kids":"4,3","ages":"mix"}` | `{"who":"family","kids":"1,1","ages":"mix"}` | yes |

Notes on the mapping (from the code):

- Couples, honeymooners and solo have one size in the planner (2, 2, 1), so Layer C checks only the hotel level for them.
- **Slow travellers, 1 person is not a choice in the planner**: the size step starts at "Two of us" (`GROUP.ssize` 2–8; `cleanAnswers` drops `ssize: 1`). It is run as `ssize: 1` (what `people()` would read). Its trips equal slow-2's unless size moves the trip (Layer C).
- Family sizes: "1,1" and "2,2" are quick choices; "4,3" is made with the counters (1–8 adults, 1–6 children). Ages are the planner's 4 choices; the price uses the planner's sample ages (`childAges`: under 5 = 4, 5–12 = 8, teens = 14, mixed = 5 and 12).
- Honeymooners are checked against trips listed for couples (as the home review did).

## Health (share of Layer A answers with no flag)

Flags per answer: every flag in `flags.md` except home vs planner and rare/often (those are not per answer).

| Group type | Answers | No flag | Health |
| --- | ---: | ---: | ---: |
| couple | 21,021 | 10,357 | 49.3% |
| honeymoon | 21,021 | 6,915 | 32.9% |
| solo | 21,021 | 5,341 | 25.4% |
| friends-2 | 21,021 | 3,547 | 16.9% |
| friends-4 | 21,021 | 3,547 | 16.9% |
| friends-6 | 21,021 | 3,547 | 16.9% |
| friends-8 | 21,021 | 3,547 | 16.9% |
| slow-1 | 21,021 | 5,794 | 27.6% |
| slow-2 | 21,021 | 5,794 | 27.6% |
| slow-5 | 21,021 | 5,794 | 27.6% |
| slow-8 | 21,021 | 5,794 | 27.6% |
| family-u5-1+1 | 21,021 | 932 | 4.4% |
| family-u5-2+2 | 21,021 | 932 | 4.4% |
| family-u5-4+3 | 21,021 | 932 | 4.4% |
| family-5-12-1+1 | 21,021 | 932 | 4.4% |
| family-5-12-2+2 | 21,021 | 932 | 4.4% |
| family-5-12-4+3 | 21,021 | 932 | 4.4% |
| family-teen-1+1 | 21,021 | 4,810 | 22.9% |
| family-teen-2+2 | 21,021 | 4,810 | 22.9% |
| family-teen-4+3 | 21,021 | 4,810 | 22.9% |
| family-mix-1+1 | 21,021 | 932 | 4.4% |
| family-mix-2+2 | 21,021 | 932 | 4.4% |
| family-mix-4+3 | 21,021 | 932 | 4.4% |

| Month | Answers | No flag | Health |
| --- | ---: | ---: | ---: |
| none | 37,191 | 7,583 | 20.4% |
| Jan | 37,191 | 6,069 | 16.3% |
| Feb | 37,191 | 6,086 | 16.4% |
| Mar | 37,191 | 6,086 | 16.4% |
| Apr | 37,191 | 6,201 | 16.7% |
| May | 37,191 | 6,953 | 18.7% |
| Jun | 37,191 | 6,017 | 16.2% |
| Jul | 37,191 | 7,435 | 20.0% |
| Aug | 37,191 | 7,435 | 20.0% |
| Sep | 37,191 | 6,705 | 18.0% |
| Oct | 37,191 | 5,349 | 14.4% |
| Nov | 37,191 | 4,862 | 13.1% |
| Dec | 37,191 | 6,014 | 16.2% |

## Flags (Layer A; full list with examples in `flags.md`)

| Flag | Answers | Share |
| --- | ---: | ---: |
| `notListed` | 71,488 | 14.8% |
| `okMonth` | 15,690 | 3.2% |
| `mainNotTile` | 226,926 | 46.9% |
| `stretched` | 158,500 | 32.8% |
| `cut` | 15,457 | 3.2% |
| `manyOneNight` | 25,927 | 5.4% |
| `hardDay` | 167,128 | 34.6% |
| `homeDiff` | 1,409 of 14,651 | 9.6% |
| `rare` / `often` | 48 / 18 trip × group type pairs | |

Nights lines in Layer A (not flags): set 409,184, closest 69,888, fixed 4,235, fixedMax 176.

## Layer B: the pairwise set and its proof

Parameters: group 23, tiles 49, month 13, nights 6, pace 8, level 3, chip 9, need 4 (nights: 5, 7, 10, 14, 21, 28; pace: the 8 mixes of fewer / no climb / easy; chips: none + the 8, "north" included; needs: none + step-free, vegan, pool).
Every pair of values of any two parameters: **4,960 pairs needed, 4,960 covered by 1,127 answers** (the script counts every pair again in the rows; all covered). 1,127 is the least possible: group type × tile choice alone has 23 × 49 = 1,127 pairs.

- Chip lines: on the plan 261, "Not on this trip … ask your guide" 255, no trip has it 285.
- "north" chip (a finding, Dulan 2026-12-15): 190 answers: on the plan 0, "not on this trip" 0, no trip has it 190.

## Checks that must never fail (rules of the code and of Dulan)

| Layer | Check | Failures | Examples |
| --- | --- | ---: | --- |
| all | crashes; Kotiya's price and nights = the trip page's (Layer A every 50th answer, B and B2 every answer); Kotiya = Book (B every 10th); chips and need chips never change the trip (except "been"); price above 0 | 0 | |

Layer C (size and level must not change the trip, Dulan): other size changed the trip or nights in **0** answers, other level in **0** (every case in `layer-c.md`).

Home vs planner: **1,409** of 14,651 differ (every case in `home-vs-planner.md`).

## Layer B2: every thing ticked alone

| Result | Answers |
| --- | ---: |
| notOnTrip | 66,592 |
| ticked | 12,983 |
| included | 8,787 |
| notForGroup | 831 |
| closed | 507 |

Ticked answers: nights not met 22 (the tick keeps the trip longer: 22), a long day 476, Kotiya's price ≠ page 0.

With its own feeling as the first tile, Kotiya's trip never offers the thing as a tick, but includes it: anuradhapura, arugam-bay-surf, esala-perahera, galle, kitulgala-canyoning, kosgoda-turtles, mihintale, polonnaruwa, seetha-amman, sinharaja, tooth, train, yala.

Never on Kotiya's trip at all (neither a tick nor included, in any of its 897 answers): anawilundawa-birdwatching, balloon, batticaloa-lagoon, bentota-watersports, coast-train-colombo-galle, colombo-cooking-class, colombo-national-museum, colombo-street-food-tour, colombo-tuk-tuk-tour, cycling-colombo-countryside, delft-nainativu-islands, elephant-rock-muhudu, ella-jeep, gal-oya-boat-safari, gangaramaya-temple, gregory-lake, hikkaduwa-snorkel, jaffna-city-temples, jaffna-food, kalpitiya-dolphins, kalpitiya-kitesurfing, kumana-safari, lahugala-elephants, lipton-seat, lotus-tower, lunuganga, mannar-baobab-adams-bridge, mulkirigala, negombo-lagoon-catamaran, pasikudah-water-sports, pinnawala, rafting, ratnapura-gem-mining, rekawa-turtle-watch, south-diving, vankalai-flamingos, vesak-lantern-festival, wasgamuwa, wilpattu-leopard-safari, yoga-class-lanka.

## Layer D (real-life groups): the runner

The guest-panel expert writes the 80 groups later. Run them with:

```bash
GROUPS_IN=groups.json GROUPS_OUT=<dir> npx vitest run -c vitest.sweep.config.ts src/sweep/kotiya-groups   # in app/
```

`groups.json`: a list of `{ "id", "label", "answers" }`, where `answers` are the planner's full answers (`Answers` in `planner.ts`). For each group it writes the trip, nights, nights line, stays and hotel changes, Hard days, long days, the price for the group, "Also good", the chip lines, the "Good to know" lines, and Kotiya = trip page = Book. A 3-group example run is in `layer-d-example/`.
