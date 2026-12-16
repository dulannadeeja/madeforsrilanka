# Flags, Step 2 (full Kotiya test, 2026-12-16)

A flag is a question, not a fault. Made by `app/scripts/kotiya-full.mjs` from the saved answers; no AI.

Counts are answers with the flag. Layer A: every group type × tiles × month × 3–35 nights. B: the pairwise set. B2: every thing ticked alone (ticked answers only). Home vs planner: one answer per group type × tiles × month.

| Flag | What it asks | Layer A | B | B2 |
| --- | --- | ---: | ---: | ---: |
| `notListed` | The trip is not listed for the group (trips.who_for; honeymooners count as couples) | 71,488 | 155 | 1,261 |
| `familyTrip` | A family-named trip for a group that is not a family | 0 | 0 | 0 |
| `okMonth` | The month is only "OK" for the trip, while a trip with the first tile as main feeling, listed for the group and "great" that month exists | 15,690 | 35 | 561 |
| `mainNotTile` | The trip's main feeling is not one of the guest's tiles | 226,926 | 501 | 5,846 |
| `stretched` | The nights are stretched a lot (more than 1.5 × the trip's own nights) | 158,500 | 184 | 872 |
| `cut` | The nights are cut a lot (under 0.7 × the trip's own nights) | 15,457 | 65 | 409 |
| `manyOneNight` | Slow travellers or young families (a child under 12): more than half the stops are 1 night (the planner's own `tooFast` line) | 25,927 | 117 | 1,634 |
| `hardDay` | Slow travellers or young families: a Hard day is still in the plan | 167,128 | 110 | 4,542 |
| `longDay` | A long day (over 10 h, or over 6 h of driving) that is not an airport day, on the trip page's plan from Kotiya's link | 0 | 8 | 476 |
| `homeDiff` | Home and the planner disagree: same group, tiles and month; the planner at the home Best fit's own nights gives another trip | 1,409 of 14,651 (home vs planner) | 0 | 0 |
| `rare` | A trip is almost never shown (under 1% of a group type's Layer A answers, while it is listed for that group) | 48 trip × group type pairs | 0 | 0 |
| `often` | A trip is shown far too often (over 30% of a group type's Layer A answers) | 18 trip × group type pairs | 0 | 0 |

## `notListed`

The trip is not listed for the group (trips.who_for; honeymooners count as couples).

Layer A: 71,488 answers. By group type: friends-2 12,107, friends-4 12,107, friends-6 12,107, friends-8 12,107, solo 9,332, slow-1 3,379, slow-2 3,379, slow-5 3,379, slow-8 3,379, couple 175, honeymoon 37.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `couple|hist|Jun|4 => culture-temples|main|4|5|set|2|0|0|0|6.8|1095|notListed`
- `honeymoon|hist|Sep|4 => culture-temples|main|4|5|set|2|0|0|0|6.8|1155|notListed`
- `solo|wild|Jun|25 => winter-sun|s|25|28|set|6|0|0|0|9.2|6065|notListed,mainNotTile`
- `couple|hist|Jun|5 => culture-temples|main|5|5|set|2|0|0|0|6.8|1335|notListed`
- `couple|hist+wild|Sep|4 => culture-temples|main|4|5|set|2|0|0|0|6.8|1095|notListed`

Layer B (155):

- `couple|hist+adv|Mar|5|easy|Boutique|ramayana|stepfree => culture-temples|main|5|5|set|2|0|0|0|6.8|1335|notListed|1335|-|-|ramayana|-|culture-temples|culture-temples`
- `solo|beach|Jun|28|noclimb+easy|Simple|north|vegan => winter-sun|s|28|28|set|6|0|0|0|9.2|5110|notListed|5110|-|-|-|north|winter-sun|winter-sun`
- `friends-2|hist|Oct|21|fewer|Boutique|been|vegan => grand-island|main+swap|21|21|set|8|0|1|0|9.2|5540|notListed|5540|-|-|-|-|grand-island|grand-island`
- `friends-4|wild|Mar|28|fewer+easy|Boutique|surf|stepfree => winter-sun|main|28|28|set|5|0|0|0|9.2|11705|notListed,mainNotTile|11705|-|surf|-|-|winter-sun|winter-sun`
- `friends-6|tea|Jun|10|easy|Simple|snorkel|vegan => slow-gentle|s|10|12|set|5|2|0|0|9.8|4195|notListed|4195|-|snorkel|-|-|slow-gentle|slow-gentle`

Layer B2 (1,261):

- `aukana|solo|hist|none|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed`
- `aukana|solo|hist|Feb|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed`
- `aukana|solo|hist|Apr|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed`
- `aukana|solo|hist|Jun|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed,okMonth:full-island+culture-temples`
- `aukana|solo|hist|Aug|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed,okMonth:full-island+culture-temples+ramayana-trail+kandy-perahera+kandy-stopover`

## `familyTrip`

A family-named trip for a group that is not a family.

Layer A: 0 answers. By group type: -.

## `okMonth`

The month is only "OK" for the trip, while a trip with the first tile as main feeling, listed for the group and "great" that month exists.

Layer A: 15,690 answers. By group type: solo 1,402, slow-1 1,292, slow-2 1,292, slow-5 1,292, slow-8 1,292, couple 895, honeymoon 779, friends-2 504, friends-4 504, friends-6 504, friends-8 504, family-u5-1+1 453, family-u5-2+2 453, family-u5-4+3 453, family-5-12-1+1 453, family-5-12-2+2 453, family-5-12-4+3 453, family-mix-1+1 453, family-mix-2+2 453, family-mix-4+3 453, family-teen-1+1 451, family-teen-2+2 451, family-teen-4+3 451.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `couple|hist|Jun|3 => kandy-stopover|main|3|2|set|1|0|0|0|4.5|760|okMonth:full-island+grand-island`
- `honeymoon|beach|Jun|3 => kandy-stopover|main|3|2|set|1|0|0|0|4.5|820|okMonth:green-season-east+winter-sun+summer-island,mainNotTile`
- `solo|beach|Sep|5 => surf-chill|s|5|10|set|4|3|0|0|7.6|1245|okMonth:summer-island,cut`
- `friends-2|beach+tea|Jun|3 => kandy-stopover|main|3|2|set|1|0|0|0|4.5|760|okMonth:green-season-east+summer-island,mainNotTile`
- `friends-4|wild+beach|Jan|21 => christmas|main|21|12|set|7|1|1|0|7.8|9170|okMonth:wildlife-whales+wildlife-birds,stretched`

Layer B (35):

- `couple|beach+wild|May|7|fewer+noclimb+easy|Boutique|birds|- => green-season-east|main|7|8|set|3|1|0|0|6.8|1845|okMonth:winter-sun|1845|-|-|birds|-|green-season-east|green-season-east`
- `honeymoon|beach+ayur|Nov|28|noclimb|Boutique|diving|- => winter-sun|main|28|28|set|5|0|0|0|9.2|7725|okMonth:surf-chill|7725|-|-|-|diving|winter-sun|winter-sun`
- `solo|wild|Nov|5|fewer+noclimb+easy|Boutique|ramayana|- => wildlife-whales|main|5|5|set|4|3|0|0|8.2|1505|okMonth:wildlife-birds|1505|-|-|ramayana|-|wildlife-whales|wildlife-whales`
- `friends-4|beach+wild|Apr|14|fewer+noclimb|Simple|surf|- => summer-island|main|14|12|set|5|1|0|0|7.0|4405|okMonth:surf-chill|4405|-|-|surf|-|summer-island|summer-island`
- `friends-8|wild+beach|Nov|7|fewer+noclimb+easy|Luxury|surf|pool => wildlife-whales|main|7|5|set|4|2|0|0|8.2|10200|okMonth:wildlife-birds|10200|-|surf|-|-|wildlife-whales|wildlife-whales`

Layer B2 (561):

- `aukana|couple|hist|Jun|10 => ticked|deep-dive|main|10|set|-|0|9.3|2780|2780|okMonth:full-island+grand-island`
- `aukana|couple|hist|Aug|10 => ticked|deep-dive|main|10|set|-|0|9.3|2780|2780|okMonth:full-island+ramayana-trail+kandy-perahera+kandy-stopover+grand-island`
- `aukana|solo|hist|Jun|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed,okMonth:full-island+culture-temples`
- `aukana|solo|hist|Aug|10 => ticked|deep-dive|main|10|set|-|0|9.3|2660|2660|notListed,okMonth:full-island+culture-temples+ramayana-trail+kandy-perahera+kandy-stopover`
- `aukana|solo|hist|Oct|10 => ticked|deep-dive|main+swap|10|set|-|0|9.3|2670|2670|notListed,okMonth:culture-temples`

## `mainNotTile`

The trip's main feeling is not one of the guest's tiles.

Layer A: 226,926 answers. By group type: family-teen-1+1 11,792, family-teen-2+2 11,792, family-teen-4+3 11,792, family-u5-1+1 11,772, family-u5-2+2 11,772, family-u5-4+3 11,772, family-5-12-1+1 11,772, family-5-12-2+2 11,772, family-5-12-4+3 11,772, family-mix-1+1 11,772, family-mix-2+2 11,772, family-mix-4+3 11,772, honeymoon 11,467, friends-2 7,430, friends-4 7,430, friends-6 7,430, friends-8 7,430, slow-1 7,418, slow-2 7,418, slow-5 7,418, slow-8 7,418, couple 7,387, solo 7,356.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `couple|wild|none|3 => beach-romance|main|3|4|set|2|1|0|0|1.0|740|mainNotTile`
- `couple|wild|none|4 => beach-romance|main|4|4|set|2|0|0|0|1.0|985|mainNotTile`
- `couple|wild|none|25 => grand-island|main|25|21|set|8|0|1|0|9.2|6490|mainNotTile`
- `couple|wild|none|26 => grand-island|main|26|21|set|8|0|1|0|9.2|6735|mainNotTile`
- `couple|wild|none|27 => winter-sun|main|27|28|set|5|0|0|0|9.2|6590|mainNotTile`

Layer B (501):

- `couple|adv|Aug|7|noclimb+easy|Luxury|north|stepfree => ramayana-trail|main|7|7|set|5|3|0|0|7.7|2660|mainNotTile|2660|-|-|-|north|ramayana-trail|ramayana-trail`
- `honeymoon|beach|Feb|7|noclimb|Luxury|ramayana|- => honeymoon|main|7|9|set|5|3|0|0|9.7|2840|mainNotTile|2840|2840|ramayana|-|-|honeymoon|honeymoon`
- `solo|adv|none|21|noclimb|Boutique|-|pool => full-island|main|21|14|set|8|3|0|0|7.8|5255|mainNotTile|5255|-|-|-|-|full-island|full-island`
- `friends-2|adv|Nov|28|fewer+easy|Luxury|diving|- => full-island|main|28|14|set|9|3|0|0|7.8|10675|mainNotTile,stretched|10675|-|-|-|diving|full-island|full-island`
- `friends-4|wild|Mar|28|fewer+easy|Boutique|surf|stepfree => winter-sun|main|28|28|set|5|0|0|0|9.2|11705|notListed,mainNotTile|11705|-|surf|-|-|winter-sun|winter-sun`

Layer B2 (5,846):

- `adams|couple|adv|Feb|7 => ticked|ramayana-trail|main|7|set|-|0|9.8|1770|1770|mainNotTile`
- `adams|couple|adv|Apr|7 => ticked|ramayana-trail|main|7|set|-|0|9.8|1770|1770|mainNotTile`
- `adams|couple|adv|Oct|7 => ticked|ramayana-trail|main|7|set|-|0|9.8|1770|1770|mainNotTile`
- `adams|couple|adv|Oct|14 => ticked|full-island|main+swap|14|set|-|0|9.1|3775|3775|mainNotTile`
- `adams|couple|adv|Dec|7 => ticked|the-classic|main|7|set|-|0|9.1|1995|1995|mainNotTile`

## `stretched`

The nights are stretched a lot (more than 1.5 × the trip's own nights).

Layer A: 158,500 answers. By group type: family-u5-1+1 10,291, family-u5-2+2 10,291, family-u5-4+3 10,291, family-5-12-1+1 10,291, family-5-12-2+2 10,291, family-5-12-4+3 10,291, family-mix-1+1 10,291, family-mix-2+2 10,291, family-mix-4+3 10,291, family-teen-1+1 9,757, family-teen-2+2 9,757, family-teen-4+3 9,757, friends-2 4,550, friends-4 4,550, friends-6 4,550, friends-8 4,550, solo 4,457, honeymoon 2,589, couple 2,360, slow-1 2,251, slow-2 2,251, slow-5 2,251, slow-8 2,251.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `couple|wild|none|16 => wildlife-birds|main|16|10|set|4|0|0|0|8.2|4425|stretched`
- `honeymoon|wild|Mar|14 => honeymoon|main|14|9|set|5|1|1|0|9.7|3705|mainNotTile,stretched`
- `solo|wild|Jun|14 => giants-at-the-water|main|14|9|set|4|0|1|0|9.2|3670|stretched`
- `couple|wild|none|17 => wildlife-birds|main|17|10|set|4|0|0|0|8.2|4665|stretched`
- `couple|wild|none|18 => wildlife-birds|main|18|10|set|4|0|0|0|8.2|4905|stretched`

Layer B (184):

- `couple|beach+ayur|Dec|7|easy|Simple|snorkel|pool => beach-romance|main|7|4|set|2|0|0|0|5.0|1695|stretched|1695|-|snorkel|-|-|beach-romance|beach-romance`
- `honeymoon|wild|none|21|-|Simple|been|pool => christmas|main|21|12|set|7|1|1|0|7.8|4155|stretched|4155|-|-|-|-|christmas|christmas`
- `solo|loc|May|14|easy|Boutique|been|- => ramayana-trail|main|14|7|set|5|1|0|0|7.7|3425|mainNotTile,stretched|3425|-|-|-|-|ramayana-trail|ramayana-trail`
- `friends-2|adv|Nov|28|fewer+easy|Luxury|diving|- => full-island|main|28|14|set|9|3|0|0|7.8|10675|mainNotTile,stretched|10675|-|-|-|diving|full-island|full-island`
- `friends-4|tea|Oct|21|fewer|Luxury|been|vegan => slow-gentle|main|21|12|set|4|0|0|0|9.2|14265|notListed,stretched|14265|-|-|-|-|slow-gentle|slow-gentle`

Layer B2 (872):

- `adams|honeymoon|adv|Jan|14 => ticked|honeymoon|main|14|set|-|0|9.1|3605|3605|mainNotTile,stretched`
- `adams|honeymoon|adv|Mar|14 => ticked|honeymoon|main|14|set|-|0|9.1|3605|3605|mainNotTile,stretched`
- `adams|honeymoon|adv|Nov|14 => ticked|honeymoon|main|14|set|-|0|9.1|3605|3605|mainNotTile,stretched`
- `aukana|family-u5-1+1|hist|Jul|10 => ticked|kandy-perahera|main|10|set|-|0|8.7|2640|2640|stretched`
- `aukana|family-u5-2+2|hist|Aug|10 => ticked|kandy-perahera|main|10|set|-|0|8.7|4520|4520|stretched`

## `cut`

The nights are cut a lot (under 0.7 × the trip's own nights).

Layer A: 15,457 answers. By group type: family-teen-1+1 956, family-teen-2+2 956, family-teen-4+3 956, family-u5-1+1 767, family-u5-2+2 767, family-u5-4+3 767, family-5-12-1+1 767, family-5-12-2+2 767, family-5-12-4+3 767, family-mix-1+1 767, family-mix-2+2 767, family-mix-4+3 767, slow-1 734, slow-2 734, slow-5 734, slow-8 734, honeymoon 602, couple 459, solo 361, friends-2 332, friends-4 332, friends-6 332, friends-8 332.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `couple|adv|Dec|4 => hills-sea-breeze|main|4|6|set|3|2|0|0|9.2|1030|mainNotTile,cut`
- `honeymoon|beach|Jun|5 => summer-honeymoon|main|5|10|set|3|1|1|0|6.2|1415|mainNotTile,cut`
- `solo|wild|Jun|5 => surf-chill|s|5|10|set|4|3|0|0|7.6|1245|mainNotTile,cut`
- `friends-2|wild|Sep|5 => green-season-east|main|5|8|set|3|2|1|0|6.8|1450|mainNotTile,cut`
- `friends-4|adv|Aug|5 => green-season-east|main|5|8|set|3|2|1|0|6.8|2475|mainNotTile,cut`

Layer B (65):

- `couple|wild+beach|Jul|5|-|Boutique|snorkel|vegan => green-season-east|main|5|8|set|3|2|1|0|6.8|1565|cut|1565|-|snorkel|-|-|green-season-east|green-season-east`
- `honeymoon|wild+adv|May|5|easy|Boutique|surf|- => summer-honeymoon|main|5|10|set|3|1|0|0|5.5|1465|mainNotTile,cut|1465|-|-|surf|-|summer-honeymoon|summer-honeymoon`
- `solo|beach+loc|May|5|easy|Simple|-|stepfree => surf-chill|s|5|10|set|4|3|0|0|7.6|945|cut|945|-|-|-|-|surf-chill|surf-chill`
- `friends-4|beach+adv|May|5|noclimb+easy|Boutique|north|pool => surf-chill|s|5|10|set|4|3|0|0|7.6|2215|cut|2215|-|-|-|north|surf-chill|surf-chill`
- `friends-6|beach|Aug|5|-|Boutique|train|stepfree => green-season-east|main|5|8|set|3|2|1|0|6.8|3285|cut|3285|-|-|train|-|green-season-east|green-season-east`

Layer B2 (409):

- `adams|solo|adv|none|7 => ticked|summer-island|main|7|set|-|0|9.1|1880|1880|mainNotTile,cut`
- `adams|solo|adv|Jun|7 => ticked|summer-island|main|7|set|-|0|9.1|1880|1880|mainNotTile,cut`
- `adams|solo|adv|Aug|7 => ticked|summer-island|main|7|set|-|0|9.1|1880|1880|mainNotTile,cut`
- `coconut-tree-hill|slow-1|beach|Jan|14 => ticked|winter-sun|main|14|set|-|0|9.2|3430|3430|cut`
- `coconut-tree-hill|slow-1|beach|Mar|14 => ticked|winter-sun|main|14|set|-|0|9.2|3430|3430|cut`

## `manyOneNight`

Slow travellers or young families (a child under 12): more than half the stops are 1 night (the planner's own `tooFast` line).

Layer A: 25,927 answers. By group type: family-u5-1+1 2,635, family-u5-2+2 2,635, family-u5-4+3 2,635, family-5-12-1+1 2,635, family-5-12-2+2 2,635, family-5-12-4+3 2,635, family-mix-1+1 2,635, family-mix-2+2 2,635, family-mix-4+3 2,635, slow-1 553, slow-2 553, slow-5 553, slow-8 553.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `slow-1|wild|May|5 => wildlife-whales|main|5|5|set|4|3|0|0|8.2|1505|notListed,manyOneNight`
- `slow-2|wild|Aug|6 => giants-at-the-water|main|6|9|set|4|3|1|0|9.2|1880|notListed,cut,manyOneNight,hardDay`
- `slow-5|wild|Nov|5 => wildlife-whales|main|5|5|set|4|3|0|0|8.2|3730|notListed,manyOneNight`
- `slow-8|beach|Jan|8 => surf-chill|main|8|10|set|5|3|0|0|7.8|6265|notListed,manyOneNight`
- `family-u5-1+1|wild|Jan|3 => wildlife-whales|main|5|5|closest|4|3|0|0|8.2|1505|manyOneNight`

Layer B (117):

- `slow-1|beach+wild|Aug|5|noclimb+easy|Simple|snorkel|- => surf-chill|s|5|10|set|4|3|0|0|7.6|945|notListed,okMonth:winter-sun,cut,manyOneNight|945|-|-|snorkel|-|surf-chill|surf-chill`
- `slow-2|wild|Jan|5|fewer|Simple|north|stepfree => wildlife-whales|main|5|5|set|4|3|0|0|8.2|1385|notListed,manyOneNight|1385|-|-|-|north|wildlife-whales|wildlife-whales`
- `slow-5|wild|Dec|5|fewer+noclimb+easy|Simple|been|pool => wildlife-whales|main|5|5|set|4|3|0|0|8.2|2830|notListed,manyOneNight|2830|-|-|-|-|wildlife-whales|wildlife-whales`
- `slow-8|wild+hist|May|7|easy|Simple|ramayana|pool => the-classic|main|7|7|set|6|5|0|0|7.8|3885|notListed,manyOneNight|3885|-|ramayana|-|-|the-classic|the-classic`
- `family-u5-1+1|beach|Dec|5|noclimb+easy|Luxury|north|pool => wildlife-whales|main|5|5|set|4|3|0|0|8.2|2155|mainNotTile,manyOneNight|2155|2155|-|-|north|wildlife-whales|wildlife-whales`

Layer B2 (1,634):

- `adams|family-u5-1+1|adv|Jan|14 => ticked|family-island|main|14|set|-|0|9.1|3630|3630|mainNotTile,manyOneNight,hardDay`
- `adams|family-u5-1+1|adv|Mar|14 => ticked|family-island|main|14|set|-|0|9.1|3630|3630|mainNotTile,manyOneNight,hardDay`
- `adams|family-u5-1+1|adv|Nov|14 => ticked|family-island|main|14|set|-|0|9.1|3630|3630|mainNotTile,manyOneNight,hardDay`
- `adams|family-u5-2+2|adv|Feb|14 => ticked|family-island|main|14|set|-|0|9.1|6205|6205|mainNotTile,manyOneNight,hardDay`
- `adams|family-u5-2+2|adv|Dec|14 => ticked|family-island|main|14|set|-|0|9.1|6205|6205|mainNotTile,manyOneNight,hardDay`

## `hardDay`

Slow travellers or young families: a Hard day is still in the plan.

Layer A: 167,128 answers. By group type: family-u5-1+1 15,508, family-u5-2+2 15,508, family-u5-4+3 15,508, family-5-12-1+1 15,508, family-5-12-2+2 15,508, family-5-12-4+3 15,508, family-mix-1+1 15,508, family-mix-2+2 15,508, family-mix-4+3 15,508, slow-1 6,889, slow-2 6,889, slow-5 6,889, slow-8 6,889.

Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):

- `slow-1|beach|Aug|5 => green-season-east|main|5|8|set|3|2|1|0|6.8|1370|notListed,cut,manyOneNight,hardDay`
- `slow-1|beach|Aug|6 => green-season-east|main|6|8|set|3|1|1|0|6.8|1610|notListed,hardDay`
- `slow-1|beach|Aug|7 => green-season-east|main|7|8|set|3|1|1|0|6.8|1850|notListed,hardDay`
- `slow-1|beach|Aug|8 => green-season-east|main|8|8|set|3|0|1|0|6.8|2095|notListed,hardDay`
- `slow-1|beach|Aug|9 => green-season-east|main|9|8|set|3|0|1|0|6.8|2335|notListed,hardDay`

Layer B (110):

- `slow-1|adv|May|14|fewer|Luxury|-|pool => rapids-peaks-mist|s|14|10|set|4|0|1|0|8.0|5285|notListed,hardDay|5285|-|-|-|-|rapids-peaks-mist|rapids-peaks-mist`
- `slow-2|adv|Mar|14|-|Boutique|train|stepfree => rapids-peaks-mist|main|14|10|set|4|0|1|0|8.0|3470|notListed,hardDay|3470|-|-|train|-|rapids-peaks-mist|rapids-peaks-mist`
- `slow-5|beach+adv|Jul|5|fewer|Boutique|-|stepfree => green-season-east|main|5|8|set|3|2|1|0|6.8|3205|notListed,cut,manyOneNight,hardDay|3205|-|-|-|-|green-season-east|green-season-east`
- `slow-8|hist|Sep|14|fewer|Luxury|train|stepfree => kings-temples-tea|main|14|12|set|5|0|1|0|9.6|18365|okMonth:culture-temples+kandy-stopover+grand-island,hardDay|18365|-|train|-|-|kings-temples-tea|kings-temples-tea`
- `family-u5-1+1|beach+adv|Apr|28|fewer|Luxury|north|stepfree => full-island|main|28|14|set|9|3|1|0|7.8|10635|mainNotTile,stretched,hardDay|10635|-|-|-|north|full-island|full-island`

Layer B2 (4,542):

- `adams|slow-1|adv|Oct|10 => ticked|deep-dive|main+swap|10|set|-|0|9.2|2680|2680|mainNotTile,hardDay`
- `adams|slow-2|adv|Nov|10 => ticked|deep-dive|main|10|set|-|0|9.2|2790|2790|mainNotTile,hardDay`
- `adams|slow-5|adv|Oct|10 => ticked|deep-dive|main+swap|10|set|-|0|9.2|6245|6245|mainNotTile,hardDay`
- `adams|slow-8|adv|Nov|10 => ticked|deep-dive|main|10|set|-|0|9.2|8345|8345|mainNotTile,hardDay`
- `adams|family-u5-1+1|adv|Jan|14 => ticked|family-island|main|14|set|-|0|9.1|3630|3630|mainNotTile,manyOneNight,hardDay`

## `longDay`

A long day (over 10 h, or over 6 h of driving) that is not an airport day, on the trip page's plan from Kotiya's link.

Layer A: 0 answers. By group type: -.

Layer B (8):

- `friends-2|beach|Mar|10|easy|Simple|birds|pool => surf-chill|main|10|10|set|5|2|0|1|12.6|2085|longDay|2085|-|birds|-|-|surf-chill|surf-chill`
- `family-u5-1+1|adv+ayur|Mar|5|fewer+noclimb|Simple|snorkel|pool => wildlife-whales|main|5|5|set|4|3|0|1|13.5|1435|mainNotTile,manyOneNight,longDay|1435|-|snorkel|-|-|wildlife-whales|wildlife-whales`
- `family-u5-2+2|wild+hist|Mar|10|-|Boutique|birds|stepfree => family-island|main|10|12|set|7|5|1|1|12.6|4620|manyOneNight,hardDay,longDay|4620|-|birds|-|-|family-island|family-island`
- `family-5-12-1+1|ayur|Jan|5|noclimb|Simple|snorkel|stepfree => wildlife-whales|main|5|5|set|4|3|0|1|13.5|1535|mainNotTile,manyOneNight,longDay|1535|-|snorkel|-|-|wildlife-whales|wildlife-whales`
- `family-5-12-2+2|tea+wild|none|5|fewer|Luxury|birds|pool => the-classic|main|6|7|closest|6|6|1|1|12.6|4540|mainNotTile,manyOneNight,hardDay,longDay|4540|4540|birds|-|-|the-classic|the-classic`

Layer B2 (476):

- `adams-peak|couple|adv|Jan|7 => ticked|ramayana-trail|main|7|set|-|1|11.4|1750|1750|mainNotTile,longDay`
- `adams-peak|couple|adv|Mar|7 => ticked|ramayana-trail|main|7|set|-|1|11.4|1750|1750|mainNotTile,longDay`
- `adams-peak|couple|adv|May|7 => ticked|ramayana-trail|main|7|set|-|1|11.4|1750|1750|mainNotTile,longDay`
- `adams-peak|solo|adv|Jan|7 => ticked|ramayana-trail|main|7|set|-|1|11.4|1735|1735|mainNotTile,longDay`
- `adams-peak|solo|adv|Mar|7 => ticked|ramayana-trail|main|7|set|-|1|11.4|1735|1735|mainNotTile,longDay`

## `homeDiff`

Home and the planner disagree: same group, tiles and month; the planner at the home Best fit's own nights gives another trip.

1,409 of 14,651 answers. Full list: `home-vs-planner.md`.

Examples (`group type|tiles|month => home Best fit@its nights | planner: trip,nights`):

- `slow-1|wild+hist|none => wildlife-birds@10 | giants-at-the-water,10 | diff`
- `slow-2|wild+hist|none => wildlife-birds@10 | giants-at-the-water,10 | diff`
- `slow-5|wild+hist|none => wildlife-birds@10 | giants-at-the-water,10 | diff`
- `slow-8|wild+hist|none => wildlife-birds@10 | giants-at-the-water,10 | diff`
- `family-u5-1+1|beach|Jan => christmas@12 | ramayana-trail,12 | diff`

## `rare`

A trip is almost never shown (under 1% of a group type's Layer A answers, while it is listed for that group).

48 trip × group type pairs. Count = Layer A answers of that group type with the trip, of all its answers.

| Group type | Trip | Answers | Share |
| --- | --- | ---: | ---: |
| couple | Honeymoon Bliss (`honeymoon`) | 0 | 0.0% |
| couple | Elephants & Sandcastles (`summer-family`) | 0 | 0.0% |
| couple | Honeymoon on the Sunrise Coast (`summer-honeymoon`) | 0 | 0.0% |
| couple | Night of a Thousand Drums (`kandy-perahera`) | 75 | 0.4% |
| couple | Kings, Temples & Tea (`kings-temples-tea`) | 123 | 0.6% |
| couple | Christmas by the Indian Ocean (`christmas`) | 137 | 0.7% |
| couple | In the Footsteps of Sita (`ramayana-trail`) | 192 | 0.9% |
| family-teen-1+1 | Christmas by the Indian Ocean (`christmas`) | 73 | 0.3% |
| family-teen-1+1 | Night of a Thousand Drums (`kandy-perahera`) | 196 | 0.9% |
| family-teen-2+2 | Christmas by the Indian Ocean (`christmas`) | 73 | 0.3% |
| family-teen-2+2 | Night of a Thousand Drums (`kandy-perahera`) | 196 | 0.9% |
| family-teen-4+3 | Christmas by the Indian Ocean (`christmas`) | 73 | 0.3% |
| family-teen-4+3 | Night of a Thousand Drums (`kandy-perahera`) | 196 | 0.9% |
| friends-2 | Night of a Thousand Drums (`kandy-perahera`) | 81 | 0.4% |
| friends-2 | Christmas by the Indian Ocean (`christmas`) | 147 | 0.7% |
| friends-4 | Night of a Thousand Drums (`kandy-perahera`) | 81 | 0.4% |
| friends-4 | Christmas by the Indian Ocean (`christmas`) | 147 | 0.7% |
| friends-6 | Night of a Thousand Drums (`kandy-perahera`) | 81 | 0.4% |
| friends-6 | Christmas by the Indian Ocean (`christmas`) | 147 | 0.7% |
| friends-8 | Night of a Thousand Drums (`kandy-perahera`) | 81 | 0.4% |
| friends-8 | Christmas by the Indian Ocean (`christmas`) | 147 | 0.7% |
| honeymoon | First Love (`the-classic`) | 0 | 0.0% |
| honeymoon | Leopards & Whales (`wildlife-whales`) | 0 | 0.0% |
| honeymoon | A Week on the Sunrise Coast (`green-season-east`) | 0 | 0.0% |
| honeymoon | In the Footsteps of Sita (`ramayana-trail`) | 0 | 0.0% |
| honeymoon | Night of a Thousand Drums (`kandy-perahera`) | 0 | 0.0% |
| honeymoon | Elephants & Sandcastles (`summer-family`) | 0 | 0.0% |
| honeymoon | Heart of the Island (`deep-dive`) | 7 | 0.03% |
| honeymoon | Kings, Temples & Tea (`kings-temples-tea`) | 13 | 0.06% |
| honeymoon | Giants at the Water (`giants-at-the-water`) | 100 | 0.5% |
| honeymoon | Christmas by the Indian Ocean (`christmas`) | 106 | 0.5% |
| honeymoon | 48 Hours in the Hill Capital (`kandy-stopover`) | 123 | 0.6% |
| honeymoon | Misty Hills & Sea Breeze (`hills-sea-breeze`) | 125 | 0.6% |
| honeymoon | Ride the Waves (`surf-chill`) | 186 | 0.9% |
| slow-1 | Elephants & Sandcastles (`summer-family`) | 0 | 0.0% |
| slow-1 | Night of a Thousand Drums (`kandy-perahera`) | 185 | 0.9% |
| slow-1 | 48 Hours in the Hill Capital (`kandy-stopover`) | 203 | 1.0% |
| slow-2 | Elephants & Sandcastles (`summer-family`) | 0 | 0.0% |
| slow-2 | Night of a Thousand Drums (`kandy-perahera`) | 185 | 0.9% |
| slow-2 | 48 Hours in the Hill Capital (`kandy-stopover`) | 203 | 1.0% |
| slow-5 | Elephants & Sandcastles (`summer-family`) | 0 | 0.0% |
| slow-5 | Night of a Thousand Drums (`kandy-perahera`) | 185 | 0.9% |
| slow-5 | 48 Hours in the Hill Capital (`kandy-stopover`) | 203 | 1.0% |
| slow-8 | Elephants & Sandcastles (`summer-family`) | 0 | 0.0% |
| slow-8 | Night of a Thousand Drums (`kandy-perahera`) | 185 | 0.9% |
| slow-8 | 48 Hours in the Hill Capital (`kandy-stopover`) | 203 | 1.0% |
| solo | Night of a Thousand Drums (`kandy-perahera`) | 76 | 0.4% |
| solo | 48 Hours in the Hill Capital (`kandy-stopover`) | 200 | 1.0% |

## `often`

A trip is shown far too often (over 30% of a group type's Layer A answers).

18 trip × group type pairs. Count = Layer A answers of that group type with the trip, of all its answers.

| Group type | Trip | Answers | Share |
| --- | --- | ---: | ---: |
| couple | A Month in the Sun (`winter-sun`) | 6,636 | 31.6% |
| family-5-12-1+1 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-5-12-2+2 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-5-12-4+3 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-mix-1+1 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-mix-2+2 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-mix-4+3 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-teen-1+1 | Two Weeks in Paradise (`full-island`) | 9,353 | 44.5% |
| family-teen-2+2 | Two Weeks in Paradise (`full-island`) | 9,353 | 44.5% |
| family-teen-4+3 | Two Weeks in Paradise (`full-island`) | 9,353 | 44.5% |
| family-u5-1+1 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-u5-2+2 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| family-u5-4+3 | Two Weeks in Paradise (`full-island`) | 8,980 | 42.7% |
| honeymoon | A Month in the Sun (`winter-sun`) | 6,713 | 31.9% |
| slow-1 | A Month in the Sun (`winter-sun`) | 6,999 | 33.3% |
| slow-2 | A Month in the Sun (`winter-sun`) | 6,999 | 33.3% |
| slow-5 | A Month in the Sun (`winter-sun`) | 6,999 | 33.3% |
| slow-8 | A Month in the Sun (`winter-sun`) | 6,999 | 33.3% |

