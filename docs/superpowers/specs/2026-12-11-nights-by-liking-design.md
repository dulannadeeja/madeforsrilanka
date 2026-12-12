# Kotiya: nights by what the guest likes (design)

Date: 2026-12-11 · Decided by: Dulan · Status: draft for Dulan's approval (reviewed by a builder; calls added)

## Why

When Kotiya makes a trip longer or shorter, each change must give the guest real value (Dulan, 2026-12-11):

- A longer trip adds nights where the guest will enjoy them, with a good thing to do there. Never a night at a place they don't care about.
- A shorter trip takes nights from the places they care about least, and never loses the best things to do.
- **Kotiya gives the best plan; after that the guest edits freely** on the trip page.

## Goals

1. Kotiya places extra nights at the stops this guest likes most, and suggests the best matching thing for each extra day.
2. Kotiya takes nights off the stops this guest likes least, and only where all that stop's activities still fit in the days left.
3. The trip page opens with exactly Kotiya's plan.
4. Kotiya ranks trips with the nights it will really give (the "fewer hotel changes" check uses the same plan).

## Non-goals

- No liking rule on the trip page. Nights + and −, "Add a night in …" and the beach choices work as today.
- No new question in Kotiya.
- No new trips, routes or drive times.

## Anti-goals (a failure even if it works)

- A night added at a place the guest did not pick anything for, while a liked place had room.
- A cut night that squeezes a stop's activities into too little time, or makes the guest miss one.
- A stop removed from a route.
- A paid thing added to the price without the guest tapping it.
- Blocking the guest's own edits on the trip page.

## Decisions (Dulan, 2026-12-11)

| Topic | Decision |
| --- | --- |
| What "likes a stop" means | The "what calls you" tiles (first tile counts most: weights 1, 0.6, 0.4, as `WEIGHT` in match.ts), the things the guest ticked to add (strongest), and how popular the stop's things are |
| Extra day | Shows the best matching thing to do at that stop as a suggestion with its price. The price changes only if the guest adds it |
| Shorter trip | Never removes a stop. Takes nights only from stops with 2+ nights (not treatment days), least-liked first |
| Protecting things to do | A night is cut only if the stop's included activities (not removed) and the guest's ticked things still fit in the days left. Else try the next stop. If no night can be cut, Kotiya picks a shorter trip (as today, via `maxShort`) |
| Trip page | Opens with Kotiya's exact plan; the guest edits freely. Today's long-day warning still shows; nothing is blocked |
| Approach | One shared liking rule (approach A), used by Kotiya's plan and Kotiya's ranking |

