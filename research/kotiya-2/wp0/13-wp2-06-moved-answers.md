# WP2-06: answers that would move (trial, not built)

Date: 2026-12-31. Builder trial for Dulan (W2-Q4: "fix, show the list first"). Nothing here is built.

## The 4 possible double counts

| Signal | Read by | What the trial found | Answers that move if changed |
| --- | --- | --- | --- |
| Share of the first feeling's best things | `interest` and `firstTileLead` | A real double count: the same number is read twice | **264 of 766** |
| Season | `season` (each stop's month score) and `outOfSeason` (the route type is out of season) | Two different signals. The multiplier never decides today: out-of-season routes are searched only when no in-season route works | 0 (removing it changes nothing) |
| Road minutes | `pace` (drive over the daily cap) and `efficiency` (detour over the shortest order) | Two different signals | 224 if the detour part is removed, so it matters |
| Hotel count | `efficiency` (number of hotels outside the preferred range) and `stay` (nights at each hotel, one-night stops) | Two different signals | 14 if the hotel-count part moves into `stay` |

## If the first-feeling double count is removed

- Best match has **less of the first feeling in 140 answers**, more in 4, the same in 120.
- Status changes in 18 answers: alternatives to exact 11, exact to provisional 5, provisional to exact 1, alternatives to provisional 1.
- Changed answers by first feeling: tea 71, wild 57, hist 57, loc 28, beach 20, coastal 18, adv 8, ayur 5.
- Example: honeymoon, History then Tea, 7 nights, January. Today: Sigiriya 3, Nuwara Eliya 2. After: Kandy 2, Ella 2, Bentota 2 (history things per night 0.86 to 0.43).

## All 264 moved answers

"Value" is the first feeling's things per night in Best match (main thing 1, side thing 0.5).

| Group | Feelings | Month | Nights | Status before → after | Value before → after | Best match stays before | after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| family | adv | May | 18 | exact | 0.25 → 0.25 | airport:1 sigiriya:3 polonnaruwa:2 ella:3 hikkaduwa:3 bentota:6 | airport:1 polonnaruwa:2 sigiriya:3 nuwara:2 haputale:2 hikkaduwa:3 bentota:5 |
| friends | adv | Jul | 3 | exact | 1.33 → 1.33 | kitulgala:1 sigiriya:1 airport:1 | kitulgala:1 sigiriya:1 airport:1 |
| solo | adv | Jan | 7 | exact | 0.79 → 0.79 | kitulgala:1 ella:3 ahangama:2 airport:1 | kitulgala:1 ella:3 ahangama:2 airport:1 |
| solo | adv | Mar | 7 | exact | 0.93 → 0.79 | airport:1 sigiriya:3 haputale:2 hikkaduwa:1 | kitulgala:1 ella:3 ahangama:2 airport:1 |
| solo | adv | Jul | 7 | exact | 0.86 → 0.79 | airport:1 sigiriya:2 ella:2 bentota:2 | kitulgala:1 ella:3 udawalawe:1 bentota:2 |
| solo | adv | Aug | 7 | exact | 0.86 → 0.64 | airport:1 sigiriya:2 ella:2 bentota:2 | airport:1 sinharaja:1 ella:3 udawalawe:1 airport:1 |
| solo | adv | Sep | 7 | exact | 0.86 → 0.79 | airport:1 sigiriya:2 ella:2 bentota:2 | kitulgala:1 ella:3 udawalawe:1 bentota:2 |
| solo | adv | Dec | 7 | exact | 0.79 → 0.79 | kitulgala:1 ella:3 ahangama:2 airport:1 | kitulgala:1 ella:3 ahangama:2 airport:1 |
| honeymoon | ayur | May | 10 | exact | 0.10 → 0.10 | airport:1 sigiriya:3 ella:3 galle:2 airport:1 | airport:1 sigiriya:3 ella:3 galle:2 airport:1 |
| solo | ayur | Jan | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 ella:3 hiriketiya:3 hikkaduwa:2 | airport:1 sigiriya:3 ella:3 hiriketiya:3 hikkaduwa:2 |
| solo | ayur | Mar | 12 | exact | 0.08 → 0.08 | hikkaduwa:2 hiriketiya:3 ella:3 sigiriya:3 airport:1 | hikkaduwa:2 hiriketiya:3 ella:3 sigiriya:3 airport:1 |
| solo | ayur | May | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 |
| solo | ayur | Dec | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 ella:3 hiriketiya:3 hikkaduwa:2 | airport:1 sigiriya:3 ella:3 hiriketiya:3 hikkaduwa:2 |
| family | beach | Jan | 10 | exact | 0.50 → 0.45 | hikkaduwa:2 hiriketiya:3 ahangama:3 bentota:2 | hikkaduwa:3 galle:2 hiriketiya:4 airport:1 |
| family | beach | Mar | 10 | exact | 0.50 → 0.45 | hikkaduwa:2 hiriketiya:3 ahangama:3 bentota:2 | hikkaduwa:3 galle:2 hiriketiya:4 airport:1 |
| family | beach | Nov | 10 | exact | 0.50 → 0.45 | hikkaduwa:2 hiriketiya:3 ahangama:3 bentota:2 | hikkaduwa:3 galle:2 hiriketiya:4 airport:1 |
| family | beach | Dec | 10 | exact | 0.50 → 0.45 | hikkaduwa:2 hiriketiya:3 ahangama:3 bentota:2 | hikkaduwa:3 galle:2 hiriketiya:4 airport:1 |
| friends | beach | Jan | 14 | exact | 0.50 → 0.46 | hikkaduwa:2 hiriketiya:4 ella:2 ahangama:4 bentota:2 | hikkaduwa:2 mirissa:3 haputale:2 hiriketiya:3 ahangama:3 airport:1 |
| friends | beach | Mar | 14 | exact | 0.50 → 0.46 | hikkaduwa:2 hiriketiya:4 ella:2 ahangama:4 bentota:2 | hikkaduwa:2 mirissa:3 haputale:2 hiriketiya:3 ahangama:3 airport:1 |
| friends | beach | Sep | 14 | exact | 0.07 → 0.07 | airport:1 sigiriya:3 pasikudah:4 ella:3 udawalawe:2 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:3 udawalawe:2 airport:1 |
| friends | beach | Nov | 14 | exact | 0.50 → 0.46 | hikkaduwa:2 hiriketiya:4 ella:2 ahangama:4 bentota:2 | hikkaduwa:2 mirissa:3 haputale:2 hiriketiya:3 ahangama:3 airport:1 |
| friends | beach | Dec | 14 | exact | 0.50 → 0.46 | hikkaduwa:2 hiriketiya:4 ella:2 ahangama:4 bentota:2 | hikkaduwa:2 mirissa:3 haputale:2 hiriketiya:3 ahangama:3 airport:1 |
| honeymoon | beach | May | 18 | exact | 0.19 → 0.19 | airport:1 sigiriya:2 polonnaruwa:2 ella:3 hiriketiya:4 bentota:6 | airport:1 sigiriya:2 polonnaruwa:2 ella:3 hiriketiya:4 bentota:6 |
| honeymoon | beach | Sep | 18 | exact | 0.19 → 0.19 | airport:1 sigiriya:2 polonnaruwa:2 ella:3 ahangama:4 bentota:6 | airport:1 sigiriya:2 polonnaruwa:2 ella:3 ahangama:4 bentota:6 |
| slow | beach | Jan | 12 | exact | 0.54 → 0.54 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 |
| slow | beach | Mar | 12 | exact | 0.54 → 0.54 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 |
| slow | beach | May | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 |
| slow | beach | Jul | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 |
| slow | beach | Aug | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 |
| slow | beach | Sep | 12 | exact | 0.08 → 0.08 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:2 udawalawe:1 airport:1 |
| slow | beach | Nov | 12 | exact | 0.54 → 0.54 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 |
| slow | beach | Dec | 12 | exact | 0.54 → 0.54 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 | hikkaduwa:2 hiriketiya:4 ahangama:4 bentota:2 |
| solo | beach | May | 21 | exact | 0.17 → 0.14 | airport:1 sigiriya:3 polonnaruwa:2 ella:3 haputale:2 hiriketiya:4 bentota:6 | airport:1 kandy:2 sigiriya:3 trinco:6 pasikudah:4 haputale:2 yala:2 airport:1 |
| couple | coastal | Mar | 14 | exact | 0.79 → 0.79 | airport:1 galle:2 mirissa:3 haputale:2 hiriketiya:4 hikkaduwa:2 | airport:1 galle:2 mirissa:3 haputale:2 hiriketiya:4 hikkaduwa:2 |
| couple | coastal | May | 14 | provisional | 0.14 → 0.07 | airport:1 kandy:3 arugam:5 ella:2 yala:2 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:3 yala:2 airport:1 |
| couple | coastal | Jul | 14 | provisional | 0.14 → 0.07 | airport:1 kandy:3 arugam:5 ella:2 udawalawe:2 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:3 udawalawe:2 airport:1 |
| couple | coastal | Aug | 14 | provisional | 0.14 → 0.07 | airport:1 kandy:3 arugam:5 ella:2 udawalawe:2 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:3 udawalawe:2 airport:1 |
| couple | coastal | Dec | 14 | exact | 0.79 → 0.79 | airport:1 galle:2 mirissa:3 haputale:2 hiriketiya:4 hikkaduwa:2 | airport:1 galle:2 mirissa:3 haputale:2 hiriketiya:4 hikkaduwa:2 |
| family | coastal | May | 18 | provisional | 0.39 → 0.33 | airport:1 anuradhapura:2 polonnaruwa:2 haputale:2 mirissa:6 ahangama:4 airport:1 | airport:1 anuradhapura:2 sigiriya:3 ella:3 hiriketiya:4 ahangama:4 airport:1 |
| family | coastal | Jul | 18 | provisional | 0.39 → 0.33 | airport:1 sinharaja:2 haputale:2 udawalawe:2 mirissa:6 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 yala:2 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| family | coastal | Aug | 18 | provisional | 0.39 → 0.33 | airport:1 sinharaja:2 haputale:2 udawalawe:2 mirissa:6 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 yala:2 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| family | coastal | Sep | 18 | provisional | 0.39 → 0.33 | airport:1 sinharaja:2 haputale:2 udawalawe:2 mirissa:6 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 ella:2 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| slow | coastal | Jan | 21 | provisional | 0.52 → 0.52 | airport:1 tangalle:6 galle:6 ahangama:4 bentota:4 | airport:1 galle:6 hiriketiya:4 ahangama:4 bentota:6 |
| slow | coastal | Mar | 21 | provisional | 0.52 → 0.52 | airport:1 tangalle:6 galle:6 ahangama:4 bentota:4 | airport:1 galle:6 hiriketiya:4 ahangama:4 bentota:6 |
| slow | coastal | May | 21 | provisional | 0.33 → 0.29 | airport:1 anuradhapura:2 polonnaruwa:2 ella:3 mirissa:6 galle:6 airport:1 | airport:1 kandy:3 sigiriya:3 ella:3 hiriketiya:4 galle:6 airport:1 |
| slow | coastal | Jul | 21 | provisional | 0.33 → 0.29 | airport:1 sinharaja:2 haputale:2 udawalawe:2 yala:3 mirissa:6 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| slow | coastal | Aug | 21 | provisional | 0.33 → 0.29 | airport:1 sinharaja:2 haputale:2 ella:3 udawalawe:2 mirissa:6 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| slow | coastal | Sep | 21 | provisional | 0.33 → 0.29 | airport:1 sinharaja:2 haputale:2 ella:3 udawalawe:2 mirissa:6 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 ella:3 udawalawe:2 hiriketiya:4 galle:6 airport:1 |
| slow | coastal | Nov | 21 | provisional | 0.52 → 0.52 | airport:1 galle:6 tangalle:5 hiriketiya:4 ahangama:4 airport:1 | airport:1 galle:6 tangalle:5 hiriketiya:4 ahangama:4 airport:1 |
| slow | coastal | Dec | 21 | provisional | 0.52 → 0.52 | airport:1 tangalle:6 galle:6 ahangama:4 bentota:4 | airport:1 galle:6 hiriketiya:4 ahangama:4 bentota:6 |
| solo | coastal | May | 7 | provisional | 0.14 → 0.14 | airport:1 kalpitiya:3 anuradhapura:2 airport:1 | airport:1 kalpitiya:3 anuradhapura:2 airport:1 |
| family | hist | Mar | 5 | exact | 0.70 → 0.60 | airport:1 sigiriya:2 wilpattu:1 airport:1 | airport:1 kandy:2 bentota:2 |
| friends | hist | Dec | 8 | exact | 0.75 → 0.69 | airport:1 sigiriya:2 nuwara:2 tangalle:2 airport:1 | airport:1 nuwara:2 kandy:1 ahangama:2 bentota:2 |
| honeymoon | hist | Jan | 10 | exact | 0.85 → 0.85 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 |
| honeymoon | hist | Mar | 10 | exact | 0.85 → 0.85 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 |
| honeymoon | hist | Jul | 10 | exact | 0.60 → 0.50 | airport:1 sigiriya:3 ella:3 tangalle:2 airport:1 | airport:1 kandy:3 arugam:3 nuwara:2 airport:1 |
| honeymoon | hist | Aug | 10 | exact | 0.60 → 0.50 | airport:1 sigiriya:3 ella:3 tangalle:2 airport:1 | airport:1 kandy:3 arugam:3 nuwara:2 airport:1 |
| honeymoon | hist | Sep | 10 | exact | 0.60 → 0.60 | airport:1 sigiriya:3 ella:3 tangalle:2 airport:1 | airport:1 sigiriya:3 ella:3 tangalle:2 airport:1 |
| honeymoon | hist | Nov | 10 | exact | 0.85 → 0.85 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 |
| honeymoon | hist | Dec | 10 | exact | 0.85 → 0.85 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 | airport:1 sigiriya:3 nuwara:2 tangalle:2 galle:1 airport:1 |
| couple | hist+tea | Jan | 10 | exact | 0.75 → 0.75 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| couple | hist+tea | Jan | 12 | exact | 0.79 → 0.71 | airport:1 sigiriya:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 yala:2 ahangama:3 airport:1 |
| family | hist+tea | Jan | 10 | exact | 0.55 → 0.45 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:2 airport:1 | airport:1 nuwara:2 kandy:2 galle:2 bentota:3 |
| family | hist+tea | Aug | 12 | provisional | 0.33 → 0.25 | airport:1 kandy:4 arugam:4 nuwara:2 airport:1 | airport:1 kandy:3 arugam:3 ella:2 yala:2 airport:1 |
| family | hist+tea | Aug | 7 | provisional | 0.29 → 0.29 | airport:1 sigiriya:3 nuwara:2 airport:1 | airport:1 kandy:2 haputale:2 bentota:2 |
| friends | hist+tea | Jan | 10 | exact | 0.75 → 0.75 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| friends | hist+tea | Jan | 12 | exact | 0.79 → 0.71 | airport:1 sigiriya:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 yala:2 ahangama:3 airport:1 |
| honeymoon | hist+tea | Jan | 10 | exact | 0.75 → 0.75 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| honeymoon | hist+tea | Jan | 12 | exact | 0.79 → 0.71 | airport:1 sigiriya:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 yala:2 ahangama:3 airport:1 |
| honeymoon | hist+tea | Jan | 7 | exact | 0.86 → 0.43 | airport:1 sigiriya:3 nuwara:2 airport:1 | airport:1 kandy:2 ella:2 bentota:2 |
| honeymoon | hist+tea | Aug | 10 | provisional | 0.70 → 0.50 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 kandy:3 ella:3 ahangama:2 airport:1 |
| honeymoon | hist+tea | Aug | 7 | provisional | 0.71 → 0.43 | airport:1 sigiriya:3 nuwara:2 airport:1 | airport:1 kandy:2 ella:2 bentota:2 |
| slow | hist+tea | Jan | 10 | exact | 0.55 → 0.45 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:2 airport:1 | airport:1 nuwara:2 kandy:2 galle:2 bentota:3 |
| slow | hist+tea | Aug | 12 | provisional | 0.33 → 0.25 | airport:1 kandy:4 arugam:4 nuwara:2 airport:1 | airport:1 kandy:3 arugam:3 ella:2 yala:2 airport:1 |
| slow | hist+tea | Aug | 7 | provisional | 0.29 → 0.29 | airport:1 sigiriya:3 nuwara:2 airport:1 | airport:1 kandy:2 haputale:2 bentota:2 |
| solo | hist+tea | Jan | 10 | exact | 0.75 → 0.75 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| solo | hist+tea | Jan | 12 | exact | 0.79 → 0.71 | airport:1 sigiriya:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 sigiriya:3 ella:2 yala:2 ahangama:3 airport:1 |
| couple | hist+wild+beach | Jan | 35 | exact | 0.30 → 0.27 | airport:1 sigiriya:3 kandy:4 nuwara:2 ella:3 yala:3 udawalawe:2 sinharaja:3 kitulgala:1 bentota:6 galle:6 airport:1 | airport:1 sigiriya:3 kandy:4 nuwara:2 ella:3 yala:3 udawalawe:2 sinharaja:3 kitulgala:1 mirissa:6 galle:6 airport:1 |
| couple | hist+wild+beach | Jan | 8 | alternatives | 0.75 → 0.50 | airport:1 sigiriya:3 haputale:2 bentota:2 | airport:1 nuwara:2 kandy:1 bentota:2 hikkaduwa:2 |
| couple | hist+wild+beach | Mar | 8 | alternatives | 0.75 → 0.75 | airport:1 sigiriya:3 haputale:2 bentota:2 | airport:1 sigiriya:3 haputale:2 bentota:2 |
| couple | hist+wild+beach | Jul | 8 | alternatives | 0.69 → 0.56 | airport:1 yala:2 kitulgala:1 sigiriya:3 airport:1 | airport:1 kalpitiya:3 sigiriya:3 airport:1 |
| couple | hist+wild+beach | Aug | 8 | alternatives | 0.75 → 0.56 | airport:1 sigiriya:3 haputale:2 bentota:2 | airport:1 kalpitiya:3 sigiriya:3 airport:1 |
| couple | hist+wild+beach | Sep | 8 | alternatives | 0.81 → 0.75 | airport:1 sigiriya:2 haputale:2 ahangama:2 airport:1 | airport:1 sigiriya:3 haputale:2 bentota:2 |
| couple | hist+wild+beach | Nov | 8 | alternatives | 0.69 → 0.69 | airport:1 sigiriya:2 haputale:2 galle:2 airport:1 | airport:1 sigiriya:2 haputale:2 galle:2 airport:1 |
| couple | hist+wild+beach | Dec | 8 | alternatives | 0.75 → 0.50 | airport:1 sigiriya:3 haputale:2 bentota:2 | airport:1 nuwara:2 kandy:1 bentota:2 hikkaduwa:2 |
| family | hist+wild+beach | Jan | 10 | alternatives | 0.45 → 0.45 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 |
| family | hist+wild+beach | Mar | 10 | alternatives | 0.45 → 0.45 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 |
| family | hist+wild+beach | Aug | 10 | alternatives | 0.40 → 0.40 | airport:1 kandy:3 arugam:3 nuwara:2 airport:1 | airport:1 kandy:3 arugam:3 nuwara:2 airport:1 |
| family | hist+wild+beach | Sep | 10 | alternatives | 0.40 → 0.40 | airport:1 kandy:3 arugam:3 nuwara:2 airport:1 | airport:1 kandy:3 arugam:3 nuwara:2 airport:1 |
| family | hist+wild+beach | Nov | 10 | alternatives | 0.45 → 0.40 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 | airport:1 nuwara:2 kandy:2 bentota:3 hikkaduwa:2 |
| family | hist+wild+beach | Dec | 10 | alternatives | 0.45 → 0.45 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 | airport:1 nuwara:2 kandy:2 hiriketiya:3 hikkaduwa:2 |
| friends | hist+wild+beach | Jan | 14 | exact | 0.64 → 0.57 | airport:1 ahangama:3 hiriketiya:2 yala:2 nuwara:2 sigiriya:3 airport:1 | airport:1 ahangama:3 tangalle:2 yala:2 haputale:2 sigiriya:3 airport:1 |
| friends | hist+wild+beach | Mar | 14 | exact | 0.64 → 0.57 | airport:1 ahangama:3 hiriketiya:2 yala:2 nuwara:2 sigiriya:3 airport:1 | airport:1 ahangama:3 tangalle:2 yala:2 haputale:2 sigiriya:3 airport:1 |
| friends | hist+wild+beach | Sep | 14 | exact | 0.36 → 0.36 | airport:1 sigiriya:3 pasikudah:4 ella:3 udawalawe:2 airport:1 | airport:1 sigiriya:3 pasikudah:4 ella:3 udawalawe:2 airport:1 |
| friends | hist+wild+beach | Nov | 14 | exact | 0.64 → 0.57 | airport:1 ahangama:3 hiriketiya:2 yala:2 nuwara:2 sigiriya:3 airport:1 | airport:1 ahangama:3 tangalle:2 yala:2 haputale:2 sigiriya:3 airport:1 |
| friends | hist+wild+beach | Dec | 14 | exact | 0.64 → 0.57 | airport:1 ahangama:3 hiriketiya:2 yala:2 nuwara:2 sigiriya:3 airport:1 | airport:1 ahangama:3 tangalle:2 yala:2 haputale:2 sigiriya:3 airport:1 |
| honeymoon | hist+wild+beach | Mar | 18 | exact | 0.50 → 0.50 | airport:1 ahangama:4 bentota:2 sinharaja:2 yala:2 ella:3 sigiriya:3 airport:1 | airport:1 ahangama:4 bentota:2 sinharaja:2 yala:2 ella:3 sigiriya:3 airport:1 |
| honeymoon | hist+wild+beach | May | 18 | alternatives | 0.42 → 0.42 | airport:1 anuradhapura:2 sigiriya:3 pasikudah:4 arugam:5 nuwara:2 airport:1 | airport:1 anuradhapura:2 sigiriya:3 pasikudah:4 arugam:5 nuwara:2 airport:1 |
| honeymoon | hist+wild+beach | Aug | 18 | alternatives | 0.58 → 0.53 | airport:1 sigiriya:3 kandy:3 nuwara:2 tangalle:4 ahangama:4 airport:1 | airport:1 sigiriya:3 kandy:3 haputale:2 hiriketiya:4 ahangama:4 airport:1 |
| honeymoon | hist+wild+beach | Sep | 18 | alternatives | 0.53 → 0.47 | airport:1 sigiriya:3 kandy:3 nuwara:2 tangalle:4 ahangama:4 airport:1 | airport:1 sigiriya:3 kandy:3 haputale:2 hiriketiya:4 ahangama:4 airport:1 |
| honeymoon | hist+wild+beach | Nov | 18 | exact | 0.50 → 0.50 | airport:1 ahangama:4 bentota:2 sinharaja:2 yala:2 ella:3 sigiriya:3 airport:1 | airport:1 ahangama:4 bentota:2 sinharaja:2 yala:2 ella:3 sigiriya:3 airport:1 |
| slow | hist+wild+beach | Jan | 12 | alternatives | 0.46 → 0.46 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 |
| slow | hist+wild+beach | Mar | 12 | alternatives | 0.46 → 0.46 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 |
| slow | hist+wild+beach | Sep | 12 | exact | 0.33 → 0.25 | airport:1 kandy:3 arugam:3 ella:2 yala:2 airport:1 | airport:1 kandy:3 pasikudah:3 ella:2 yala:2 airport:1 |
| slow | hist+wild+beach | Nov | 12 | alternatives | 0.46 → 0.46 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 |
| slow | hist+wild+beach | Dec | 12 | alternatives | 0.46 → 0.46 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 | airport:1 nuwara:2 kandy:2 bentota:2 ahangama:4 airport:1 |
| solo | hist+wild+beach | Mar | 21 | exact | 0.50 → 0.50 | airport:1 sigiriya:3 kandy:3 nuwara:2 haputale:2 yala:3 udawalawe:2 ahangama:4 airport:1 | airport:1 sigiriya:3 kandy:3 nuwara:2 haputale:2 yala:3 udawalawe:2 ahangama:4 airport:1 |
| solo | hist+wild+beach | Sep | 21 | alternatives → exact | 0.45 → 0.40 | airport:1 sigiriya:3 anuradhapura:2 trinco:6 pasikudah:4 ella:2 nuwara:2 airport:1 | airport:1 sigiriya:3 anuradhapura:2 trinco:6 pasikudah:4 haputale:2 udawalawe:2 airport:1 |
| couple | loc | Jan | 10 | exact | 0.75 → 0.80 | airport:1 sinharaja:2 ella:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:2 yala:1 ahangama:3 airport:1 |
| couple | loc | Jan | 12 | exact | 0.67 → 0.67 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:1 ahangama:4 airport:1 |
| couple | loc | Jan | 8 | exact | 0.88 → 0.88 | airport:1 kandy:2 ella:2 ahangama:2 airport:1 | airport:1 sinharaja:1 ella:2 yala:1 ahangama:2 airport:1 |
| couple | loc | Mar | 8 | exact | 0.88 → 0.88 | airport:1 kandy:2 ella:2 ahangama:2 airport:1 | airport:1 sinharaja:1 ella:2 yala:1 ahangama:2 airport:1 |
| couple | loc | Jul | 8 | exact | 0.88 → 0.88 | airport:1 kandy:2 ella:2 ahangama:2 airport:1 | airport:1 sinharaja:1 ella:2 yala:1 ahangama:2 airport:1 |
| couple | loc | Aug | 12 | provisional | 0.63 → 0.58 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:2 galle:3 airport:1 |
| couple | loc | Aug | 8 | exact | 0.88 → 0.88 | airport:1 kandy:2 ella:2 ahangama:2 airport:1 | airport:1 sinharaja:1 ella:2 yala:1 ahangama:2 airport:1 |
| couple | loc | Nov | 8 | exact | 0.69 → 0.69 | airport:1 ahangama:3 ella:2 hikkaduwa:2 | airport:1 ahangama:3 ella:2 hikkaduwa:2 |
| couple | loc | Dec | 8 | exact | 0.88 → 0.88 | airport:1 kandy:2 ella:2 ahangama:2 airport:1 | airport:1 sinharaja:1 ella:2 yala:1 ahangama:2 airport:1 |
| family | loc | Jan | 10 | exact | 0.45 → 0.45 | airport:1 ahangama:4 ella:3 hikkaduwa:2 | airport:1 ahangama:4 ella:3 hikkaduwa:2 |
| family | loc | Jan | 10 | exact | 0.45 → 0.45 | airport:1 ahangama:4 ella:3 hikkaduwa:2 | airport:1 ahangama:4 ella:3 hikkaduwa:2 |
| family | loc | Jan | 7 | exact | 0.43 → 0.43 | airport:1 hiriketiya:4 hikkaduwa:2 | airport:1 hiriketiya:4 hikkaduwa:2 |
| family | loc | Mar | 10 | exact | 0.45 → 0.45 | airport:1 ahangama:4 ella:3 hikkaduwa:2 | airport:1 ahangama:4 ella:3 hikkaduwa:2 |
| family | loc | Dec | 10 | exact | 0.45 → 0.45 | airport:1 ahangama:4 ella:3 hikkaduwa:2 | airport:1 ahangama:4 ella:3 hikkaduwa:2 |
| friends | loc | Jan | 10 | exact | 0.75 → 0.80 | airport:1 sinharaja:2 ella:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:2 yala:1 ahangama:3 airport:1 |
| friends | loc | Jan | 12 | exact | 0.67 → 0.67 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:1 ahangama:4 airport:1 |
| friends | loc | Aug | 12 | provisional | 0.63 → 0.58 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:2 galle:3 airport:1 |
| honeymoon | loc | Jan | 10 | exact | 0.75 → 0.80 | airport:1 sinharaja:2 ella:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:2 yala:1 ahangama:3 airport:1 |
| honeymoon | loc | Jan | 12 | exact | 0.67 → 0.67 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:1 ahangama:4 airport:1 |
| honeymoon | loc | Jul | 18 | exact | 0.50 → 0.50 | airport:1 kandy:3 nuwara:2 haputale:2 hiriketiya:4 galle:5 airport:1 | airport:1 kandy:3 nuwara:2 haputale:2 hiriketiya:4 galle:5 airport:1 |
| honeymoon | loc | Aug | 12 | provisional | 0.63 → 0.58 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:2 galle:3 airport:1 |
| honeymoon | loc | Aug | 18 | exact | 0.50 → 0.50 | airport:1 kandy:3 nuwara:2 haputale:2 hiriketiya:4 galle:5 airport:1 | airport:1 kandy:3 nuwara:2 haputale:2 hiriketiya:4 galle:5 airport:1 |
| slow | loc | Jan | 10 | exact | 0.45 → 0.45 | airport:1 ahangama:4 ella:3 hikkaduwa:2 | airport:1 ahangama:4 ella:3 hikkaduwa:2 |
| slow | loc | Jan | 7 | exact | 0.43 → 0.43 | airport:1 hiriketiya:4 hikkaduwa:2 | airport:1 hiriketiya:4 hikkaduwa:2 |
| solo | loc | Jan | 10 | exact | 0.75 → 0.80 | airport:1 sinharaja:2 ella:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:2 yala:1 ahangama:3 airport:1 |
| solo | loc | Jan | 12 | exact | 0.67 → 0.67 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:1 ahangama:4 airport:1 |
| solo | loc | Mar | 21 | exact | 0.40 → 0.40 | airport:1 kandy:3 nuwara:2 ella:3 tangalle:5 galle:6 airport:1 | airport:1 kandy:3 nuwara:2 ella:3 tangalle:5 galle:6 airport:1 |
| solo | loc | Aug | 12 | provisional | 0.63 → 0.58 | airport:1 sinharaja:2 haputale:2 yala:2 ahangama:4 airport:1 | airport:1 sinharaja:2 ella:3 yala:2 galle:3 airport:1 |
| couple | tea | Jan | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| couple | tea | Aug | 7 | provisional | 0.93 → 0.86 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 kandy:2 ella:2 bentota:2 |
| friends | tea | Jan | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| friends | tea | Aug | 7 | provisional | 0.93 → 0.86 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 kandy:2 ella:2 bentota:2 |
| honeymoon | tea | Jan | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| honeymoon | tea | Jan | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| honeymoon | tea | Mar | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| honeymoon | tea | Aug | 7 | provisional | 0.93 → 0.86 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 kandy:2 ella:2 bentota:2 |
| honeymoon | tea | Dec | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| solo | tea | Jan | 10 | provisional | 0.85 → 0.80 | airport:1 kandy:3 ella:2 ahangama:2 bentota:2 | airport:1 kandy:3 ella:2 ahangama:3 airport:1 |
| solo | tea | Aug | 7 | provisional | 0.93 → 0.86 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 kandy:2 ella:2 bentota:2 |
| couple | tea+adv | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| couple | tea+adv | Jan | 12 | provisional | 0.71 → 0.67 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | airport:1 sigiriya:3 ella:3 ahangama:3 bentota:2 |
| couple | tea+adv | Jan | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | Jan | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| couple | tea+adv | Mar | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | May | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | Jul | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:4 haputale:2 udawalawe:1 airport:1 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 |
| couple | tea+adv | Aug | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | Aug | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| couple | tea+adv | Sep | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | Nov | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| couple | tea+adv | Dec | 3 | alternatives → exact | 0.83 → 0.67 | airport:1 nuwara:1 kitulgala:1 | kitulgala:1 nuwara:1 airport:1 |
| family | tea+adv | Jan | 10 | alternatives → exact | 0.50 → 0.50 | airport:1 kandy:3 haputale:2 hikkaduwa:2 bentota:2 | bentota:2 ahangama:2 ella:2 kandy:3 airport:1 |
| family | tea+adv | Jan | 12 | provisional | 0.38 → 0.38 | airport:1 sigiriya:3 ella:3 udawalawe:1 hikkaduwa:2 bentota:2 | airport:1 sigiriya:3 ella:3 udawalawe:1 hikkaduwa:2 bentota:2 |
| family | tea+adv | Jan | 7 | alternatives → provisional | 0.64 → 0.57 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 kandy:2 ella:2 bentota:2 |
| family | tea+adv | Jul | 5 | exact | 0.50 → 0.50 | kitulgala:1 haputale:2 hikkaduwa:2 | kitulgala:1 ella:2 udawalawe:1 airport:1 |
| family | tea+adv | Aug | 12 | provisional | 0.42 → 0.33 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:3 ella:3 udawalawe:1 airport:1 |
| family | tea+adv | Aug | 5 | exact | 0.50 → 0.50 | kitulgala:1 haputale:2 hikkaduwa:2 | kitulgala:1 ella:2 udawalawe:1 airport:1 |
| family | tea+adv | Aug | 7 | provisional | 0.57 → 0.50 | airport:1 kandy:2 ella:2 bentota:2 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| family | tea+adv | Sep | 5 | exact | 0.50 → 0.50 | kitulgala:1 haputale:2 hikkaduwa:2 | kitulgala:1 ella:2 udawalawe:1 airport:1 |
| friends | tea+adv | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| friends | tea+adv | Jan | 12 | provisional | 0.71 → 0.67 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | airport:1 sigiriya:3 ella:3 ahangama:3 bentota:2 |
| friends | tea+adv | Jan | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| friends | tea+adv | Mar | 8 | provisional | 0.88 → 0.69 | airport:1 kandy:2 ella:3 hikkaduwa:2 | airport:1 sigiriya:2 ella:3 bentota:2 |
| friends | tea+adv | May | 8 | provisional | 0.88 → 0.69 | airport:1 kandy:2 ella:3 bentota:2 | airport:1 sigiriya:2 ella:3 bentota:2 |
| friends | tea+adv | Jul | 8 | provisional | 0.88 → 0.69 | airport:1 kandy:2 ella:3 bentota:2 | airport:1 sigiriya:2 ella:3 bentota:2 |
| friends | tea+adv | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:4 haputale:2 udawalawe:1 airport:1 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 |
| friends | tea+adv | Aug | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| friends | tea+adv | Aug | 8 | provisional | 0.88 → 0.69 | airport:1 kandy:2 ella:3 bentota:2 | airport:1 sigiriya:2 ella:3 bentota:2 |
| friends | tea+adv | Sep | 8 | provisional | 0.88 → 0.69 | airport:1 kandy:2 ella:3 bentota:2 | airport:1 sigiriya:2 ella:3 bentota:2 |
| honeymoon | tea+adv | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| honeymoon | tea+adv | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| honeymoon | tea+adv | Jan | 12 | provisional → exact | 0.71 → 0.58 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | bentota:2 ahangama:3 ella:3 sigiriya:3 airport:1 |
| honeymoon | tea+adv | Jan | 7 | provisional | 0.93 → 0.79 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 kandy:2 ella:2 bentota:2 |
| honeymoon | tea+adv | Mar | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| honeymoon | tea+adv | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:4 haputale:2 udawalawe:1 airport:1 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 |
| honeymoon | tea+adv | Aug | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| honeymoon | tea+adv | Sep | 10 | exact → provisional | 0.50 → 0.50 | airport:1 sinharaja:2 ella:3 udawalawe:1 bentota:3 | airport:1 sinharaja:2 ella:3 udawalawe:1 bentota:3 |
| honeymoon | tea+adv | Nov | 10 | provisional | 0.60 → 0.60 | airport:1 ahangama:3 ella:3 bentota:3 | airport:1 ahangama:3 ella:3 bentota:3 |
| honeymoon | tea+adv | Dec | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| slow | tea+adv | Jan | 10 | provisional | 0.50 → 0.50 | airport:1 kandy:3 haputale:2 galle:2 bentota:2 | airport:1 kandy:3 haputale:2 galle:2 bentota:2 |
| slow | tea+adv | Mar | 7 | provisional | 0.64 → 0.64 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 kandy:2 haputale:2 bentota:2 |
| slow | tea+adv | May | 7 | provisional | 0.64 → 0.43 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 sigiriya:2 ella:2 bentota:2 |
| slow | tea+adv | Jul | 7 | provisional | 0.64 → 0.50 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| slow | tea+adv | Aug | 12 | provisional | 0.42 → 0.33 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 | airport:1 sigiriya:3 pasikudah:3 ella:3 udawalawe:1 airport:1 |
| slow | tea+adv | Aug | 7 | provisional | 0.64 → 0.50 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| slow | tea+adv | Aug | 7 | provisional | 0.64 → 0.50 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| slow | tea+adv | Sep | 7 | provisional | 0.64 → 0.50 | airport:1 kandy:2 haputale:2 bentota:2 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| solo | tea+adv | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sigiriya:3 ella:3 ahangama:2 airport:1 | airport:1 sigiriya:3 ella:2 ahangama:3 airport:1 |
| solo | tea+adv | Jan | 12 | provisional | 0.71 → 0.67 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | airport:1 sigiriya:3 ella:3 ahangama:3 bentota:2 |
| solo | tea+adv | Jan | 12 | provisional | 0.71 → 0.67 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | airport:1 sigiriya:3 ella:3 ahangama:3 bentota:2 |
| solo | tea+adv | Jan | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| solo | tea+adv | Mar | 12 | provisional | 0.71 → 0.67 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | airport:1 sigiriya:3 ella:3 ahangama:3 bentota:2 |
| solo | tea+adv | Jul | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:4 haputale:2 udawalawe:1 airport:1 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 |
| solo | tea+adv | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:4 haputale:2 udawalawe:1 airport:1 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 |
| solo | tea+adv | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:4 haputale:2 udawalawe:1 airport:1 | airport:1 kandy:3 arugam:3 ella:3 udawalawe:1 airport:1 |
| solo | tea+adv | Aug | 7 | provisional | 0.93 → 0.71 | airport:1 kandy:2 ella:3 hikkaduwa:1 | airport:1 sigiriya:2 haputale:2 bentota:2 |
| solo | tea+adv | Nov | 12 | provisional | 0.50 → 0.50 | airport:1 ahangama:3 ella:3 hikkaduwa:2 bentota:3 | airport:1 mirissa:2 ahangama:3 ella:3 bentota:3 |
| solo | tea+adv | Dec | 12 | provisional | 0.71 → 0.67 | airport:1 kandy:3 ella:3 ahangama:3 bentota:2 | airport:1 sigiriya:3 ella:3 ahangama:3 bentota:2 |
| honeymoon | wild | May | 5 | exact | 0.60 → 0.60 | airport:1 kandy:2 wilpattu:1 airport:1 | airport:1 kandy:2 wilpattu:1 airport:1 |
| honeymoon | wild | Jul | 5 | exact | 0.60 → 0.60 | airport:1 kandy:2 wilpattu:1 airport:1 | airport:1 kandy:2 wilpattu:1 airport:1 |
| solo | wild | Mar | 7 | exact | 0.93 → 0.93 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 |
| solo | wild | Jul | 7 | exact | 0.79 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 |
| solo | wild | Aug | 7 | exact | 0.79 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 |
| solo | wild | Sep | 7 | exact | 0.79 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 |
| solo | wild | Dec | 7 | exact | 0.93 → 0.93 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 |
| couple | wild+beach | Jan | 14 | exact | 0.57 → 0.50 | airport:1 ahangama:3 hiriketiya:2 udawalawe:2 haputale:2 kandy:3 airport:1 | bentota:2 ahangama:3 yala:2 haputale:2 kandy:4 airport:1 |
| couple | wild+beach | Mar | 14 | exact | 0.57 → 0.50 | airport:1 ahangama:3 hiriketiya:2 yala:2 haputale:2 kandy:3 airport:1 | bentota:2 ahangama:3 yala:2 haputale:2 kandy:4 airport:1 |
| couple | wild+beach | Aug | 14 | exact | 0.43 → 0.43 | airport:1 kandy:4 arugam:4 haputale:2 udawalawe:2 airport:1 | airport:1 kandy:4 arugam:4 haputale:2 udawalawe:2 airport:1 |
| couple | wild+beach | Nov | 14 | exact | 0.57 → 0.50 | airport:1 ahangama:3 hiriketiya:2 udawalawe:2 haputale:2 kandy:3 airport:1 | bentota:2 ahangama:3 yala:2 haputale:2 kandy:4 airport:1 |
| couple | wild+beach | Dec | 14 | exact | 0.57 → 0.50 | airport:1 ahangama:3 hiriketiya:2 udawalawe:2 haputale:2 kandy:3 airport:1 | bentota:2 ahangama:3 yala:2 haputale:2 kandy:4 airport:1 |
| family | wild+beach | Jan | 18 | exact | 0.25 → 0.25 | airport:1 ahangama:4 bentota:2 sinharaja:2 udawalawe:2 ella:3 kandy:3 airport:1 | airport:1 ahangama:4 bentota:2 sinharaja:2 udawalawe:2 ella:3 kandy:3 airport:1 |
| family | wild+beach | Mar | 18 | exact | 0.25 → 0.19 | airport:1 ahangama:4 bentota:2 sinharaja:2 udawalawe:2 ella:3 sigiriya:3 airport:1 | airport:1 ahangama:4 mirissa:2 sinharaja:2 udawalawe:2 ella:3 sigiriya:3 airport:1 |
| family | wild+beach | Nov | 18 | exact | 0.25 → 0.19 | airport:1 ahangama:4 bentota:2 sinharaja:2 udawalawe:2 ella:3 kandy:3 airport:1 | airport:1 ahangama:4 mirissa:2 sinharaja:2 udawalawe:2 ella:3 sigiriya:3 airport:1 |
| family | wild+beach | Dec | 18 | exact | 0.25 → 0.25 | airport:1 ahangama:4 bentota:2 sinharaja:2 udawalawe:2 ella:3 kandy:3 airport:1 | airport:1 ahangama:4 bentota:2 sinharaja:2 udawalawe:2 ella:3 kandy:3 airport:1 |
| honeymoon | wild+beach | Jan | 5 | exact | 0.50 → 0.50 | hikkaduwa:2 udawalawe:2 airport:1 | hikkaduwa:2 udawalawe:2 airport:1 |
| honeymoon | wild+beach | Jul | 5 | alternatives | 0.40 → 0.40 | airport:1 wilpattu:1 polonnaruwa:2 airport:1 | airport:1 wilpattu:1 polonnaruwa:2 airport:1 |
| honeymoon | wild+beach | Aug | 5 | alternatives | 0.60 → 0.60 | airport:1 wilpattu:1 polonnaruwa:2 airport:1 | airport:1 wilpattu:1 polonnaruwa:2 airport:1 |
| honeymoon | wild+beach | Sep | 5 | alternatives → exact | 0.60 → 0.50 | airport:1 wilpattu:1 polonnaruwa:2 airport:1 | hikkaduwa:2 udawalawe:2 airport:1 |
| honeymoon | wild+beach | Nov | 5 | exact | 0.50 → 0.50 | hikkaduwa:2 udawalawe:2 airport:1 | hikkaduwa:2 udawalawe:2 airport:1 |
| honeymoon | wild+beach | Dec | 5 | exact | 0.50 → 0.50 | hikkaduwa:2 udawalawe:2 airport:1 | hikkaduwa:2 udawalawe:2 airport:1 |
| slow | wild+beach | Jul | 21 | exact | 0.26 → 0.26 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hikkaduwa:3 bentota:6 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| slow | wild+beach | Aug | 21 | exact | 0.26 → 0.26 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hikkaduwa:3 bentota:6 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| slow | wild+beach | Nov | 21 | exact | 0.26 → 0.26 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 | airport:1 sinharaja:2 haputale:2 ella:2 yala:3 udawalawe:2 hiriketiya:4 ahangama:4 airport:1 |
| couple | wild+tea | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sinharaja:1 haputale:2 udawalawe:1 ahangama:4 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| couple | wild+tea | Jan | 12 | provisional | 0.63 → 0.63 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 |
| couple | wild+tea | Jan | 7 | exact → provisional | 0.93 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| couple | wild+tea | Aug | 10 | provisional | 0.65 → 0.55 | airport:1 sinharaja:2 haputale:2 udawalawe:1 ahangama:3 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| couple | wild+tea | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 |
| couple | wild+tea | Aug | 7 | provisional | 0.71 → 0.64 | airport:1 sinharaja:1 haputale:2 udawalawe:1 bentota:2 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| family | wild+tea | Jan | 10 | provisional | 0.30 → 0.25 | airport:1 sinharaja:2 haputale:2 udawalawe:2 bentota:3 | airport:1 sinharaja:2 ella:2 udawalawe:1 ahangama:3 airport:1 |
| family | wild+tea | Jan | 12 | provisional | 0.29 → 0.29 | airport:1 kandy:3 nuwara:2 udawalawe:1 ahangama:3 bentota:2 | airport:1 ahangama:2 hiriketiya:2 udawalawe:1 ella:2 kandy:3 airport:1 |
| family | wild+tea | Jan | 7 | exact | 0.21 → 0.21 | kitulgala:1 nuwara:2 udawalawe:2 hikkaduwa:2 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| family | wild+tea | Aug | 7 | provisional | 0.29 → 0.21 | kitulgala:1 ella:2 udawalawe:2 bentota:2 | kitulgala:1 ella:2 udawalawe:2 hikkaduwa:2 |
| friends | wild+tea | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sinharaja:1 haputale:2 udawalawe:1 ahangama:4 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| friends | wild+tea | Jan | 12 | provisional | 0.63 → 0.63 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 |
| friends | wild+tea | Jan | 7 | exact → provisional | 0.93 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| friends | wild+tea | Aug | 10 | provisional | 0.65 → 0.55 | airport:1 sinharaja:2 haputale:2 udawalawe:1 ahangama:3 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| friends | wild+tea | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 |
| friends | wild+tea | Aug | 7 | provisional | 0.71 → 0.64 | airport:1 sinharaja:1 haputale:2 udawalawe:1 bentota:2 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| honeymoon | wild+tea | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sinharaja:1 haputale:2 udawalawe:1 ahangama:4 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| honeymoon | wild+tea | Jan | 12 | provisional | 0.63 → 0.63 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 |
| honeymoon | wild+tea | Jan | 7 | exact → provisional | 0.93 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| honeymoon | wild+tea | Aug | 10 | provisional | 0.65 → 0.55 | airport:1 sinharaja:2 haputale:2 udawalawe:1 ahangama:3 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| honeymoon | wild+tea | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 |
| honeymoon | wild+tea | Aug | 7 | provisional | 0.71 → 0.64 | airport:1 sinharaja:1 haputale:2 udawalawe:1 bentota:2 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| slow | wild+tea | Jan | 10 | provisional | 0.30 → 0.25 | airport:1 sinharaja:2 haputale:2 udawalawe:2 bentota:3 | airport:1 sinharaja:2 ella:2 udawalawe:1 ahangama:3 airport:1 |
| slow | wild+tea | Jan | 12 | provisional | 0.29 → 0.29 | airport:1 kandy:3 nuwara:2 udawalawe:1 ahangama:3 bentota:2 | airport:1 ahangama:2 hiriketiya:2 udawalawe:1 ella:2 kandy:3 airport:1 |
| slow | wild+tea | Jan | 7 | exact | 0.21 → 0.21 | kitulgala:1 nuwara:2 udawalawe:2 hikkaduwa:2 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| slow | wild+tea | Aug | 7 | provisional | 0.29 → 0.21 | kitulgala:1 ella:2 udawalawe:2 bentota:2 | kitulgala:1 ella:2 udawalawe:2 hikkaduwa:2 |
| solo | wild+tea | Jan | 10 | provisional | 0.75 → 0.65 | airport:1 sinharaja:1 haputale:2 udawalawe:1 ahangama:4 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| solo | wild+tea | Jan | 12 | provisional | 0.63 → 0.63 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 | airport:1 kandy:3 nuwara:2 yala:2 ahangama:3 airport:1 |
| solo | wild+tea | Jan | 7 | exact → provisional | 0.93 → 0.79 | kitulgala:1 haputale:2 udawalawe:1 ahangama:2 airport:1 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
| solo | wild+tea | Aug | 10 | provisional | 0.65 → 0.55 | airport:1 sinharaja:2 haputale:2 udawalawe:1 ahangama:3 airport:1 | airport:1 sinharaja:1 haputale:2 yala:2 ahangama:3 airport:1 |
| solo | wild+tea | Aug | 12 | provisional | 0.50 → 0.50 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 | airport:1 kandy:3 arugam:3 haputale:2 udawalawe:2 airport:1 |
| solo | wild+tea | Aug | 7 | provisional | 0.71 → 0.64 | airport:1 sinharaja:1 haputale:2 udawalawe:1 bentota:2 | kitulgala:1 ella:2 udawalawe:1 ahangama:2 airport:1 |
