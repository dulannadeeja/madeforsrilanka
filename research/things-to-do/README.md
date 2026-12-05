# Things to do in Sri Lanka: research (2026-12-05)

**Research only.** These are not our prices, and nothing here is on the website. The owner checks which ones SNS can really run, and at what price. Then a separate step adds the chosen ones to the site and the trips (Dulan, 2026-12-05).

## Why

The trip match engine (home "Plan your kind of trip") scores trips by the things to do on their days and the feeling tags on those things. We had only 18 things to do, with few tags (only 2 had "beach"). This list has **102**, each with tags.

## Dulan's decisions (2026-12-05)

| Question | Decision |
| --- | --- |
| Photos | Links for reference only. Not for the website. |
| Prices | Two numbers: the foreigner entry ticket, and the usual tour price (low, typical, high). |
| Places | Whole island, our route stops first. |
| Use | Research file; the owner checks. The site changes later, in its own step. |

## How it was made

1. 5 research experts, one per region, with one brief (`raw/BRIEF.md`). Every number needs a page they opened; if not found, it stays empty.
2. The 4 things found twice were merged (Madu River, Lunuganga, spice garden, ayurveda).
3. 2 checkers: one for entry tickets, one for tour prices from pages that open.
4. All prices turned into USD at one rate: **1 USD = LKR 332.11**, 1 EUR = USD 1.0828, 1 AUD = USD 0.6584 (x-rates.com, 2026-12-05; the Central Bank site was blocked: **check this against a bank rate**).

**Limits, please read:**
- Big booking sites (GetYourGuide, Viator, TripAdvisor, Klook) and the official sites (Central Cultural Fund, Wildlife Department, Central Bank) blocked our tools. So ticket prices come from travel pages that copy the official lists, not from the official pages.
- "Typical" tour price = the middle of the per-person prices from pages we opened. Many have only 1 price. Some pages don't say per person or per jeep: these say "unit unclear".
- National park tickets: pages mix the base ticket (about USD 25) with the all-in price (about USD 42–45: service charge, VAT, vehicle fee). Jeep hire is extra.
- Drive times, popularity and many best months are missing (no source found).
- `research_tour` in the JSON is the first pass; many of those numbers came from search summaries, not opened pages. Use `tour` (checked) first.

## Summary

| | Count |
| --- | --- |
| Things to do | 102 (18 are on our site now) |
| Entry ticket found (USD) | 43 (16 where sources differ) |
| No gate ticket (an activity) / free | 35 / 4 |
| Tour price found | 68 (25 with 2+ prices, 43 with 1 only) |
| Not sold as a tour (free sights, beaches, trains, festivals) | 27 |
| Tour price not found | 7 |
| Ethics flag (owner decides) | 23 |

| Tile ("What calls you?") | Things to do | Tag on more things |
| --- | --- | --- |
| Wildlife | 24 | 28 things tagged `wild` |
| Beaches | 12 | 15 things tagged `beach` |
| Temples and kings | 17 | 23 things tagged `hist` |
| Tea hills | 10 | 31 things tagged `calm` |
| Adventure | 20 | 31 things tagged `adv` |
| Local life | 19 | 29 things tagged `loc` |

## Questions for the owner

1. **Our own Elpitiya things** (River tubing near Elpitiya, Sri Lankan village cooking class, Village homestay near Elpitiya, Hidden waterfalls by 4x4 near Elpitiya) have no outside price: they are ours. The owner gives their prices.
2. **Which of the 102 can SNS run?** Mark each: yes / with a partner / no.
3. **Ethics** (23 flagged, e.g. elephant ride, Pinnawala, turtle hatcheries, crowded whale boats): keep, keep with a rule, or drop.
4. **Park tickets:** confirm the 2026 Wildlife Department fees (base + service charge + VAT + vehicle) from the gate or the office.
5. **The exchange rate** (LKR 332.11): check against a bank rate.

## Files

| File | What |
| --- | --- |
| `things-to-do.json` | All 102, every field, every source link (`ticket`, `tour`, `tour_listings`, `photo_refs`) |
| `raw/` | The 5 regional files, the 2 checker files and the brief, as the experts wrote them |

## The list

