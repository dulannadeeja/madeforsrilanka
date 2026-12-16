# Guest panel report: did the 80 real-life groups get what they asked for?

Panel: a couple, a solo traveller aged 60+, a family with children aged 9 and 14. Read: layer-d/groups.json (story, "expect"), groups-result.json (what each got), the Layer A/B answer files (gzip) for counts, `app/src/components/planner/Planner.tsx` and `messages/en.json` (what a guest really sees), `decisions.md` (not re-proposing decided things).

How I counted: Python over `answers/A-part-*.txt.gz` (483,483 answers; columns: group type|tiles|month|nights asked => trip|route|nights|own nights|note|stops|1-night stops|hard days|long days|longest h|price|flags) and `B-part-00.txt.gz` (1,127 pairwise answers). Group sizes never change the trip (Layer C = 0), so a count "per group type" is the same for each size of that type. Scripts are in the scratchpad `g/` folder (a1 to a8).

Limits I could not close: (1) the Layer D file does not print the "Not running in {month}" line, the Yala swap line or the extras, so I could not judge those. (2) Some "ticked things" in groups.json (for example Jaffna temples, `south-diving`) may not be tickable in the real planner (only things the trip offers are tickable). I could not check each of the 105 ticks, so I judged trips, nights, hotel changes, hard days and the lines shown, not the price of ticked extras. (3) No web access: travel facts come from the repo files named, or are marked "my knowledge, medium".

## 1. Verdict table: all 80 groups

Result: **good 25, OK 39, poor 16.** Families are weakest: of 32 family groups, 8 good, 13 OK, 11 poor. Price: every group had Kotiya = trip page = Book (80 of 80).

