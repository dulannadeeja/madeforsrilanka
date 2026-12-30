# Kotiya 2.0 — traceability of the 169 enhancement decisions

Register: `04-trace-169.csv` (169 rows). Evidence date 2026-12-29. Code: commit `4dfea83`, branch `feat/kotiya-2-wp1`. It replaces the WP0 register (commit `71255d1`, 2026-12-19).

## The main point
- **WP1 is the correctness layer.** It makes trips honest and checkable. It does not make them much more intelligent.
- **Most intelligence stages are still Partial or Missing.** That work is for WP2–WP6.
- Only 3 decisions are Verified. They are about checking and route fallback.
- The WP1 acceptance gate evidence is in `10-wp1-evidence.md`.

## Evidence base and limits
- Paths are relative to `app/src/lib/kotiya/` unless they start with `app/`, `db/`, `pricing/`, `booking/`, `research/`, `docs/` or are top-level files.
- Line numbers were found by searching for the symbol or test title at `4dfea83`. Many WP0 line numbers were wrong (some pointed past the end of the file). A line shows where the symbol first appears.
- Tests run for this update: `a09-route-families`, `corrupt`, `validate` and `wp1-07-validator` (4 files, 296 tests, all passed). The full suite was **not** run.
- The test run used the working tree, which had uncommitted edits from another agent (a test, `known-violations.json`, documents). No engine source file was in that list.
- A named test alone is not enough for Verified. The test must cover the acceptance line of the decision.
- `changed_since_wp0` = yes when code, tests or an owner ruling changed something for the row. Line number moves alone are "no". 84 rows are "yes".

## Counts
| Status | Old (71255d1) | New (4dfea83) |
|---|---|---|
| Verified | 0 | 3 |
| Implemented-untested | 0 | 1 |
| Partial | 113 | 120 |
| Missing | 41 | 38 |
| Incorrect | 5 | 1 |
| Conflict/clarify | 10 | 6 |
| **Total** | **169** | **169** |

## Counts per architecture stage (new)
| Stage | Verified | Implemented-untested | Partial | Missing | Incorrect | Conflict | Total |
|---|---|---|---|---|---|---|---|
| 01 Architecture | 0 | 0 | 9 | 0 | 0 | 1 | 10 |
| 02 Data and contracts | 0 | 0 | 9 | 0 | 0 | 0 | 9 |
| 03 Traveller | 0 | 0 | 8 | 2 | 0 | 0 | 10 |
| 04 Destination | 0 | 0 | 9 | 1 | 0 | 0 | 10 |
| 05 Experience | 0 | 0 | 9 | 1 | 0 | 0 | 10 |
| 06 Seasonal | 0 | 0 | 9 | 1 | 0 | 0 | 10 |
| 07 Transport | 1 | 0 | 8 | 1 | 0 | 0 | 10 |
| 08 Rhythm | 0 | 0 | 5 | 5 | 0 | 0 | 10 |
| 09 Accommodation | 0 | 0 | 1 | 9 | 0 | 0 | 10 |
| 10 Commercial | 0 | 0 | 7 | 3 | 0 | 0 | 10 |
| 11 Construction | 0 | 0 | 8 | 2 | 0 | 0 | 10 |
| 12 Validation | 1 | 0 | 8 | 1 | 0 | 0 | 10 |
| 13 Quality | 0 | 0 | 8 | 0 | 1 | 1 | 10 |
| 14 Resilience | 0 | 0 | 3 | 7 | 0 | 0 | 10 |
| 15 Learning | 0 | 0 | 5 | 5 | 0 | 0 | 10 |
| 16 Testing | 1 | 0 | 8 | 0 | 0 | 1 | 10 |
| 17 Migration | 0 | 1 | 6 | 0 | 0 | 3 | 10 |

