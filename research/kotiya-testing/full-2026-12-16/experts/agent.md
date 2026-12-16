# Travel agent expert report: Kotiya full test (2026-12-16)

Role: I sell private Sri Lanka tours to UK, German and Dutch guests. Read-only review. Nothing edited.

## How I counted (all counts are from the saved files)

- Python scripts over `answers/A-part-*.txt.gz` (Layer A, 483,483 answers), `B-part-00` (pairwise, 1,127), `layer-d/groups-result.json` (80 groups) and `1a-home`.
- **"Realistic nights" = 7 to 16 nights.** Layer A tests every length 3 to 35 the same number of times, but UK/DE/NL private-tour guests mostly book 7 to 16. So I give both: "all" (the grid) and "7-16" (what guests really ask). This changes the variety story a lot (fault 6).
- Trip data from `app/src/db/seed/mockup-data.json` (TG who-for, TDAYS Hard days, FT/TFT seasons) and `main-feel.json`.
- Layer A has no "needs" or "pace" answers (pace none ticked). Needs are only in Layer B and D.

## Fault table (ranked)

| # | Rank | Fault (short) | Proof count | Fix type |
| --- | --- | --- | --- | --- |
| 1 | A | "Step-free" guests keep the Sigiriya climb (Hard day) unless they also tick "no hard climbs" | 56 of 202 step-free answers in Layer B (28%) | Rule change (engine) |
| 2 | B | Slow travellers get trips that are not listed for them: adventure, surf, birds | 13,516 of 84,084 slow answers (16%); 10,304 of 25,480 at 7-16 nights (40%) | Rule change (engine) |
| 3 | B | Families with a short trip (3-7 nights) get a rushed whale/leopard trip, and no beach or culture trip exists for them | 15,288 answers at 3-4 nights; 2,142 of 3,185 young-family answers at 3-7 nights carry the "too many 1-night stops" line | Data change |
| 4 | B | Families who tick Tea hills or Ayurveda first never get a trip with that feeling | 10,920 answers (12 family types x 910) | Data change |
| 5 | B | Adventure first at 5-9 nights: no adventure trip exists | 4,235 of 5,005 non-family answers (85%) | New trip (idea), data stop-gap |
| 6 | B | Long family trips (16-35 nights) have one real choice, stretched to double | 100,962 of 152,880 (66%) are Two Weeks in Paradise; 38,220 of 38,220 at 24-28 nights are stretched over 1.5x | New trip (idea); measure fix |
| 7 | B | "No month" guests are given the Perahera trip (a Jul-Aug-only festival trip) | 1,074 answers (987 families) | Rule change (engine) |
| 8 | B | October beach week: couples, friends, solo and families are sent to the east coast; honeymooners to the south-west | 555 of 700 (79%) non-family; 669 of 840 (80%) families; honeymoon 56 of 70 south-west | Data change (low confidence, ask ground guide) |
| 9 | C | Home Best fit and the planner differ for families | 1,300 of 7,644 family compares (17%); 0 for couples, solo, friends | Rule change (engine) or accept |
| 10 | C | "Who it is for" lists do not match what Kotiya shows | Friends: 33% of 7-16 night answers are trips not listed for friends; Elephants & Sandcastles shown to couples/slow 0 times | Data change |
| 11 | C | No seasonal price (May and October are not cheaper) | 4,606 couple combos, 0 differ by month | Data (owner prices) |
| 12 | C | Missing popular things in plans: Wilpattu, Kalpitiya, Colombo day, Ella jeep | 40 live things never on any trip (Layer B2 list) | Data change (add-ons) |

Details for each fault are below. Then the flag definitions, the 23 group types, the shorter/longer choices, home vs planner, weak months, and the competitor report.

---

## Fault 1 (A): step-free does not remove the climb

