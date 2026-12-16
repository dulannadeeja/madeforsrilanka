# Thin days and missing popular things (Step 1d extra, 2026-12-16)

Asked by Dulan, 2026-12-16: "in some trips i see one activity for whole day, some popular activites not in the plan or even as a addons" → "yes, add it to the full test". Made by `app/src/sweep/activities.sweep.ts` with the trip page's own code (`stopsOf` in `components/trip/DayList.tsx` on `derive`'s days; the "near and along the way" extras are in each day's add-ons, from `seed/trip-addons.json`). No AI.

A stay day: a trip-page day row that is not the landing day (Day 1), not the drive to the airport, and not a moving day; a moving row of 2 or more nights counts too (its later days are stay days). Choices = things listed on the day: included + add-ons (hidden things are not offered). Free-time rows ("Explore …") count as 0. Per month: things closed that month (`experiences.months`) are not counted.

## (a) Stay days (154 on 31 trips, all routes)

- 0 choices: **2**
- only 1 choice: **26**
- 0 choices in at least one month: 8
- 2+ choices, but only 1 in at least one month: 9

### Days with 0 or 1 choices

| Trip | Route | Day | Place | Choices | What is there | Months with 0 (closed) |
| --- | --- | --- | --- | ---: | --- | --- |
| Gentle Island (`slow-gentle`) | s | Day 11–12 | nuwara | 0 | nothing | Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec |
| Temples, Tea & Calm (`culture-calm`) | s | Day 3–5 | trinco | 0 | nothing | Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec |
| Two Weeks in Paradise (`full-island`) | s | Day 9–10 | kandy | 1 | tooth (included) | - |
| Two Weeks in Paradise (`full-island`) | s | Day 13–14 | yala | 1 | yala (included) | Sep Oct |
| Gentle Island (`slow-gentle`) | s | Day 7–8 | kandy | 1 | tooth (included) | - |
| Little Explorers (`family-island`) | s | Day 7–8 | kandy | 1 | tooth (included) | - |
| Little Explorers (`family-island`) | s | Day 11–12 | yala | 1 | yala (included) | Sep Oct |
| The Long Way Round (`grand-island`) | s | Day 3 | sigiriya | 1 | polonnaruwa (included) | - |
| The Long Way Round (`grand-island`) | s | Day 4–5 | anuradhapura | 1 | anuradhapura (included) | - |
| The Long Way Round (`grand-island`) | s | Day 11–12 | kandy | 1 | tooth (included) | - |
| The Long Way Round (`grand-island`) | s | Day 20–21 | yala | 1 | yala (included) | Sep Oct |
| A Month in the Sun (`winter-sun`) | w | Day 8–14 | tangalle | 1 | mulkirigala (included) | - |
| Elephants & Sandcastles (`summer-family`) | main | Day 13–14 | bentota | 1 | madu-river (included) | - |
| Wings & Wild (`wildlife-birds`) | main | Day 2–3 | sinharaja | 1 | sinharaja (included) | - |
| Wings & Wild (`wildlife-birds`) | main | Day 7 | yala | 1 | bundala (included) | - |
| Temples, Tea & Calm (`culture-calm`) | main | Day 7–9 | tangalle | 1 | mulkirigala (included) | - |
| Temples, Tea & Calm (`culture-calm`) | s | Day 2 | sigiriya | 1 | dambulla (included) | - |
| Temples, Tea & Calm (`culture-calm`) | s | Day 9–10 | kandy | 1 | tooth (included) | - |
| Temples, Tea & Calm (`culture-calm`) | s | Day 11–12 | nuwara | 1 | tea (included) | - |
| Kings, Temples & Tea (`kings-temples-tea`) | main | Day 5 | anuradhapura | 1 | mihintale (included) | - |
| Slow Coast Healing (`slow-coast-healing`) | main | Day 2–4 | bentota | 1 | madu-river (included) | - |
| Rapids, Peaks & Mist (`rapids-peaks-mist`) | main | Day 5 | nuwara | 1 | horton-plains (included) | - |
| Rapids, Peaks & Mist (`rapids-peaks-mist`) | main | Day 7 | ella | 1 | ella-rock (included) | - |
| Rapids, Peaks & Mist (`rapids-peaks-mist`) | s | Day 2 | kandy | 1 | kitulgala-canyoning (included) | - |
| Rapids, Peaks & Mist (`rapids-peaks-mist`) | s | Day 4 | nuwara | 1 | horton-plains (included) | - |
| Rapids, Peaks & Mist (`rapids-peaks-mist`) | s | Day 6 | ella | 1 | ella-rock (included) | - |
| Rapids, Peaks & Mist (`rapids-peaks-mist`) | s | Day 8–9 | arugam | 1 | elephant-rock-muhudu (add-on) | - |
| Giants at the Water (`giants-at-the-water`) | main | Day 8–9 | yala | 1 | yala (included) | Sep Oct |

