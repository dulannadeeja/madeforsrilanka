# WP3 Q3: trip months calculated from the stop scores (draft for Dulan)

Made 2026-12-31 by the builder (Dulan: "Calculate, main-thing cap"; December raised halfway to January except the east coast, Dulan 2026-12-31). Script output, not an expert review. Nothing on the site has changed yet.

## The rule

1. A trip's score in a month = the average of the stop scores of each night (the airport not counted; a summer route only in its own months).
2. Never better than the trip's main stop or main thing in that month (table below; a builder draft).
3. Bands great / OK / poor: the lines are Dulan's choice. The grid shows **great 70+, OK 50–69**.

| Lines | Trip-months that change (of 372) | December: great / OK / poor |
|---|---|---|
| great 80+, OK 50+ | 189 | 3 / 21 / 7 |
| great 75+, OK 50+ | 160 | 8 / 16 / 7 |
| great 70+, OK 50+ | 141 | 13 / 11 / 7 |

## Main stop or thing (builder draft, to confirm)

| Trip | Route | Main | Why |
|---|---|---|---|
| big-kids-island | main | stop arugam | its east-coast stop |
| christmas | main | event Christmas | the trip is for Christmas (events.json, an estimate) |
| culture-calm | s | stop trinco | the east coast is the point of a summer trip or route |
| family-island | s | stop trinco | the east coast is the point of a summer trip or route |
| full-island | s | stop trinco | the east coast is the point of a summer trip or route |
| giants-at-the-water | main | thing minneriya | named for the elephant gathering |
| grand-island | s | stop trinco | the east coast is the point of a summer trip or route |
| green-season-east | main | stop trinco | the east coast is the point of a summer trip or route |
| kandy-perahera | main | thing esala-perahera | named for the Perahera |
| little-trackers | main | thing kaudulla | its named thing (builder call 2026-12-12) |
| slow-gentle | s | stop trinco | the east coast is the point of a summer trip or route |
| summer-family | main | stop trinco | the east coast is the point of a summer trip or route |
| summer-honeymoon | main | stop trinco | the east coast is the point of a summer trip or route |
| summer-island | main | stop trinco | the east coast is the point of a summer trip or route |
| surf-chill | s | thing arugam-bay-surf | surf route |
| surf-chill | w | thing weligama-surf | surf route |
| wildlife-whales | main | thing whales | named for whales |
| winter-sun | s | stop trinco | the east coast is the point of a summer trip or route |

All other trips and routes: no cap.

## Every trip: now (hand-set) and calculated (great 70+, OK 50–69)

**G** great, o OK, · poor.