| Group | Got | Verdict | Why (one line) |
| --- | --- | --- | --- |
| G01 grandparents + 2 kids, elephants and beach | Elephants & Sandcastles 14 | good | Right trip, no hard day, 5 changes in 14 nights. |
| G02 toddler, short drives, pool | In the Footsteps of Sita 10 (own 7) | OK | A Ramayana trip for a beach family; "fewer" ticked but 2 one-night stops; longest drive 4 h 40. |
| G03 mum + teen, surf and jungle | Big Kids' Island 12 | good | Surf chip met, teen trip, April note "good, some showers". |
| G04 4-year-old + 13-year-old at Christmas | Two Weeks in Paradise 16 | OK | 7 changes, 4 one-night stops, Sigiriya Hard day with a 4-year-old and no warning. |
| G05 family of 5, 3 weeks, luxury, been before | Elephants & Sandcastles 21 | good | Not the classic loop, no one-night stops. |
| G06 baby + grandma, budget, wellness | A Week on the Sunrise Coast 9 | poor | Ayurveda dropped (only "Beach" shown), Sigiriya Hard day with a baby, no warning. |
| G07 teens, diving + Sigiriya | Little Trackers 14 | OK | Good teen trip; diving: "No ready trip yet". |
| G08 14 people, walking frame, step-free | Two Weeks in Paradise 20 | poor | Walking frame but Sigiriya Hard day kept, no warning; 7 changes in 20 nights though "fewer" ticked. |
| G09 8-year-old, one beach week, Feb | Leopards & Whales 7 | poor | A safari-and-whales trip, 2 one-night stops, not a beach week. |
| G10 dad + 2 teens, trains and tea, no hard hikes | Footsteps of Sita 11 (own 7) | OK | No hard day, train met; stretched 7 to 11. |
| G11 toddler, 18 nights, all gentle ticks | Elephants & Sandcastles 18 | good | No one-night stops, no hard day. |
| G12 4 kids, month, wildlife and snorkel | Elephants & Sandcastles 28 | OK | Exactly double its 14 nights (5 beach nights); birds "ask your guide". |
| G13 teen family, 5 nights, culture only | Leopards & Whales 5 | poor | Safari trip for a culture ask, 3 one-night stops, "whales less likely" in Nov. |
| G14 3 generations, vegan, easy | Elephants & Sandcastles 13 | good | Easy walking honoured, vegan line bold. |
| G15 sabbatical 35 nights, luxury | Two Weeks in Paradise 28 "closest" | poor | 7 nights short; 14-night trip doubled; Hard day; A Month in the Sun (28) not used. |
| G16 solo parent + 2-year-old, 3 nights | Leopards & Whales 5 "closest" | poor | Asked 3, got 5; 3 changes, all one-night stops, "fewer" ticked. |
| G17 5-year-old, birders | Little Explorers 10 | OK | Birds "ask your guide"; Hard Sigiriya in a trip called Little Explorers, no warning. |
| G18 3 adults + 3 teens, surf, snorkel, no hikes | Two Weeks in Paradise 15 | OK | No hard day; surf and snorkel only "ask your guide"; 4 one-night stops. |
| G19 mum Ayurveda, dad + 9-year-old tea | Little Trackers 12 | poor | First tile (Ayurveda) silently dropped; Hard day, no warning. |
| G20 2 adults + 5 kids under 5 | A Week on the Sunrise Coast 8 | good | 2 changes, no climb, pool line. |
| G21 Tamil family, Jaffna | Two Weeks in Paradise 24 | OK | Honest "no ready trip yet for north"; trip stretched 1.7x; Hard day. |
| G22 Hindu family, Ramayana, teen | Big Kids' Island 9 (own 12) | OK | Ramayana chip met, no climbs; 3 nights cut (25%). |
| G23 solo dad + 3 kids, budget | Little Explorers 14 | OK | 6 changes though "fewer" ticked; Hard day, no warning. |
| G24 grandparent with stick, step-free, luxury, train | Two Weeks in Paradise 18 | poor | Stick + step-free, but Sigiriya Hard day, 7 changes, 4 one-night stops. |
| G25 family, 6 nights Sep, elephants | Giants at the Water 6 (own 9) | OK | Right trip, but cut 33%, 3 one-night stops, Hard day. |
| G26 vegan couple + baby, 3 relaxed weeks | Two Weeks in Paradise 21 | poor | Baby, "fewer" ticked, 7 changes, Sigiriya climb, no warning. |
| G27 two families, easy walking | Little Explorers 11 | good | No hard day; but 5 h 50 to the airport on the last day. |
| G28 been before, teens, wilder | Christmas by the Indian Ocean 10 | OK | Not the classic loop; cut 2 nights; 3 one-night stops. |
| G29 mum + 10-year-old, flexible | Two Weeks in Paradise 16 | poor | "Fewer" ticked, still 7 changes and 4 one-night stops, Hard day. |
| G30 4-year-old + 12-year-old, snorkel, Aug | Elephants & Sandcastles 14 | good | East side in August, no hard day. |
| G31 year off, 14-year-old, easy, 35 nights | Two Weeks in Paradise 28 "closest" | OK | No hard day; 7 nights short of the ask. |
| G32 2 couples, 2 toddlers, luxury, pool | Little Explorers 12 | poor | "Fewer" ticked: 6 changes, 4 one-night stops. No-climb honoured. |
| G33 retired couple, beach and history, Feb | Ride the Waves 10 | OK | A surf-and-rafting trip for retirees; longest drive 5 h 30. |
| G34 couple, Ella train and tea, July | Gentle Island 14 | good | Train met, no hard day. |
| G35 budget couple, a week, no dates | First Love 7 | OK | 5 one-night stops of 6; Hard day. |
| G36 divers, October, luxury | The Long Way Round 18 (own 21) | poor | Diving asked twice, plan has none; cut 3 nights; Oct "some rain". |
| G37 vegan couple, 3 weeks Ayurveda, May | The Long Way Round 21 | poor | Ayurveda not in the plan; reasons show only "History"; dawn Sigiriya climb. |
| G38 couple, Ramayana, no hard hikes | Gentle Island 12 | good | Ramayana met, no hard day, been-before respected. |
| G39 couple, 4 nights, beach and pool | Barefoot South Coast 4 | good | One base, 1 change. |
| G40 birders, far north, 25 nights Sep | A Month in the Sun 25 | OK | Honest "no ready trip for north"; birds "ask your guide"; longest drive 5 h 10. |
| G41 honeymoon, surf, luxury, Jan | Honeymoon Bliss 12 | good | Surf met. |
| G42 honeymoon, June, sea and hills | Honeymoon on the Sunrise Coast 10 | OK | Right idea; **7 h** drive to the airport on the last day. |
| G43 honeymoon, Ella train, hidden beach, Nov | Honeymoon Bliss 14 (own 9) | OK | Train met; stretched 1.55x; Nov "OK" month. |
| G44 short luxury honeymoon, pool | Honeymoon Bliss 7 (own 9) | OK | Cut 2 nights; 3 one-night stops. |
| G45 newlyweds, 3 weeks Ayurveda and sea | A Month in the Sun 21 (own 28) | OK | Ayurveda met; 7 nights (25%) cut. |
| G46 diving honeymooners, Aug, east coast | Honeymoon on the Sunrise Coast 15 | OK | East coast right; no diving; 7 h last day. |
| G47 budget honeymoon, vegan, no climb | Honeymoon Bliss 9 | good | No hard day, vegan bold. |
| G48 35-night luxury honeymoon, wheelchair part-time | A Month in the Sun 35 | good | No hard day, 5 changes, step-free bold. |
| G49 backpacker, street food and temples | Heart of the Island 10 | OK | Trip not listed for solo; 4 changes. |
| G50 solo 70, trains and hills, gentle | Gentle Island 14 | OK | No hard day; trip not listed for solo; 5 h 30 last day. |
| G51 solo surf + dive, 3 weeks Oct | Two Weeks in Paradise 21 | OK | 8 changes, 5 one-night stops; diving none. |
| G52 solo, 5 nights, beach | Barefoot South Coast 5 | good | 1 change. |
| G53 solo woman, vegan Ayurveda, tea hills | Heal & Restore 12 | good | Right trip, 1 change. |
| G54 solo pilgrim, Ramayana, no climbs | Footsteps of Sita 8 | good | Chip met, no hard day. |
| G55 solo photographer, a month, Jaffna, birds | A Month in the Sun 30 | OK | Honest on north; trip not listed for solo. |
| G56 solo wheelchair, 6 nights, luxury | Leopards & Whales 6 | poor | Jeep safari + whale boat for a wheelchair user; 3 changes, all one-night; "fewer" ticked. |
| G57 solo, been before, slow hills | Gentle Island 16 | good | No climbs, 3 changes. |
| G58 two friends, surf, April, budget | Rapids, Peaks & Mist 10 | OK | Surf only "ask your guide"; Ella Rock hard day (fine for friends). |
| G59 two friends, train + Horton Plains, Feb | Wings & Wild 14 (own 10) | poor | Birds and whales trip; train not on it; no tea. |
| G60 two friends, 5 nights Nov | Barefoot South Coast 5 | OK | Fine; Nov "OK". |
| G61 4 friends, wildlife + snorkel, July | Rapids, Peaks & Mist 12 | OK | Birds and snorkel only "ask your guide". |
| G62 4 friends over 40, north, no hikes | The Long Way Round 18 (own 21) | OK | Honest on north; Sigiriya climb taken out. |
| G63 6 friends, 21 nights, budget | Two Weeks in Paradise 21 (own 14) | OK | 1.5x stretch; The Long Way Round (21) is not listed for friends. |
| G64 6 friends who dive, Jan | Wings & Wild 9 | OK | Diving none; otherwise 3 changes. |
| G65 8 yoga friends, vegan, pool | Two Weeks in Paradise 14 | OK | Vegan and pool lines bold. |
| G66 8 friends, month, Dec surf | Two Weeks in Paradise 28 | OK | Exactly double (10 beach nights); A Month in the Sun (28) only "also good". |
| G67 3 friends, been before, east coast, June | Sunrise Coast & Ancient Kings 16 | OK | Right place; 7 h last day. |
| G68 5 friends, Ramayana, no climbs, Sep | Misty Hills & the Blue Train 7 (own 4) | OK | 1 change; stretched 1.75x; 7 h last day. |
| G69 7 friends, 35 nights, north + Ramayana | The Long Way Round 35 (own 21) | OK | Ramayana met; Hard day; stretched 1.67x. |
| G70 wheelchair user + friend | Heart of the Island 11 | good | No hard day, step-free bold. |
| G71 retired couple, walking stick | Gentle Island 14 | good | No hard day, train met. |
| G72 two sisters in 70s, Ayurveda | Temples, Tea & Calm 10 | OK | Right trip; 5 h 30 last day. |
| G73 5 seniors, wheelchair | Kings, Temples & Tea 12 | good | No climb, step-free bold. |
| G74 8 retirees, pools | Wings & Wild 16 (own 10) | OK | 3 changes; tea tile not met. |
| G75 older couple, long Ayurveda | A Month in the Sun 21 (own 28) | OK | Ayurveda met; 25% cut. |
| G76 couple, 35 nights, been | A Month in the Sun 35 | good | Not classic loop, no one-night stops. |
| G77 3 friends in 80s, 6 beach nights | A Week on the Sunrise Coast 6 | good | 2 changes, no climb. |
| G78 4 older, trains and street food | Misty Hills & Sea Breeze 9 | good | 2 changes, no hard day. |
| G79 birdwatchers' club of 6 | Wings & Wild 13 | good | Birds met, 3 changes. |
| G80 2 slow travellers (pacemaker), Jaffna | Rapids, Peaks & Mist 11 | poor | A rafting and Ella Rock trip for slow travellers, not listed for slow; Hard day. |

