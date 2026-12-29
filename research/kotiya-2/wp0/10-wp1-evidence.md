# Kotiya 2.0: WP1 acceptance gate evidence (2026-12-29)

Branch `feat/kotiya-2-wp1` (PR #126, not merged). Code at `1078d19` (the last engine change); this gate commit adds documents and one test only (`regression/r07-08-move-day.test.ts`).

**What WP1 is:** the correctness layer. Trips are now honest and checkable: an independent checker, typed records, a final check of every shipped option. It is **not** the finished 17-stage intelligence engine. Most intelligence stages are still Partial or Missing (`04-trace-169-summary.md`) and belong to WP2–WP6.

**Reviews:** every WP1 item and every audit fix was reviewed by a separate **AI** code-review agent, **not a human**. The tourism panel (F-16 to F-19) was AI reviewers too. The independent mid-implementation audit of `a10e34f` was the external audit given to us. Dulan's answers are his own (`decisions.md`).

## 1. Full test run (batches, each under 3 minutes)

Run in `app/` on 2026-12-29, at the gate working tree (`1078d19` + this commit's test). All passed.

| Batch | Command | Files | Tests | Time | Result |
| --- | --- | --- | --- | --- | --- |
| Lint | `npm run lint` | — | — | 8 s | 0 problems |
| Types | `npm run typecheck` | — | — | 2 s | 0 errors |
| Kotiya folders | `npx vitest run src/lib/kotiya/{knowledge,nights,profile,rank,repair,routing,rules,schedule,validate}` | 12 | 443 | 20 s | passed |
| Kotiya top files | `npx vitest run src/lib/kotiya/{benchmarks,dates,input,plan.property,plan,version}.test.ts` | 6 | 55 | 59 s | passed |
| Kotiya regression A | `npx vitest run src/lib/kotiya/regression/{a0,a1,audit-}` | 14 | 60 | 66 s | passed |
| Kotiya regression B | `npx vitest run src/lib/kotiya/regression/{no-second,r07,t5,wp1-}` | 12 | 125 | 51 s | passed |
| Rest of `src/lib` A | `npx vitest run src/lib/{b,c,d,e,k,m} --exclude "src/lib/kotiya/**"` | 19 | 141 | 25 s | passed |
| Rest of `src/lib` B | `npx vitest run src/lib/{o,p,r,s,t,u}` | 43 | 733 | 86 s | passed |
| Other folders | `npx vitest run --exclude "src/lib/**"` | 23 | 311 | 27 s | passed |
| Build | `npm run build` | — | — | 14 s | passed |

Totals: Kotiya 2.0 engine 683 tests in 44 files; all tests 1,868 in 129 files. Note: the filter `src/lib/kotiya` also matches Kotiya 1's `src/lib/kotiya-*.test.ts` files (4 files, 70 tests, including the 9,099-answer freeze guard); here they are counted once, in "Rest of `src/lib` A".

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
| The checker still shares kidsOk, closedIn, plannable and monthOfDay with the planner (Q12.1, Partial) | WP2 |
| Guest-facing lines are not checked against the typed records (audit G note M2) | WP2-05 / WP6 |

## 7. Registers (at the gate)

| Register | Verified | Implemented-untested | Partial | Missing | Incorrect | Conflict/clarify | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 207 requirements (`03-trace-207.csv`) | 66 | 4 | 66 | 63 | 0 | 8 | 207 |
| 169 decisions (`04-trace-169.csv`) | 3 | 1 | 120 | 38 | 1 | 6 | 169 |

Judged at 4dfea83 by AI agents (not people), with the supervisor rulings of 2026-12-29 and the commits since (b6f1b38, 1078d19, the gate test) applied. Owner choices to confirm: `08-owner-confirm.md`. East coast design (after WP1): `09-east-coast-design.md`.
