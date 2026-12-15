# Guests panel: do the tiles match what we asked for?

Answers checked: about 60 exact lines for each of the 3 guests (couple, solo 60s, family). Counts come from answers.txt.gz.

## What works
- First tile drives Best fit. Couple `beach` gives Ride the Waves, `wild` gives Wings & Wild, and the Best fit matches the feeling each time.
- Tile 2 sometimes helps. `beach+wild|couples|dec-mar` swaps the Shorter trip to Leopards & Whales.
- Tile order matters, as it should. `wild|beach` and `beach|wild` give different Best fits.

## Faults
| Rank | Answer | Trips shown | What is wrong | Count | Better trip |
|---|---|---|---|---|---|
| A | `beach|families|dec-mar` | christmas, ramayana-trail, full-island | Family in Feb or Mar gets a Christmas trip (great only in Dec, OK in Jan). A beach family gets a wildlife trip. | 115 (all families, dec-mar, first tile adv/beach/ayur/loc/tea) | family-island |
| A | `hist|slow|dec-mar` | culture-temples, kandy-stopover, winter-sun | Older guest wanting calm culture gets a 28-night beach trip as Longer. Jun-Sep gives the family-named Elephants & Sandcastles. | 185 (127 winter-sun, 58 summer-family). deep-dive shown 0 times. | deep-dive, kings-temples-tea, grand-island |
| A | `tea|slow|jun-sep` | tea-hills-trains, -, summer-family | Tea lover gets a family wildlife trip as Longer. slow-gentle (tea, slow, great Jun-Sep) is shown once. hills-sea-breeze is never shown in any Jun-Sep answer. | 111 (tea first, slow/solo/couples, Jun-Sep). Longer is a family trip 26 times, a beach trip 84 times. | slow-gentle, hills-sea-breeze |
| B | `tea|solo|oct-nov` | tea-hills-trains, -, surf-chill | A calm solo guest gets a surf trip as Longer. | 74 of 111 (same group) | hills-sea-breeze, slow-gentle |
| B | `hist+tea|solo|dec-mar` | the-classic, culture-temples, full-island | Tile "tea" changes nothing. Kings, Temples & Tea is never shown for hist+tea or tea+hist. | 0 of 30 (slow/solo/couples, all seasons) | kings-temples-tea |
| B | `wild|couples|jun-sep` | summer-family, summer-island, winter-sun | Couple gets a family-named Best fit. Giants at the Water (wild, couples, great Jul-Sep) is missing. Longer is a 28-night beach trip. | 30 of 37 (wild first, couples, Jun-Sep). Giants shown only 7 times, and only when ayur is a tile. | giants-at-the-water |
| B | `beach|couples|dec-mar` | surf-chill, beach-romance, slow-gentle | Couple who loves beaches gets a surf trip first. Barefoot South Coast is never Best. Longer is a tea trip. | 28 of 37 (beach first, couples, dec-mar) | beach-romance |
| B | `beach|couples|jun-sep` | summer-island, rapids-peaks-mist, full-island | Shorter is a rafting adventure, not a beach trip. | 5 couples, 51 with all "who" answers | green-season-east |
| C | `wild+beach|couples|dec-mar` | wildlife-birds, wildlife-whales, full-island | Tile 2 is ignored. The line is the same as `wild|couples|dec-mar`. | 556 of 1,470 two-tile answers equal the one-tile answer. A third tile changes nothing in 4,529 of 7,350. | n/a |
| C | `wild+beach|families|jun-sep` | summer-family, big-kids-island, - | Asked for beach, got an adventure trip. green-season-east (beach, families, great Jun-Sep) is not shown. | 6 | green-season-east |
| C | `wild|families|oct-nov` | wildlife-whales, -, little-trackers | Whales trip shown for Oct-Nov. Catalog lists only Nov as OK. Little Trackers (family, great Oct-Nov) is Longer, not Best. | 37 as Best, 116 as Shorter | little-trackers |
| C | `wild|families|dec-mar` | wildlife-whales, -, christmas | An empty slot ("-") shows. | 1,352 answers (15%). 504 are families, 391 slow. | n/a |

## Guide-knowledge notes
- Whales: south coast season is roughly Nov-Apr. I am fairly sure. Oct is the weak month.
- Everything else comes from catalog.md.