- Proof: Layer B, need `stepfree`: 202 answers, 56 have a Hard day (28%). Example: `couple|loc+hist|May|7|-|Luxury|train|stepfree => the-classic ... hard 1`; `honeymoon|beach+adv|Jan|10|-|Boutique|diving|stepfree => honeymoon ... hard 1`. Pace was `-` in 27 and `fewer` in 29 of the 56.
- The one Hard day in these trips is the Sigiriya Rock climb (TDAYS: 24 of 26 Hard days are Sigiriya; the other is Ella Rock). Sigiriya has steep stair sections and is not wheelchair-friendly. Confidence high (well known; operator pages say so). Source for our side: `mockup-data.json` TDAYS.
- Layer D: G70 (wheelchair + friend) and G73 had the climb taken out only because they also ticked easy/no-climb. G56 (solo wheelchair) got Leopards & Whales; no Hard day, but 3 hotel changes in 6 nights, with whale boats and jeeps.
- Good result: ticking "step-free" does the same day swap as "no hard climbs" (the trip stays; the day becomes a pool or rest day, as the plan already says).
- Fix type: engine rule (small). It does not change the trip, so it fits "needs never change the trip". Decision of 2026-12-15 says chips and needs never change the trip; a day swap is not a trip change. Needs Dulan's yes.

## Fault 2 (B): slow travellers get trips not listed for slow

- Layer A, 4 slow types (1, 2, 5, 8): notListed 13,516 of 84,084 (16%). At 7-16 nights: 10,304 of 25,480 (40%).
- By first tile (slow-2, 7-16 nights, 910 answers per tile): wildlife 863 notListed, beach 693, adventure 611, history 350.
- Biggest: Rapids, Peaks & Mist 3,232 answers over the 4 slow types (808 each), and **every one has the Ella Rock Hard day** (808 of 808). Also Ride the Waves 1,252, Wings & Wild 2,376, Giants at the Water 1,380 (hard day in all), Two Weeks in Paradise 1,208 (hard day 1,128), First Love 500 (hard day in all).
- Example answer: `slow-2 | adv first | Oct..Dec, 10 nights => rapids-peaks-mist` (see `flags.md`). Layer D G80 (two slow travellers, one with a pacemaker, Jaffna, March): Rapids, Peaks & Mist, hard day "Climb Ella Rock early". The plan says "Tell us and we swap it", but the guest has to find that line.
- Why it happens: the first-tile rule picks from trips with that main feeling. No adventure trip is listed for slow, so it falls back to all trips.
- A listed trip that fits better exists: Gentle Island, Heart of the Island, Kings, Temples & Tea.
- Good result: for slow travellers, trips listed for slow come first; an adventure tile gets the best slow-listed hill trip.
- Fix type: engine rule (a slow guest only sees slow-listed trips, or at least before others). Measure first: it moves the 10,304 answers.

## Fault 3 (B): short family trips are rushed, and no calm short trip is listed for families

- Families at 3-4 nights: 15,288 answers, all become 5 to 6 nights ("closest"). Trips: Leopards & Whales 5,736, A Week on the Sunrise Coast 5,148, Night of a Thousand Drums 2,220, Sita 1,056, First Love 744.
- Young families (under 5, 5-12, mixed) at 3-7 nights: 2,142 of 3,185 answers (67%) per family type have the "Most stops are one night" line. Leopards & Whales has 4 stops, 3 one-night in 785 of 1,015 such answers.
- Layer D proof: G16 (solo parent, 2-year-old, 3 nights) gets Leopards & Whales, 5 nights, 3 hotel changes. G09 (family, 8-year-old, "one-week beach break", February) gets Leopards & Whales (a jeep and whale trip, not a beach week). G13 (couple + 16-year-old, 5 nights, culture only, November) gets Leopards & Whales ("Whales are less likely this month").
- Counts: families, beach first, 4-7 nights, Nov-Apr: 1,623 of 2,016 get Leopards & Whales. Families, history first, 3-6 nights: 1,308 of 4,368.
- Why: calm short trips are listed for couples, slow or solo only (TG): Barefoot South Coast (4n, 2 stops, no 1-night stops), Culture & Temples (5n, 2 stops), Misty Hills & Sea Breeze (6n, 3 stops), Misty Hills & the Blue Train (4n, 2 stops). I checked stops in Layer A: all have 0 one-night stops.
- Good result: a family with a small child and 3-7 nights gets 2 or 3 stops.
- Fix type: **data change**: add "families" to the who-for of Barefoot South Coast, Culture & Temples and Misty Hills & Sea Breeze. Measure. Hard-day check: those three have 0 Hard days.

## Fault 4 (B): families who want tea hills or Ayurveda get a trip with another main feeling