### Cultural triangle (16)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 1 | Watch sunrise facing the palace rock | Pidurangala Rock sunrise hike | sigiriya | Adventure | USD 3 | USD 40 (25–140) | 3 prices |  |
| 2 | Hike through a hidden forest monastery | Ritigala forest monastery walk | sigiriya | Adventure | USD 6 | USD 115 (115–115) | 1 price only |  |
| 3 | Float over the jungle at sunrise | Sigiriya hot air balloon ride | sigiriya | Adventure | No gate ticket | USD 208 (165–250) | 2 prices |  |
| 4 | Climb a mountain of pink quartz | Jathika Namal Uyana rose quartz mountain | sigiriya | Adventure | USD 6 ⚠ sources differ | USD 56 (56–56) ⚠ unit unclear | 1 price only |  |
| 5 | Climb the palace on a rock | Sigiriya Lion Rock fortress climb | sigiriya | Temples and kings | USD 35 | USD 140 (140–140) | 2 prices | On our site now |
| 6 | Dambulla cave temple | Dambulla Royal Cave Temple | sigiriya | Temples and kings | USD 9 | USD 44 (22–65) | 2 prices | On our site now |
| 7 | Old city ruins by bike | Polonnaruwa ancient city cycling tour | polonnaruwa | Temples and kings | USD 30 | USD 90 (85–95) | 2 prices | On our site now |
| 8 | Wander a sacred ancient city | Anuradhapura sacred city tour | anuradhapura | Temples and kings | USD 30 | USD 52 (52–52) | 1 price only |  |
| 9 | Climb steps to where Buddhism began | Mihintale sacred mountain sunrise or sunset | anuradhapura | Temples and kings | USD 3 | USD 52 (52–52) | 1 price only |  |
| 10 | See a giant Buddha carved in stone | Aukana Buddha statue | anuradhapura | Temples and kings | USD 3 | USD 150 (150–150) | 1 price only |  |
| 11 | Ride a bullock cart to a village lunch | Sigiriya/Habarana village tour with catamaran and lunch | sigiriya | Local life | No gate ticket | USD 30 (30–30) | 1 price only | ⚠ Ethics: Bullock cart rides use working animals; owner can decide. |
| 12 | Watch a hundred elephants gather | Minneriya National Park elephant jeep safari | sigiriya | Wildlife | USD 25 | USD 40 (28–52) | 2 prices | On our site now |
| 13 | Find elephants at a wild lake | Kaudulla National Park elephant safari | sigiriya | Wildlife | USD 25 | USD 18 (18–18) ⚠ unit unclear | 1 price only |  |
| 14 | See wild elephants, fewer jeeps | Hurulu Eco Park jeep safari | sigiriya | Wildlife | USD 10 ⚠ sources differ | USD 26 (25–27) | 2 prices |  |
| 15 | Track elephants in a quiet park | Wasgamuwa National Park jeep safari | polonnaruwa | Wildlife | USD 25 ⚠ sources differ | USD 26 (26–26) | 1 price only |  |
| 16 | Ride an elephant through a village | Elephant back safari, Habarana | sigiriya | Wildlife | No gate ticket | Not found | – | ⚠ Ethics: Welfare groups say taming uses cruelty (beating, tied legs, calf separation). Owner decides. Ayu in the Wild source: https://www.ayuinthewild.com/blog/what-to-do-in-sri-lanka/please-say-no-to-elephant-back-safari-rides-in-sri-lanka |

