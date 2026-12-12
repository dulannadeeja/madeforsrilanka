# Agent 3: tourist panel, 50 tourist types

Run on 2026-12-10. Engine under review: pull request #96 (not merged), 7 tiles, up to 3 feelings, Honeymooners as a group. Report only: no code, trip, price or text changed.

I am an AI. "Best trip" below is my reading of our own trip data (`mockup-data.json`), not a real guide's view. A real guide must confirm it.

## 1. Score

| Question | Result |
| --- | --- |
| Planner (`/plan`, live data of 102 things) gave our best trip (strict) | **27 of 50** |
| Partly right (right idea, but cut, stretched or second-best) | 14 |
| Wrong trip | 9 |
| Planner, my answer sets written before the run (see section 3) | 38 of 50 (41 with only the 18 things) |
| Home "Plan your kind of trip": Best fit in my sets | 28 of 50 |
| Home: my best trip is one of the 3 cards | 40 of 50 |
| Home Best fit is the same trip as the planner | 18 of 50 |
| Would book (my judgement): Yes / Maybe / No | 27 / 18 / 5 |
| Real site, 14 tourists, 390 px and 1280 px | Same trip as my test run for 14 of 14 (planner and home). No page errors. No sideways scrolling. |

Strict rule used: "Yes" means the trip, its nights and its stops all suit the guest. A trip that is cut or stretched against what the guest ticked is "Partly".

**Top mistakes (details in section 6):**

1. A shorter trip loses its beach nights first, even when the guest ticked Beaches or Surf (9 tourists, worst: 4 nights cut to 1).
2. A short trip is stretched by up to 7 beach nights (T15, T34, T49 never asked for a beach; T42 and T47 did, but get 13 and 11 nights there).
3. "No hard climbs" and "fewer changes" cut a couple trip by 40%, so a couple in their 70s gets a family trip (T28, T45).
4. Summer trips are "great" in June but their elephant day (Minneriya) runs Jul-Oct only: closed for 5 tourists. The swap offered (Kaudulla) is best Oct-Dec.
5. 15 of the 84 new things have "best months" in text but the engine reads them as all year: 10 of 50 tourists got a top pick outside its best months.

## 2. Method and limits

| Item | What I did |
| --- | --- |
| Engine | PR #96 checkout. `matchTrips` (home) and `chooseTrip`, `alsoTrips`, `thingsFor`, `nightsDelta`, `planPrice` (planner). Throwaway test file, now deleted. Raw results: scratchpad `out/run18.json` and `out/run102.json`. |
| Two data sets | **18 things** (`EXP`, as the unit tests use) and **102 things** (18 + the 84 in `things-new.json`, with the add-ons from `trip-addons.json` on trip days, built as `seed.ts` does). Section 4 uses the 102 run, because that is the live site. |
| Planner answers | The answers a guest would give, `do: []`. Pace left empty unless the line says so. |
| Home answers | Tiles, group and the "When?" chip that holds the month (home has 4 chips, not 12 months). Home asks no nights. |
| Max feelings | Home allows 3 tiles in this engine (`WEIGHT` in `match.ts:60`). I used up to 3. |
| Real site | Built with webpack (`npx next build --webpack`; the default build refused the linked `node_modules`). Server on port 3124 (mine, stopped). 14 tourists, home by clicking the tiles, planner by saving the answers in the browser, at 1280 and 390 px. |
| Not checked | Whale-boat age limits, east-coast weather by month, Perahera dates, van size for 6, real hotel changes. No real guide checked the trips. |
| 18 vs 102 things | The planner trip changed for 8 tourists (T10, T11, T18, T31, T32, T34, T37, T49). The home Best fit changed for 14. So the 18-thing tests are **not enough** to judge the engine. |

## 3. The 50 tourist types

**Where the numbers come from.** I could not open the SLTDA PDFs (the host is blocked in this session). The facts below come from search results that quote the SLTDA reports. Anything I could not see is marked "not checked". The six groups (Friends, Couples, Honeymooners, Families, Slow and easy, Solo) follow the six home choices of our site. I found **no source** for how many guests are honeymooners, families or solo, so the spread over groups is by design, not by share.

| Source | What it says | Link |
| --- | --- | --- |
| S1 | 2025: 2,362,521 arrivals (+15.1%). India 531,511, more than double any other country. | https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf |
| S2 | Sep 2025 report: UK second with 161,893 Jan-Sep. Shares in Sep/Oct 2025: China 6.6%, Germany 5.9%, Australia 5.7% (Sep), France 3.2%. | https://www.sltda.gov.lk/storage/common_media/Monthly_Tourits_Arrivals_Report-September-2025-Final.pdf |
| S3 | Dec 2025 report: Russia second with 27,987 in December. | https://www.sltda.gov.lk/storage/common_media/Monthly_Tourits_Arrivals_Report-December-2025-Final.pdf |
| S4 | Press report on the SLTDA airport survey: India about 4 nights; UK and Germany 14-21 nights (original year not checked). Overall average about 10 nights. | https://www.dailymirror.lk/features/emerging-tourism-trends/185-21992 |
| S5 | Netherlands is in the top-10 lists of several 2025 monthly reports; I saw no share. | https://www.sltda.gov.lk/storage/common_media/Monthly_Tourits_Arrivals_Report-October-2025-Final.pdf |
| S6 | Jan 2025 was the busiest month (252,761). | https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-January-2025-Final.pdf |