| Trip | | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ayurveda-retreat | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | o | **G** |
| | calc | **G** | **G** | **G** | o | · | · | · | · | · | o | o | **G** |
| beach-romance | now | **G** | **G** | **G** | **G** | o | · | · | · | · | o | o | **G** |
| | calc | **G** | **G** | **G** | o | · | · | · | · | · | · | o | **G** |
| big-kids-island | now | · | · | · | o | o | **G** | **G** | **G** | **G** | o | · | · |
| | calc | · | · | o | o | o | **G** | **G** | **G** | **G** | · | · | · |
| christmas | now | o | · | · | · | · | · | · | · | · | · | · | **G** |
| | calc | · | · | · | · | · | · | · | · | · | · | · | o |
| culture-calm | now | **G** | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | **G** | **G** | **G** | **G** | · | · | **G** |
| culture-temples | now | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** |
| | calc | **G** | **G** | **G** | o | o | o | **G** | **G** | o | · | · | o |
| deep-dive | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | o | o | o | o | · | · | o |
| family-island | now | **G** | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | **G** | **G** | **G** | o | · | · | o |
| full-island | now | **G** | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | **G** | **G** | **G** | o | · | · | o |
| giants-at-the-water | now | · | · | · | · | · | o | **G** | **G** | **G** | o | · | · |
| | calc | · | · | · | · | · | · | **G** | **G** | o | · | · | · |
| grand-island | now | **G** | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | o | o | **G** |
| | calc | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | o | · | · | o |
| green-season-east | now | · | · | · | o | o | **G** | **G** | **G** | **G** | o | · | · |
| | calc | · | · | o | o | **G** | **G** | **G** | **G** | **G** | · | · | · |
| hills-sea-breeze | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | · | o | o | o | · | · | **G** |
| honeymoon | now | **G** | **G** | **G** | **G** | o | · | · | · | · | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | o | o | o | o | · | · | **G** |
| kandy-perahera | now | · | · | · | · | · | · | **G** | **G** | · | · | · | · |
| | calc | · | · | · | · | · | · | **G** | **G** | · | · | · | · |
| kandy-stopover | now | **G** | **G** | **G** | **G** | o | o | **G** | **G** | **G** | o | o | o |
| | calc | **G** | **G** | **G** | **G** | o | o | o | **G** | o | · | · | **G** |
| kings-temples-tea | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | o | o | o | o | · | · | o |
| little-trackers | now | · | · | · | · | · | · | · | · | o | **G** | **G** | o |
| | calc | · | · | · | · | · | · | · | o | o | · | · | o |
| ramayana-trail | now | **G** | **G** | **G** | **G** | o | o | **G** | **G** | **G** | o | o | o |
| | calc | **G** | **G** | **G** | o | · | · | · | o | o | · | · | **G** |
| rapids-peaks-mist | now | **G** | **G** | **G** | **G** | o | o | **G** | **G** | o | · | · | **G** |
| | calc | **G** | **G** | **G** | o | o | o | o | o | o | · | · | **G** |
| slow-coast-healing | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | o | **G** |
| | calc | **G** | **G** | **G** | o | · | · | · | · | · | o | o | **G** |
| slow-gentle | now | **G** | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | o | o | **G** | o | · | · | **G** |
| summer-family | now | · | · | · | o | o | **G** | **G** | **G** | **G** | o | · | · |
| | calc | · | · | o | o | o | o | o | **G** | o | · | · | · |
| summer-honeymoon | now | · | · | · | o | o | **G** | **G** | **G** | **G** | o | · | · |
| | calc | · | · | o | o | o | **G** | **G** | **G** | **G** | · | · | · |
| summer-island | now | · | · | · | o | o | **G** | **G** | **G** | **G** | o | · | · |
| | calc | · | · | o | o | o | o | **G** | **G** | o | · | · | · |
| surf-chill | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | **G** | **G** |
| | calc | **G** | **G** | **G** | o | o | **G** | **G** | **G** | o | · | · | **G** |
| tea-hills-trains | now | **G** | **G** | **G** | **G** | o | o | **G** | **G** | **G** | o | o | o |
| | calc | **G** | **G** | **G** | o | o | o | o | o | o | · | · | **G** |
| the-classic | now | **G** | **G** | **G** | **G** | o | o | o | o | o | o | o | **G** |
| | calc | **G** | **G** | **G** | o | o | o | o | o | o | · | · | o |
| wildlife-birds | now | **G** | **G** | **G** | **G** | o | · | · | · | · | o | **G** | **G** |
| | calc | o | **G** | **G** | o | o | o | o | o | o | · | · | o |
| wildlife-whales | now | **G** | **G** | **G** | **G** | o | · | · | · | · | · | o | **G** |
| | calc | o | **G** | **G** | o | · | · | · | · | · | · | · | o |
| winter-sun | now | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** | **G** | o | o | **G** |
| | calc | **G** | **G** | **G** | o | **G** | **G** | **G** | **G** | **G** | · | · | **G** |

## Scores behind each month: average (cap)