Earlier rules that stay: up to 3 added nights per stop (`MAX_ADDED_NIGHTS`); at most 6 nights in one beach hotel, then a second beach the trip has not stayed at (`beachPlan`, PR #103); up to 14 extra nights in total.

## Approaches considered

| | Way | Why (not) |
| --- | --- | --- |
| **A (chosen)** | One shared liking score per stop, in one module, used by Kotiya's plan and ranking | One rule; works for every trip, new ones too |
| B | A hand-filled table per trip and tile | 25 trips × 7 tiles to keep up; ignores ticked things |
| C | Kotiya only, no shared code for ranking | Ranking would judge a trip with nights it won't get |

Dulan first chose "trip page + / − follow the liking rule when we know", then changed it: the trip page stays free. So the shared rule serves Kotiya only.

## How it works

### 1. Liking (new module `app/src/lib/trips/liking.ts`)

Inputs: the stop's days (`included` not removed, `addOns`), the guest's tiles (ordered), the ticked ids (`a.do`), and each thing's `feelings` and `popularity` (0–100).

- **Thing value** = 3 if ticked; else the weight of the first tile whose tags (`FEEL_TAGS`) match the thing's feelings (1, 0.6 or 0.4), else 0; plus `0.5 × popularity / 100`.
- **Stop liking** = the sum of thing values over that stop's things.
- **Beach tail** (the extra-nights beach at the end, Mirissa or Trincomalee as today): liking = the Beaches tile weight if picked (also Surf in `sp`: weight 1), else 0, plus popularity of the beach stop's add-ons.

Weights are a starting point (builder's call to tune; tests pin the outcomes below).

### 2. Longer trip (Kotiya)

For each extra night, in turn:

1. Candidates: each sleeping stop of the route (not the airport, not the drive to the airport, not treatment days) with fewer than 3 added nights; plus the beach tail (its nights follow `beachPlan`, so over 6 it moves to a second beach).
2. Gain of one more night at a stop = stop liking + the value of its best add-on that is not ticked and not already suggested for an earlier night there. Pick the highest gain; ties go to trip order.
3. If every gain is 0 (no tiles, no ticks): today's rule (beach tail).
4. The chosen add-on becomes that night's **suggestion**.

Result: `{ xn: { stop: n }, nd: beach nights, suggest: { stop: thingId[] } }`.

### 3. Shorter trip (Kotiya)

For each night to take off, in turn:

1. Candidates: stops with 2+ nights (not treatment days), lowest liking first; ties as today's `shorten` (beach first, then the longest stay).
2. **Fits check:** with one night fewer, run `dayLoad` (day-load.ts) on that stop's days with its included (not removed) and ticked things. It fits if no day is `over` (10 h, 6 h driving) and `orderDay` (day-order.ts) places every thing without a clash.
3. If it fits, cut; else try the next candidate. If none fits, stop: the trip can't be that short, and Kotiya's trip choice must not offer it at that length (`fitsFor` uses the new real "can cut" number instead of `maxShort`).

Result: a list of nights to take off per stop.

### 4. The link and the trip page

- Kotiya's link carries the exact plan: added nights as `xn=ella:1,kandy:1` (exists), beach nights as `nd=N` (exists), and cut nights per stop as a new `cut=sigiriya:1` (read by `planFromQuery` into `Plan.cut`; `derive` applies it instead of `shorten` when present).
- Suggestions: `sug=ella:little-adams-peak` (new, `Plan.sug`). The trip page shows on that stop's extra day: "Your extra day: Little Adam's Peak hike · Add + USD …". Tapping Add adds it to `adds` as any extra.
- ~~The trip page's own controls work as today. Once the guest changes the nights with + / −, Kotiya's `cut` and `sug` are dropped and today's rules apply (`shorten`, beach nights). `xn` stays (they are normal added nights).~~ Replaced by builder's call 4 below: + and − work on top of Kotiya's plan; only a route change drops `cut` and `sug`.
- `kb=1` from PR #103 is no longer needed (the beach liking does its job); old links with it still read harmlessly.

### 5. Kotiya's screen

- "Set to your 16 nights: 1 more night in Ella, 1 in Kandy" (names, at most 3, then "and N more"), or "2 fewer nights in Colombo and Negombo".
- Each extra night shows its suggestion with a price and an Add button (the same `do` ticks as today; adding it updates the price).

### 6. Ranking

`paceOf` and `fitsFor` in match.ts / planner.ts use the same plan (longer: the liking placement; shorter: the fits-check cuts), so "fewer hotel changes" judges the real nights. PR #103's `spreadNights` and the `keepBeach` special cases are replaced by the liking rule.

## Builder's calls (from the reviewer's questions; Dulan can change any)

| # | Question | Call |
| --- | --- | --- |
| 1 | When does "today's beach rule" apply? | When the guest picked **no tiles and ticked nothing**. Popularity alone never decides where nights go |
| 2 | Which ticks feed Kotiya's trip ranking? | Ranking uses tiles and popularity only, so ticking a thing never flips the trip. The final plan for the chosen trip uses the ticks too |
| 3 | What counts as "still fits"? | All the stop's included activities (not removed, not taken out by "no hard climbs") and its ticked things are laid out as if new, so a clash counts. A stay that is already too long as planned may lose a night only if it gets **no worse** than planned (as `longer()`) |
| 4 | The trip page after Kotiya's plan | Kotiya's added and cut nights become part of the plan. The guest's + / − then work on top of it as today (+ beach nights; − today's `shorten` on the nights left). A suggestion stays while its extra night is still there; "Add a night in …" and beach choices never drop anything. `nd` in the link counts only beach nights (+) or today's cuts (−); Kotiya's cuts live in `cut` alone, so they can't disagree |
| 5 | Beach-night suggestions | A route stop at a beach (for example Mirissa in the middle of a trip) is a normal stop and can get added nights with a suggestion. Beach nights at the end get no suggestion unless the trip already offers an add-on at that beach: the sea is the value |
| 6 | A place slept at twice | `cut` names the day in the trip (`cut=4:1` = the stay that starts on route day 4), not the place, so the right stay loses the night |

## Data needed

- `popularity` on the things Kotiya and the match read (`PlannerThing`, `MatchThing`), already in the database.
- Per trip in `PlannerTrip`: each sleeping stop with its nights and its things (`included`, `addOns` per stop) and what `dayLoad`/`orderDay` need (time text, drive stop, slots), so the fits check runs in the browser.

## Tests

- Unit: thing value, stop liking; longer (Tea hills → Ella/Nuwara Eliya first; Wildlife → Yala/Udawalawe; ticked thing's stop wins; no tiles → beach as today; 3-per-stop cap; beach over 6 → second beach); shorter (least-liked stop first; a night whose activities wouldn't fit is skipped; no cut possible → trip not offered at that length).
- Kotiya's price = the trip page's price for the same link (as `planner-trip-price.test.ts`), with `cut` and `sug`.
- Golden sets changed on purpose are counted (as in PR #103).

## Docs

decisions.md (dated lines), website/product-truth.md, app/AGENTS.md, en.json for new text.

## Left to the builder

Exact weights and tie-breaks (within the decisions above), where suggestion lines sit on the trip page and in Kotiya (following DESIGN.md), how much stop data goes into `PlannerTrip`, and whether this lands on top of PR #103 or replaces its Kotiya parts (one new PR either way, based after #103).