### Kandy and hills (23)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 17 | Race down white water | Kitulgala white-water rafting | none | Adventure | No gate ticket | USD 30 (20–32) | 3 prices | On our site now |
| 18 | Slide down jungle waterfalls | Kitulgala canyoning and waterfall jumps | none | Adventure | No gate ticket | USD 24 (20–28) | 2 prices |  |
| 19 | Trek the wild Knuckles peaks | Knuckles Mountain Range hike | kandy | Adventure | Not found | USD 150 (150–150) | 1 price only |  |
| 20 | Climb Sri Pada for sunrise | Adam's Peak (Sri Pada) night climb | nuwara | Adventure | Not found | USD 230 (230–230) | 1 price only |  |
| 21 | Sunrise hike, Little Adam's Peak | Little Adam's Peak hike | ella | Adventure | Free | USD 78 (60–96) | 2 prices | On our site now |
| 22 | Hike to the top of Ella Rock | Ella Rock hike | ella | Adventure | Not found | USD 60 (60–60) | 1 price only |  |
| 23 | Fly over tea hills on a zipline | Ella zipline (Flying Ravana) | ella | Adventure | No gate ticket | USD 11 (11–11) | 1 price only |  |
| 24 | See the sacred tooth relic | Temple of the Sacred Tooth Relic (Sri Dalada Maligawa) | kandy | Temples and kings | USD 9 | USD 58 (30–85) | 2 prices | On our site now |
| 25 | Join Kandy's night of elephants | Kandy Esala Perahera festival | kandy | Temples and kings | Not found | Not sold as a tour | – | ⚠ Ethics: Many festival elephants are captive and work long, loud nights. Owner decides. |
| 26 | Watch fire and drums in Kandy | Kandyan cultural dance show | kandy | Local life | USD 6 | USD 85 (85–85) | 1 price only |  |
| 27 | Smell spices on the bush | Matale spice garden visit | kandy | Local life | Not found | Not sold as a tour | – | ⚠ Ethics: Selling pressure: guides expect tips and purchases. Check the garden is not over-pushy. |
| 28 | Cook rice and curry in Ella | Ella cooking class | ella | Local life | No gate ticket | USD 13 (13–13) | 1 price only |  |
| 29 | Wander among giant royal trees | Royal Botanic Gardens, Peradeniya | kandy | Tea hills | USD 11 | USD 85 (85–85) | 1 price only |  |
| 30 | Taste fresh tea at the factory | Tea factory visit and tasting | nuwara | Tea hills | USD 1 | USD 47 (40–53) | 2 prices | On our site now |
| 31 | Pick tea leaves with the pickers | Tea plucking experience with tea pickers | nuwara | Tea hills | No gate ticket | USD 53 (53–53) | 1 price only | ⚠ Ethics: Ask that pluckers are paid or tipped fairly. |
| 32 | Paddle a swan boat on a hill lake | Gregory Lake, Nuwara Eliya | nuwara | Tea hills | USD 1 | Not sold as a tour | – |  |
| 33 | See a train cross the Nine Arches | Nine Arches Bridge, Demodara | ella | Tea hills | Free | USD 96 (96–96) | 1 price only |  |
| 34 | Cool off at Ravana Falls | Ravana Falls, Ella | ella | Tea hills | Free | Not sold as a tour | – |  |
| 35 | Watch the sun rise at Lipton's Seat | Lipton's Seat and Dambatenne tea factory, Haputale | ella | Tea hills | USD 2 ⚠ sources differ | Not found | – |  |
| 36 | Ride the train through tea hills | Kandy to Ella scenic train | kandy | Tea hills | Not found | Not sold as a tour | – | On our site now |
| 37 | Walk a royal forest above Kandy | Udawattakele Forest Reserve | kandy | Wildlife | USD 2 ⚠ sources differ | Not sold as a tour | – |  |
| 38 | Watch elephants bathe in the river | Pinnawala Elephant Orphanage | kandy | Wildlife | USD 18 ⚠ sources differ | Not sold as a tour | – | ⚠ Ethics: Captive elephants, chained at times and fed by visitors. Many animal-welfare groups advise against it. Owner decides. |
| 39 | See World's End cliff at dawn | Horton Plains National Park and World's End | nuwara | Wildlife | USD 25 | USD 103 (65–140) | 2 prices |  |