| Trip | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ayurveda-retreat | 87 | 89 | 85 | 67 | 35 | 25 | 27 | 31 | 41 | 50 | 50 | 80 |
| beach-romance | 86 | 89 | 85 | 67 | 36 | 26 | 28 | 31 | 41 | 49 | 50 | 80 |
| big-kids-island | 65 (24) | 76 (34) | 79 (52) | 65 (70) | 69 (88) | 73 (92) | 77 (94) | 79 (92) | 73 (82) | 46 (46) | 36 (22) | 56 (18) |
| christmas | 76 (0) | 86 (0) | 85 (0) | 65 (0) | 57 (0) | 57 (0) | 60 (0) | 61 (0) | 56 (0) | 44 (0) | 42 (0) | 68 (95) |
| culture-calm | 79 | 88 | 86 | 64 | 69 (86) | 71 (90) | 75 (92) | 77 (90) | 72 (80) | 46 | 42 | 70 |
| culture-temples | 73 | 85 | 87 | 66 | 64 | 64 | 73 | 76 | 68 | 45 | 37 | 62 |
| deep-dive | 73 | 85 | 85 | 65 | 62 | 65 | 68 | 68 | 61 | 43 | 40 | 64 |
| family-island | 77 | 87 | 86 | 65 | 69 (86) | 73 (90) | 76 (92) | 76 (90) | 65 (80) | 44 | 42 | 68 |
| full-island | 77 | 87 | 85 | 66 | 69 (86) | 74 (90) | 77 (92) | 76 (90) | 67 (80) | 44 | 42 | 67 |
| giants-at-the-water | 71 (0) | 85 (0) | 86 (0) | 64 (0) | 67 (0) | 72 (0) | 75 (75) | 74 (95) | 65 (95) | 42 (75) | 38 (0) | 62 (0) |
| grand-island | 76 | 86 | 86 | 64 | 72 (86) | 77 (90) | 79 (92) | 79 (90) | 69 (80) | 44 | 42 | 66 |
| green-season-east | 60 (22) | 75 (32) | 83 (64) | 66 (72) | 72 (86) | 76 (90) | 81 (92) | 82 (90) | 74 (80) | 46 (48) | 33 (24) | 50 (18) |
| hills-sea-breeze | 83 | 88 | 85 | 68 | 51 | 46 | 53 | 59 | 57 | 46 | 44 | 75 |
| honeymoon | 79 | 88 | 86 | 65 | 54 | 53 | 56 | 59 | 59 | 46 | 42 | 70 |
| kandy-perahera | 74 (0) | 86 (0) | 87 (0) | 67 (0) | 62 (0) | 62 (0) | 72 (95) | 76 (95) | 68 (0) | 46 (0) | 38 (0) | 64 (0) |
| kandy-stopover | 80 | 86 | 86 | 70 | 56 | 50 | 66 | 72 | 62 | 46 | 40 | 71 |
| kings-temples-tea | 76 | 87 | 87 | 65 | 58 | 57 | 62 | 65 | 63 | 46 | 40 | 66 |
| little-trackers | 77 (0) | 86 (0) | 85 (0) | 65 (0) | 58 (0) | 59 (0) | 63 (0) | 66 (75) | 64 (95) | 46 (95) | 41 (95) | 68 (75) |
| ramayana-trail | 85 | 89 | 85 | 68 | 47 | 40 | 45 | 51 | 54 | 46 | 45 | 76 |
| rapids-peaks-mist | 87 | 90 | 85 | 68 | 60 | 57 | 62 | 67 | 65 | 45 | 45 | 77 |
| slow-coast-healing | 87 | 89 | 85 | 67 | 36 | 26 | 28 | 31 | 41 | 50 | 50 | 80 |
| slow-gentle | 84 | 88 | 85 | 67 | 64 (86) | 65 (90) | 68 (92) | 71 (90) | 68 (80) | 46 | 45 | 76 |
| summer-family | 68 (22) | 78 (32) | 82 (64) | 66 (72) | 63 (86) | 66 (90) | 69 (92) | 72 (90) | 68 (80) | 47 (48) | 39 (24) | 60 (18) |
| summer-honeymoon | 63 (22) | 75 (32) | 82 (64) | 67 (72) | 68 (86) | 70 (90) | 78 (92) | 80 (90) | 71 (80) | 46 (48) | 34 (24) | 54 (18) |
| summer-island | 68 (22) | 80 (32) | 83 (64) | 66 (72) | 65 (86) | 67 (90) | 70 (92) | 73 (90) | 69 (80) | 45 (48) | 37 (24) | 58 (18) |
| surf-chill | 81 (95) | 87 (95) | 84 (75) | 67 (75) | 68 (75) | 70 (95) | 74 (95) | 73 (95) | 61 (75) | 41 (75) | 46 (75) | 74 (95) |
| tea-hills-trains | 83 | 87 | 85 | 67 | 56 | 52 | 61 | 67 | 61 | 45 | 41 | 73 |
| the-classic | 76 | 85 | 84 | 66 | 59 | 59 | 63 | 63 | 56 | 42 | 42 | 68 |
| wildlife-birds | 69 | 81 | 80 | 63 | 53 | 55 | 59 | 62 | 54 | 39 | 43 | 62 |
| wildlife-whales | 69 (95) | 80 (95) | 80 (75) | 65 (75) | 56 (0) | 60 (0) | 64 (0) | 63 (0) | 52 (0) | 39 (0) | 44 (75) | 63 (95) |
| winter-sun | 85 | 89 | 85 | 66 | 71 (86) | 73 (90) | 78 (92) | 80 (90) | 72 (80) | 46 | 46 | 77 |
