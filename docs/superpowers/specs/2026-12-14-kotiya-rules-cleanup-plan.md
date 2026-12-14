# Kotiya rules clean-up: plan for after launch

Written 2026-12-14, after the third Kotiya review. **A plan only: nothing here is built or decided.** Dulan asked for it ("yes, write the plan", 2026-12-14). The freeze stays: no step starts before launch, and each step needs Dulan's go.

## 1. Why

Kotiya works and its money is safe (Kotiya, the trip page and Book gave the same price in more than 5,000 test plans). But its rules are stacked:

- A trip's score is about 12 numbers multiplied together. Nobody can say quickly why trip X beat trip Y.
- One fix moves other answers. The tea rule changed the trip of 10 test answers that had nothing to do with tea.
- Rules pull against each other. The May–Sep beach rule had to skip October, because it lifted the east-coast trips that the October rule keeps out.
- Each review added special cases: tea, wildlife, Ayurveda, honeymoon, beach, Perahera.
- Some tests only count ("255 answers differ from home"). We update the number after each change. Such a test catches surprises, but it does not prove an answer is right.

## 2. Today's rules (the inventory)

### Bans hidden as scores or special cases

| Rule | Where | How it works today |
| --- | --- | --- |
| Ayurveda trips only with Ayurveda first | `tripAllowed`, `ayurFirst` (match.ts) | filter |
| Honeymoon-only trips only for honeymooners | `tripAllowed`, `HONEYMOON_ONLY` | filter |
| Families only get family trips | `wf = 0` in `rankTrips` | score x0 |
| Bad month | `sf = 0` | score x0 |
| Tea first needs a night in the hills | `HILL_STOP` | score x0 |
| No Winter Sun in May–Sep for Ayurveda under 29 nights | `ayurSummer` | filter |
| Stretch at most double, a cut only where things still fit | `STRETCH`, `canCut`, `canHold`, `fitsFor` (planner.ts) | filter |
| Perahera trip only Jul–Aug; Rapids not Oct–Nov | season data | score x0 |

### Real preferences (scores)

| Number | Value | What it does |
| --- | --- | --- |
| Tile weights | 1 / 0.6 / 0.4 | first tile counts most |
| Tile points cap | 6 | a full fit |
| Focus `FB` | 0.6 | a trip with no fitting day keeps 60% |
| Group not listed | x0.5 | |
| "OK" month | x0.7 | |
| Short-season trip, wider time | x0.6 | |
| Under 5 nights / over 16 nights | x0.8 / x0.85 | |
| Each closed included thing | x0.85 | |
| October: nights on the wet coast | up to x0 | twice the share of nights |
| May–Sep: 4+ south-west beach nights | x0.5 | `SW_ROUGH` |
| Fewer hotel changes (too fast) | x0.4 | `FEWER` |
| No hard climbs, trip has a Hard day | x0.6 | |
| "Been here before", classic loop | x0.6 | |
| Kotiya's favourite | x1.05 | |
| Honeymoon romantic days | up to +25% | |
| Nights added or taken off | -5% a night | planner only |

### Fixed picks that skip the score

| Rule | Where |
| --- | --- |
| Ayurveda by nights: 21+ Winter Sun, 10–20 the Retreat, 8–9 Culture & Calm, fewer: the shortest | `fixedTrip`, `fixedBest`, `AYUR_TRIPS` |
| Honeymoon: summer trip, Beach Romance up to 6 nights, else the Honeymoon trip | `fixedTrip`, `HONEYMOON_TRIPS` |
| Tea first, 4–9 nights: Misty Hills (Dec–Apr) or the Blue Train trip | `tileTrip` |
| Wildlife first, Nov–Apr: Leopards & Whales 5–8, Wings & Wild 9–14 | `tileTrip` |
| No trip reaches the nights: the closest trip for the group and month | `chooseTrip` fallback |

