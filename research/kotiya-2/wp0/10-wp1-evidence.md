# Kotiya 2.0: WP1 acceptance gate evidence (2026-12-29)

Branch `feat/kotiya-2-wp1` (PR #126, not merged). Gate at `fd055b0` (code of `1078d19` + one test); then the whole-branch gate review of `fd055b0` was fixed in one commit (rules 2.28.0, algorithm 2.26.0; §8). Then the gate re-review (AI) and Dulan's "From 12 noon" (rules 2.29.0, algorithm 2.27.0; §9). §1 is the run after that.

**What WP1 is:** the correctness layer. Trips are now honest and checkable: an independent checker, typed records, a final check of every shipped option. It is **not** the finished 17-stage intelligence engine. Most intelligence stages are still Partial or Missing (`04-trace-169-summary.md`) and belong to WP2–WP6.

**Reviews:** every WP1 item and every audit fix was reviewed by a separate **AI** code-review agent, **not a human**. The tourism panel (F-16 to F-19) was AI reviewers too. The independent mid-implementation audit of `a10e34f` was the external audit given to us. Dulan's answers are his own (`decisions.md`).

## 1. Full test run (batches, each under 3 minutes)

Run in `app/` on 2026-12-29, after the gate re-review fix (working tree of that commit). All passed.

| Batch | Command | Files | Tests | Time | Result |
| --- | --- | --- | --- | --- | --- |
| Lint | `npm run lint` | — | — | 10 s | 0 problems |
| Types | `npm run typecheck` | — | — | 5 s | 0 errors |
| Kotiya folders | `npx vitest run src/lib/kotiya/{knowledge,nights,profile,rank,repair,routing,rules,schedule,validate}` | 12 | 446 | 20 s | passed |
| Kotiya top files | `npx vitest run src/lib/kotiya/{benchmarks,dates,input,plan.property,plan,version}.test.ts` | 6 | 55 | 65 s | passed |
| Kotiya regression A | `npx vitest run src/lib/kotiya/regression/{a0,a1,audit-}` | 14 | 60 | 68 s | passed |
| Kotiya regression B | `npx vitest run src/lib/kotiya/regression/{gate-,no-second,r07,t5,wp1-}` | 13 | 133 | 56 s | passed |
| Rest of `src/lib` A | `npx vitest run src/lib/{b,c,d,e,k,m} --exclude "src/lib/kotiya/**"` | 19 | 141 | 26 s | passed |
| Rest of `src/lib` B | `npx vitest run src/lib/{o,p,r,s,t,u}` | 43 | 733 | 90 s | passed |
| Other folders | `npx vitest run --exclude "src/lib/**"` | 23 | 311 | 27 s | passed |
| Build | `npm run build` | — | — | 24 s | passed |

Totals: Kotiya 2.0 engine 694 tests in 45 files (at `fd055b0`: 683 in 44); all tests 1,879 in 130 files (was 1,868 in 129). Note: the filter `src/lib/kotiya` also matches Kotiya 1's `src/lib/kotiya-*.test.ts` files (4 files, 70 tests, including the 9,099-answer freeze guard); here they are counted once, in "Rest of `src/lib` A". Kotiya 1 is unchanged (the freeze guard passes).

## 2. Audit of `a10e34f`, findings A–I

| ID | Finding | Class | Commits |
| --- | --- | --- | --- |
| A | "Exact" while Best match has an open item | Approved behaviour (Dulan 2026-12-28, "Any option is enough"); pinned by a test | 0480a83 |
| B | Typed reasons taken without evidence | Confirmed; fixed for what one trip proves; search proofs deferred to WP2-05 | 1247ca2, ba9b5b6, 4dfea83 |
| C | A cut search shown as "no trip fits" | Confirmed; fixed (Dulan "Search longer", "Up to 5 seconds") | 41b7525, 19e84d5 |
| D | Closure swap across a month boundary | Confirmed; fixed (Dulan "Plan Yala on open day"); review minors fixed | 8f6266f, 9380440 |
| E | Fixed slots of things on the road may clash | Confirmed (latent); fixed | 9380440 |
| F | Budget does not count inner work | Confirmed; needed part done with C; per-stage budgets deferred (WP2-03 / WP5) | 41b7525 |
| G | Shipped trip changed after the check | Confirmed; fixed (final check over every shipped option) | 0480a83 |
| H | Id and revision after record changes | Confirmed; deferred, architectural (WP2-01/02/05); since G nothing changes an option after the final check | — |
| I | Knowledge not read from one snapshot | Confirmed; hotfix (one read-only transaction); published snapshot deferred (WP2-01) | 9380440 |

Follow-ups after the audit: checker gaps closed (`onceATrip`, `startMonth`, chip reasons proved; T5 unknown effort = easy, Dulan) in 4dfea83 and b6f1b38; a closed must-do is never kept by a stand-in already planned (Dulan "No second safari") in 1078d19. Details: `07-defects.md` §7 and §8.

## 3. WP1 items

| Item | What | Commits |
| --- | --- | --- |
| WP1-01 | Refuse bad guest answers | df3c796 |
| WP1-02 | Judge every day by its own date | 495d35a |
| WP1-03 | No season data = open, full score (Dulan) | fa0858b |
| WP1-04 | Every day keeps a time line | d58606f |
| WP1-05 | Commitments are typed records | 29edfe0 |
| WP1-06 | One work budget, honest search report | 90a1727 |
| WP1-07 | The checker counts on its own | f4c8ddf, acd6fbf |
| WP1-08 | The train day counts the real drive | c8be1b1, 21a4c43 |
| WP1-09 | Next route family when none passes | 3b2401e, 5694799, a98cfb3 |
| WP1-10 | 100+ broken trips refused (now about 200 cases) | 9290708, d618998, 4dfea83 |
| WP1-11 | The beach limit is a Kotiya 2.0 rule | 0962eb8 |
| WP1-12 | Honest tiles, status and reasons | c15a28d, 358ab4e, 2cfe26a |
| WP1-13 | The first choice on short trips | 64a2ccd, 0f1c2c4, ccb7370, 70a09bb, 01393a0, d6f25b9 |
| WP1-14 | An asked stop keeps the asked nights | bfae7ce, 5512f63, 335d0c5, 0d8cc3a, 20f859d |
| WP1-15 | A long activity counts its road | f04b618, a10e34f, 50c4a53, c29c600, 7bf8387 |
| WP1-16 | Must-do and first choice (Dulan's priority; named Ayurveda must-do) | 1d77886, 682ea81 |

## 4. Grid results

Each grid plans every answer on both commits and compares every field of every option except time and work counts. "Failures" = any option the checker refuses, or any result-check finding.

| Grid | Answers | Base | HEAD | Changed answers | Failures at HEAD |
| --- | --- | --- | --- | --- | --- |
| 766 grid | 766 | b6f1b38 | 1078d19 | 0 | 0 |
| Must-do grid | 639 | b6f1b38 | 1078d19 | 0 | 0 |
| Sweep (33 input refusals on both) | 300 | b6f1b38 | 1078d19 | 0 | 0 |
| Reviewer probes bd + bd2 | 568 | b6f1b38 | 1078d19 | 0 | 0 |
| Chip grid | 280 | b6f1b38 | 1078d19 | 0 | 0 |
| Stand-in pair grid (Udawalawe + Yala, Hurulu / Kaudulla + Minneriya, canyoning + rafting; 12 months, 3 nights, 2 tiles) | 360 | b6f1b38 | 1078d19 | 0 | 0 |

Earlier steps of the audit, each against the commit before it: 4dfea83 vs 9380440 (766, must-do, sweep, bd + bd2, chips): 0 trips changed, 4 chip lines reworded; 9380440 vs 8f6266f: 1 month-boundary answer changed; audit D: of 150 month-boundary answers, 0 lose the must-do. Results at HEAD on the 766 grid: 514 exact, 60 alternatives, 192 provisional.

## 5. Timing

| Measure | Value |
| --- | --- |
| Slowest answer on the gate grids | 4.67 s (sweep: family, Galle + Bentota + Mirissa; a cut search that goes on to the longer budget; Dulan "Up to 5 seconds") |
| 766 grid | median 336 ms, slowest 1.66 s |
| Must-do grid | median 37 ms, slowest 0.72 s |
| C-M1 (couple, Coastal living + History + Adventure, 8 N, October, Galle + Mirissa, must-do Wilpattu + Minneriya) | 2.3 s at 1,929 units: over the 2 s target, for WP2-03 budget calibration |

Times are on the build machine with other work running; a timing test can fail when the machine is busy and passes alone (seen once at this gate, then passed alone).

## 6. Known limits handed to WP2

| Limit | Where next |
| --- | --- |
| F: one budget per stage and a kept-up cost model | WP2-03 / WP5 |
| H: a content id with a revision when records change | WP2-01, WP2-02, WP2-05 |
| I: a published, immutable knowledge snapshot each plan names (today one read-only transaction) | WP2-01 |
| Reasons that need the search to prove (noTripFits with one option, "no open day fits" and noFit against other fillings, needsNights / otherOption against shown options only, notWithOthers / notChecked from the search evidence, stopNights longStay) | WP2-05 |
| Routes are valued by the arrival month; events have no dates (R06.05) | WP2 / WP3 |
| The checker shared kidsOk, closedIn, plannable and monthOfDay with the planner; since Phase B step 5 (2026-12-29) it reads its own facts (`validate/facts.ts`, checked to agree with the planner's). Q12.1 stays Partial: an agreement test cannot catch a rule both read wrong the same way | WP2-05 |
| Guest-facing lines: the must-do lines, the driving hours, Best match's nights and "exact" are now checked (gate review); the other lines (tiles, season, chips) are not yet checked against the records | WP2-05 / WP6 |

## 7. Registers (at the gate)

| Register | Verified | Implemented-untested | Partial | Missing | Incorrect | Conflict/clarify | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 207 requirements (`03-trace-207.csv`) | 64 | 4 | 68 | 63 | 0 | 8 | 207 |
| 169 decisions (`04-trace-169.csv`) | 3 | 1 | 120 | 38 | 1 | 6 | 169 |

Judged at 4dfea83 by AI agents (not people), with the supervisor rulings of 2026-12-29, the commits since (b6f1b38, 1078d19, the gate test) and the gate review (R03.09, R10.16 → Partial; 4 test names fixed) applied. Owner choices to confirm: `08-owner-confirm.md`. East coast design (after WP1): `09-east-coast-design.md`.

## 8. Gate review of `fd055b0` (2026-12-29; AI review, not human)

Findings and fixes: `07-defects.md` §9. One commit, rules 2.28.0, algorithm 2.26.0, registry hash `24274abfd941`. `regression/gate-review.test.ts`: 6 tests, all 6 fail on `fd055b0`; 2 new corruption cases (203 → 205), both caught. Dulan decided the landing day on 2026-12-29: "Nothing before afternoon".

**Grids, `fd055b0` → the fix** (every field of every option except time and work). To split the causes, the 766 and must-do grids were also run with the landing-day rule switched off (scratch copy, not committed).

| Grid | Answers | Changed by I1–I3, M1, M2, M5 | Changed by M3 (landing day) | Result nights changed | Checker failures | Gate drops | Must-dos lost in Best match |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 766 grid | 766 | 2 (lines only) | 415 | 0 | 0 | 0 | 0 |
| Must-do grid | 639 | 165 (162 lines, 5 pace lines) | 448 | 0 | 0 | 0 | 0 |
| Sweep | 300 | lines only (see below) | 196 in all | 0 | 0 | 0 | 0 |
| Chip grid | 280 | 0 | 123 | 0 | 0 | 0 | — |
| Reviewer probes bd + bd2 | 568 | — | 130 options moved; 20 exact → provisional | 0 | 0 | 0 | 0 (the must-do state is the same in all 568) |
| Stand-in pair grid | 360 | 170 answers' must-do lines | 131 trips | 0 | 0 | 0 | 0 |

**The line changes (I2, I3):** on the 766, must-do, sweep and pair grids, 365 `mustDoMissing` ("does not fit") lines now give the true cause: `mustDoClosed` 348, `mustDoKids` 17; 75 new `mustDoSwapped` lines where a must-do was done as its stand-in with no line before (766: 3; must-do grid: 162; sweep: 35; pair grid: 240). 0 `mustDoMissing` lines stay wrong (the result rule `mustDoLine` checks every one). 6 pace lines changed (side trips counted; 5 from I3 on the must-do grid, 1 from M3).

**The landing-day changes (M3, Dulan's rule):** day 1 now holds afternoon and evening things only. What moved:
- Items only (the same stays): 223 of the 766 answers. Morning things on day 1 (the National Museum, sunrise birdwatching, cycling) move to a later day or drop out; often the afternoon coast train (Colombo–Galle, "tickets to confirm") takes day 1.
- Route or order changed: 192 of the 766 answers, because day 1 now scores differently. Result nights never changed.
- Status: 766 grid exact → provisional 64, exact → alternatives 12, provisional → exact 4. Most "provisional" come from the coast train's "tickets to confirm" on day 1 (Dulan's "Any option is enough" still applies: another option without an open item keeps "exact").
- 12 answers (Tea hills + Adventure, 3 nights, couple) now get a Best match without Adventure ("tileNoFit"): the only Adventure thing that fitted was sunrise cycling on day 1; the trip with rafting is shown as the alternative. Tea is the first choice and leads.
- 8 chip answers (Beaches + "Birdwatching", 5–10 nights) now say the chip is missing: the only birdwatching that fitted was sunrise at Anawilundawa on day 1. 1 chip answer gained its chip.
- Sweep: 2 chip lines, 2 first-choice lines, 1 asked-stop line and 5 tile lines changed the same way.

**Speed:** slowest answer 4.66 s (sweep, family, Galle + Bentota + Mirissa, must-do Yala + Arugam Bay surf; base 4.63 s). 766 grid median 328 ms (base 328 ms), slowest 1.84 s (base 1.67 s; couple, no feelings, 35 nights). Must-do grid slowest 0.77 s, chip grid 0.54 s, pair grid 0.64 s.

**Tests that moved on purpose:** `plan.test.ts` (Kalpitiya dolphins closed, no stand-in: now `mustDoClosed`; the pace hours now count side trips), `regression/audit-a-status.test.ts` (its example moved to Tea hills + History, 7 nights: the old example Tea hills + Adventure, 5 nights, has an open item in every option now), `regression/audit-c-cut-search.test.ts` (the work meter may pass the cap by the last step: 4,002 of 4,000; 1% allowed), the corruption base trips (written again from their answers with `UPDATE_CORRUPT=1`: their day 1 moved).

## 9. Gate re-review of `8695c2f` (2026-12-29; AI review, not human) and "From 12 noon"

The re-review approved `8695c2f` with one owner point. Dulan answered it on 2026-12-29: **"From 12 noon"**: on the landing day the first thing may start at 12 noon (midday allowed; nothing at sunrise or in the morning). It refines "Nothing before afternoon". Reviewer minor: a must-do open on some days but with no open day that fits was swapped with the line "closed on your dates". Now it has its own reason (`noOpenDay`) and line ("{thing} has no open day that fits your trip, so we planned {other} instead"); the checker holds "closed" to closed on every day and "noOpenDay" to its own proof. Rules 2.29.0, algorithm 2.27.0, registry hash `bf4d4b311f43`. 2 new tests in `regression/gate-review.test.ts`, both fail on `8695c2f`. The landing corruption case now moves the day-1 temple to the morning (only `landingAfternoon` catches it).

| Grid | Answers | Changed vs `fd055b0` (3 pm: was) | Changed vs `8695c2f` | Exact → provisional vs `fd055b0` (3 pm: was) | Adventure lost in Best match vs `fd055b0` | Birdwatching chip lost vs `fd055b0` | Result nights changed, checker failures, gate drops, must-dos lost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 766 grid | 766 | 393 (415) | 70 | 64 (64) | 12 (12) | 0 | 0 |
| Must-do grid | 639 | 473 (501) | 60 | 26 (25) | 0 | 0 | 0 |
| Sweep | 300 | 184 (196) | 27 | 9 (9) | 5 (5) | 2 (2) | 0 |
| Chip grid | 280 | 112 (123) | 22 | 0 | 0 | 8 (8) | 0 |

**What this shows:** 12 noon gives slightly fewer changes, but the same side effects stay. They come from sunrise and morning things, not midday ones:
- Tea hills + Adventure, 3 nights: the rafting is at noon on day 1 again (it was in the afternoon at `8695c2f`, never lost). Best match still has no Adventure: the only Adventure thing it could hold is sunrise cycling on day 1, and the afternoon-or-noon coast train (Tea hills) now leads it. The rafting trip is the alternative.
- Beaches + Birdwatching: the only birdwatching that fits is at sunrise on day 1 (Anawilundawa), so the chip is still missing in 8 + 2 answers.
- Exact → provisional: mostly the coast train's "tickets to confirm" on day 1, unchanged.

**Speed:** slowest 4.90 s (sweep, the known family Galle + Bentota + Mirissa case; 4.66 s at `8695c2f`, on a machine with other work; under the 5 s guest limit). 766 grid median 342 ms, slowest 1.74 s; must-do grid slowest 0.79 s; chip grid 0.55 s.

## 10. Code coverage of the Kotiya 2.0 engine (2026-12-29, Phase A)

Measured with `@vitest/coverage-v8` on `a3281e5` plus the coverage commit: the 51 Kotiya 2.0 test files, in 5 batches (`vitest.coverage.config.mts`, `COVERAGE_SHARD=1`; 30–136 s each), merged into one report. A first run that also ran the other 85 test files (AI review found it) gave exactly the same numbers. Only the engine in `src/lib/kotiya/` (26 files): not Kotiya 1, not the tests, the golden grid, the corruption fixtures or the test helpers. All 5 batches passed.

| Measure | Covered | Level | Threshold (rounded down to 5 %) |
| --- | --- | --- | --- |
| Statements | 3,274 / 3,355 | 97.6 % | 95 % |
| Branches | 2,945 / 3,210 | 91.7 % | 90 % |
| Functions | 1,039 / 1,065 | 97.6 % | 95 % |
| Lines | 1,984 / 1,995 | 99.4 % | 95 % |

Lines are high because many engine lines are long; branches are the useful measure. The 10 files with the fewest branches covered:

| File | Branches | Statements | Functions |
| --- | --- | --- | --- |
| `knowledge/load.ts` | 77.4 % (72/93) | 98.0 % | 92.3 % |
| `adapters/ready-trip.ts` | 81.6 % (40/49) | 95.9 % | 91.3 % |
| `rank/score.ts` | 83.1 % (69/83) | 96.7 % | 100 % |
| `dates.ts` | 83.3 % (5/6) | 100 % | 100 % |
| `schedule/slot-day.ts` | 85.7 % (30/35) | 100 % | 100 % |
| `repair/repair.ts` | 86.0 % (227/264) | 94.5 % | 93.6 % |
| `version.ts` | 87.5 % (7/8) | 100 % | 100 % |
| `validate/result.ts` | 88.0 % (146/166) | 94.2 % | 94.6 % |
| `schedule/load.ts` | 90.5 % (38/42) | 100 % | 100 % |
| `plan.ts` | 91.3 % (753/825) | 96.8 % | 96.5 % |

Coverage says a line ran in some test, not that a test checks it. `knowledge/load.ts` is low because the tests read the in-memory sample database only (its postgres-js paths are Phase B item 8). `validate/result.ts` and `repair/repair.ts` are the first files for more tests (Phase B item 7, mutation testing on `validate/`).