### South coast (23)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 40 | Float down a quiet river on a tube | River tubing near Elpitiya | elpitiya | Adventure | No gate ticket | Not found | – | On our site now |
| 41 | Hidden waterfalls by 4x4 | Hidden waterfalls by 4x4 near Elpitiya | elpitiya | Adventure | No gate ticket | Not found | – | On our site now |
| 42 | Stand up on your first wave | Weligama surf lesson | mirissa | Adventure | No gate ticket | USD 15 (15–15) | 1 price only |  |
| 43 | Try jet skis on the Bentota river | Bentota water sports (jet ski, banana boat) | bentota | Adventure | No gate ticket | USD 43 (43–43) ⚠ unit unclear | 1 price only | ⚠ Ethics: Noise and fuel in lagoons; some guests dislike jet skis near wildlife. |
| 44 | Try scuba diving for the first time | Discover scuba diving, Hikkaduwa or Unawatuna | hikkaduwa | Adventure | No gate ticket | USD 63 (63–63) | 1 price only |  |
| 45 | Meet a blue whale at dawn | Mirissa whale watching boat trip | mirissa | Beaches | No gate ticket | USD 37 (24–50) | 2 prices | On our site now. ⚠ Ethics: Crowded boats can follow whales too closely. Pick an operator that keeps a respectful distance. |
| 46 | Snorkel with turtles | Turtle snorkelling Mirissa or Hikkaduwa | mirissa | Beaches | No gate ticket | USD 18 (18–18) | 1 price only | On our site now. ⚠ Ethics: Do not touch, chase or feed turtles. Choose a guide who keeps distance. |
| 47 | Swim at a palm beach near the fort | Unawatuna Beach and Jungle Beach | galle | Beaches | Not found | Not sold as a tour | – |  |
| 48 | Surf and chill at a surf cove | Hiriketiya (Hiri) beach and cafes | none | Beaches | Not found | Not sold as a tour | – |  |
| 49 | Watch sunrise from Coconut Tree Hill | Coconut Tree Hill Mirissa | mirissa | Beaches | Not found | Not sold as a tour | – | ⚠ Ethics: A bar with loud music has opened there, which spoils sunset. |
| 50 | Find the hidden beach for sunset | Secret Beach Mirissa | mirissa | Beaches | Not found | Not sold as a tour | – |  |
| 51 | Snorkel over the coral at Hikkaduwa | Hikkaduwa coral reef snorkelling | hikkaduwa | Beaches | Not found | USD 18 (18–18) | 1 price only | ⚠ Ethics: Reef can be damaged by stepping and touching; choose guides who protect it. |
| 52 | Dance on the beach at night | Unawatuna and Mirissa beach nights | galle | Beaches | No gate ticket | Not sold as a tour | – | ⚠ Ethics: Alcohol and late nights; no guests under 18 suggested. |
| 53 | Rest with yoga and a massage | Yoga, massage and herbal drink session | galle | Beaches | No gate ticket | USD 98 (98–98) ⚠ unit unclear | 1 price only |  |
| 54 | Galle Fort at sunset | Galle Fort walking tour | galle | Temples and kings | Free | USD 49 (15–123) | 3 prices | On our site now |
| 55 | Walk in a famous garden | Lunuganga estate (Geoffrey Bawa garden) | bentota | Temples and kings | USD 20 | Not found | – |  |
| 56 | Cook rice and curry with a family | Sri Lankan village cooking class | elpitiya | Local life | No gate ticket | USD 59 (59–59) | 1 price only | On our site now |
| 57 | A night in a village homestay | Village homestay near Elpitiya | elpitiya | Local life | No gate ticket | Not sold as a tour | – | On our site now |
| 58 | See the stilt fishermen at sea | Stilt fishermen Koggala | galle | Local life | Not found | Not sold as a tour | – | ⚠ Ethics: Many fishermen now pose for tips instead of fishing (read in search results; not opened). Agree any photo fee first. |
| 59 | Paddle through quiet Koggala lake | Koggala Lake kayaking and cinnamon island | galle | Local life | No gate ticket | USD 30 (30–30) | 1 price only |  |
| 60 | Glide through mangroves by boat | Madu River boat safari | bentota | Wildlife | No gate ticket | USD 20 (20–20) | 1 price only | ⚠ Ethics: Fish spa and cinnamon stops are sometimes added; skip extras you do not want. |
| 61 | See baby sea turtles at a hatchery | Kosgoda turtle hatchery visit | bentota | Wildlife | USD 5 ⚠ sources differ | Not sold as a tour | – | ⚠ Ethics: Not every hatchery is real conservation. Warning signs: extra fee to hold or photograph, crowded tanks, no answer on where eggs come from. |
| 62 | Walk in the wet rainforest | Sinharaja rainforest guided walk | elpitiya | Wildlife | USD 11 ⚠ sources differ | USD 30 (30–30) | 1 price only |  |