## 2. Faults (12, ranked)

| # | Rank | Fault | Count | Fix kind |
| --- | --- | --- | --- | --- |
| F1 | A | Young families get Sigiriya Hard day with no warning | 15,508 of 21,021 answers per young-family type (73.8%); 139,572 of 189,189 over the 9 types | data + UI text rule |
| F2 | A | Step-free / walking-frame need changes nothing | B: 56 of 107 (52%); D: G08, G24 | rule change |
| F3 | A | 7 h drive to the airport on the last day | 16,604 answers (lower bound); 5 h 30 or more: 85,337 | data |
| F4 | B | Families asking 29 to 35 nights always get 28; 21+ always a stretched 14-night trip | 4,459 per type (53,508 over 12 types); 9,555 of 9,555 | data (who-for) or new trip |
| F5 | B | Family short asks: 3 or 4 nights become 5 with one-night stops; beach week becomes safari | 1,274 per type; 321 of 429 | data (who-for) |
| F6 | B | "Fewer hotel changes" barely changes the plan | B: 519 of 591 (88%) no fewer stops; D: 7 of 24 | rule change |
| F7 | B | A tile is dropped without a line (Ayurveda for families, second tile) | families: 0 of 5,577 per type get a cure trip; 4 of 80 groups lose a tile | UI text rule; data |
| F8 | B | Diving: "No ready trip yet" every time | B 95 of 95; D 5 of 5 | data (add-on) |
| F9 | B | Slow travellers get trips not listed for them (Rapids, Peaks & Mist) | 3,379 of 21,021 per slow type (16%); 808 are Rapids | rule or data |
| F10 | B | Friends and solo get slow/couple-only trips | friends 12,107 of 21,021 (57.6%); solo 9,332 (44.4%) | data (who-for) |
| F11 | C | A 21-night Ayurveda ask gets a 28-night trip cut by 7 | 2,474 couple winter-sun shortened answers | data / idea |
| F12 | C | Good to know lists Step-free and Vegan lines on every answer | 74 and 72 of 80 | text |