Spread: UK 10, Germany 8, India 7, Netherlands 6, Australia 5, France 4, Russia 4, USA 2, China, Italy, Switzerland, Canada 1 each. Groups: Family 13, Couple 11, Solo 9, Friends 7, Slow 5, Honeymooners 5. Hotels: Simple 12, Boutique 29, Luxury 9. Nights 4 to 21. Every month 3 to 5 times.

| ID | Name | Home | Line (answers they give) | Source |
| --- | --- | --- | --- | --- |
| T01 | Margaret and Colin | UK | Couple, Jan, 14 nights, Boutique, Temples + Wildlife + Tea hills | S2 |
| T02 | Daan, Bram, Joost and Sven | Netherlands | Friends, Jan, 10 nights, Simple, Adventure + Beaches; 4 people; special: surf | S5 (share not checked) |
| T03 | Klaus and Ingrid | Germany | Slow and easy, Jan, 21 nights, Boutique, Tea hills + Local life + Beaches; 2 people; travel: fewer; special: vegan | S2, S4 |
| T04 | Priya and Arjun family | India | Family, Jan, 6 nights, Simple, Wildlife + Temples; 2 adults, 2 children (5-12) | S1, S4 |
| T05 | Olivia and Liam (honeymoon) | Australia | Honeymooners, Feb, 10 nights, Luxury, Beaches + Local life + Temples | S2 |
| T06 | Camille | France | Solo, Feb, 8 nights, Boutique, Temples + Tea hills + Local life | S2 |
| T07 | The Hartley family (2 teens) | UK | Family, Feb, 14 nights, Luxury, Wildlife + Adventure + Beaches; 2 adults, 2 children (teens) | S2 |
| T08 | Natalia and Dmitri | Russia | Couple, Feb, 9 nights, Simple, Beaches + Ayurveda | S3 |
| T09 | The Weber family (child aged 4) | Germany | Family, Mar, 10 nights, Boutique, Beaches + Wildlife; 2 adults, 1 children (under 5) | S2, S4 |
| T10 | Gary | UK | Solo, Mar, 7 nights, Simple, Wildlife | S2 |
| T11 | Femke and Thijs | Netherlands | Couple, Mar, 12 nights, Boutique, Adventure + Wildlife + Temples | S5 (share not checked) |
| T12 | Dorothy and Frank (70s) | USA | Slow and easy, Mar, 12 nights, Boutique, Temples + Tea hills + Local life; 2 people; travel: easy; special: stepfree | not checked |
| T13 | Ananya and Rohan (honeymoon) | India | Honeymooners, Apr, 6 nights, Boutique, Beaches + Local life | S1, S4 |
| T14 | The Nguyen-Clarke family (3 children) | Australia | Family, Apr, 7 nights, Boutique, Wildlife + Beaches; 2 adults, 3 children (5-12) | S2 |
| T15 | Three friends, Sarah, Jo and Mel | UK | Friends, Apr, 9 nights, Boutique, Tea hills + Local life + Temples; 3 people; special: train | S2 |
| T16 | Jürgen (bird watcher) | Germany | Solo, Apr, 10 nights, Boutique, Wildlife; special: birds | S2, S4 |
| T17 | Marloes and Pieter | Netherlands | Couple, May, 11 nights, Boutique, Temples + Wildlife + Adventure | S5 (share not checked) |
| T18 | Monique and Jean (60s) | France | Slow and easy, May, 8 nights, Boutique, Local life + Tea hills; 2 people; travel: fewer | S2 |
| T19 | The Sharma family (teen) | India | Family, May, 5 nights, Simple, Temples + Tea hills; 2 adults, 1 children (teens) | S1, S4 |
| T20 | Two German couples | Germany | Friends, Jun, 12 nights, Boutique, Beaches + Wildlife + Adventure; 4 people | S2, S4 |
| T21 | The Evans family (2 kids) | UK | Family, Jun, 14 nights, Boutique, Beaches + Wildlife; 2 adults, 2 children (5-12) | S2 |
| T22 | Elena and Pavel | Russia | Couple, Jun, 10 nights, Luxury, Beaches + Local life + Ayurveda; special: pool | S3 |
| T23 | Hannah and James | UK | Couple, Jul, 8 nights, Boutique, Temples + Wildlife + Local life | S2 |
| T24 | The de Vries family (2 teens) | Netherlands | Family, Jul, 10 nights, Boutique, Adventure + Wildlife + Temples; 2 adults, 2 children (teens) | S5 (share not checked) |
| T25 | Li Wei and Mei | China | Couple, Jul, 5 nights, Simple, Temples + Tea hills + Adventure | S2 |
| T26 | Rachel | Australia | Solo, Aug, 14 nights, Boutique, Temples + Adventure + Tea hills | S2 |
| T27 | Four friends from Delhi | India | Friends, Aug, 5 nights, Simple, Adventure + Beaches; 4 people | S1, S4 |
| T28 | Heinz and Gerda (slow) | Germany | Slow and easy, Aug, 14 nights, Boutique, Temples + Tea hills + Local life; 2 people; travel: noclimb, fewer | S2, S4 |
| T29 | Sophie and Antoine | France | Couple, Sep, 10 nights, Boutique, Temples + Wildlife + Local life | S2 |
| T30 | Ivan | Russia | Solo, Sep, 7 nights, Simple, Beaches + Adventure; special: snorkel | S3 |
| T31 | The Miller family (child aged 3) | USA | Family, Sep, 9 nights, Luxury, Wildlife + Beaches; 2 adults, 1 children (under 5) | not checked |
| T32 | Paul and Susan | UK | Couple, Oct, 10 nights, Boutique, Temples + Wildlife + Tea hills | S2 |
| T33 | Giulia and Marco (honeymoon) | Italy | Honeymooners, Oct, 8 nights, Luxury, Beaches + Local life | not checked |
| T34 | Ruben | Netherlands | Solo, Oct, 16 nights, Simple, Adventure + Local life + Temples | S5 (share not checked) |
| T35 | Wolfgang and Helga | Germany | Couple, Nov, 15 nights, Boutique, Tea hills + Temples + Wildlife | S2, S4 |
| T36 | The Keller family (children 9 and 15) | Switzerland | Family, Nov, 12 nights, Luxury, Wildlife + Temples + Tea hills; 2 adults, 2 children (mixed) | not checked |
| T37 | Three friends from Sydney | Australia | Friends, Nov, 7 nights, Boutique, Local life + Beaches + Temples; 3 people | S2 |
| T38 | Kavya and Nikhil (honeymoon) | India | Honeymooners, Nov, 5 nights, Luxury, Beaches + Tea hills | S1, S4 |
| T39 | The Taylor family (3 children) | UK | Family, Dec, 14 nights, Boutique, Beaches + Wildlife + Temples; 2 adults, 3 children (mixed) | S2 |
| T40 | Anke and Stefan | Germany | Couple, Dec, 14 nights, Luxury, Ayurveda + Beaches + Local life; special: pool | S2, S4 |
| T41 | The Petrov family (2 kids) | Russia | Family, Dec, 10 nights, Boutique, Beaches + Wildlife; 2 adults, 2 children (5-12) | S3 |
| T42 | Janet | Australia | Solo, Dec, 21 nights, Boutique, Temples + Tea hills + Beaches | S2 |
| T43 | Six friends from Mumbai | India | Friends, Dec, 6 nights, Simple, Adventure + Local life; 6 people | S1, S4 |
| T44 | Emily | Canada | Solo, Feb, 4 nights, Boutique, Tea hills + Temples; special: train | not checked |
| T45 | Arthur and Joan (70s) | UK | Slow and easy, Jun, 12 nights, Boutique, Temples + Tea hills + Local life; 2 people; travel: noclimb | S2 |
| T46 | Tom, Ben and Max (surfers) | Netherlands | Friends, Jul, 8 nights, Simple, Beaches + Adventure; 3 people; special: surf | S5 (share not checked) |
| T47 | The Fischer family (children 3 and 10) | Germany | Family, Aug, 21 nights, Boutique, Beaches + Wildlife + Local life; 2 adults, 2 children (mixed) | S2, S4 |
| T48 | The Reddy family (Ramayana) | India | Family, Oct, 7 nights, Simple, Temples; 2 adults, 1 children (5-12); special: ramayana | S1, S4 |
| T49 | Colin (bird watcher, retired) | UK | Solo, Nov, 18 nights, Boutique, Wildlife + Local life; special: birds | S2 |
| T50 | Chloe and Julien (honeymoon) | France | Honeymooners, Mar, 18 nights, Luxury, Beaches + Local life + Temples | S2 |

