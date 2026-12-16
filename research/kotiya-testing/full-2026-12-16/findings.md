# Findings: the checked faults (full Kotiya test, Step 3 end, 2026-12-16)

The builder's checker re-counted every fault the 4 experts claimed, with small scripts over the saved answers (`check-scripts/`). Nothing in the engine or the app was changed. Kotiya stays frozen (decisions.md line 1215) and has no AI (line 1216).

Words used here:
- **All** = every Layer A answer (3 to 35 nights, each length the same number of times).
- **7–16 n** = only the answers that ask for 7 to 16 nights. The travel agent showed that most guests book this length; 61% of the grid is 16 nights or more, so "all" counts over-weight very long trips.
- **Per type** = one group type (for example slow-2). Group size never changes the trip (Layer C = 0), so friends-2, -4, -6, -8 give the same answers, and so do slow-1, -2, -5, -8.
- **Rule change** = a change in the frozen engine (`BANS`, `SCORE`, `pickTrip`, `RULES`, `NIGHT_STEPS`, the choice of trip and nights). It needs Dulan to unfreeze that rule.
- **Data change** = trips, days, months, add-ons, who-for lists. Allowed now (line 1215), still one suggestion at a time for Dulan.
- **Text change** = words on the planner result in `Planner.tsx`. This is not in the frozen list, but it is a change guests see, so it still needs Dulan's yes.

## 1. The proven faults, most important first