The nights rules (`liking.ts`: 3 extra nights a stop, 6 a beach, beach first, no lone new beach, `seaFull`, `seaHome`, spread, `planHeld`) are stacked the same way. They come in step 6.

## 3. The new shape: filter, then score, then explain

1. **Filter (bans).** One list of plain "never" rules removes trips first. A removed trip says which rule removed it.
2. **Pick by the first tile.** Each trip gets a **main feeling** in the data (tea, wildlife, Ayurveda, beach, history, adventure, local life; honeymoon as a group). One rule: *the first tile picks from the trips with that main feeling that fit the nights and the month; if none fits, all trips compete.* This one rule replaces the tea, wildlife, Ayurveda and honeymoon special cases. The night ranges become data on each trip ("good for 10–20 nights").
3. **Score (preferences).** Only real preferences, each a named line in one rules table.
4. **Explain.** The engine returns its reasons with the trip, e.g. "Best fit: tea hills ✓ · June is great ✓ · 2 nights added in Ella". Tests check the reasons. Staff can see them; a short version can show to the guest.

**One rules table** (`kotiya-rules.ts`): every number with a plain name, its value, the date, who decided it and why. Dulan can read it and say "this one is wrong". No number lives anywhere else.

## 4. Steps (one pull request each, Dulan merges)

| Step | What | Answers change? |
| --- | --- | --- |
| 0 | **Before anything: save today's answers.** A script saves Kotiya's trip and nights for all 6.2 million answers (the weekly check's list) as the baseline. Later steps compare against it. | No |
| 1 | **Rules table.** Move every number into `kotiya-rules.ts` with its name, date and reason. | No: the compare must show 0 changes |
| 2 | **Filter stage.** Turn the hidden bans (x0 scores, special filters) into the filter list. | No, except ties: every change is listed |
| 3 | **Explain.** The engine returns reasons. Scenario tests check them. | No |
| 4 | **Main feeling per trip** (a data column + migration) and the one first-tile rule; remove `tileTrip` and the Ayurveda and honeymoon special cases. | **Yes.** The compare lists every changed answer in groups (e.g. "Tea first, 10–14 nights, May: 380 answers move from A to B"). Dulan decides each group: keep the new answer, or add a rule to the table. |
| 5 | **Better tests.** Replace the count tests with scenario tests that say the right answer ("a slow traveller, Tea first, June, 10 nights → a trip with hill nights"). Start from the 83 local-expert cases and the review sample plans. | No |
| 6 | **Nights rules** (`liking.ts`) get the same treatment: one table, the same compare. | Listed for Dulan |
| 7 | **Real guest data.** With a few weeks of real answers (if Dulan says yes to saving answers and bookings), check which rules matter and drop the ones that never change an answer. | Listed for Dulan |

Each step runs the usual checks (`npm run check`, `npm run build`, the browser check) and the full compare.

## 5. Done when

- Every number is in one table, with a name, date and reason.
- Kotiya can say why she picked a trip.
- The special cases (tea, wildlife, Ayurveda, honeymoon) are one rule plus data.
- The count tests are gone; scenario tests say the right answer.
- The money tests are unchanged and still pass (price is never part of this clean-up).

## 6. Risks and how we handle them

| Risk | Handling |
| --- | --- |
| Answers change by accident | Step 0's baseline and a full compare in every step |
| A changed answer goes live unseen | Dulan decides every group of changes before merge |
| Home and Kotiya stop agreeing | The "one engine" test stays |
| The price moves | Price code is not touched; the price tests must still pass |
| It takes longer than planned | Steps 1–3 are useful on their own; we can stop after any step |

## 7. Questions for Dulan before step 4 (not decided)

1. The main feeling of each trip: a list for Dulan and the owner to check.
2. Should the first-tile rule apply to every tile, or only to tea, wildlife and Ayurveda as today?
3. Should Kotiya show her reasons to guests, or only to our staff?