### Days with 2 or more choices that drop to 0 or 1 in some months

| Trip | Route | Day | Place | Choices | Months with 0 | Months with 1 | What is there |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| Two Weeks in Paradise | s | Day 4–8 | trinco | 4 | - | Jan Feb Mar Nov Dec | trinco-whales (add-on), koneswaram-temple (add-on), nilaveli-marble-beach (included), pigeon-island-snorkel (add-on) |
| Gentle Island | s | Day 3–6 | trinco | 3 | - | Jan Feb Mar Nov Dec | koneswaram-temple (add-on), nilaveli-marble-beach (included), pigeon-island-snorkel (add-on) |
| Barefoot South Coast | main | Day 3–4 | mirissa | 4 | - | May Jun Jul Aug Sep | whales (add-on), snorkel (add-on), weligama-surf (add-on), secret-beach (add-on) |
| Little Explorers | s | Day 3–6 | trinco | 2 | Jan Feb Mar Nov Dec | Apr Oct | nilaveli-marble-beach (included), pigeon-island-snorkel (add-on) |
| The Long Way Round | s | Day 6–10 | trinco | 4 | - | Jan Feb Mar Nov Dec | koneswaram-temple (included), trinco-whales (add-on), nilaveli-marble-beach (included), pigeon-island-snorkel (add-on) |
| The Long Way Round | s | Day 16–19 | arugam | 2 | - | Jan Feb Mar Nov Dec | elephant-rock-muhudu (included), arugam-bay-surf (add-on) |
| A Month in the Sun | s | Day 17–23 | trinco | 3 | Jan Feb Mar Nov Dec | Apr Oct | trinco-whales (add-on), nilaveli-marble-beach (included), pigeon-island-snorkel (add-on) |
| Temples, Tea & Calm | s | Day 6–8 | trinco | 2 | - | Jan Feb Mar Apr Nov Dec | koneswaram-temple (add-on), nilaveli-marble-beach (included) |
| Giants at the Water | main | Day 2 | sigiriya | 3 | - | Jan Feb Mar Apr May Jun | pidurangala (add-on), minneriya (included), kaudulla (add-on) |

## (b) Popular things (popularity 40+) on 0 or 1 live trips: 4

Count = live trips (any route) that have it on a day, included or as an add-on (near and along the way included). Hidden things are not counted as offered.

| Thing | Popularity | Trips | Reason (from the data) |
| --- | ---: | --- | --- |
| Look for leopards in quiet forest (`wilpattu-leopard-safari`) | 50 | grand-island | other: 3 trip(s) sleep at anuradhapura (culture-temples, grand-island, kings-temples-tea) but do not list it (the 1 h 30 / long-day / once-per-trip add-on rules, or it is on another day there) |
| Visit a temple full of treasures (`gangaramaya-temple`) | 42 | 0 | other: 1 trip(s) sleep at airport (the-classic) but do not list it (the 1 h 30 / long-day / once-per-trip add-on rules, or it is on another day there) |
| See Colombo from the tallest tower (`lotus-tower`) | 42 | 0 | other: 1 trip(s) sleep at airport (the-classic) but do not list it (the 1 h 30 / long-day / once-per-trip add-on rules, or it is on another day there) |
| Watch elephants bathe in the river (`pinnawala`) | 42 | 0 | never an extra by the add-on rule (seed/trip-addons.json: "…never pinnawala…"); decisions.md: "- 2026-12-13 · Dulan: **the elephant ride is hidden everywhere** (status hidden; the owner's rule "no elephant rides or animal shows", 2026-11-22). Pinnawala stays on the site but is **never offered as a trip extra**. This replaces the 2026-12-05 line for the elephant ride.…" |

Run time: 4 s.