- Family 5-12, 2+2, 7-16 nights, first tile Tea hills: 910 of 910 answers (100%) get a trip whose main feeling is not tea (Sita 219, Two Weeks in Paradise 124, Big Kids' Island 119). Same for Ayurveda (910 of 910) and Local life (no trip has it, fine). Teen families: same 910 of 910.
- This repeats in all 12 family types, so 10,920 answers for tea (and 10,920 for Ayurveda).
- Why: no trip listed for families has "tea" or "ayur" as main feeling (`main-feel.json`).
- Good result: Tea first gives a family a tea-and-train trip (4 to 6 nights in the hills, a train ride, short drives). Ayurveda is a different case: a family spa trip is a stretch, and the plan already ticks the Ayurveda extra. I would not add Ayurveda for families.
- Fix type: data change: add families to Misty Hills & Sea Breeze (tea main feeling, 6n) and Gentle Island (12n, tea, 0 Hard days). Measure the move.

## Fault 5 (B): no adventure trip at 5-9 nights

- Non-family groups (couple, honeymoon, solo, friends, slow), adventure first tile, 5-9 nights: 5,005 answers; 4,235 (85%) get a trip whose main feeling is not adventure. Trips: A Week on the Sunrise Coast 903, Sita 505, First Love 465, Gentle Island 352, Misty Hills & Sea Breeze 308.
- Only two trips have "adv" as main feeling: Rapids, Peaks & Mist (10n) and Big Kids' Island (12n). At 10-14 nights the mismatch drops to 36% (1,795 of 5,005).
- Competitor report item 4 agrees: a 7-day Kandy-Ella-Yala-Galle trip with priced adventure add-ons (Lakpura 7-day listing, medium confidence).
- Good result: a 7-night adventure trip (Kitulgala or canyoning, Ella Rock, Horton Plains, one safari). New trip, idea only; add to `ideas-new-trips.md`.
- Stop-gap: none that is safe in data. Rapids (10n) could be cut to 5 (0.5x), but the "main feeling changes by at most a fifth" rule (`mainFeelChange`) stops it. I am not asking to change that rule.

## Fault 6 (B): long family trips have one real choice; the "too often" flag is mostly a grid effect

- **The big numbers are made by the grid.** Two Weeks in Paradise is 43-44% of family answers because 61% of the grid is 16-35 nights. At 7-16 nights, for the 7 group types I sampled, the top trip is 11.8% (Two Weeks in Paradise) and the next is 7.6%. A Month in the Sun is 31.6% for couples: 6,231 of its 6,636 answers are at 22-35 nights (42% of the grid). At 3-21 nights it is 3.3%; at 22-35 nights 70%.
- So "shown far too often" is not a fault at real lengths. It is a fault of the measure. I suggest weighting coverage by realistic nights (for example 5, 7, 10, 12, 14, 16, 21 nights) before any fix.
- Real fault inside it: families at 16-35 nights: 152,880 answers, 100,962 Two Weeks in Paradise (66%), Elephants & Sandcastles 31,221, Little Explorers 11,685. At 24-28 nights, 38,220 of 38,220 are stretched over 1.5x (family-5-12-2+2: 637 of 637 at 24 and 28). Dulan decided "at most double" (2026-12-14), so this is allowed, but a 14-night trip doubled to 28 nights is mostly extra beach nights.
- Layer D proof: G12 (4 kids, 28 nights) gets Elephants & Sandcastles, stretched; G15 and G31 (35 nights) get 28 nights ("closest") and no 35-night plan.
- Good result: a 3-week family trip (see ideas). UK and Dutch school summer holidays and German Ferien support 2 to 3 weeks (medium confidence, general market knowledge, not from a source in the repo).
- Fix type: new trip idea (a 3-week family trip with two beaches and a safari); no rule change.

## Fault 7 (B): "no month" guests get the Perahera trip

- Layer A, month `none`: Night of a Thousand Drums appears 1,074 times: families 987, slow 52, friends 28, couples 7. For families at 3-4 nights and no month: 65% (kandy-perahera at 3-4 nights).
- It never appears outside Jul-Aug when a month is given (0 answers in other months). So the rule "Perahera only in Jul-Aug" (decisions 2026-12-14) is not applied when the month is empty.
- A guest who has not picked a month and takes "Night of a Thousand Drums" will be told "dates change each year". They may travel in March. Wrong plan for them.
- Good result: with no month, the festival trip is last.
- Fix type: engine rule (small).

## Fault 8 (B, low confidence): October beach week

- Layer A, October, beach first tile, 7-16 nights: couples, solo, friends, slow (no family, no honeymoon): 555 of 700 (79%) get an east-coast trip (Sunrise Coast & Ancient Kings, A Week on the Sunrise Coast). Families: 669 of 840 (80%). Honeymooners: 56 of 70 get Honeymoon Bliss (south-west), 0 east.
- The trips are marked "OK" in October (season code S: OK Apr, May, Oct; note "Good, with some showers"). The calendar says the east coast is good Apr-Sep (`app/src/lib/calendar.json`).
- Competitor: Lakpura's October page says avoid the east coast as a base in October (Low-Medium, operator marketing). My own knowledge: October is the inter-monsoon, rainy on all coasts; the north-east monsoon starts around late October to November (medium). So an east-coast beach week in October is a gamble. A south-west beach week in October is also a gamble, but less on the sea in the last weeks of October.
- The honeymoon and the couple get opposite beach advice for the same month. Ask the ground guide.
- Good result: October shows one clear rule: short beach finish in the south-west for late October, or an inland trip with a pool day; the plan says what the guest risks.
- Fix type: data (month grades for the east trips in October, and the OK note). Not a rule change.

## Fault 9 (C): home and planner differ for families

- 1,409 of 14,651 compares differ (9.6%). Families: 1,300 of 7,644 (17%, 107 to 110 per family type). Slow: 116 of 2,548 (4.6%). Couples, honeymoon, solo, friends: 0.
- 438 of the 1,409 are home saying Christmas by the Indian Ocean (12 nights) for Dec or Jan. But in the real home answers (`1a-home`) Christmas is never the first Best fit for any family (0 of 1,300 family home answers). So the compare overstates by 438; the true difference is about 971 (13% of family compares).
- Typical remaining differences: `family-5-12-2+2|tea|Feb => family-island@12 | ramayana-trail,12`; `family-5-12-2+2|beach|Feb => ramayana-trail@7 | wildlife-whales,7`.
- Fix type: engine; or accept, since the planner has more answers than home. Rank C.

## Fault 10 (C): who-for lists

- Friends: 33% of 7-16 night answers are "notListed" (Gentle Island 678, Temples Tea & Calm 417, Heal & Restore 392, Heart of the Island 280 for friends-4). Solo: 15% (Gentle Island 663).
- Elephants & Sandcastles is listed for couples and slow but shown to them 0 times at any length. Honeymoon Bliss and Honeymoon on the Sunrise Coast are never shown to plain couples, by design.
- Layer D: G49, G50, G52, G55, G57, G60, G62, G68, G74, G77, G79 were all "notListed" and none looked wrong to me. They are good plans for the guest.
- Fix type: data: add friends and solo to Gentle Island, Temples Tea & Calm, Heart of the Island; remove couples and slow from Elephants & Sandcastles. This also quietens the `notListed` flag. Measure, because who-for changes scores.

## Fault 11 (C): no seasonal price

- Layer A, couple: 4,606 combinations of tiles, nights, trip and route; none changes price with the month (0). May and October cost the same as January.
- Competitor (Kuoni Classic 12n): low season 1 May to 31 Oct from GBP 3,995; high season GBP 4,595 (medium, search summary). Real hotel rates here are seasonal (high Dec-Mar, low May-Oct; high confidence, general knowledge).
- Decisions say prices are samples until the owner gives real prices, so this is an owner-data change. Do not build a rule.

## Fault 12 (C): popular things missing

- Layer B2: 40 live things are never on any trip (neither tick nor included), including `wilpattu-leopard-safari`, `kalpitiya-dolphins`, `kalpitiya-kitesurfing`, `ella-jeep`, `hikkaduwa-snorkel`, `rafting`, `ratnapura-gem-mining`, `lotus-tower`, `gangaramaya-temple`, `colombo-street-food-tour`.
- `activities.md`: 26 stay days with 1 choice, 2 with 0 (Gentle Island day 11-12 at Nuwara Eliya and Temples, Tea & Calm day 3-5 at Trincomalee, on the summer routes). These are the "one activity for the whole day" Dulan saw. The worst: Rapids, Peaks & Mist Day 5 (only Horton Plains), Day 7 (only Ella Rock) and Day 2 (only canyoning); Wings & Wild day 2-3 (Sinharaja only).
- Popular things on 0 or 1 trips: Wilpattu (popularity 50), Gangaramaya (42), Lotus Tower (42), Pinnawala (never, owner's rule).
- Fix type: data (add-ons). Not mine to design; the add-on rules (1 h 30, no long day) cause the gaps.

---

## Flag definitions: my verdict

| Flag | Verdict | Proof |
| --- | --- | --- |
| `hardDay` | **Over-counts.** The "Hard day" is almost always one thing: the Sigiriya climb. Counting it for every young family and every slow traveller who did not tick "no climbs" mixes a real risk with a normal holiday step. | 167,128 flagged (34.6%). In Layer A, 24 of 26 Hard days in trip data are Sigiriya. Families 5-12: 74% of all answers have it; the answer is the same as for teenagers (77% have it, not flagged). Children of 5 to 12 do climb Sigiriya on school-age family tours (medium confidence; the plan note says "tell us and we swap"). Dulan decided "children under 5: keep as it is" (2026-12-14). |
| | What I would count | Slow travellers (a real risk) and families with a child under 5, only when pace was answered. Do not count 5-12 or mixed families. Add step-free guests (fault 1). Slow only is about 27,600 answers (33% of 4 x 21,021, counted from the slow flag rate), so the count would fall from 167,128 to about a sixth and become a true warning. |
| `okMonth` | **Over-counts.** It does not check nights. | 15,690 flagged. For 9,562 of them (61%) none of the "great" alternative trips can be set to the asked nights (limits 0.5x to 2x). Example: `couple|hist|Jun|3 => kandy-stopover okMonth:full-island+grand-island` (14 and 21 night trips offered as alternatives for 3 nights). |
| `stretched` (over 1.5x) | **Threshold too low for the rule.** Dulan allows up to 2x. | 158,500 flagged; 71,921 are exactly 2x. At 7-16 nights only 12,449 of 146,510 (8.5%). |
| `often` / `rare` | **Grid artefact** (fault 6). | See above. |
| `mainNotTile` | Over-counts for honeymooners (no trip has a main feeling: 70% at 7-16 nights) and for "Local life" (no trip has it: 100%). | honeymoon 7-16 nights 70%; loc 910 of 910 for every group. |

## The 23 group types: fit in short

| Group | Fit (7-16 nights unless said) | Main problem |
| --- | --- | --- |
| couple | Good. Top trip 12%, spread over 25+ trips. mainNotTile 15%. | Adventure first 42% mismatch. |
| honeymoon | Honeymoon trip 42% + Sunrise honeymoon 26% = 68% (by decision). Honeymoon Bliss in October: 69%. | Honeymoon 14 nights is the 9-night trip stretched 1.56x. |
| solo | Good. | 15% notListed; adventure mismatch. |
| friends 2/4/6/8 | Identical for all four sizes (by rule). 33% notListed. | Adventure at 5-9 nights; notListed. |
| slow 1/2/5/8 | Identical for all four sizes. 40% notListed; 44% have a Hard day. | Fault 2. |
| family under 5, 5-12, mixed (9 types) | **Same plan in 100% of 21,021 answers** across under 5, 5-12 and mixed. Teens differ in 9.5% (1,993). | Faults 3, 4, 6. Under-5s get the same trips and 67% rushed short ones. (Dulan decided to keep this; the rushed-stop count is the new proof.) |
| family teens (3 types) | Better fit: Little Explorers 23% at 7-16 nights. | Adventure and tea mismatch. |

## Shorter and longer choices

- "Also good" shows a different trip near the asked nights in 57 of 80 Layer D groups, but only a trip within 2 nights in most of them; a guest never sees "go 4 nights longer for this". Not proven as a fault; a C idea.
- Nights asked below the shortest family trip: 15,288 family answers at 3-4 nights get 5-6 nights with a "closest" note (the note is honest).
- Cut by more than half: 933 of 483,483 (0.2%). Stretched by 1.5x or more: 12,449 of 146,510 at 7-16 nights (8.5%); 158,500 of 483,483 across the grid (33%).
- Ayurveda is set (fixed nights): Slow Coast Healing 3,003 answers and Heal & Restore 1,320 answers get 7 or 14 nights whatever was asked (by decision).

## Weak months: May and October

- Grade of the answers (my reading of the season table; 7-16 nights, five group types): May 97% "OK" trips, 1% great; October 90% OK, 9% great. January 98% great, March 100%, July 93%.
- So May and October are not broken, but nearly every trip there says "OK". That is a data decision (Dulan, 2026-12-15 "Open as OK months"). It is not a fault by itself.
- May beach first, 7-16 nights: honeymooners 90% Honeymoon on the Sunrise Coast; couples 36% Sunrise Coast & Ancient Kings, 31% Ride the Waves (Arugam Bay route), 17% A Month in the Sun (east route); families 76% A Week on the Sunrise Coast. **0% go to the south-west beach.** So the competitor's first gap (May "may send to the south-west") is not proven for answers with a beach tile.
- East or summer-route trips are 53% of all May answers (5,920 of 11,270). So the "May dry-zone plan" exists. What is missing is that the east trips are "great" only Jun-Sep. Source for the weather: competitor's Lakpura May page (medium) and the repo's calendar (east coast good Apr-Sep).
- October: see fault 8. Wild first in October: Wings & Wild 14 nights, Giants at the Water at 7 nights (Minneriya season), fine.
- Layer A health: October 14.4% and November 13.1% are the lowest months; the flags are mostly `okMonth` (Oct 7.3%, Nov 9.4% at 7-16 nights) and the okMonth flag over-counts (see above).

## Competitor report: what holds up

| Competitor item | My check | Verdict |
| --- | --- | --- |
| 1. May has no dry-zone and Trincomalee plan | May beach first: 0% south-west, east trips 53% of all May answers | **Not proven.** Our east trips are only "OK" in May by design. |
| 2. No Wilpattu or Kalpitiya | True: `wilpattu-leopard-safari`, `kalpitiya-*` are in the 40 things never on a trip | **True, rank C** (add-on). Wilpattu and Kalpitiya are far to the north-west, not a short side step from our routes; Wilpattu timing is medium confidence. |
| 3. October: friends adventure goes to wet hill days | Rapids, Peaks & Mist is closed in October (never shown). October adventure first gives Sita (7 and 10 nights) and Two Weeks in Paradise (14) | **Partly true:** the trips pass through hill days that the plan marks as rain-prone, but Rapids is not the cause. |
| 4. No 7-night adventure trip | True (fault 5) | **True, rank B.** |
| 5. Family 9 + 14 falls between trips | "Mixed" ages equals "5-12" in every answer; "teen" differs. A 9+14 family picks "mixed" | Not a fault by itself; fault 3 and 4 matter more. |
| 6. Elephant park by month line | Kotiya swaps closed Minneriya for Kaudulla or Hurulu; trip pages list "included thing closed in the month" on 119 pages (Elephants & Sandcastles, Sunrise Coast & Ancient Kings: Minneriya Jan-Jun, Nov-Dec) | **Check on trip pages**, not mine. |
| 7. No low/high price band | True (fault 11): 0 of 4,606 combos change by month | **True, owner data.** |
| 8. Solo 60+ no clear single price | Not checked | Skip. |
| 9-12. Ayurveda partner, romance extras, add-on prices, price per person | Not proven in files | Skip. |

All competitor facts are medium or low confidence (search summaries only). I treated none as proven unless our own files back it.

## What a good result would be (summary)

1. Step-free means no climbs (engine, small).
2. Slow travellers see slow-listed trips first (engine).
3. Short family trips: add families to 3 calm short trips (data).
4. Families who want tea get a tea trip (data).
5. A 7-night adventure trip (new, idea).
6. A 3-week family trip (new, idea). Weight the coverage by realistic nights.
7. "No month" never gets the Perahera trip (engine, small).
8. One clear October rule for beach guests (data; ask the ground guide).
9-12. Polish (data and owner data).

## Not re-proposed

I did not re-propose: children under 5 changes, "at most double" stretch, the chip rules, the north trip, or Ayurveda fixed nights. Those are Dulan's decisions. Where my numbers touch them, I say so (fault 3 touches the under-5 decision with a new count of rushed stops).

## Files

- Scripts and tables: `/tmp/claude-0/s/744743385977/scratchpad/kx/` (`s1.py` to `s28.py`, `A.pkl`).
- Report: `/tmp/claude-0/s/744743385977/scratchpad/kft-expert-agent.md`.