Planned "best" sets were written before the run (in the scratchpad `tourists.json`). The strict verdicts below were made after reading the results and the trip data.

## 4. Results and judgement, one by one

Columns: **Planner** = trip and nights added (+) or taken off (-). **Home** = Best fit card (its other cards in the raw file). **Best?** Y = yes, P = partly, N = no.

| ID | Planner trip (nights, change) | Hotel changes | Month fit | Home Best fit | Best? | Best trip if not | Things to do offered | Anything wrong | Book |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T01 | full-island (14, 0) | 7 in 14 n | great | the-classic | Y | - | Horton Plains, Dambulla (both fine in Jan). Kaudulla (best Oct-Dec) is also listed. | 5 of 14 nights at Mirissa, but beaches not ticked. 7 hotel changes. | Yes |
| T02 | surf-chill (10, 0) | 5 in 10 n | great | surf-chill | Y | - | Surf, Ella Rock, whales: all good for January. | None found. Rafting day is Hard (fine for 4 men). | Yes |
| T03 | grand-island (21, 0) | 9 in 21 n | great | slow-gentle | P | Gentle Island (12 n) + beach nights, or same trip with fewer stops | Tea plucking, Batticaloa lagoon (east coast in Jan: weather not checked). | 9 hotel changes in 21 nights for "slow and easy". The "fewer" rule passes at exactly half one-night stops. Sigiriya Hard climb stays (they did not tick "no hard climbs"). | Maybe |
| T04 | wildlife-whales (5, +1) | 3 in 6 n | great | family-island | N | First Love (7 n) but it cannot be cut to 6 n | Dambulla, Pidurangala. Fine. | Sigiriya to Yala is 7 h 40 by road (shown on the live page) with two children; our own limit is 6 h driving. Only one temple stop for a "Temples" family. | Maybe |
| T05 | honeymoon (9, +1) | 4 in 10 n | great | honeymoon | Y | - | Dambulla, Pidurangala. OK. | Sigiriya Hard climb on day 2 of a honeymoon. 1 extra night goes to Galle (good). | Yes |
| T06 | the-classic (7, +1) | 5 in 8 n | great | the-classic | Y | - | Tea factory, Nine Arches. Good for Feb. | None. Price USD 2,045 for one person (the page says "Travelling alone"). | Yes |
| T07 | full-island (14, 0) | 7 in 14 n | great | family-island | Y | Little Explorers (12 n) is the other good option | Pasikudah water sports is the first pick (east coast; Feb weather not checked). Horton Plains OK. | 7 hotel changes in 14 nights (family with teens: acceptable). | Yes |
| T08 | culture-calm (12, -3) | 5 in 9 n | great | ayurveda-retreat | P | Heal & Restore at 9 nights (not allowed: too long to cut) | Whales, Weligama surf: fine in Feb. | Culture & Calm cut by 3 nights: Mirissa 3 to 1 for a guest who ticked Beaches. 5 hotel changes in 9 nights for a wellness guest. | Maybe |
| T09 | wildlife-whales (5, +5) | 3 in 10 n | great | wildlife-whales | P | Little Explorers (cannot be cut to 10 n) | Kaudulla (best Oct-Dec) is the first pick in March. Bundala OK. | Leopards & Whales + 5 beach nights: 4 days of touring, then 6 nights at Mirissa. 7 h 40 drive Sigiriya to Yala with a 4-year-old. | Maybe |
| T10 | the-classic (7, 0) | 5 in 7 n | great | wildlife-whales | P | Leopards & Whales (5 n + 2) | Udawalawe, Bundala: good. | Only Wildlife ticked, but gets First Love (1 safari). Leopards & Whales is only the 2nd card ("also"). Home puts it first. | Yes |
| T11 | full-island (14, -2) | 7 in 12 n | great | full-island | Y | - | Pidurangala, Adam's Peak (season Dec-May: OK in March). | 7 hotel changes in 12 nights. Mirissa cut 5 to 3 (good: no beach asked). | Yes |
| T12 | slow-gentle (12, 0) | 4 in 12 n | great | slow-gentle | Y | - | Easy things only (tea plucking, Nine Arches): right for age 70s. | None. "Step-free room" is only a note, the trip does not change. | Yes |
| T13 | beach-romance (4, +2) | 2 in 6 n | great | honeymoon | Y | - | Whales (March is the last month), snorkelling. | Only 5 things to add: a thin list. 2 extra nights go to Mirissa (good). | Yes |
| T14 | wildlife-whales (5, +2) | 3 in 7 n | great | wildlife-whales | P | First Love (7 n) | Kaudulla (best Oct-Dec) first pick in April. | Whales boat and a 7 h 40 drive with three children aged 5-12. First Love is only "also". | Maybe |
| T15 | tea-hills-trains (4, +5) | 3 in 9 n | great | the-classic | N | First Love (7 n) + 2 nights | Tea plucking, Nine Arches: good. | Misty Hills is a 4-night trip: 5 extra nights at Galle for three friends who did not ask for a beach. Friends are not in its "who for". | Maybe |
| T16 | wildlife-birds (10, 0) | 3 in 10 n | great | wildlife-whales | Y | - | Sinharaja, Bundala: good for April. | None. Home shows Leopards & Whales first (home has no "Birds" chip). | Yes |
| T17 | deep-dive (10, +1) | 7 in 11 n | ok | full-island | Y | - | Horton Plains (best Jan-Mar) and Sinharaja (best Dec-Apr) listed in May. | Heart of the Island has 2 south-west coast nights in May (rain note shown). | Maybe |
| T18 | ramayana-trail (7, +1) | 4 in 8 n | ok | slow-gentle | P | Gentle Island cut to 8 n (was chosen with the 18 things) | Tea factory, Nine Arches: good. | A Ramayana pilgrim trip for a French couple who did not ask for it. Ends on the south coast in May. | Maybe |
| T19 | green-season-east (8, -3) | 2 in 5 n | ok | the-classic | N | No good 5-night family trip exists | Aukana, Dambulla: good. | Sunrise Coast cut to 5 n: Sigiriya 2, Trincomalee 1, Kandy 2. No hill country, but Tea hills was ticked. Minneriya is closed in May (our data: Jul-Oct). Misty Hills (4 n) is not for families. | No |
| T20 | summer-island (12, 0) | 4 in 12 n | great | summer-island | Y | - | Pigeon Island snorkel, Trinco whales (May-Sep): good. | Minneriya (included) is closed in June in our data; swap shown is Kaudulla (best Oct-Dec). | Yes |
| T21 | summer-family (14, 0) | 5 in 14 n | great | summer-family | Y | - | Pigeon Island, Kaudulla (best Oct-Dec). | Same Minneriya problem in June. | Yes |
| T22 | summer-island (12, -2) | 4 in 10 n | great | summer-island | P | Heal & Restore (excluded in May-Sep by rule) | Nilaveli, Pigeon Island, hot springs: good for June east coast. | Ayurveda ticked but the trip has only add-ons. Beach cut 4 to 2. Minneriya closed. | Maybe |
| T23 | green-season-east (8, 0) | 2 in 8 n | great | summer-island | Y | - | Hot springs, Dambulla. Perahera trip is shown as "also". | None found. Perahera dates not checked. | Yes |
| T24 | green-season-east (8, +2) | 2 in 10 n | great | summer-family | Y | - | Pidurangala, Polonnaruwa: good. | Sigiriya Hard climb with teens is fine. | Yes |
| T25 | tea-hills-trains (4, +1) | 3 in 5 n | great | summer-island | P | Night of a Thousand Drums (6 n, Kandy, July) | Horton Plains and Ella Rock are first picks in July (best Jan-Mar). | The extra night goes to Galle in the July monsoon (our beach rule: south Oct-Apr). | Maybe |
| T26 | summer-island (12, +2) | 4 in 14 n | great | summer-island | Y | - | Pidurangala, Polonnaruwa: good. | None. Price for one: USD 3,490. | Yes |
| T27 | green-season-east (8, -3) | 2 in 5 n | great | summer-island | P | No 5-night friends trip in August | Pigeon Island, Pidurangala: good. | 5 nights: Trincomalee cut from 3 to 1 for two friends who ticked Beaches. | Maybe |
| T28 | summer-family (14, 0) | 5 in 14 n | great | ramayana-trail | N | Sunrise Coast & Ancient Kings (couple trip), Sigiriya as a rest day | Aukana, hot springs: easy things (good). | A family trip (Elephants & Sandcastles) for a couple in their 70s. The "no hard climbs" -40% hides the couple trip. | No |
| T29 | summer-island (12, -2) | 4 in 10 n | great | summer-island | Y | - | Hot springs, Dambulla: good. | None found. | Yes |
| T30 | summer-island (12, -5) | 4 in 7 n | great | summer-island | N | A Week on the Sunrise Coast (8 n, -1) | Pigeon Island snorkel is only an add-on ("Not on this trip: Snorkelling"). | 12 nights cut to 7: Sigiriya 3 to 1, Trincomalee 4 to 1. A beach guest gets 1 beach night. | No |
| T31 | green-season-east (8, +1) | 2 in 9 n | great | summer-family | Y | - | Pigeon Island, Kaudulla (best Oct-Dec). | Hard Sigiriya climb with a 3-year-old. | Yes |
| T32 | summer-island (12, -2) | 4 in 10 n | ok | wildlife-birds | N | Heart of the Island (10 n) | Aukana, Horton Plains (best Jan-Mar). | 2 nights at Trincomalee in October. Our own rule says east beach is Apr-Sep. Home gives Wings & Wild (birds) as Best fit. | Maybe |
| T33 | honeymoon (9, -1) | 4 in 8 n | ok | honeymoon | Y | - | Tea factory, Kandy dance show. | Oct is an "OK" month (rain note shown). | Yes |
| T34 | summer-island (12, +4) | 4 in 16 n | ok | surf-chill | N | Two Weeks in Paradise (14 n) + 2 | Pidurangala, Polonnaruwa: good. | Summer trip stretched by 4: 8 nights at Trincomalee in October, outside the east beach season. | No |
| T35 | full-island (14, +1) | 7 in 15 n | ok | the-classic | Y | - | Horton Plains (best Jan-Mar) first pick in November. | None big. | Yes |
| T36 | family-island (12, 0) | 6 in 12 n | ok | summer-family | Y | - | Aukana, Ritigala, Horton Plains (best Jan-Mar). | Hard Sigiriya with a 9 and a 15 year old: fine. | Yes |
| T37 | surf-chill (10, -3) | 5 in 7 n | great | surf-chill | P | First Love (7 n) | Kataragama, Nine Arches: fine. | Ride the Waves cut 3 nights: Mirissa 4 to 1 for friends who ticked Beaches. 5 changes in 7 nights. | Maybe |
| T38 | beach-romance (4, +1) | 2 in 5 n | ok | honeymoon | Y | - | Whales, snorkel. Sinharaja (best Dec-Apr) listed. | South season is only starting (Oct-Nov): "OK" month. | Yes |
| T39 | christmas (12, +2) | 5 in 14 n | great | family-island | Y | - | Whales (Dec): good. Dambulla: good. | 7 hotel changes with 3 children (family rule only counts under 12 as "fewer"). | Yes |
| T40 | ayurveda-retreat (14, 0) | 2 in 14 n | great | ayurveda-retreat | Y | - | Unawatuna jungle beach, stilt fishermen: good. | None. Pool is a note only. | Yes |
| T41 | christmas (12, -2) | 5 in 10 n | great | wildlife-whales | Y | - | Whales, Kaudulla (best Oct-Dec). | Mirissa cut 5 to 3 for a beach family. Still fine. | Yes |
| T42 | full-island (14, +7) | 7 in 21 n | great | full-island | P | The Long Way Round (21 n) | Dambulla, Pidurangala: good. | Two Weeks in Paradise + 7: 13 of 21 nights on the south coast for a guest who wants temples and tea. Solo is not in Long Way Round "who for". | Maybe |
| T43 | the-classic (7, -1) | 5 in 6 n | great | surf-chill | Y | - | Pidurangala, tea, Kandy show: good. | Six people in one trip: the car size (van) is not checked. | Yes |
| T44 | tea-hills-trains (4, 0) | 3 in 4 n | great | the-classic | Y | - | Adam's Peak, Horton Plains, train: good for Feb. | None. Kandy stopover is not chosen (2 n). | Yes |
| T45 | summer-family (14, -2) | 5 in 12 n | great | ramayana-trail | N | Sunrise Coast & Ancient Kings, Sigiriya as a rest day | Aukana, hot springs: easy. | Family trip for a couple in their 70s. Minneriya closed in June. Trincomalee cut from 4 to 2. | No |
| T46 | surf-chill (10, -2) | 5 in 8 n | ok | summer-island | P | Ride the Waves on its May-Oct Arugam Bay route | Rafting, Ella Rock (best Jan-Mar). | Planner scores and shortens the Nov-Apr south-coast route (Mirissa 4 to 2). The surf trip has a May-Oct Arugam Bay route. | Maybe |
| T47 | summer-family (14, +7) | 5 in 21 n | great | summer-family | P | Elephants & Sandcastles 14 n + part at a second place | Pigeon Island, Kaudulla (best Oct-Dec). | Stretched by 7: 11 nights in one Trincomalee stay. | Maybe |
| T48 | ramayana-trail (7, 0) | 4 in 7 n | ok | green-season-east | Y | - | Right: Ramayana trail. Things list is Kandy-centred (no Ramayana things). | October is an "OK" month. | Yes |
| T49 | full-island (14, +4) | 7 in 18 n | ok | surf-chill | N | Wings & Wild 10 n + 8 nights, or a bird trip made longer | Kaudulla, Wasgamuwa (best May-Sep) first picks in November. | Birds ticked, but gets Two Weeks in Paradise ("Not on this trip: Birds"). The bird trip is 8 nights away (rule is 5). | Maybe |
| T50 | grand-island (21, -3) | 9 in 18 n | great | honeymoon | P | Honeymoon Bliss + beach nights | Kataragama, Anuradhapura. | Honeymoon trip is only used within 5 nights. Gets Long Way Round: 9 hotel changes in 18 nights. | Maybe |