### F1 (A) Young families: Hard day, no warning

Proof. `Planner.tsx` shows the "One hard day ... we swap it" line only when `a.who === "slow"` or `mob === 1`. Families never see it. Layer A, young-family types (under 5, 5 to 12, mixed): 15,508 of 21,021 answers each (73.8%) have a Hard day. Trips: Two Weeks in Paradise 8,980 of 8,980 (100%) for family 5-12; Little Explorers 1,700 of 1,700; Little Trackers 563 of 563; Giants at the Water 430 of 430; Christmas 238 of 238; The Classic (First Love) 842 of 842. Only Elephants & Sandcastles (2,986) and the wildlife trips have none. Group examples: G06 (baby) `A Week on the Sunrise Coast`, hardDays "Climb the palace on a rock", notes show no warning; G26 (baby, 21 nights) same; G17 (5-year-old) `Little Explorers`; G04 (4-year-old). 11 of 32 family groups were flagged hardDay; none had a warning line.
A good result: for a baby or child under 5, the Sigiriya day starts as the easy day (water gardens and museum, as decisions.md line 699 already offers); for 5 to 12 it keeps the climb but says "One hard day ... swap it" like slow travellers get. Fix kind: data (set the easy swap as default on Little Explorers / Little Trackers for under-5s) plus a text rule (show the line for families too; engine/UI frozen).
Facts: Sigiriya climb is about 1,200 steps, with open iron stairs near the top (my knowledge, medium; no repo source). The repo itself labels the day "Hard".
Flag definition "hardDay": right for under 5 and slow travellers. It **over-counts for children 5 to 12** (my panel's 9-year-old would happily climb Sigiriya; for 5-12 and mixed the 73.8% is too high a "problem"). Keep the flag for u5; split the flag in two (under 5 / 5 to 12) so the numbers are honest. The bigger fault is the missing warning, not the day itself.

### F2 (A) Step-free and walking-aid needs do nothing

Proof. `needsOf`/"stepfree" only adds a bold line in Good to know ("Step-free room: tell us..."). No trip, no hard day, no nights change. Layer B (202 step-free answers; 107 had no "no climb" or "easy" pace): 56 (52%) still have a Hard day. Layer D: of 6 step-free groups, G08 (relative with a walking frame, 14 people) and G24 (grandparent with a stick) kept "Climb the palace on a rock", no warning (both families, so F1 applies). G56 (wheelchair user) got Leopards & Whales: jeep safari and whale boat, 3 changes, all one-night stops.
A good result: step-free means "no climbs" automatically (same as "easy"), and trips with boat or jeep days show a line "ask us about step-free access". Fix kind: rule change (engine frozen). A cheaper partial: data (mark Hard days as swappable and show the swap line when step-free is ticked).

### F3 (A) 7 h drive to the airport on the last day

Proof. Good to know shows "Airport drives: ... about 7 h at the end" for `summer-honeymoon` (Honeymoon on the Sunrise Coast), `summer-island` (Sunrise Coast & Ancient Kings), `tea-hills-trains` (Misty Hills & the Blue Train): G42, G46, G67, G68. Layer A answers with these trips: 7,907 + 6,702 + 1,995 = 16,604 (of 483,483; lower bound, Giants at the Water and 5 other route variants were not in my table). By group: honeymoon 2,767, solo 1,913, each friends type 1,671, couple 1,436, each slow type 951. Months: Sep 3,035, Jul 2,818, Aug 2,818, Jun 2,194. With 5 h 30 or more at the end: 85,337 answers (includes slow-gentle "s" 5 h 30, family "s" routes 5 h 50, Big Kids' 5 h 40). The earlier summer review (`summer-review-2026-12-15.md` lines 22 to 31) already asked for "end in Nuwara Eliya or Kandy"; Gentle Island and Temples, Tea & Calm were fixed, these three were not.
A good result: last night in Kandy or near the airport (3 h 30 to the airport), or a "Soft Landing"-style last night offered on the result page. Fix kind: data (trip days). Facts: Trincomalee to the airport roughly 6 to 7 h by road (repo roads data; my knowledge medium).

### F4 (B) Families: 29-35 nights cap at 28; 21+ nights is always a stretched 14-night trip

Proof. Family 5-12, 2+2, asked 29 to 35 nights: all 4,459 answers get Two Weeks in Paradise (3,521) or Elephants & Sandcastles (938) at 28 nights with the "closest we can make it is 28 nights" line (note `closest`). Same for each of the 12 family types (53,508 answers). Any ask of 21 or more: 9,555 of 9,555 answers get a trip with own nights 14 or less, stretched up to 2x (beach nights up to 10, e.g. G66 `beach=10`, G15 `beach=9`). The long trips (A Month in the Sun 28, The Long Way Round 21) are listed for "slow, couples" only (mockup-data TG). Layer D: G15 and G31 asked 35, got 28.
A good result: a 35-night family gets a 35-night plan (A Month in the Sun stretched, as G48 and G76 get). Fix kind: data (add families to who-for of A Month in the Sun / The Long Way Round, if Dulan agrees: no Ayurveda for kids) or an idea for a new family long trip.
Flag definition "stretched" (over 1.5x): over-counts because Dulan decided "at most double" on 2026-12-14. Flag over 2x only, or flag "more than 10 beach nights".

### F5 (B) Family short asks and beach asks

Proof. Families asking 3 or 4 nights: 637 answers per ask per type (1,274 per type; 15,288 over 12 types) all get a 5-night trip (`closest`): Leopards & Whales (3 changes, 3 one-night) in 238 of 637, A Week on the Sunrise Coast 198. Young-family `manyOneNight` flag: 2,635 per type (12.5%); family u5 asked 5 to 7 nights: 1,088 of 1,911 (57%) have half the stops as one-night stops. Family answers with only the Beach tile: 321 of 429 (74.8%) get a trip whose main feeling is not beach; for 4 to 9 nights 32 of 78. Barefoot South Coast (4 nights, 1 change) is listed for couples and slow only. G16 (3 nights asked, got 5), G09, G13.
A good result: a toddler family asking 3 or 4 nights gets one base (4 nights, 1 change). Fix kind: data (add families to Barefoot South Coast who-for; its name says "Barefoot", not romance) or a new short family beach trip (idea).

### F6 (B) "Fewer hotel changes" barely works

Proof. Layer B: 591 answers with "fewer" ticked, compared with the same group, tiles, month and nights in Layer A (no pace): only 72 (12%) have fewer stops, trip changed in 93, average stops change -0.19, one-night stops -0.19. 519 of 591 (88%) are no better. Layer D: 24 groups ticked "fewer"; 7 still got 2 or more one-night stops (G02, G16, G23, G29, G32, G56, G72); G08 (7 changes in 20 nights), G26 (7 in 21), G29 (7 in 16), G32 (6 in 12).
A good result: with "fewer", changes per night at most about 0.3, or a line "this trip has 7 hotel changes; for fewer, pick X". Fix kind: rule change (engine; the score only ranks), or data (longer-stay days on the big trips).

### F7 (B) A wanted tile is dropped without a line

Proof. Reasons show only the tiles the trip meets ("Why this trip: Tea ✓ ..."), with no line for the missing tile. 4 of 80 groups lost a tile silently: G19 (first tile Ayurveda), G37 (Ayurveda, 3 weeks, the point of the trip), G59 (tea), G74 (tea). Families never get a cure trip by decision (Dulan, 2026-12-10), but nothing says so: family answers with an Ayurveda tile are 5,577 per type, 0 get a cure trip. For couples, when Ayurveda is the second tile, only 937 of 2,574 (36.4%) get a cure trip; G37 (hist + ayur, 21 nights) got The Long Way Round, month "OK" in May.
A good result: one line "Not on this trip: Ayurveda. We plan it with you" (like `spNone`). Fix kind: text rule (frozen). Data option: add 3 Ayurveda days that exclude children on one family trip.

### F8 (B) Diving never gets a plan

Proof. The "Try scuba diving" thing (`south-diving`, popularity 8) is the diving chip's only thing, but `trip-addons.json` lists it on no trip. Layer B: chip diving 95 of 95 answers say "No ready trip yet for diving" (surf: 0 of 74, snorkel 0 of 91). Layer D: G07, G36, G46, G51, G64 all (5 of 5 diving groups). Diving is a mainstream south-coast ask (G36 asked for two diving stops).
A good result: diving in the plan or as an add-on on the south coast trips (Mirissa, Hikkaduwa days). Fix kind: data (trip-addons.json, season note: south-west sea rough May to Oct, so use the east coast Pigeon Island/Trincomalee in summer).

### F9 (B) Slow travellers get trips not listed for slow

Proof. Slow-2 answers flagged `notListed`: 3,379 of 21,021 (16.1%); 2,215 of them have a Hard day. Top: Rapids, Peaks & Mist 808 (always a Hard day: Ella Rock), Wings & Wild 594, Giants at the Water 345, Surf trip 313, Two Weeks in Paradise 302. G80 (slow travellers, one with a pacemaker, wants Jaffna) got Rapids, Peaks & Mist: Kitulgala rafting, Horton Plains, Ella Rock. The warning line is shown for slow, which is good ("One hard day: Climb Ella Rock early").
A good result: slow travellers only get trips listed for slow (Gentle Island, Heart of the Island, Kings, Temples & Tea) when one fits. Fix kind: rule change (engine) or data: widen the slow-listed trips' nights.

### F10 (B) Friends and solo get couple/slow-only trips

Proof. Layer A `notListed`: friends 12,107 of 21,021 per type (57.6%); solo 9,332 (44.4%). Top for friends: A Month in the Sun 5,587, The Long Way Round 1,948, Gentle Island 1,276, Temples, Tea & Calm 657, Heal & Restore 636. In TG these list "slow, couples" only. G63, G66, G69 (friends, 21 to 35 nights) and G49, G50, G55 (solo) hit this.
A good result: who-for matches who gets the trip. Fix kind: data (add "friends" and "solo" to who_for of the long trips) or make it a rule that unlisted trips are never picked. The flag is a good one; the data is just stale.

### F11 (C) Long Ayurveda cut by 7 nights

Proof. Couple, Ayurveda first, asked 21 to 24 nights: 364 answers; A Month in the Sun (28) is cut by 4 to 7 nights (56 answers each); G45 and G75 got 28 cut to 21 (-25%). Heal & Restore (14) is shown only as "also good". Over all couples: 2,474 answers where A Month in the Sun is shortened. Within Dulan's rule (at least half), so C. Fix kind: data or idea.

### F12 (C) Good to know noise

The "Step-free room" and "Vegan or vegetarian" lines appear in 74 and 72 of 80 answers though not asked (bold only when asked); "pool" is not able to change anything: G02, G20, G26, G32, G65, G74 ticked pool and got "Boutique: most have a pool. Tell us" (no plan change). Fix kind: text only.

## 3. Flag definitions: my opinion

| Flag | Opinion |
| --- | --- |
| `hardDay` (Hard day kept for slow or young families who did not tick no climbs) | Right for under-5 and slow. Over-counts for ages 5 to 12 and mixed (the 9-year-old, 73.8% of answers flagged). The flag also misses the real harm: step-free groups (F2) and the missing warning (F1). Split into "under 5 / slow" and "5 to 12". |
| `okMonth` (all-year trips count as great every month) | Over-counts. It lists any "great" trip for the first tile and group, ignoring the guest's nights. Of 15,690 flagged Layer A answers, 9,562 (61%) have no listed great trip that fits the nights (I tested 0.5x to 2x of the trip's own nights); only 6,128 do. Examples: G70 flagged against a 2-night and a 7-night trip for an 11-night ask; G60 against a 10-night trip for 5 nights; G73 against a 5-night trip for 12. Add the nights fit to the flag before using it. |
| `stretched` (over 1.5x) | Over-counts: Dulan decided "at most double" (2026-12-14). Use over 2x or beach nights over 10. |
| `mainNotTile` | Useful, but 46.9% of answers: most are fine ("Wings & Wild" still has your wildlife tile). Use only when the first tile is missing from the plan's reasons. |

## 4. Reasons and surprises

- Reasons ("Why this trip: Wildlife ✓ · Beach ✓ · August is one of its best months") are clear and honest, and match the plan in 76 of 80 groups. The 4 misses (F7) show nothing about the lost tile.
- The "No ready trip yet for north / diving... We plan it with you on WhatsApp" line is good: honest, with a way out.
- Surprise: the family-named trips Little Explorers and Little Trackers always have a Hard Sigiriya climb (100%).
- Surprise: "Ride the Waves" (rafting, surf) for a retired couple who asked beach and history (G33).
- Surprise: the last-day drive of 5 h 30 to 7 h shows only as a line in Good to know, no warning, for slow travellers (G72) and a 70-year-old (G50).
- Good: noclimb/easy works (no hard day in all 28 groups that ticked it); Ramayana, train, surf chips are met when the trip has them; price Kotiya = page = Book in 80 of 80; "closest" and "set to your nights" lines are clear.
- Home vs planner (not my main job): 1,409 of 14,651 differ, mostly families (107 to 110 per family type) and slow (29).
