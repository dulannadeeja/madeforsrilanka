# Kotiya 2.0: 207-requirement traceability summary (update)

Evidence date: 2026-12-29. Code: commit 4dfea83, branch feat/kotiya-2-wp1. The old register was made at 71255d1.

Rows were judged at 4dfea83. The gate review of fd055b0 (2026-12-29, AI review, not human) is applied too (see "Gate review" below). The supervisor rulings (2026-12-29) and the commits since then are applied in the WP1 gate commit (see "Supervisor rulings" and "Since 4dfea83" below).

## Counts per status (207)

| Status | Old | New |
| --- | --- | --- |
| Verified | 60 | 64 |
| Implemented-untested | 5 | 4 |
| Partial | 70 | 68 |
| Missing | 63 | 63 |
| Incorrect | 1 | 0 |
| Conflict/clarify | 8 | 8 |
| **Total** | **207** | **207** |

Priority split is the same: P0 7, P1 33, P2 105, P3 62. Of the 7 P0 rows, 4 are now Verified. R06.05 and R10.05 are Partial. R12.23 is a conflict.

## Counts per spec section (new)

| Section | Verified | Implemented-untested | Partial | Missing | Incorrect | Conflict/clarify | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 Business scope | 2 | 0 | 4 | 0 | 0 | 1 | 7 |
| 02 Locations | 4 | 1 | 2 | 1 | 0 | 1 | 9 |
| 03 Things to do | 4 | 0 | 6 | 1 | 0 | 2 | 13 |
| 04 Hotels and accommodation | 0 | 0 | 0 | 15 | 0 | 0 | 15 |
| 05 Connections | 4 | 0 | 10 | 2 | 0 | 0 | 16 |
| 06 Seasonal intelligence | 7 | 0 | 7 | 2 | 0 | 0 | 16 |
| 07 Stay modules | 9 | 0 | 6 | 2 | 0 | 0 | 17 |
| 08 Route construction | 13 | 2 | 4 | 0 | 0 | 1 | 20 |
| 09 Traveller intelligence | 9 | 1 | 7 | 5 | 0 | 0 | 22 |
| 10 Planning constraints | 7 | 0 | 11 | 3 | 0 | 0 | 21 |
| 11 Commercial rules | 0 | 0 | 1 | 24 | 0 | 2 | 27 |
| 12 Testing and QA | 5 | 0 | 10 | 8 | 0 | 1 | 24 |

## Rows whose status changed (6)

| Row | Old -> New | Reason |
| --- | --- | --- |
| R03.06 (P0) | Partial -> Verified | Every day keeps a time line and the checker tests it (WP1-04, audit E). Opening hours are still not in the data. |
| R08.19 (P0) | Partial -> Verified | One work budget covers all searches. The result says when it was cut (WP1-06, audit C). |
| R10.11 (P1) | Incorrect -> Verified | Dulan 2026-12-19, "Open, full score". The code matches and tests pin it. |
| R07.08 (P2) | Implemented-untested -> Verified | Test added in the gate commit: one move day holds a thing of each stop, within the limits (`regression/r07-08-move-day.test.ts`). |
| R12.04 (P0) | Partial -> Verified | A corruption suite with 100+ broken trips exists (WP1-10). |
| R12.17 (P0) | Partial -> Verified | Fixed limits and a separate time limit are tested (WP1-06). The time limit has no default. |

No row was downgraded.

## How the columns were filled

- `code_location` was checked again for all rows. Short paths are inside app/src/lib/kotiya/.
- `changed_since_wp0` = yes means a commit after 71255d1 changed the behaviour or tests behind the row. A moved line number alone is "no". This is a judgement, not a line-by-line diff.
- `evidence_commit` lists the commits.
- 48 rows are "yes" (R07.08 had a test added at the gate; R03.09, R06.10 and R09.12 changed with 1078d19). 151 rows have a text change outside `code_location`. 203 rows changed in any way.
- `approval` and `acceptance_criterion` are unchanged. The old criterion for R10.11 no longer matches Dulan's decision.

