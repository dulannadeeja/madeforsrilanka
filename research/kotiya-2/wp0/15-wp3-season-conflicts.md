# WP3 Q3: where ready trip months and stop month scores disagree

Made 2026-12-31 by the builder for Dulan ("Fix the data first"). Script output, not an expert review.

## How it was made

- **Trip months:** each listed ready trip's season type (`season_types`: great months, OK months; any other month = poor). A trip with no season type counts great in every month (decisions.md 2026-12-12).
- **Stop months:** `location_months` scores (reviewed with rain data on 2026-12-17, `research/kotiya-2/phase2/season-review.md`; that review read search summaries only, some figures are "knowledge" with no source). Each route's nights at each stop give a nights-weighted score (the airport not counted). A route with its own months (summer routes) is checked only in those months.
- **Bands (builder's choice, only for this list):** great 80 and up, OK 50 to 79, poor under 50. A different line moves many rows.
- **Result:** 372 trip-months (31 trips, every route), **231 disagree**.

| Pattern | What | Rows |
|---|---|---|
| A | Two bands apart (great against poor) | 12 |
| B | Trip says great in April or December; stops say only OK | 41 |
| C | Trip says OK in October or November; stops say poor | 38 |
| D | Trip says great in May to September; stops say only OK | 59 |
| E | Event trips (their months are about the event, not the weather) | 29 |
| F | Trip says poor in December to March; stops say OK | 13 |
| G | Other | 39 |

## Pattern A: Two bands apart (great against poor) (12)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| culture-temples | main | — | Oct | great | poor (45) | anuradhapura 2n 44, kandy 2n 46 |
| culture-temples | main | — | Nov | great | poor (37) | anuradhapura 2n 34, kandy 2n 40 |
| giants-at-the-water | main | E | Feb | poor | great (85) | sigiriya 3n 86, kandy 1n 86, ella 1n 90, yala 1n 76 |
| giants-at-the-water | main | E | Mar | poor | great (86) | sigiriya 3n 88, kandy 1n 86, ella 1n 84, yala 1n 80 |
| green-season-east | main | S | Mar | poor | great (83) | sigiriya 3n 88, trinco 1n 64, kandy 1n 86 |
| ramayana-trail | main | A | Jul | great | poor (45) | kandy 2n 66, nuwara 1n 36, ella 1n 50, mirissa 1n 24, galle 1n 30 |
| summer-family | main | S | Mar | poor | great (82) | sigiriya 2n 88, trinco 1n 64, kandy 1n 86, ella 1n 84, udawalawe 1n 76, bentota 1n 86 |
| summer-honeymoon | main | S | Mar | poor | great (82) | kandy 2n 86, sigiriya 2n 88, trinco 1n 64 |
| summer-island | main | S | Feb | poor | great (80) | sigiriya 3n 86, trinco 1n 32, kandy 1n 86, nuwara 1n 92, ella 1n 90 |
| summer-island | main | S | Mar | poor | great (83) | sigiriya 3n 88, trinco 1n 64, kandy 1n 86, nuwara 1n 84, ella 1n 84 |
| surf-chill | w | U | Nov | great | poor (46) | kandy 1n 40, ella 1n 44, yala 1n 44, mirissa 1n 50, galle 2n 50 |
| wildlife-birds | main | B | Nov | great | poor (43) | sinharaja 2n 38, udawalawe 1n 44, yala 2n 44, mirissa 1n 50 |

## Pattern B: Trip says great in April or December; stops say only OK (41)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| ayurveda-retreat | main | Y | Apr | great | OK (67) | bentota 2n 66, galle 1n 68 |
| ayurveda-retreat | main | Y | Dec | great | OK (73) | bentota 2n 74, galle 1n 72 |
| beach-romance | main | W | Apr | great | OK (67) | galle 2n 68, mirissa 1n 66 |
| beach-romance | main | W | Dec | great | OK (73) | galle 2n 72, mirissa 1n 74 |
| culture-calm | main | T | Apr | great | OK (64) | sigiriya 2n 62, kandy 1n 70, ella 1n 62, tangalle 1n 62, mirissa 1n 66 |
| culture-calm | main | T | Dec | great | OK (60) | sigiriya 2n 42, kandy 1n 62, ella 1n 68, tangalle 1n 74, mirissa 1n 74 |
| culture-temples | main | — | Apr | great | OK (66) | anuradhapura 2n 62, kandy 2n 70 |
| culture-temples | main | — | Dec | great | OK (51) | anuradhapura 2n 40, kandy 2n 62 |
| deep-dive | main | G | Apr | great | OK (65) | sigiriya 3n 62, kandy 1n 70, ella 1n 62, yala 1n 68, galle 1n 68 |
| deep-dive | main | G | Dec | great | OK (55) | sigiriya 3n 42, kandy 1n 62, ella 1n 68, yala 1n 56, galle 1n 72 |
| family-island | main | T | Apr | great | OK (65) | sigiriya 3n 62, kandy 1n 70, nuwara 1n 72, ella 1n 62, yala 1n 68, mirissa 1n 66, hikkaduwa 1n 64 |
| family-island | main | T | Dec | great | OK (59) | sigiriya 3n 42, kandy 1n 62, nuwara 1n 68, ella 1n 68, yala 1n 56, mirissa 1n 74, hikkaduwa 1n 76 |
| full-island | main | T | Apr | great | OK (66) | sigiriya 2n 62, polonnaruwa 1n 60, kandy 1n 70, nuwara 1n 72, ella 1n 62, yala 1n 68, mirissa 1n 66, galle 1n 68 |
| full-island | main | T | Dec | great | OK (58) | sigiriya 2n 42, polonnaruwa 1n 36, kandy 1n 62, nuwara 1n 68, ella 1n 68, yala 1n 56, mirissa 1n 74, galle 1n 72 |
| grand-island | main | T | Apr | great | OK (64) | sigiriya 3n 62, anuradhapura 1n 62, kandy 1n 70, ella 1n 62, yala 1n 68, tangalle 1n 62, mirissa 1n 66, galle 1n 68 |
| grand-island | main | T | Dec | great | OK (57) | sigiriya 3n 42, anuradhapura 1n 40, kandy 1n 62, ella 1n 68, yala 1n 56, tangalle 1n 74, mirissa 1n 74, galle 1n 72 |
| hills-sea-breeze | main | G | Apr | great | OK (68) | kandy 2n 70, ella 1n 62, galle 1n 68 |
| hills-sea-breeze | main | G | Dec | great | OK (66) | kandy 2n 62, ella 1n 68, galle 1n 72 |
| honeymoon | main | W | Apr | great | OK (65) | sigiriya 2n 62, kandy 1n 70, ella 1n 62, mirissa 1n 66, galle 1n 68 |
| honeymoon | main | W | Dec | great | OK (60) | sigiriya 2n 42, kandy 1n 62, ella 1n 68, mirissa 1n 74, galle 1n 72 |
| kandy-stopover | main | A | Apr | great | OK (70) | kandy 2n 70 |
| kings-temples-tea | main | G | Apr | great | OK (65) | sigiriya 2n 62, anuradhapura 2n 62, kandy 2n 70, ella 1n 62, mirissa 2n 66 |
| kings-temples-tea | main | G | Dec | great | OK (56) | sigiriya 2n 42, anuradhapura 2n 40, kandy 2n 62, ella 1n 68, mirissa 2n 74 |
| ramayana-trail | main | A | Apr | great | OK (68) | kandy 2n 70, nuwara 1n 72, ella 1n 62, mirissa 1n 66, galle 1n 68 |
| rapids-peaks-mist | main | Q | Apr | great | OK (68) | kandy 2n 70, nuwara 2n 72, ella 2n 62, mirissa 2n 66 |
| rapids-peaks-mist | main | Q | Dec | great | OK (68) | kandy 2n 62, nuwara 2n 68, ella 2n 68, mirissa 2n 74 |
| slow-coast-healing | main | Y | Apr | great | OK (67) | bentota 2n 66, galle 2n 68 |
| slow-coast-healing | main | Y | Dec | great | OK (73) | bentota 2n 74, galle 2n 72 |
| slow-gentle | main | T | Apr | great | OK (67) | kandy 2n 70, ella 1n 62, mirissa 1n 66, galle 1n 68 |
| slow-gentle | main | T | Dec | great | OK (68) | kandy 2n 62, ella 1n 68, mirissa 1n 74, galle 1n 72 |
| surf-chill | w | U | Apr | great | OK (67) | kandy 1n 70, ella 1n 62, yala 1n 68, mirissa 1n 66, galle 2n 68 |
| surf-chill | w | U | Dec | great | OK (67) | kandy 1n 62, ella 1n 68, yala 1n 56, mirissa 1n 74, galle 2n 72 |
| tea-hills-trains | main | A | Apr | great | OK (67) | kandy 2n 70, ella 1n 62 |
| the-classic | main | G | Apr | great | OK (66) | sigiriya 1n 62, kandy 1n 70, ella 1n 62, yala 1n 68, galle 1n 68 |
| the-classic | main | G | Dec | great | OK (60) | sigiriya 1n 42, kandy 1n 62, ella 1n 68, yala 1n 56, galle 1n 72 |
| wildlife-birds | main | B | Apr | great | OK (63) | sinharaja 2n 56, udawalawe 1n 66, yala 2n 68, mirissa 1n 66 |
| wildlife-birds | main | B | Dec | great | OK (56) | sinharaja 2n 46, udawalawe 1n 56, yala 2n 56, mirissa 1n 74 |
| wildlife-whales | main | V | Apr | great | OK (65) | sinharaja 1n 56, udawalawe 1n 66, yala 2n 68, mirissa 1n 66 |
| wildlife-whales | main | V | Dec | great | OK (58) | sinharaja 1n 46, udawalawe 1n 56, yala 2n 56, mirissa 1n 74 |
| winter-sun | w | M | Apr | great | OK (66) | kandy 2n 70, ella 1n 62, tangalle 1n 62, mirissa 1n 66, galle 1n 68 |
| winter-sun | w | M | Dec | great | OK (69) | kandy 2n 62, ella 1n 68, tangalle 1n 74, mirissa 1n 74, galle 1n 72 |

## Pattern C: Trip says OK in October or November; stops say poor (38)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| beach-romance | main | W | Oct | OK | poor (49) | galle 2n 50, mirissa 1n 48 |
| big-kids-island | main | S | Oct | OK | poor (46) | sigiriya 2n 46, kandy 1n 46, ella 1n 42, arugam 1n 46, udawalawe 1n 50 |
| culture-calm | main | T | Oct | OK | poor (46) | sigiriya 2n 46, kandy 1n 46, ella 1n 42, tangalle 1n 46, mirissa 1n 48 |
| culture-calm | main | T | Nov | OK | poor (42) | sigiriya 2n 34, kandy 1n 40, ella 1n 44, tangalle 1n 52, mirissa 1n 50 |
| deep-dive | main | G | Oct | OK | poor (43) | sigiriya 3n 46, kandy 1n 46, ella 1n 42, yala 1n 28, galle 1n 50 |
| deep-dive | main | G | Nov | OK | poor (40) | sigiriya 3n 34, kandy 1n 40, ella 1n 44, yala 1n 44, galle 1n 50 |
| family-island | main | T | Oct | OK | poor (44) | sigiriya 3n 46, kandy 1n 46, nuwara 1n 42, ella 1n 42, yala 1n 28, mirissa 1n 48, hikkaduwa 1n 48 |
| family-island | main | T | Nov | OK | poor (42) | sigiriya 3n 34, kandy 1n 40, nuwara 1n 46, ella 1n 44, yala 1n 44, mirissa 1n 50, hikkaduwa 1n 50 |
| full-island | main | T | Oct | OK | poor (44) | sigiriya 2n 46, polonnaruwa 1n 44, kandy 1n 46, nuwara 1n 42, ella 1n 42, yala 1n 28, mirissa 1n 48, galle 1n 50 |
| full-island | main | T | Nov | OK | poor (42) | sigiriya 2n 34, polonnaruwa 1n 32, kandy 1n 40, nuwara 1n 46, ella 1n 44, yala 1n 44, mirissa 1n 50, galle 1n 50 |
| giants-at-the-water | main | E | Oct | OK | poor (42) | sigiriya 3n 46, kandy 1n 46, ella 1n 42, yala 1n 28 |
| grand-island | main | T | Oct | OK | poor (44) | sigiriya 3n 46, anuradhapura 1n 44, kandy 1n 46, ella 1n 42, yala 1n 28, tangalle 1n 46, mirissa 1n 48, galle 1n 50 |
| grand-island | main | T | Nov | OK | poor (42) | sigiriya 3n 34, anuradhapura 1n 34, kandy 1n 40, ella 1n 44, yala 1n 44, tangalle 1n 52, mirissa 1n 50, galle 1n 50 |
| green-season-east | main | S | Oct | OK | poor (46) | sigiriya 3n 46, trinco 1n 48, kandy 1n 46 |
| hills-sea-breeze | main | G | Oct | OK | poor (46) | kandy 2n 46, ella 1n 42, galle 1n 50 |
| hills-sea-breeze | main | G | Nov | OK | poor (44) | kandy 2n 40, ella 1n 44, galle 1n 50 |
| honeymoon | main | W | Oct | OK | poor (46) | sigiriya 2n 46, kandy 1n 46, ella 1n 42, mirissa 1n 48, galle 1n 50 |
| honeymoon | main | W | Nov | OK | poor (42) | sigiriya 2n 34, kandy 1n 40, ella 1n 44, mirissa 1n 50, galle 1n 50 |
| kandy-stopover | main | A | Oct | OK | poor (46) | kandy 2n 46 |
| kandy-stopover | main | A | Nov | OK | poor (40) | kandy 2n 40 |
| kings-temples-tea | main | G | Oct | OK | poor (46) | sigiriya 2n 46, anuradhapura 2n 44, kandy 2n 46, ella 1n 42, mirissa 2n 48 |
| kings-temples-tea | main | G | Nov | OK | poor (40) | sigiriya 2n 34, anuradhapura 2n 34, kandy 2n 40, ella 1n 44, mirissa 2n 50 |
| ramayana-trail | main | A | Oct | OK | poor (46) | kandy 2n 46, nuwara 1n 42, ella 1n 42, mirissa 1n 48, galle 1n 50 |
| ramayana-trail | main | A | Nov | OK | poor (45) | kandy 2n 40, nuwara 1n 46, ella 1n 44, mirissa 1n 50, galle 1n 50 |
| slow-gentle | main | T | Oct | OK | poor (46) | kandy 2n 46, ella 1n 42, mirissa 1n 48, galle 1n 50 |
| slow-gentle | main | T | Nov | OK | poor (45) | kandy 2n 40, ella 1n 44, mirissa 1n 50, galle 1n 50 |
| summer-family | main | S | Oct | OK | poor (47) | sigiriya 2n 46, trinco 1n 48, kandy 1n 46, ella 1n 42, udawalawe 1n 50, bentota 1n 50 |
| summer-honeymoon | main | S | Oct | OK | poor (46) | kandy 2n 46, sigiriya 2n 46, trinco 1n 48 |
| summer-island | main | S | Oct | OK | poor (45) | sigiriya 3n 46, trinco 1n 48, kandy 1n 46, nuwara 1n 42, ella 1n 42 |
| surf-chill | s | U | Oct | OK | poor (41) | kandy 1n 46, ella 1n 42, arugam 1n 46, yala 1n 28 |
| tea-hills-trains | main | A | Oct | OK | poor (45) | kandy 2n 46, ella 1n 42 |
| tea-hills-trains | main | A | Nov | OK | poor (41) | kandy 2n 40, ella 1n 44 |
| the-classic | main | G | Oct | OK | poor (42) | sigiriya 1n 46, kandy 1n 46, ella 1n 42, yala 1n 28, galle 1n 50 |
| the-classic | main | G | Nov | OK | poor (42) | sigiriya 1n 34, kandy 1n 40, ella 1n 44, yala 1n 44, galle 1n 50 |
| wildlife-birds | main | B | Oct | OK | poor (39) | sinharaja 2n 40, udawalawe 1n 50, yala 2n 28, mirissa 1n 48 |
| wildlife-whales | main | V | Nov | OK | poor (44) | sinharaja 1n 38, udawalawe 1n 44, yala 2n 44, mirissa 1n 50 |
| winter-sun | w | M | Oct | OK | poor (46) | kandy 2n 46, ella 1n 42, tangalle 1n 46, mirissa 1n 48, galle 1n 50 |
| winter-sun | w | M | Nov | OK | poor (46) | kandy 2n 40, ella 1n 44, tangalle 1n 52, mirissa 1n 50, galle 1n 50 |

## Pattern D: Trip says great in May to September; stops say only OK (59)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| big-kids-island | main | S | Jun | great | OK (73) | sigiriya 2n 80, kandy 1n 50, ella 1n 55, arugam 1n 92, udawalawe 1n 82 |
| big-kids-island | main | S | Jul | great | OK (77) | sigiriya 2n 82, kandy 1n 66, ella 1n 50, arugam 1n 94, udawalawe 1n 88 |
| big-kids-island | main | S | Aug | great | OK (79) | sigiriya 2n 82, kandy 1n 72, ella 1n 58, arugam 1n 92, udawalawe 1n 90 |
| big-kids-island | main | S | Sep | great | OK (73) | sigiriya 2n 76, kandy 1n 62, ella 1n 60, arugam 1n 82, udawalawe 1n 84 |
| culture-calm | s | T | Jun | great | OK (71) | sigiriya 2n 80, trinco 2n 90, kandy 1n 50, nuwara 1n 34 |
| culture-calm | s | T | Jul | great | OK (75) | sigiriya 2n 82, trinco 2n 92, kandy 1n 66, nuwara 1n 36 |
| culture-calm | s | T | Aug | great | OK (77) | sigiriya 2n 82, trinco 2n 90, kandy 1n 72, nuwara 1n 44 |
| culture-calm | s | T | Sep | great | OK (72) | sigiriya 2n 76, trinco 2n 80, kandy 1n 62, nuwara 1n 56 |
| culture-temples | main | — | May | great | OK (64) | anuradhapura 2n 72, kandy 2n 56 |
| culture-temples | main | — | Jun | great | OK (64) | anuradhapura 2n 78, kandy 2n 50 |
| culture-temples | main | — | Jul | great | OK (73) | anuradhapura 2n 80, kandy 2n 66 |
| culture-temples | main | — | Aug | great | OK (76) | anuradhapura 2n 80, kandy 2n 72 |
| culture-temples | main | — | Sep | great | OK (68) | anuradhapura 2n 74, kandy 2n 62 |
| family-island | s | T | Jun | great | OK (73) | sigiriya 2n 80, trinco 1n 90, kandy 1n 50, ella 1n 55, yala 1n 84 |
| family-island | s | T | Jul | great | OK (76) | sigiriya 2n 82, trinco 1n 92, kandy 1n 66, ella 1n 50, yala 1n 86 |
| family-island | s | T | Aug | great | OK (76) | sigiriya 2n 82, trinco 1n 90, kandy 1n 72, ella 1n 58, yala 1n 70 |
| family-island | s | T | Sep | great | OK (65) | sigiriya 2n 76, trinco 1n 80, kandy 1n 62, ella 1n 60, yala 1n 38 |
| full-island | s | T | Jun | great | OK (74) | sigiriya 2n 80, polonnaruwa 1n 78, trinco 1n 90, kandy 1n 50, ella 1n 55, yala 1n 84 |
| full-island | s | T | Jul | great | OK (77) | sigiriya 2n 82, polonnaruwa 1n 80, trinco 1n 92, kandy 1n 66, ella 1n 50, yala 1n 86 |
| full-island | s | T | Aug | great | OK (76) | sigiriya 2n 82, polonnaruwa 1n 80, trinco 1n 90, kandy 1n 72, ella 1n 58, yala 1n 70 |
| full-island | s | T | Sep | great | OK (67) | sigiriya 2n 76, polonnaruwa 1n 74, trinco 1n 80, kandy 1n 62, ella 1n 60, yala 1n 38 |
| giants-at-the-water | main | E | Jul | great | OK (75) | sigiriya 3n 82, kandy 1n 66, ella 1n 50, yala 1n 86 |
| giants-at-the-water | main | E | Aug | great | OK (74) | sigiriya 3n 82, kandy 1n 72, ella 1n 58, yala 1n 70 |
| giants-at-the-water | main | E | Sep | great | OK (65) | sigiriya 3n 76, kandy 1n 62, ella 1n 60, yala 1n 38 |
| grand-island | s | T | Jun | great | OK (77) | sigiriya 3n 80, anuradhapura 1n 78, trinco 1n 90, kandy 1n 50, ella 1n 55, arugam 1n 92, yala 1n 84 |
| grand-island | s | T | Jul | great | OK (79) | sigiriya 3n 82, anuradhapura 1n 80, trinco 1n 92, kandy 1n 66, ella 1n 50, arugam 1n 94, yala 1n 86 |
| grand-island | s | T | Aug | great | OK (79) | sigiriya 3n 82, anuradhapura 1n 80, trinco 1n 90, kandy 1n 72, ella 1n 58, arugam 1n 92, yala 1n 70 |
| grand-island | s | T | Sep | great | OK (69) | sigiriya 3n 76, anuradhapura 1n 74, trinco 1n 80, kandy 1n 62, ella 1n 60, arugam 1n 82, yala 1n 38 |
| green-season-east | main | S | Jun | great | OK (76) | sigiriya 3n 80, trinco 1n 90, kandy 1n 50 |
| green-season-east | main | S | Sep | great | OK (74) | sigiriya 3n 76, trinco 1n 80, kandy 1n 62 |
| kandy-stopover | main | A | Jul | great | OK (66) | kandy 2n 66 |
| kandy-stopover | main | A | Aug | great | OK (72) | kandy 2n 72 |
| kandy-stopover | main | A | Sep | great | OK (62) | kandy 2n 62 |
| ramayana-trail | main | A | Aug | great | OK (51) | kandy 2n 72, nuwara 1n 44, ella 1n 58, mirissa 1n 28, galle 1n 32 |
| ramayana-trail | main | A | Sep | great | OK (54) | kandy 2n 62, nuwara 1n 56, ella 1n 60, mirissa 1n 40, galle 1n 42 |
| rapids-peaks-mist | s | Q | Jul | great | OK (62) | kandy 3n 66, nuwara 2n 36, ella 2n 50, arugam 2n 94 |
| rapids-peaks-mist | s | Q | Aug | great | OK (67) | kandy 3n 72, nuwara 2n 44, ella 2n 58, arugam 2n 92 |
| slow-gentle | s | T | Jun | great | OK (65) | sigiriya 2n 80, trinco 1n 90, kandy 1n 50, ella 1n 55, nuwara 1n 34 |
| slow-gentle | s | T | Jul | great | OK (68) | sigiriya 2n 82, trinco 1n 92, kandy 1n 66, ella 1n 50, nuwara 1n 36 |
| slow-gentle | s | T | Aug | great | OK (71) | sigiriya 2n 82, trinco 1n 90, kandy 1n 72, ella 1n 58, nuwara 1n 44 |
| slow-gentle | s | T | Sep | great | OK (68) | sigiriya 2n 76, trinco 1n 80, kandy 1n 62, ella 1n 60, nuwara 1n 56 |
| summer-family | main | S | Jun | great | OK (66) | sigiriya 2n 80, trinco 1n 90, kandy 1n 50, ella 1n 55, udawalawe 1n 82, bentota 1n 24 |
| summer-family | main | S | Jul | great | OK (69) | sigiriya 2n 82, trinco 1n 92, kandy 1n 66, ella 1n 50, udawalawe 1n 88, bentota 1n 26 |
| summer-family | main | S | Aug | great | OK (72) | sigiriya 2n 82, trinco 1n 90, kandy 1n 72, ella 1n 58, udawalawe 1n 90, bentota 1n 30 |
| summer-family | main | S | Sep | great | OK (68) | sigiriya 2n 76, trinco 1n 80, kandy 1n 62, ella 1n 60, udawalawe 1n 84, bentota 1n 40 |
| summer-honeymoon | main | S | Jun | great | OK (70) | kandy 2n 50, sigiriya 2n 80, trinco 1n 90 |
| summer-honeymoon | main | S | Jul | great | OK (78) | kandy 2n 66, sigiriya 2n 82, trinco 1n 92 |
| summer-honeymoon | main | S | Sep | great | OK (71) | kandy 2n 62, sigiriya 2n 76, trinco 1n 80 |
| summer-island | main | S | Jun | great | OK (67) | sigiriya 3n 80, trinco 1n 90, kandy 1n 50, nuwara 1n 34, ella 1n 55 |
| summer-island | main | S | Jul | great | OK (70) | sigiriya 3n 82, trinco 1n 92, kandy 1n 66, nuwara 1n 36, ella 1n 50 |
| summer-island | main | S | Aug | great | OK (73) | sigiriya 3n 82, trinco 1n 90, kandy 1n 72, nuwara 1n 44, ella 1n 58 |
| summer-island | main | S | Sep | great | OK (69) | sigiriya 3n 76, trinco 1n 80, kandy 1n 62, nuwara 1n 56, ella 1n 60 |
| tea-hills-trains | main | A | Jul | great | OK (61) | kandy 2n 66, ella 1n 50 |
| tea-hills-trains | main | A | Aug | great | OK (67) | kandy 2n 72, ella 1n 58 |
| tea-hills-trains | main | A | Sep | great | OK (61) | kandy 2n 62, ella 1n 60 |
| winter-sun | s | M | May | great | OK (71) | kandy 2n 56, ella 1n 55, arugam 1n 88, polonnaruwa 1n 72, trinco 2n 86, sigiriya 1n 72 |
| winter-sun | s | M | Jun | great | OK (73) | kandy 2n 50, ella 1n 55, arugam 1n 92, polonnaruwa 1n 78, trinco 2n 90, sigiriya 1n 80 |
| winter-sun | s | M | Jul | great | OK (78) | kandy 2n 66, ella 1n 50, arugam 1n 94, polonnaruwa 1n 80, trinco 2n 92, sigiriya 1n 82 |
| winter-sun | s | M | Sep | great | OK (72) | kandy 2n 62, ella 1n 60, arugam 1n 82, polonnaruwa 1n 74, trinco 2n 80, sigiriya 1n 76 |

## Pattern E: Event trips (their months are about the event, not the weather) (29)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| christmas | main | X | Feb | poor | great (86) | sigiriya 2n 86, kandy 1n 86, ella 1n 90, yala 1n 76, mirissa 1n 92, galle 1n 88 |
| christmas | main | X | Mar | poor | great (85) | sigiriya 2n 88, kandy 1n 86, ella 1n 84, yala 1n 80, mirissa 1n 86, galle 1n 84 |
| christmas | main | X | Apr | poor | OK (65) | sigiriya 2n 62, kandy 1n 70, ella 1n 62, yala 1n 68, mirissa 1n 66, galle 1n 68 |
| christmas | main | X | May | poor | OK (57) | sigiriya 2n 72, kandy 1n 56, ella 1n 55, yala 1n 72, mirissa 1n 32, galle 1n 38 |
| christmas | main | X | Jun | poor | OK (57) | sigiriya 2n 80, kandy 1n 50, ella 1n 55, yala 1n 84, mirissa 1n 22, galle 1n 28 |
| christmas | main | X | Jul | poor | OK (60) | sigiriya 2n 82, kandy 1n 66, ella 1n 50, yala 1n 86, mirissa 1n 24, galle 1n 30 |
| christmas | main | X | Aug | poor | OK (61) | sigiriya 2n 82, kandy 1n 72, ella 1n 58, yala 1n 70, mirissa 1n 28, galle 1n 32 |
| christmas | main | X | Sep | poor | OK (56) | sigiriya 2n 76, kandy 1n 62, ella 1n 60, yala 1n 38, mirissa 1n 40, galle 1n 42 |
| christmas | main | X | Dec | great | OK (59) | sigiriya 2n 42, kandy 1n 62, ella 1n 68, yala 1n 56, mirissa 1n 74, galle 1n 72 |
| kandy-perahera | main | P | Jan | poor | OK (74) | kandy 3n 80, sigiriya 2n 66 |
| kandy-perahera | main | P | Feb | poor | great (86) | kandy 3n 86, sigiriya 2n 86 |
| kandy-perahera | main | P | Mar | poor | great (87) | kandy 3n 86, sigiriya 2n 88 |
| kandy-perahera | main | P | Apr | poor | OK (67) | kandy 3n 70, sigiriya 2n 62 |
| kandy-perahera | main | P | May | poor | OK (62) | kandy 3n 56, sigiriya 2n 72 |
| kandy-perahera | main | P | Jun | poor | OK (62) | kandy 3n 50, sigiriya 2n 80 |
| kandy-perahera | main | P | Jul | great | OK (72) | kandy 3n 66, sigiriya 2n 82 |
| kandy-perahera | main | P | Aug | great | OK (76) | kandy 3n 72, sigiriya 2n 82 |
| kandy-perahera | main | P | Sep | poor | OK (68) | kandy 3n 62, sigiriya 2n 76 |
| kandy-perahera | main | P | Dec | poor | OK (54) | kandy 3n 62, sigiriya 2n 42 |
| little-trackers | main | O | Jan | poor | OK (77) | sigiriya 3n 66, kandy 2n 80, ella 2n 88, udawalawe 1n 68, galle 2n 85 |
| little-trackers | main | O | Feb | poor | great (86) | sigiriya 3n 86, kandy 2n 86, ella 2n 90, udawalawe 1n 76, galle 2n 88 |
| little-trackers | main | O | Mar | poor | great (85) | sigiriya 3n 88, kandy 2n 86, ella 2n 84, udawalawe 1n 76, galle 2n 84 |
| little-trackers | main | O | Apr | poor | OK (65) | sigiriya 3n 62, kandy 2n 70, ella 2n 62, udawalawe 1n 66, galle 2n 68 |
| little-trackers | main | O | May | poor | OK (58) | sigiriya 3n 72, kandy 2n 56, ella 2n 55, udawalawe 1n 68, galle 2n 38 |
| little-trackers | main | O | Jun | poor | OK (59) | sigiriya 3n 80, kandy 2n 50, ella 2n 55, udawalawe 1n 82, galle 2n 28 |
| little-trackers | main | O | Jul | poor | OK (63) | sigiriya 3n 82, kandy 2n 66, ella 2n 50, udawalawe 1n 88, galle 2n 30 |
| little-trackers | main | O | Aug | poor | OK (66) | sigiriya 3n 82, kandy 2n 72, ella 2n 58, udawalawe 1n 90, galle 2n 32 |
| little-trackers | main | O | Oct | great | poor (46) | sigiriya 3n 46, kandy 2n 46, ella 2n 42, udawalawe 1n 50, galle 2n 50 |
| little-trackers | main | O | Nov | great | poor (41) | sigiriya 3n 34, kandy 2n 40, ella 2n 44, udawalawe 1n 44, galle 2n 50 |

## Pattern F: Trip says poor in December to March; stops say OK (13)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| big-kids-island | main | S | Jan | poor | OK (65) | sigiriya 2n 66, kandy 1n 80, ella 1n 88, arugam 1n 24, udawalawe 1n 68 |
| big-kids-island | main | S | Feb | poor | OK (76) | sigiriya 2n 86, kandy 1n 86, ella 1n 90, arugam 1n 34, udawalawe 1n 76 |
| big-kids-island | main | S | Mar | poor | OK (79) | sigiriya 2n 88, kandy 1n 86, ella 1n 84, arugam 1n 52, udawalawe 1n 76 |
| giants-at-the-water | main | E | Jan | poor | OK (71) | sigiriya 3n 66, kandy 1n 80, ella 1n 88, yala 1n 62 |
| giants-at-the-water | main | E | Dec | poor | OK (52) | sigiriya 3n 42, kandy 1n 62, ella 1n 68, yala 1n 56 |
| green-season-east | main | S | Jan | poor | OK (60) | sigiriya 3n 66, trinco 1n 22, kandy 1n 80 |
| green-season-east | main | S | Feb | poor | OK (75) | sigiriya 3n 86, trinco 1n 32, kandy 1n 86 |
| summer-family | main | S | Jan | poor | OK (68) | sigiriya 2n 66, trinco 1n 22, kandy 1n 80, ella 1n 88, udawalawe 1n 68, bentota 1n 88 |
| summer-family | main | S | Feb | poor | OK (78) | sigiriya 2n 86, trinco 1n 32, kandy 1n 86, ella 1n 90, udawalawe 1n 76, bentota 1n 90 |
| summer-family | main | S | Dec | poor | OK (52) | sigiriya 2n 42, trinco 1n 18, kandy 1n 62, ella 1n 68, udawalawe 1n 56, bentota 1n 74 |
| summer-honeymoon | main | S | Jan | poor | OK (63) | kandy 2n 80, sigiriya 2n 66, trinco 1n 22 |
| summer-honeymoon | main | S | Feb | poor | OK (75) | kandy 2n 86, sigiriya 2n 86, trinco 1n 32 |
| summer-island | main | S | Jan | poor | OK (68) | sigiriya 3n 66, trinco 1n 22, kandy 1n 80, nuwara 1n 90, ella 1n 88 |

## Pattern G: Other (39)

| Trip | Route | Season type | Month | Trip says | Stops say (score) | Stops (nights, score) |
|---|---|---|---|---|---|---|
| ayurveda-retreat | main | Y | May | OK | poor (35) | bentota 2n 34, galle 1n 38 |
| ayurveda-retreat | main | Y | Jun | OK | poor (25) | bentota 2n 24, galle 1n 28 |
| ayurveda-retreat | main | Y | Jul | OK | poor (27) | bentota 2n 26, galle 1n 30 |
| ayurveda-retreat | main | Y | Aug | OK | poor (31) | bentota 2n 30, galle 1n 32 |
| ayurveda-retreat | main | Y | Sep | OK | poor (41) | bentota 2n 40, galle 1n 42 |
| beach-romance | main | W | May | OK | poor (36) | galle 2n 38, mirissa 1n 32 |
| culture-calm | main | T | Jan | great | OK (79) | sigiriya 2n 66, kandy 1n 80, ella 1n 88, tangalle 1n 88, mirissa 1n 88 |
| culture-temples | main | — | Jan | great | OK (73) | anuradhapura 2n 66, kandy 2n 80 |
| deep-dive | main | G | Jan | great | OK (73) | sigiriya 3n 66, kandy 1n 80, ella 1n 88, yala 1n 62, galle 1n 85 |
| family-island | main | T | Jan | great | OK (77) | sigiriya 3n 66, kandy 1n 80, nuwara 1n 90, ella 1n 88, yala 1n 62, mirissa 1n 88, hikkaduwa 1n 90 |
| full-island | main | T | Jan | great | OK (77) | sigiriya 2n 66, polonnaruwa 1n 64, kandy 1n 80, nuwara 1n 90, ella 1n 88, yala 1n 62, mirissa 1n 88, galle 1n 85 |
| giants-at-the-water | main | E | Apr | poor | OK (64) | sigiriya 3n 62, kandy 1n 70, ella 1n 62, yala 1n 68 |
| giants-at-the-water | main | E | May | poor | OK (67) | sigiriya 3n 72, kandy 1n 56, ella 1n 55, yala 1n 72 |
| grand-island | main | T | Jan | great | OK (76) | sigiriya 3n 66, anuradhapura 1n 66, kandy 1n 80, ella 1n 88, yala 1n 62, tangalle 1n 88, mirissa 1n 88, galle 1n 85 |
| hills-sea-breeze | main | G | Jun | OK | poor (46) | kandy 2n 50, ella 1n 55, galle 1n 28 |
| honeymoon | main | W | Jan | great | OK (79) | sigiriya 2n 66, kandy 1n 80, ella 1n 88, mirissa 1n 88, galle 1n 85 |
| honeymoon | main | W | Jun | poor | OK (53) | sigiriya 2n 80, kandy 1n 50, ella 1n 55, mirissa 1n 22, galle 1n 28 |
| honeymoon | main | W | Jul | poor | OK (56) | sigiriya 2n 82, kandy 1n 66, ella 1n 50, mirissa 1n 24, galle 1n 30 |
| honeymoon | main | W | Aug | poor | OK (59) | sigiriya 2n 82, kandy 1n 72, ella 1n 58, mirissa 1n 28, galle 1n 32 |
| honeymoon | main | W | Sep | poor | OK (59) | sigiriya 2n 76, kandy 1n 62, ella 1n 60, mirissa 1n 40, galle 1n 42 |
| kings-temples-tea | main | G | Jan | great | OK (76) | sigiriya 2n 66, anuradhapura 2n 66, kandy 2n 80, ella 1n 88, mirissa 2n 88 |
| ramayana-trail | main | A | May | OK | poor (47) | kandy 2n 56, nuwara 1n 42, ella 1n 55, mirissa 1n 32, galle 1n 38 |
| ramayana-trail | main | A | Jun | OK | poor (40) | kandy 2n 50, nuwara 1n 34, ella 1n 55, mirissa 1n 22, galle 1n 28 |
| slow-coast-healing | main | Y | May | OK | poor (36) | bentota 2n 34, galle 2n 38 |
| slow-coast-healing | main | Y | Jun | OK | poor (26) | bentota 2n 24, galle 2n 28 |
| slow-coast-healing | main | Y | Jul | OK | poor (28) | bentota 2n 26, galle 2n 30 |
| slow-coast-healing | main | Y | Aug | OK | poor (31) | bentota 2n 30, galle 2n 32 |
| slow-coast-healing | main | Y | Sep | OK | poor (41) | bentota 2n 40, galle 2n 42 |
| the-classic | main | G | Jan | great | OK (76) | sigiriya 1n 66, kandy 1n 80, ella 1n 88, yala 1n 62, galle 1n 85 |
| wildlife-birds | main | B | Jan | great | OK (69) | sinharaja 2n 66, udawalawe 1n 68, yala 2n 62, mirissa 1n 88 |
| wildlife-birds | main | B | Jun | poor | OK (55) | sinharaja 2n 30, udawalawe 1n 82, yala 2n 84, mirissa 1n 22 |
| wildlife-birds | main | B | Jul | poor | OK (59) | sinharaja 2n 34, udawalawe 1n 88, yala 2n 86, mirissa 1n 24 |
| wildlife-birds | main | B | Aug | poor | OK (62) | sinharaja 2n 56, udawalawe 1n 90, yala 2n 70, mirissa 1n 28 |
| wildlife-birds | main | B | Sep | poor | OK (54) | sinharaja 2n 62, udawalawe 1n 84, yala 2n 38, mirissa 1n 40 |
| wildlife-whales | main | V | Jan | great | OK (69) | sinharaja 1n 66, udawalawe 1n 68, yala 2n 62, mirissa 1n 88 |
| wildlife-whales | main | V | Jun | poor | OK (60) | sinharaja 1n 30, udawalawe 1n 82, yala 2n 84, mirissa 1n 22 |
| wildlife-whales | main | V | Jul | poor | OK (64) | sinharaja 1n 34, udawalawe 1n 88, yala 2n 86, mirissa 1n 24 |
| wildlife-whales | main | V | Aug | poor | OK (63) | sinharaja 1n 56, udawalawe 1n 90, yala 2n 70, mirissa 1n 28 |
| wildlife-whales | main | V | Sep | poor | OK (52) | sinharaja 1n 62, udawalawe 1n 84, yala 2n 38, mirissa 1n 40 |
