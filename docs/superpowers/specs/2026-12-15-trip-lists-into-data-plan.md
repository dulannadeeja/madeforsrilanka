# Plan: trip lists into trip data (review step A)

Dulan, 2026-12-15: "yes, plan moving trip lists into trip data". Status: **plan, not started**. Open questions are at the end; nothing is built until they are answered.

## Goal

A new or changed trip needs **no code change**: what Kotiya and home need to know about a trip lives in the database, next to the trip. Later, an admin screen can edit it.

Rule for the whole step: **no guest answer changes.** The full compare (`node scripts/baseline.mjs compare`, all 6,246,240 answers) must show 0 changes.

## What is written in the code today

### A. Lists of trips (the main target)

| List | File | Trips | What it means | Used by |
| --- | --- | --- | --- | --- |
| `HONEYMOON_ONLY` | match.ts | honeymoon, summer-honeymoon | Only for Honeymooners | ban, Planner.tsx line |
| `familyNamed` | kotiya-rules.ts | family-adventure, family-island, summer-family, little-trackers | Last for solo and friends | `familyLast` |
| `CLASSIC_LOOP` | planner.ts | the-classic, deep-dive, full-island, honeymoon, family-island | The usual first-visit loop: −40% with "been before" | fitsFor, Planner.tsx |
| `CORE_TRIPS` | planner.ts | summer: 3 trips, main: 5 trips | Start trips when nothing else fits | choose() last fallback |
| `OPTIONAL_TREATMENT` | treatment.ts | winter-sun | Treatments are an option, not a must | tripAllowed, prices |
| `AYUR_TRIPS` | tiles.ts | 4 Ayurveda trips by length | Fixed-length notes; winter-sun summer ban | nightsNote, Planner.tsx, BANS |
| `HONEYMOON_TRIPS` | tiles.ts | 3 honeymoon trips | Honeymoon extra pre-ticked (`honeyAdd`) | chipAdds |
| `SPECIAL_TRIPS` (trip part) | planner.ts | surf → surf-chill, birds → wildlife-birds, train → tea-hills-trains, ramayana → ramayana-trail | The trip made for a "Anything special?" chip | chip lines |

### B. Lists of places (stops)

| List | File | What |
| --- | --- | --- |
| `BEACH` | days.ts | The 7 beach stops |
| `BEACH_ORDER` | days.ts | Which beach gets extra nights first (south, east) |
| `EAST_COAST` | match.ts | East-coast stops (a text pattern) |
| `SW_BEACH` | month-words.ts | South-west beaches (rough sea words) |
| `HILL_STOP` | match.ts | Hill stops for "Tea hills first" (a text pattern) |

There is no stops table: stops are only ids in `road_legs`.

### C. Lists of things to do

| List | File | What |
| --- | --- | --- |
| `SPECIAL_TRIPS` (thing part) | planner.ts | The things each chip ticks (surf lessons, birding, snorkelling …) |
| `SWAPS` | planner.ts | Closed thing → open nearby instead |
| `DAY_SWAPS` | swap.ts | Yala → Udawalawe, whales → extra in Sep–Oct |

## The design

### A. Trips: one new column, `trips.flags` (a list of words)

| Flag | Replaces | Trips today |
| --- | --- | --- |
| `honeymoon-only` | `HONEYMOON_ONLY` | honeymoon, summer-honeymoon |
| `family-named` | `familyNamed` trips | family-adventure, family-island, summer-family, little-trackers |
| `classic-loop` | `CLASSIC_LOOP` | the-classic, deep-dive, full-island, honeymoon, family-island |
| `start-summer` / `start-main` | `CORE_TRIPS` | 3 + 5 trips |
| `treatment-optional` | `OPTIONAL_TREATMENT` | winter-sun |
| `fixed-nights` | `AYUR_TRIPS.mid` / `.shortest` in nightsNote | ayurveda-retreat, slow-coast-healing |
| `no-summer-short` | `AYUR_TRIPS.long` in the winterSunSummer ban | winter-sun |
| `honeymoon-trip` | `HONEYMOON_TRIPS` in `honeyAdd` | honeymoon, summer-honeymoon, beach-romance |

And `trips.made_for_chip` (one word or empty) replaces the trip part of `SPECIAL_TRIPS`.

Rules stay in the code (the bans, `familyLast`, the "been before" factor); only **which trips** they touch moves to data. The rule's "who" part (solo, friends) stays in `RULES`.

### B. Places: a small `stops` table (only if Dulan says yes, question 1)

`stops(id, name, kind: beach | hill | city | park | airport, coast: south-west | east | null, beach_order)`. Filled once from today's lists. `BEACH`, `BEACH_ORDER`, `EAST_COAST`, `SW_BEACH` and `HILL_STOP` read from it.

### C. Things: `experiences.chips` (only if Dulan says yes, question 1)

The chip a thing answers (surf, birds, snorkel …) moves to the thing. `SWAPS` and `DAY_SWAPS` stay in code for now (they carry months and rules, not just names).

## Steps (one commit each, every step: no answer changes)

| # | Step | Check |
| --- | --- | --- |
| 1 | Schema: `trips.flags`, `trips.made_for_chip`; migration fills today's values; the seed too (`seed/trip-flags.json`) | Migration test: the values equal today's lists |
| 2 | Data loaders (`catalog.ts`, `data/match.ts`, `data/planner.ts`) pass `flags` to `MatchTrip` and `PlannerTrip` | Types |
| 3 | Each list becomes a read of the flags (`isFlag(t, "honeymoon-only")`); the old constants are removed | `npm run check`; a test that no trip slug is written in match.ts, planner.ts, Planner.tsx (except tests) |
| 4 | (If yes) stops table + things chips | the same |
| 5 | Full compare | **0 changed answers**, else stop and look |
| 6 | DESIGN.md and AGENTS.md: "a trip's flags" in one short line; decisions.md line | audit |

Adding a trip afterwards: one row in `trips` (with its flags, main feeling and good-for entries) and its days. No code.

## Risks

| Risk | Answer |
| --- | --- |
| A flag is missed in the migration → a quiet wrong answer | Step 1 test compares the data with today's lists; step 5 compare must show 0 changes |
| The live database is never re-seeded | The migration fills existing rows (like 0054) |
| A trip is renamed (slug) | Flags move with the row; no code to update |

## Open questions for Dulan (one at a time)

1. **Scope:** trips only (A), or also stops (B) and the chip things (C)? Recommended: **A now**, B and C later as their own steps.
2. **Admin editing later:** should flags be shown on a future admin trip page? (No work now; it only names the flags in plain words.) Recommended: yes, with plain labels.