## 5. Real site check (14 tourists)

T03, T04, T05, T08, T09, T19, T25, T28, T30, T34, T37, T40, T45, T49. For each: home at 1280 and 390 px (tiles, group, season), then `/plan` at 1280 and 390 px.

| Check | Result |
| --- | --- |
| Planner trip on the real site equals my 102-thing run | 14 of 14 (title, nights, "Set to your N nights", hotel changes, price) |
| Home Best fit, Shorter and Longer cards equal my run | 14 of 14 |
| Page errors in console | none |
| Sideways scrolling at 390 px or 1280 px | none |
| Screenshots | scratchpad `pw/shots/` (T30 plan at 390 px read by eye: readable, "Not on this trip: Snorkelling" shown with the add-on right below) |
| Live-page facts that confirm findings | T04 and T09: "Longest drive: Sigiriya to Yala, about 7 h 40". T30: "5 fewer rest nights", "4 hotel changes in 7 nights". T49: "Not on this trip: Birds". T19: "3 fewer rest nights", Trincomalee 3 days. |

## 6. Findings

| # | Finding | Proof | How bad | What to do |
| --- | --- | --- | --- | --- |
| 1 | Shortening a trip takes **beach nights first**, even when the guest ticked Beaches or Surf. 9 tourists lose beach nights (T08, T22, T27, T30, T33, T37, T41, T46, T50). T30: Trincomalee 4 to 1 and Sigiriya 3 to 1. T37: Mirissa 4 to 1. | `match.ts:168-172` (paceOf), used by `planner.ts:239-244` (nightsDelta) and the price; the stays are in my run files | Must fix | When Beaches or Surf is ticked, take nights from other stops first. Or refuse a cut of more than 2 nights. |
| 2 | A short trip is **stretched by up to 7 nights** at the last beach stop, with no beach ticked: T15 (+5), T34 (+4), T49 (+4). Also T42 (+7, 13 south-coast nights of 21) and T47 (+7 = 11 nights in one hotel). | `planner.ts:177` (window up to +14 nights), `planner.ts:178` (only 5% per night, floor 50%), `planner.ts:239-244`, `days.ts:64` | Must fix | Charge more per night added when no beach tile is ticked. Cap one stay (for example 6 nights). Prefer the longer trip that already fits (Two Weeks, Long Way Round). |
| 3 | "No hard climbs" and "fewer changes" cut a trip by 40% each. A couple trip with Sigiriya (Hard) loses, so slow couples in their 70s get **a family trip** (T28, T45). A slow guest on a families-only trip gets x0.5, not 0. | `match.ts:105` (cm), `match.ts:90` (wf), `planner.ts:158-162`. The trip page already turns a Hard day into a rest day (`nc=1`, `AGENTS.md` planner paragraph). | Must fix | Do not cut a trip for a Hard day when the rest-day swap exists. Give "slow" x0 for families-only trips, as families get x0 for non-family trips. |
| 4 | Summer trips are "great" in June, but **Minneriya** (included) runs Jul-Oct only. Closed for T19 (May), T20, T21, T22, T45 (June). The swap offered is Kaudulla, best Oct-Dec. | `mockup-data.json` `FT.S` great = Jun-Sep; `xsea.json` minneriya = Jul-Oct; `planner.ts:247` (SWAPS); `things-new.json` kaudulla bestMonths | Must fix | Make the S season Jul-Sep for trips that include Minneriya, or swap in June to a thing that runs in June (hurulu, best Feb-Jun). |
| 5 | 15 of 84 new things have **best months in text** (`bestMonths`) but `months` is empty, so the engine treats them as all year. 10 of 50 tourists got a Kotiya "good" pick out of its best months; 26 had one in their top 6. Examples: Horton Plains and Ella Rock (Jan-Mar) offered in July; Kaudulla (Oct-Dec) in March and April; Wasgamuwa (May-Sep) in November. | `things-new.json` (15 things, see list in scratchpad), `planner.ts:251` (isOff), `planner.ts:254-260`, `match.ts:102-104` | Should fix | Fill `months` from `bestMonths` where the thing is poor out of season, or sort best-month things first. |
| 6 | Beach nights go to the **wrong coast** when the trip type is not "S": T25 gets +1 night at Galle in July; summer trips stretched in October (T32, T34) get east-coast nights outside the engine's own east season (Apr-Sep). | `plan.ts:119`, `data/planner.ts:38` (east only if seasonType S), `match.ts:62-65` (inSeason), `FT.S` ok months include Oct | Should fix | Choose the coast for added nights from the guest's month, not from the trip type. Treat Oct as "bad" for the east. |
| 7 | **Fixed trips only within 5 nights.** An 18-night honeymoon gets Long Way Round with 9 hotel changes (T50). An 18-night bird watcher gets Two Weeks in Paradise (T49). | `planner.ts:190-191` (honeymoon +-5), `planner.ts:221` (specials +-5) | Should fix | Let Honeymoon Bliss and Wings & Wild stretch by beach nights like other trips. Show the bird trip first for a "Birds" tick. |
| 8 | **Families with children and long drives.** Leopards & Whales (Sigiriya to Yala 7 h 40) is chosen for T04, T09, T14. No family trip of 5-6 nights with hills exists (T19), because Misty Hills is not for families. | Live page text; `day-load.ts:8` (6 h driving limit); `mockup-data.json` `TG` for tea-hills-trains and wildlife-whales | Should fix (for Agent 2: trip data) | Add a short family trip or let Misty Hills list families. Check the 7 h 40 day. |
| 9 | **Home "Best fit" does not know nights or the month.** It equals the planner trip for only 18 of 50. Home slow price is "for 1" while Slow couples are two. | `match.ts:112-125`; `PlanKind.tsx:50` (GROUP_PRICE slow = one) | Should fix | Show "for 2" for the Slow couple; say on the card that nights are set in the planner. |
| 10 | **Surf trip scored on the wrong route in May-Oct.** The match and the shortening use the first route (Nov-Apr south coast). The trip also has a May-Oct Arugam Bay route. | `data/match.ts:17` (first of main, w, s), `plan.ts:119` (variant s exists on the trip page) | Nice | Score the route that fits the month. |
| 11 | **Solo guests and "who for".** Long Way Round (21 nights) is not for solo, so T42 gets Two Weeks + 7 nights (13 beach nights). | `match.ts:90` (x0.5), `mockup-data.json` `TG` | Nice | Add solo to Long Way Round if Dulan agrees (question 3). |
| 12 | Slow guests with "Fewer hotel changes" ticked still get 9 changes in 21 nights (T03), because the rule only fires above half one-night stops. | `match.ts:162` (tooFast: ones*2 > stops) | Nice | Use "half or more", or count changes per night. |