| # | Rank | Fault (one line) | My count, all | My count, 7–16 n | Found by | Fix type |
| --- | --- | --- | ---: | ---: | --- | --- |
| F1 | A | Slow travellers get trips not listed for them; Adventure first gives Rapids, Peaks & Mist with the Ella Rock climb | 3,379 per type (16.1%); 13,516 for 4 types | 2,576 of 6,370 per type (40.4%); 10,304 for 4 types | guide, agent, guests | Rule change |
| F2 | A | "Step-free room" changes nothing: Hard climbs stay | 56 of 202 step-free answers (Layer B) | 29 of 85 | guide, agent, guests | Rule change |
| F3 | A | Young families keep the Sigiriya Hard day, and the plan never says "tell us and we swap it" | 15,508 of 21,021 per type (73.8%); 139,572 for 9 types | 4,797 of 6,370 per type (75.3%); 43,173 for 9 types | guests, guide, agent | Text change |
| F4 | B | Thin days: a stay day with 0 or 1 thing to do, mostly on the May–Sep routes (Dulan's question) | 16 thin days on 11 trips; 55,427 answers reach a summer route with one | 15,722 | guide, agent | Data change |
| F5 | B | Popular things are on no trip, not even as an add-on (Dulan's question) | 7 things with popularity 30+ on 0 trips; Horton Plains (60) on 2 | (not by nights) | guide, agent, competitor | Data change |
| F6 | B | Families who pick Tea hills first never get a tea trip | 3,003 of 3,003 per type; 36,036 for 12 types | 910 of 910 per type; 10,920 for 12 types | agent | Data change |
| F7 | B | Families who want a short trip or a winter beach week get a rushed whale-and-leopard trip | 7 nights, young families: 222 per type with mostly 1-night stops; Beach first, Nov–Apr: 367 of 420 per type get no beach trip | same (7 nights is inside 7–16); 367 of 420 | agent, guests | Data change |
| F8 | B | With no month, Kotiya gives the Perahera trip (a July–August festival trip) | 1,074 (families 987) | 113 | agent | Rule change |
| F9 | B | A trip is sold in a month when its named thing is closed: whale trips in May, Little Explorers' snorkelling in October; no "open instead" offer | May whale trips 1,467; Little Explorers in October 810 | 731; 186 | guide | Data change |
| F10 | C | The "Scuba diving" chip always says "No ready trip yet" | 95 of 95 (Layer B); Layer D 5 of 5 | (Layer B is not by nights) | guide, guests | Data change |
| F11 | C | Who-for lists are out of date for friends and solo | friends 12,107 of 21,021 per type (57.6%); solo 9,332 (44.4%) | friends 2,106 of 6,370 (33.1%); solo 950 (14.9%) | agent, guests | Data change |
| F12 | C | Home and the planner give families another trip for the same answers | 855 of 7,644 family compares (11.2%); slow 116 of 2,548 | (home has no nights) | agent | Rule change, or accept |
| F13 | C | Old Hard extras are still offered on family trips (Ella Rock; the Sigiriya climb as an extra) | 4 placements on 3 family trips; 42,174 young-family answers reach Little Explorers or Elephants & Sandcastles | (not by nights) | guide | Data change |

Not faults but gaps that only a new trip can fill (Adventure trip of 5–9 nights, a 3-week family trip, a winter family beach week, a 14–16-night family trip with fewer bases): see `ideas-new-trips.md`.
Claims I dropped (29): see `dropped.md`.

## 2. Each fault in detail

### F1 (A) Slow travellers get trips not listed for slow (Rapids, Peaks & Mist)

| | |
| --- | --- |
| Example answer | `slow-2\|adv\|Feb\|10 => rapids-peaks-mist\|main\|10\|10\|set\|4\|0\|1\|0\|8.0\|2500\|notListed,hardDay`. Layer D G80 (two slow travellers, one with a pacemaker, March, 11 nights): Rapids, Peaks & Mist, Hard day "Climb Ella Rock early". |
| My count | slow-2: 3,379 of 21,021 not listed (16.1%); 2,215 of them have a Hard day. Rapids, Peaks & Mist: 808 per slow type, all 808 with a Hard day; 794 of them have Adventure first. 4 slow types: 13,516; Rapids 3,232. |
| 7–16 n | 2,576 of 6,370 per type (40.4%); 10,304 for 4 types. Rapids 544 per type (530 Adventure first), 2,176 for 4 types. By first tile (7–16, slow-2): Wildlife 863, Beaches 693, Adventure 611, History 350. |
| Experts' counts | Guide: 794 Adventure-first, 3,379 per type, 13,516 for 4 types, Rapids 808 of 808 Hard: **all correct**. Agent: 13,516 (16%), 10,304 of 25,480 at 7–16: **correct**. Guests: 3,379, 2,215 Hard, 808 Rapids: **correct**. |
| Why | The first-tile rule picks from the trips with that main feeling. Rapids is the only Adventure trip for adults, and it is not listed for slow. Families have a ban ("Families get only trips listed for families", `BANS.families`); slow travellers only get a lower score (`SCORE.group`). |
| Candidate fix | Rule change: for slow travellers, the first-tile trip must be listed for slow; if none fits, take the best slow-listed trip (like the families ban). Measure the 10,304 moved answers first. |

### F2 (A) "Step-free room" keeps the Hard climbs

| | |
| --- | --- |
| Example answer | `39\|couple\|loc+hist\|May\|7\|-\|Luxury\|train\|stepfree => the-classic\|main\|7\|7\|set\|6\|5\|1\|...` (a step-free couple keeps the Sigiriya climb). Layer D: G08 (relative with a walking frame) and G24 (grandparent with a stick) keep "Climb the palace on a rock". |
| My count | Layer B: 202 step-free answers; 56 have a Hard day (28%). All 56 are among the 107 that did not also tick "no hard climbs" or "easy" (52%). With that tick, 0 of 798 Layer B answers have a Hard day, so the "no climbs" rule works. The need never changes the trip (0 of 1,127). Layer D: 2 of 6 step-free groups keep a Hard day. |
| 7–16 n | 29 of 85 step-free answers |
| Experts' counts | Agent 56 of 202, guests 56 of 107, guide 56 of 202: **all correct**. The guide's extra point (Kings, Temples & Tea keeps Mihintale's Moderate steps for G73) is true in the data, but Moderate is not Hard; it is a wording point, kept here as part of the fix. |
| Why | `stepfree` only adds a bold "Good to know" line (`Planner.tsx` line 359). Decision line 971: the need chips "never change the trip or the price". |
| Candidate fix | Rule change: "Step-free room" also works as "No hard climbs" (line 1152: every Hard thing comes off, also off the price). This changes the price, so Dulan must replace line 971 for this one chip. Add a "Good to know" line naming days with many steps (Mihintale, Little Adam's Peak) for step-free guests. |

### F3 (A) Young families: a Hard day with no warning

| | |
| --- | --- |
| Example answer | `family-5-12-2+2\|hist+beach\|Jan\|14 => full-island\|main\|14\|14\|set\|8\|5\|1\|...\|manyOneNight,hardDay`. Layer D: G04 (4-year-old), G06 (baby), G17, G26 (baby, 21 nights), G29: each keeps "Climb the palace on a rock", and no line tells the parents they can swap it. 15 of 32 Layer D family groups have a Hard day. |
| My count | 15,508 of 21,021 per young-family type (73.8%); 139,572 for 9 types. Teens: 16,226 (not flagged). Trips with the Hard day for family-5-12: Two Weeks in Paradise 8,980, Little Explorers 1,700, A Week on the Sunrise Coast 1,539, Big Kids' Island 1,216, First Love 842, Little Trackers 563, Giants at the Water 430, Christmas 238. |
| 7–16 n | 4,797 of 6,370 per type (75.3%); 43,173 for 9 types |
| Experts' counts | Guests 15,508 per type, 139,572: **correct**. Guide: 6,649 young-family answers on Two Weeks in Paradise with 7 or 8 hotel changes: **correct**, but only 544 of them are at 7–16 n. |
| Why | `Planner.tsx` line 299: the "One hard day … we swap it" line shows only for slow travellers or the easy-mobility answer, never for families. |
| What stays | Dulan decided "children under 5: keep as it is … parents choose and the guide adapts" (line 1158). So the climb itself stays. The fault is only that the parents are not told they can choose. |
| Candidate fix | Text change: show the same "One hard day: … Tell us and we swap it" line for families with a child under 12 (and the water-gardens swap words from `TALT`). No change to trips, nights or prices. |

### F4 (B) Thin days (Dulan, 2026-12-16: "one activity for whole day")

| | |
| --- | --- |
| Example answer | Two Weeks in Paradise, May–Sep route, Day 9–10 in Kandy: only the Temple of the Tooth (`full-island\|s\|Day 9–10\|kandy => 1\|i:tooth`). The main route's Kandy days have 5 or 6 things (Peradeniya gardens, dance show, Udawattakele …). Gentle Island, May–Sep route, Day 11–12 in Nuwara Eliya: nothing. |
| My count | 154 stay days. Main routes: 4.3 things a stay day on average, 9 days with only 1. May–Sep routes: 2.4 a day, 2 days with 0 and 16 with 1. Thin days (0–1 thing, not a full-day thing like a safari, Horton Plains, Ella Rock or canyoning, and not the Trincomalee Ayurveda days): **16 on 11 trips, 11 of them on May–Sep routes** (Kandy ×5, Sigiriya ×2, Anuradhapura, Nuwara Eliya ×2, Arugam Bay). Other thin days: Tangalle (A Month in the Sun, Temples, Tea & Calm: only Mulkirigala), Bentota (Elephants & Sandcastles, Slow Coast Healing: only the Madu river), Anuradhapura (Kings, Temples & Tea: only Mihintale). |
| Answers | 55,427 answers are on a May–Sep route with a thin day (11.5%); 99,560 on any route with a thin day. |
| 7–16 n | 15,722 (summer routes); 26,076 (any route) |
| Experts' counts | Guide: 55,657 on summer routes with thin Kandy, Nuwara Eliya or Yala days; 18 of 26 one-choice days on summer routes: **close** (I leave out the Yala days, a safari is a full day, so 16 vs 18). Agent: 26 one-choice and 2 zero-choice days: **correct** (before my "full-day thing" filter). |
| Candidate fix | Data change (`seed/trip-addons.json`, the summer-route days): copy the main route's add-ons for the same stop (Kandy: Peradeniya, dance show, Udawattakele; Nuwara Eliya: Gregory Lake, tea plucking, Seetha Amman; Anuradhapura: Aukana; Bentota: Kosgoda turtles, Lunuganga; Tangalle: Rekawa turtle watch in Mar–Jul), under the same "within 1 h 30, no long day" rule. |

### F5 (B) Popular things on no trip (Dulan, 2026-12-16: "popular activities not in the plan or even as add-ons")

| Thing | Popularity | Live trips with it (stay days) | Never on Kotiya's trip in Layer B2 | Note |
| --- | ---: | --- | --- | --- |
| Wilpattu leopard safari | 50 | The Long Way Round (main) only | yes | 3 trips sleep at Anuradhapura but do not list it |
| Gangaramaya temple (Colombo) | 42 | none | yes | First Love sleeps by the airport |
| Lotus Tower (Colombo) | 42 | none | yes | same |
| Colombo National Museum | 33 | none | yes | same |
| Kalpitiya dolphins | 32 | none | yes | no trip goes near Kalpitiya |
| Lipton's Seat (Haputale) | 31 | none | yes | could sit on an Ella or Nuwara Eliya day |
| Ella jeep | 30 | none | yes | Ella stays exist on many trips |
| Horton Plains | 60 | Rapids, Peaks & Mist; Little Explorers (a moving day) | no | the second most popular thing, on only 2 trips |

- My count: 40 of 100 live things are never ticked or included on Kotiya's trip (Layer B2). The agent's 40: **correct**. Guide's list: **correct**; its "Sri Pada on Little Explorers" is wrong (see `dropped.md`).
- Kept out on purpose: Pinnawala (never a trip extra, line 1142), Jaffna things (no north, line 1212), Adam's Peak (Hard, overnight, only from its own stop, line 1143 item 4).
- Candidate fix: data change: add Wilpattu to the Anuradhapura days of Kings, Temples & Tea and Culture & Temples; Lipton's Seat and the Ella jeep on Ella days; Horton Plains (Moderate) on Nuwara Eliya stay days (Gentle Island, Temples, Tea & Calm); Colombo things on The Classic's airport night. Each must pass the 1 h 30 and long-day rule, or Dulan says yes to a hand-placed extra. Kalpitiya: idea only (no trip goes there).

### F6 (B) Families who pick Tea hills first never get a tea trip

| | |
| --- | --- |
| Example answer | `family-5-12-2+2\|tea\|Feb\|10 => ramayana-trail\|main\|10\|7\|set\|5\|1\|0\|...\|mainNotTile` |
| My count | 3,003 of 3,003 per family type; 36,036 for 12 types. The 3 tea trips (Gentle Island; Misty Hills & the Blue Train; Misty Hills & Sea Breeze) are listed for couples, solo and slow only, and families get only trips listed for families (`BANS.families`). |
| 7–16 n | 910 of 910 per type; 10,920 for 12 types (family-5-12 gets In the Footsteps of Sita 219, Two Weeks in Paradise 124, Big Kids' Island 119) |
| Experts' counts | Agent 910 of 910, 10,920: **correct**. The agent's Ayurveda half is dropped (families get no cure trip by decision, line 1042). |
| Candidate fix | Data change: add "families" to the who-for of Misty Hills & Sea Breeze (6 n, 0 Hard days) and Misty Hills & the Blue Train (4 n). Gentle Island is a slow trip; keep it as it is. |

### F7 (B) Short or winter-beach family asks get a rushed whale-and-leopard trip

| | |
| --- | --- |
| Example answer | `family-5-12-2+2\|beach\|Feb\|7 => wildlife-whales\|main\|7\|5\|set\|4\|2\|0\|...\|mainNotTile` (a beach week becomes Leopards & Whales with 3 hotel changes). Layer D: G09 (8-year-old, one beach week, February), G16 (toddler, 3 nights, got 5 with 3 one-night stops), G13. |
| My count | Young families asking 7 nights: 1,998 for 9 types (222 per type) have mostly 1-night stops. 5–7 nights: 9,792. Family-5-12, Beach first, 7–16 n, Nov–Apr: 367 of 420 get a trip that is not a beach trip (In the Footsteps of Sita 111, Leopards & Whales 83). Families asking 3–4 nights: 15,288, all set to 5–6 nights ("closest"). |
| 7–16 n | 1,998 (7 nights); 367 of 420 per type (winter beach) |
| Experts' counts | Agent: 15,288 at 3–4 n, 2,142 of 3,185 at 3–7 n: **correct**. Guests: 1,274 per type at 3–4 n, 321 of 429 Beach-only: **correct**. But 3–4 nights is almost never a real family ask (0 at 7–16 n), so I rank on the 7-night and winter-beach counts. |
| Why | The only beach trip listed for families is A Week on the Sunrise Coast (east coast, Jun–Sep). Barefoot South Coast (4 n, 2 stops, 0 Hard days) and Culture & Temples (5 n, 2 stops) are not listed for families. |
| What stays | Children under 5: no automatic change (line 1158). This fix gives families more listed trips; it changes nothing by age. |
| Candidate fix | Data change: add "families" to Barefoot South Coast (and Culture & Temples). Measure; a new winter family beach week is in `ideas-new-trips.md`. |

### F8 (B) No month: the Perahera trip

| | |
| --- | --- |
| Example answer | `family-5-12-2+2\|hist\|none\|5 => kandy-perahera\|main\|5\|6\|set\|2\|0\|0\|...` |
| My count | Night of a Thousand Drums: 2,223 in July, 2,223 in August, 1,074 with no month, 0 in other months. No month: families 987 (321 per age), slow 52, friends 28, couples 7. Nights asked: 3–7 only. |
| 7–16 n | 113 |
| Experts' counts | Agent 1,074, 987 families: **correct**. |
| Why | Decision line 1161: "Kotiya picks the Kandy Perahera trip only for July–August". With no month the score only lowers it (`shortSeasonNoMonth`), it is not left out. |
| Candidate fix | Rule change (small): with no month, a trip great in only 1–2 months is not picked by Kotiya (it may still show under "Also good" with "Only in July–August"). |

### F9 (B) A trip sold in a month when its named thing is closed

| | |
| --- | --- |
| Example answer | `couple\|wild\|May\|7 => wildlife-whales\|main\|7\|5\|set\|...` (Leopards & Whales in May; the whale boat runs Nov–Apr, closed May–Aug). |
| My count | May: Leopards & Whales 647 + Wings & Wild 820 = 1,467. Little Explorers in October (snorkelling included, closed May–Oct): 810. `thing-chips.json` has an "open instead" list only for Minneriya, none for whales or snorkelling. |
| 7–16 n | 731 (May whale trips); 186 (Little Explorers, October) |
| Experts' counts | Guide: May 1,467 (99 per type): **correct**. Guide's "snorkel May–Oct, 810": the 810 are all October (Little Explorers uses its summer route May–Sep, without the snorkel): **count correct, months corrected**. |
| Why | Decision line 1063: "the thing a trip is named for is always in its price". The planner does show "Not running in May: …", which is honest, but Leopards & Whales without whales breaks the name. |
| Candidate fix | Data change: Leopards & Whales not open in May (season), or the whale boat becomes an extra in May like the Sep–Oct swap (`day_swap_months`); add "open instead" entries (whales → Rekawa turtle watch or Madu river; snorkelling → Koggala kayak). |

### F10 (C) Diving chip: never on a plan

- Example: `6\|couple\|ayur\|none\|28\|fewer\|Boutique\|diving\|stepfree => winter-sun\|…\|diving\|…` (in "no trip has it").
- My count: Layer B 95 of 95 diving answers say "No ready trip yet for diving"; Layer D 5 of 5 diving groups. `south-diving` is on no trip day. Guide and guests: **correct**.
- Candidate fix: data change: `south-diving` as an add-on on Nov–Apr south-coast stay days (Hikkaduwa, Unawatuna, Mirissa), and Pigeon Island for Apr–Sep east-coast days, under the add-on rule.

### F11 (C) Who-for lists are out of date for friends and solo

- Example: `friends-4\|tea\|Feb\|12 => slow-gentle\|main\|12\|12\|set\|4\|0\|0\|...\|notListed` (Gentle Island is a good trip for these friends, but it is listed for slow and couples only).
- My count: friends 12,107 of 21,021 per type (57.6%); solo 9,332 (44.4%). At 7–16 n: friends 2,106 of 6,370 (33.1%: Gentle Island 678, Temples, Tea & Calm 417, Heal & Restore 392, Heart of the Island 280); solo 950 (14.9%). Elephants & Sandcastles: listed for couples and slow, shown to them 0 times. Agent and guests: **correct**.
- Candidate fix: data change: add friends and solo to Gentle Island, Heart of the Island, Temples, Tea & Calm, Heal & Restore; take couples and slow off Elephants & Sandcastles. Who-for is also a score part (`SCORE.group`), so measure the moves first.

### F12 (C) Home and the planner disagree for families

- Example: `family-5-12-2+2\|beach\|Feb => ramayana-trail@7 \| wildlife-whales,7 \| diff`.
- My count: 1,409 of 14,651 differ (families 1,293, slow 116). 438 family cases are home's Christmas trip for a single month; real home (season pills) never shows Christmas first to families (0 of 1,300), so they are a test effect. Left: 855 of 7,644 family compares (11.2%) + 116 slow. Agent: 1,300 and "about 971": **close** (1,293 families; 971 = 855 + 116).
- Why it matters: line 1036, "home and the planner use one engine and give the same trip for the same answers". Cause not traced yet (probably the pace default: home assumes "fewer hotel changes" for families, Layer A answers the pace question with no ticks).
- Candidate fix: trace the cause in Step 4; then a rule change or Dulan accepts the difference.

### F13 (C) Old Hard extras on family trips

- My count (trip pages' stay days): Little Explorers Day 6–7 Ella Rock (`family-island\|main\|Day 6–7\|ella => …a:ella-rock…`); Elephants & Sandcastles Day 9–10 Ella Rock and Day 2 the Sigiriya climb as an extra; Big Kids' Island Ella Rock (teens: fine). Young-family answers reaching Little Explorers 15,300 and Elephants & Sandcastles 26,874. Guide: "35 Hard add-on placements on 25 trips": I count 34 on 20 trips. Guide's Sri Pada claim is wrong (`adams` is Little Adam's Peak, Easy).
- Why: line 1143 item 5 stopped only **new** Hard extras on family trips; these older ones stayed. They are optional and hidden with "No hard climbs" (line 1152), so rank C.
- Candidate fix: data change: take Ella Rock off Little Explorers and Elephants & Sandcastles, and the Sigiriya-climb extra off Elephants & Sandcastles.

## 3. The two flags the experts say over-count

| Flag | Builder's definition | Verdict | Fair definition | Builder count | Fair count |
| --- | --- | --- | --- | ---: | ---: |
| `hardDay` | A slow traveller or a young family has a Hard day | **Over-counts.** Dulan decided both cases: children under 5 keep the climb (line 1158); a slow traveller who answers the pace question sees hard climbs unless they tick "no hard climbs" (line 1194). Layer A answers that question with no ticks. With a tick, 0 of 798 Layer B answers keep a Hard day. | A slow traveller on a trip **not listed for slow** that has a Hard day (the F1 case). The young-family problem is the missing warning (F3), not the flag. | 167,128 (34.6%); 7–16 n 54,433 | 8,860; 7–16 n 6,860 |
| `okMonth` | An OK month, while a great main-feeling trip for the group exists | **Over-counts.** It ignores the nights: e.g. `couple\|hist\|Jun\|3 => kandy-stopover … okMonth:full-island+grand-island` (14- and 21-night trips offered for 3 nights). | Only when a great trip could be set to the asked nights (half to double its own nights, lines 1160 and 1183) | 15,690; 7–16 n 5,787 | 6,128; 7–16 n 4,675 |

The experts' own reading of `hardDay` ("slow + under 5") gives 74,080 (7–16 n 25,651); I do not use it, because both groups are decided.

### Health (share of Layer A answers with no flag)

| Definition | All | 7–16 n | Couple | Honeymoon | Solo | Friends | Slow | Family u5 / 5–12 / mixed | Family teens |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Builder's flags (Step 2) | 17.1% | 28.4% | 49% | 33% | 25% | 17% | 28% | 4% | 23% |
| Fair `hardDay` and `okMonth` | **24.7%** | **41.7%** | 51% | 34% | 27% | 17% | 39% | 18% | 23% |
| … and `stretched` read by the "at most double" rule (information) | 38.2% | 46.2% | 61% | 44% | 36% | 25% | 45% | 37% | 41% |

At 7–16 nights with the fair flags: couples 73%, solo 59%, friends 46%, families with teens 47%, young families 38%, slow 34%, honeymoon 23%.

- By month (fair flags, all lengths): no month 29%, Jan–Mar 22%, Apr 25%, May 28%, Jun 25%, Jul–Aug 29%, Sep 26%, **Oct 21%, Nov 20%** (still the weakest), Dec 23%.
- `stretched` fires over 1.5×, but Dulan allows up to double (line 1160): 71,921 answers are exactly 2× and none are over 2×. I agree with the agent and the guests that it should not count as a fault; at 7–16 n only 12,449 of 146,510 (8.5%) are stretched over 1.5×.
- `mainNotTile` stays the biggest flag (46.9%). Part of it is by decision (honeymoon trips have no main feeling; no trip has Local life as its main feeling; the "a fifth" nights rule, line 1200). I did not re-define it here.

## 4. How to re-run the counts

`check-scripts/load.py` reads the saved answers; the other scripts print the counts above (`c1` slow and families, `c2` step-free and "fewer", `c3` thin days, `c4` popular things, `c5` months, `c6` Hard extras, `c7` fit, `c8` home vs planner, `c9` flags and health, `c10` Layer D, `c11` competitor month claims). Run them with Python 3 and pandas, for example `KX_CACHE=/tmp/kx python3 c9_flags_health.py`. The table cache goes to `KX_CACHE` (outside the repository), never into git.