## Test evidence

Test titles named in the register were checked against the files. Single test files were run and passed: corrupt, validate, days, a01, a02, a04-a13, a05-a07, a11, t5, audit-c, audit-e. The full suite was not run for this register; it was run at the WP1 gate (`10-wp1-evidence.md`). Other Verified rows rest on reading the tests and on the old register.

## Open points

- R10.11: the season rule for stops with no month rows is a builder reading. Dulan has not confirmed it. The row also covers "conservative defaults" in general, which the owner decision replaces only for season and effort.
- R10.05: Partial (supervisor ruling). Some reasons are proved on one trip only or come from the search (07-defects.md section 8; WP2-05).
- R07.08: Verified with the gate test.

## Supervisor rulings (2026-12-29), applied

| Row | Ruling |
| --- | --- |
| R10.05 | Partial, not Verified: some reasons are proved only on the shipped trip or come from the search; full search evidence is WP2-05. |
| R10.11 | Stays Verified, with a gap note: "Open, full score" for stops with no month rows is a builder reading; on the owner-questions page (`08-owner-confirm.md`). |
| R07.08 | Keep Implemented-untested unless a cheap test exists: one was added at the gate, so Verified. |

## Since 4dfea83

| Commit | What | Rows updated |
| --- | --- | --- |
| b6f1b38 | Docs: Dulan's "No second safari" recorded; a NULL effort read from the database is pinned as easy (T5) | R10.11 (test and evidence) |
| 1078d19 | A closed must-do is never kept by a stand-in already planned or named as another must-do (scheduler, repair and checker; 0 answers changed) | R03.09, R06.10, R09.12, R10.05 (tests, gap, evidence) |
| WP1 gate | Test for one schedule across a move day | R07.08 |
| Gate review fix | Must-do lines name the true cause; driving hours count side trips; landing day afternoon (Dulan) | R03.09, R10.16 (Verified -> Partial), R08.20, R06.08, R07.08, R08.02 (test names) |

The full suite was run at the gate (`10-wp1-evidence.md`).

## Gate review (2026-12-29, AI review, not human), applied

| Row | Change |
| --- | --- |
| R03.09 | Verified -> Partial. A must-do done as its stand-in now has a guest line, checked by the result rule `mustDoLine` (`regression/gate-review.test.ts`, I2). The wording is a builder choice still to confirm with Dulan (`08-owner-confirm.md` row 30). |
| R10.16 | Verified -> Partial. The must-do lines and the driving hours line are now true and checked (I2, I3). The wording is still to confirm (row 30), and full wording is Phase 6. |
| R08.20 | Test name fixed: "rules version 2.28.0, algorithm 2.26.0, and the registry hash is pinned next to them". |
| R06.08, R07.08, R08.02 | Test names written in full, as in the files. |

Counts after the review: Verified 64, Implemented-untested 4, Partial 68, Missing 63, Conflict/clarify 8. Of the 7 P0 rows, 4 are Verified (unchanged).

## Conflicts (spec vs decisions.md)

Still open: R01.05 / R08.16, R02.08, R03.11, R03.13, R11.18 / R11.19, R12.23. R10.11 is no longer a conflict or a fault.

## Top gaps by risk now

1. R06.05 (P0): route search still uses the arrival month. Events have no dates.
2. R12.23 (P0): no rollback after Kotiya 1 is removed, and no kill switch.
3. R05.12 (P1): only an early-flight yes/no. No flight times or buffers.
4. R12.05 / R12.07 / R12.18 / R12.21 (P1): no expert scenario set, no quality score, no release gate.
5. R07.17 / R10.17 / R06.06 (P1): itineraries and rule versions are not stored.
6. R01.05 / R08.16 (P1): which trips stay is undecided.
7. R02.08 / R03.11 (P1): publishing policy conflict.
8. R06.14 / R10.14 (P1): no date-range closure override.
9. R06.11 / R09.07 (P1): season data are samples.
10. Sections 04 and 11: hotels and the commercial engine are not built. No guest page uses Kotiya 2.0.
