# Expert agent report: groups, trip length, variety

Data: 9,099 answers. Counts are from zcat answers.txt.gz | grep -c. "Slot" = Best / Shorter / Longer. "-" = empty slot. Solo and friends never get a family-named trip (0 answers). Good.

| Rank | Answer | Trips shown | What is wrong | Count | Better trip |
| --- | --- | --- | --- | --- | --- |
| A | `wild\|-\|dec-mar` | wildlife-birds, wildlife-whales, family-island | No-group guests get family-named trips (Little Explorers). `wild\|solo\|dec-mar` gets full-island for the same. | 829 of 1,299 no-group answers; 204 as Best, 442 as Longer | full-island, the-classic |
| A | `tea\|slow\|jun-sep` | tea-hills-trains, -, summer-family | Slow travellers get family-named Elephants & Sandcastles (14 nights). | 422 of 1,300 slow answers have a family-named trip; 232 as Longer | slow-gentle (tea, slow, great Jun-Sep) |
| A | `hist\|slow\|dec-mar` | culture-temples, kandy-stopover, winter-sun | Every history-first slow answer gets a 28-night beach month or a family trip as Longer. | 185 of 185 | deep-dive (11n, hist, slow) or grand-island (21n) |
| A | `hist\|families\|dec-mar` | the-classic, -, little-trackers | Families get an empty slot. | 504 of 1,300 family answers (39%) | Show a real trip, or say why only 2 |
| B | `wild\|slow\|-` | summer-family, slow-gentle, winter-sun | Family trip as Best for slow. | 118 as Best | slow-gentle or culture-temples |
| B | `wild\|couples\|jun-sep` | summer-family, summer-island, winter-sun | Couples get a family-named Best. Friends and solo get giants-at-the-water here. | 56 as Best; 128 any slot | giants-at-the-water (listed for couples) |
| B | `loc+ayur+adv\|honeymoon\|oct-nov` | honeymoon, the-classic, deep-dive | Shorter is only 2 nights shorter (9n vs 7n). Barefoot South Coast (4n) is almost never used. | 1,101 of 1,300 honeymoon answers | beach-romance (4n) |
| B | `wild+ayur\|honeymoon\|dec-mar` etc. | honeymoon, wildlife-whales, winter-sun | Honeymooners get a 28-night Longer. | 277 | gentle/slow trip |
| B | `beach\|couples\|jun-sep` | summer-island, rapids-peaks-mist, full-island | Shorter is rafting, only 2 nights shorter. Beach 8n trip skipped. | 51 | green-season-east |
| B | `tea\|couples\|jun-sep` | tea-hills-trains, -, summer-island | No Shorter. Longer is a beach trip, not tea. | 222 | slow-gentle, hills-sea-breeze (OK) |
| B | `adv\|slow\|-` | rapids-peaks-mist, kandy-perahera, summer-family | Rafting as Best for slow travellers; family trip as Longer. | 106 rapids as Best for slow | none fits; show a calmer trip |
| C | `ayur\|couples\|-` style (`ayur+loc+adv\|couples\|oct-nov`) | ayurveda-retreat, culture-calm, winter-sun | Shorter is 12n vs 14n. | 599 | slow-coast-healing (7n) |

## Variety
- full-island (14n) is in 3,569 of 9,099 answers (39%). the-classic is in 2,406; winter-sun (28n) in 2,160.
- Almost never shown: beach-romance 26, deep-dive 82, kings-temples-tea 99. These fit slow and couples best.
- Longer = 28 nights in 1,754 answers. 886 of them have wild, hist, tea, loc or adv first (not beach or Ayurveda).
- kandy-stopover (2 nights) is a Shorter in 413 answers. Travel knowledge, low confidence: long-haul guests rarely want 2 nights.

## Good
- Honeymoon Bliss is Best for honeymooners 892 times. Shorter is always shorter and Longer always longer when all 3 slots are filled.