## 7. What is already strong

| Strength | Proof |
| --- | --- |
| Honeymooners get Honeymoon Bliss, Barefoot South Coast or Summer Honeymoon, and only they do (T05, T13, T33, T38) | `match.ts:40`, `fixedBest` `match.ts:46`; all 4 are right |
| Ayurveda guests with 14 nights get Heal & Restore in both home and planner (T40) | `match.ts:46-47`, `planner.ts:189` |
| "OK" months show a rain note on the plan | live page "October: good, with some showers" (T34), "May: good, with some showers" (T19) |
| Slow guests get easy things only (T12, T28, T45) | `planner.ts:198-201` (addOk) |
| Ramayana tick finds the Ramayana trip within 5 nights (T48) | `planner.ts:219-221` |
| Short, dated trips are found: Tea hills by train (T44), Christmas (T39, T41), Perahera shown for July (T23) | run files |
| Home and planner share one engine and stay in step with the real site (14 of 14) | section 5 |
| No page errors, no sideways scrolling, price per person always shown | section 5 |

## 8. Open questions for Dulan

| # | Question | My recommended answer |
| --- | --- | --- |
| 1 | When a trip must be cut and the guest ticked Beaches, may we keep the beach nights and cut the hills? | Yes. Cut other stops first (finding 1). |
| 2 | What is the longest stay at one hotel we sell as an add-on (finding 2)? | 6 nights. Above that, suggest a longer trip. |
| 3 | May solo guests be listed for The Long Way Round and Two Weeks in Paradise? | Yes for Long Way Round, because solo guests book 21 nights too. |
| 4 | Is Minneriya open in June? Is the S season Jun-Sep right? | Ask a real guide. Our data says Minneriya runs Jul-Oct. |
| 5 | Should a guest who ticks Ayurveda in May-Sep still see Heal & Restore, with a "sea is rough" note? | Yes. The trip data already says treatments run all year (`FT.Y`). |

## 9. Sources

SLTDA and press links are in section 3 (S1 to S6, found by search on 2026-12-10; not opened, the host is blocked here). Our files: `app/src/db/seed/mockup-data.json`, `things-new.json`, `trip-addons.json`, `xsea.json`, `roads.json`; `app/src/lib/match.ts`, `planner.ts`, `trips/day-load.ts`, `trips/plan.ts`, `data/match.ts`, `data/planner.ts`, `components/home/PlanKind.tsx`. Earlier work: `research/user-eval/report.md` (80 AI guests, 2026-12-06): strict pass 12 of 50 typical guests (24%); main problems were too many hotel changes, Sigiriya climb, no tile for surf/birds/Ramayana, odd night counts. **Agree:** hotel changes (T03, T50 still 9), odd nights (cuts and stretches, findings 1-2), season slips (findings 4, 6). **Changed since:** a pace question, "Anything special?" chips, Ayurveda and Honeymooners as choices (2026-12-06 to 12-10). Surf, birds, Ramayana now work for T02, T16, T46, T48. Not directly comparable: that run used 80 invented guests and the old engine; this panel is 50 guests from arrival countries and months.
