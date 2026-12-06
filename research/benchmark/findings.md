# Benchmark findings (2026-12-06)

Judged by a separate agent that did not build the engines (`scores.json`), checked by the supervisor. 30 guests, 58 competitor packages (`theirs.json`). Our hotel prices are samples; competitor per-night prices are estimates.

## Totals

| Measure | Ours | Best competitor |
| --- | --- | --- |
| Checklist points (7 criteria × 0–2 × 30 guests) | 327 | 273 |
| Guests won | 24 | 5 (1 tie) |
| Fit only (season, must-sees, pace, group, nights) | 237 | 233 |
| Must-see coverage (average 0–2) | 1.43 | 1.80 |
| Value, where a like-for-like price exists (19 guests) | 1.95 | 1.05 |
| Inclusions clarity | 1.77 | 0.67 |

"Also good" trips sensible for 25 of 30 guests, home 3 trips for 16 of 30, Kotiya's picks for 22 of 30.

## Problems in our recommendations (ranked)

1. **Things marked included when they are closed or off season** (checked against our own data, `xsea.json`):
   - Little Explorers in October (S09): Yala included, but closed Sep–Oct; snorkel included, but the season is Nov–Apr.
   - Minneriya included out of its Jul–Oct season: Little Explorers (Dec–Apr trip), and in March, April and June asks. The match never lowers a trip for this.
2. **Wrong trip type for the interest:**
   - Ayurveda (S22) gets Culture & Calm (3 treatment days), never the Ayurveda Retreat (10 days, 14 nights). The rule as recorded on 2026-12-06 says Culture & Calm and Winter Sun; the question asked of Dulan named Ayurveda Retreat.
   - Wildlife in May (S18) gets The Classic: Wildlife & Whales is not marked for couples. No wildlife trip for May–Oct (S13, S25).
   - Surf in July (S11) gets a trip with no surf. Beach first + whales (S28) gets a culture-first trip.
3. **Pace hidden behind "Easy" labels:** Little Explorers cut to 10 nights has 7 one-night stays (S07 toddler, S08, S09); Deep Dive has 8 one-night stays for older friends (S29). Hard Sigiriya climb included for kids 5–12 (S06) and older friends (S29).
4. **Home 3 trips:** the Christmas trip (great only in December) shows for February and January asks, because the "Dec–Mar" chip counts any month in it. November asks (S24) get 2 of 3 trips in the east-coast rains. Families-only Summer Family shown to couples and friends as "longer". Home "best" differs from the planner's trip for 14 of 30 guests (they ask different things: chip vs month and nights).
5. **Kotiya's picks:** little-known places before famous fitting ones in 60% of all 2,592 asks (supervisor's own count: a pick under 25 popularity shows while a matching thing over 60 is left out). Causes: "both interests first" and the "only now" slots. Four of the first 18 things have popularity 0 (no research signal): snorkel, tubing, homestay, waterfalls.
6. **Missing trips:** wildlife May–Oct (the Wilpattu draft), a short 4–6 night culture trip, a local-life trip, a teen adventure trip. Ayurveda and 28 nights: the market has nothing either.
7. **Smaller:** rafting is a Day 1 headline in January when the river is low (S10). The Perahera seat is only an add-on and the festival dates are not checked against the arrival date (S23). Solo price about USD 250 per night (whole car for one).
8. **Test gap:** the mockup knows 18 things; the app uses 102 + add-ons. Golden tests use the 18, so they can't see differences in live answers.

## Where we are better (with evidence)

1. **Clear inclusions per day.** Several competitors exclude entrance fees or don't say (P03, P15–P18).
2. **Season honesty.** Every trip has great/ok/bad months and the coast follows the month. Most competitors print no season (P01, P05, P13); P19 and P20 put Trincomalee in February.
3. **Nights and value.** We set any trip to 5–28 nights; no competitor sells 28 nights. Like-for-like per person per night: S01 USD 136 vs 173 (P15), S05 110 vs 234 (P22), S09 112 vs 253 (P13). Our hotel prices are samples.

## After the fixes (2026-12-06)

The 7 fixes Dulan chose are in the app and the mockup. `ours-app-after.json` is the same 30 guests run again (the scorer has not re-scored yet).

| Problem found | After the fix |
| --- | --- |
| Christmas trip shown for January/February guests (S02, S20, S26, S28) | Gone; under a wide chip it says "Only in December" |
| Wildlife couples got culture trips (S18) | Wildlife & Whales first |
| Ayurveda 14 nights got Culture & Calm (S22) | Ayurveda Retreat |
| Family trip with Yala closed in October (S09) | Family Island drops; the planner now gives Green Season East (OK month, not great) |
| Slow couple got 1-night hops (S15) | Culture & Calm (longer stays) |
| Weak picks (baobab, flamingos, balloon, ritigala) | Gone from all 30; the 2 most famous matches lead. Weak picks while a famous match is left out: 60% → 4% of 2,592 asks |
| Slow or young-family asks with mostly 1-night stops | 450 → 404 of 1,152 (the 15% loss is mild; most short trips have only 1-night stops) |

Still open: Family Island includes Minneriya, which runs only Jul–Oct, but the trip is for Dec–Apr. The match now lowers it in those months. The trip itself should use Kaudulla or Hurulu in winter (owner to decide). Kandy Perahera no longer shows under the Jun–Sep chip (x0.6), only for July or August in the planner.