### South-east (6)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 63 | Join the evening puja at Kataragama | Kataragama temple evening puja | yala | Temples and kings | Not found | Not sold as a tour | – | ⚠ Ethics: Dress and behaviour rules apply; ask your guide. |
| 64 | Spot a leopard at sunrise | Yala National Park jeep safari | yala | Wildlife | USD 25 ⚠ sources differ | USD 36 (15–57) | 2 prices | On our site now |
| 65 | Elephant safari at Udawalawe | Udawalawe National Park elephant safari | udawalawe | Wildlife | USD 42 ⚠ sources differ | USD 55 (55–55) | 1 price only | On our site now |
| 66 | Watch baby elephants at feeding time | Udawalawe Elephant Transit Home | udawalawe | Wildlife | USD 5 | Not sold as a tour | – | ⚠ Ethics: Orphan elephants are cared for to be released. Check that visitors keep their distance and the place does not allow touching or feeding. |
| 67 | Watch a turtle lay eggs at night | Rekawa turtle watch | none | Wildlife | USD 5 | USD 10 (10–10) | 1 price only | ⚠ Ethics: Source says night walks avoid keeping turtles in captivity; follow the guide's rules on light and distance. |
| 68 | Spot flamingos and birds | Bundala National Park birdwatching safari | yala | Wildlife | USD 12 ⚠ sources differ | USD 15 (15–15) | 1 price only |  |

### East coast (12)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 69 | Catch your first wave | Arugam Bay surf lesson | arugam | Adventure | No gate ticket | USD 35 (35–35) | 1 price only |  |
| 70 | Snorkel over coral at Pigeon Island | Pigeon Island National Park snorkelling trip | trinco | Beaches | USD 25 | USD 56 (52–59) | 2 prices |  |
| 71 | Swim in calm turquoise water | Nilaveli Beach and Marble Beach | trinco | Beaches | Not found | Not sold as a tour | – |  |
| 72 | Wade in the shallowest bay | Pasikudah beach and water sports | trinco | Beaches | No gate ticket | USD 30 (30–30) ⚠ unit unclear | 1 price only |  |
| 73 | Pray at a temple above the sea | Koneswaram Temple, Trincomalee | trinco | Temples and kings | Not found | Not sold as a tour | – |  |
| 74 | Watch sunrise at Elephant Rock | Elephant Rock and Muhudu Maha Viharaya | arugam | Temples and kings | Not found | USD 85 (85–85) | 1 price only |  |
| 75 | Dip in seven ancient hot wells | Kanniya Hot Springs | trinco | Local life | Not found | Not sold as a tour | – |  |
| 76 | Listen for the singing fish | Batticaloa lagoon boat ride and singing fish | trinco | Local life | Not found | USD 18 (18–18) | 1 price only |  |
| 77 | Look for blue whales off Trinco | Trincomalee whale and dolphin watching boat tour | trinco | Wildlife | No gate ticket | USD 66 (40–92) | 2 prices | ⚠ Ethics: Whale boats can crowd the animals and sightings are not guaranteed. Choose an operator that follows the whale watching code. |
| 78 | Spot painted storks and leopards | Kumana National Park jeep safari | arugam | Wildlife | USD 25 ⚠ sources differ | USD 62 (62–62) | 1 price only |  |
| 79 | See wild elephants by the roadside | Lahugala Kitulana National Park elephants | arugam | Wildlife | USD 12 ⚠ sources differ | Not sold as a tour | – |  |
| 80 | Watch elephants swim across a lake | Gal Oya National Park boat safari | arugam | Wildlife | USD 12 | USD 56 (56–56) | 1 price only |  |