## Rows whose status changed (15)
| Id | Old → new | Reason |
|---|---|---|
| Q03.3 | Conflict/clarify → Partial | Owner settled the AI clash on 2026-12-19 (earlier line wins); the deterministic part is partly built. |
| Q03.4 | Conflict/clarify → Partial | Owner ruled on the child rule on 2026-12-19; code and tests match it; subgroups are not built. |
| Q05.6 | Missing → Partial | Fixed-slot time line and checker rule now exist (WP1-04, audit E); other operational facts are still missing. |
| Q06.2 | Incorrect → Partial | A01 and bad dates are fixed with tests; dates are still not stored and routing uses the arrival month. |
| Q06.9 | Incorrect → Partial | Owner approved the 100 default (A11 closed by decision); it is no longer a defect. |
| Q07.4 | Partial → Verified | Next route family is tried when one fails the checker, within the budget; tests pass at HEAD. |
| Q07.5 | Incorrect → Partial | A08 train-day double count is fixed with tests; the rest of the journey model is not built. |
| Q08.2 | Missing → Partial | A time line and timeline rule now exist (WP1-04); windows, meals and check-in do not. |
| Q10.1 | Conflict/clarify → Partial | Owner settled the money unit (whole USD); a sample pricing model exists for ready trips only. |
| Q11.4 | Missing → Partial | A slot time line is now built (WP1-04, audit E); resources and dates are not. |
| Q12.2 | Partial → Verified | Day count, continuity, route ends and nights are now checker rules with tests. |
| Q12.5 | Incorrect → Partial | A04 is fixed with tests; excluded sites on excursions and consent are not covered. |
| Q14.8 | Conflict/clarify → Partial | Owner settled the staff-screen clash; customer lines are partly built. |
| Q16.3 | Partial → Verified | 100+ corrupted-trip suite with mutation check exists and passes at HEAD. |
| Q17.1 | Partial → Implemented-untested | Baseline and performance report are done and approved; no automated test can prove a document. |

## Work packages
Rows that were in WP1 and are not Verified moved to WP2–WP6. The 3 rows left in WP1 are Verified (WP1 work, done). The allocation is my judgement, not the document's.

| Work package | Old | New |
|---|---|---|
| WP0 | 1 | 1 |
| WP1 | 25 | 3 |
| WP2 | 18 | 26 |
| WP3 | 45 | 58 |
| WP4 | 23 | 23 |
| WP5 | 42 | 43 |
| WP6 | 11 | 11 |
| WP7 | 4 | 4 |

## Deferred from WP1 (from `07-defects.md`)
| Item | Now planned | Rows |
|---|---|---|
| Audit F: one budget per stage, kept-up cost model | WP2-03 / WP5 | Q11.8 |
| Audit H: id and revision when records change | WP2-01, 02, 05 | Q01.2, Q02.6 |
| Published, immutable knowledge snapshot | WP2-01 | Q02.1, Q02.8 |
| Search evidence for typed reasons | WP2-05 | Q12.1 |

## Owner lines that replace decision text
decisions.md 2026-12-19 (WP0 approval) says earlier owner lines win where they differ.
- No AI (Q03.3, Q13.6).
- Children under 12: good with kids, or minimum age met (Q03.4, Q12.4).
- Whole US dollars (Q01.4, Q10.1).
- No staff screens in v1 (Q14.8).
- No season data means open, full score (Q04.4, Q06.3, Q06.9).
- Unknown effort counts as easy (Q02.3, Q03.5, Q12.4).

## Supervisor rulings (2026-12-29), applied
| Id | Ruling |
|---|---|
| Q12.1 | Partial, not Verified: the checker still shares kidsOk, closedIn, plannable and monthOfDay with the planner; independence is the requirement. WP2. |
| Q07.4 | Stays Verified; gap note: directed connectivity is not modelled. |
| Q17.1 | Stays Implemented-untested. |
| Q13.9, Q16.6 | Stay Conflict/clarify: the 2026-12-19 line does not name expert scoring, and open items are not decided by the builder. On the owner-questions page (`08-owner-confirm.md`). |

## Since 4dfea83
| Commit | What | Rows updated |
|---|---|---|
| b6f1b38 | Dulan's "No second safari" recorded; a NULL effort from the database is pinned as easy (T5) | Q02.3, Q03.5, Q12.4 (gap, evidence) |
| 1078d19 | A closed must-do is never kept by a stand-in already planned or named as another must-do (scheduler, repair and checker; 0 answers changed) | Q06.7, Q12.5 (tests, gap, evidence) |

The full suite was run at the WP1 gate (`10-wp1-evidence.md`).

## Still needs the owner
- Who scores trip quality, and when (Q13.9, Q16.6).
- Rollout (Q01.9, Q17.7, Q17.8, Q17.9): shadow and pilot against "live when built". Ask before WP7.
- Meaning of "Slower pace" (Q13.4, still Incorrect). Ask before WP5.
- Season source, stop scores or ready trips: ask before WP3.

## P0 rows (23)
Verified: 2, Implemented-untested: 1, Partial: 19, Missing: 1.

P0 and not Verified: Q01.4, Q02.4, Q03.4, Q04.4, Q05.5, Q05.6, Q06.2, Q06.9, Q07.2, Q07.5, Q08.2, Q10.8, Q11.1, Q11.4, Q11.8, Q12.1, Q12.3, Q12.4, Q12.5, Q17.1, Q17.3.