### North (5)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 81 | Sail to wild-pony islands | Delft Island and Nainativu day trip from Jaffna | jaffna | Adventure | Not found | USD 200 (200–200) | 1 price only |  |
| 82 | Taste Tamil culture in Jaffna | Jaffna city tour: Nallur temple, fort, library | jaffna | Temples and kings | Not found | USD 94 (94–94) | 1 price only |  |
| 83 | Reach the edge of Adam's Bridge | Mannar island: baobab, fort and Adam's Bridge | jaffna | Temples and kings | Not found | USD 89 (89–89) ⚠ unit unclear | 1 price only |  |
| 84 | Eat crab curry and palmyra sweets | Jaffna food and market walk | jaffna | Local life | No gate ticket | USD 67 (40–94) | 2 prices |  |
| 85 | Watch flamingos on the lagoon | Vankalai Sanctuary flamingo and bird watching | jaffna | Wildlife | Not found | Not found | – |  |

### West and Colombo (9)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 86 | Cycle through villages near Colombo | Guided bike ride from Colombo | colombo | Adventure | No gate ticket | USD 104 (87–120) | 2 prices |  |
| 87 | Visit a temple full of treasures | Gangaramaya Temple and Seema Malaka | colombo | Temples and kings | USD 1 ⚠ sources differ | Not sold as a tour | – |  |
| 88 | See the old kings' throne and masks | Colombo National Museum | colombo | Temples and kings | USD 5 ⚠ sources differ | Not sold as a tour | – |  |
| 89 | See Colombo from a tuk-tuk | Colombo city tour by tuk-tuk | colombo | Local life | No gate ticket | USD 29 (25–33) | 2 prices |  |
| 90 | Taste Colombo street food | Colombo street food and market walking tour | colombo | Local life | No gate ticket | USD 50 (50–50) | 1 price only | ⚠ Ethics: Check for meat or spicy food if guests are sensitive. |
| 91 | Cook with a local chef in Colombo | Sri Lankan cooking class in Colombo | colombo | Local life | No gate ticket | USD 58 (35–80) | 2 prices |  |
| 92 | See Colombo from the tallest tower | Lotus Tower observation deck, Colombo | colombo | Local life | USD 20 | Not sold as a tour | – |  |
| 93 | Glide on the lagoon at sunrise | Negombo lagoon catamaran and fish market | negombo | Local life | No gate ticket | USD 104 (104–104) | 1 price only |  |
| 94 | Ride the train along the ocean | Colombo to Galle coastal train | colombo | Local life | USD 1 | Not sold as a tour | – |  |

### North-west (4)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 95 | Learn to kitesurf in a calm lagoon | Kitesurfing lesson in Kalpitiya | negombo | Adventure | No gate ticket | USD 40 (40–40) | 1 price only |  |
| 96 | Look for leopards in quiet forest | Wilpattu National Park jeep safari | anuradhapura | Wildlife | USD 25 ⚠ sources differ | Not found | – |  |
| 97 | Watch dolphins race the boat | Kalpitiya dolphin watching boat trip | negombo | Wildlife | No gate ticket | USD 89 (78–120) ⚠ unit unclear | 4 prices | ⚠ Ethics: Boats can crowd the dolphins. Ask the owner to pick operators with slow, distant approaches. |
| 98 | Walk through a wetland full of birds | Anawilundawa bird sanctuary | negombo | Wildlife | Not found | Not sold as a tour | – |  |

### Island-wide (4)

| # | Feeling line | What it is | Near stop | Tile | Ticket (foreign adult) | Tour, typical (low–high) | Price check | Note |
|---|---|---|---|---|---|---|---|---|
| 99 | Dig for gems in a village mine | Ratnapura gem mine visit and gem museum | colombo | Local life | No gate ticket | USD 100 (60–140) | 2 prices | ⚠ Ethics: Buying gems from pushy dealers is a known risk. Tell guests to buy only from guided, certified shops. |
| 100 | See the lantern lights of Vesak | Vesak festival lanterns and dansal | colombo | Local life | Not found | Not sold as a tour | – | ⚠ Ethics: Busy, with big crowds. Alcohol and meat are not sold on the Poya day. |
| 101 | Melt into an ayurveda massage | Ayurveda massage and herbal steam, Sigiriya | sigiriya | Tea hills | No gate ticket | USD 44 (38–49) | 2 prices |  |
| 102 | Stretch at a quiet yoga class | Yoga class or retreat in Sri Lanka | colombo | Tea hills | No gate ticket | USD 11 (11–11) | 1 price only |  |
