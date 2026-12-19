# Kotiya 2.0: 207-requirement traceability summary

Evidence date 2026-12-19. Code: PR #125 head 71255d1 (`app/src/lib/kotiya/`). Register: `trace-207.csv` (same folder). Tests were read, not run (another job runs the suite). Status 'Verified' always names a test in the CSV.

## Mapping check (spec R-ids vs repo S-ids)

- Spec has 207 requirements (R01.01 to R12.24). The repo file `research/kotiya-2/chatgpt-207-decisions-2026-12-16.md` has 207 (S01-01 to S12-24). Section counts match (7, 9, 13, 15, 16, 16, 17, 20, 22, 21, 27, 24). The mapping is one to one by position (R05.03 = S05-03).
- Wording differs in 4 places, where the spec added a cross-reference: R02.08 (adds R05.16 and R12.10, 'no separate manual publishing gate'), R04.08 (adds R12.14), R11.18 (now 'provisional planning only' vs S11-18 'Assume all services are available') and R11.19 (now 'as a conditional deposit' vs S11-19 'Immediately after generating an itinerary'). All other rows are the same decision in other words.
- `research/kotiya-2/traceability.md` and `rules-carry-over.md` use a different catalogue (research ids H/C/S and Kotiya 1 rule rows). They are not the 207 and were used only as extra evidence.

## Counts per status (207)

| Status | Count |
| --- | --- |
| Verified | 60 |
| Implemented-untested | 5 |
| Partial | 70 |
| Missing | 63 |
| Incorrect | 1 |
| Conflict/clarify | 8 |
| **Total** | **207** |

Priority split of all rows: P0 7, P1 33, P2 105, P3 62.

## Counts per spec section

| Section | Verified | Implemented-untested | Partial | Missing | Incorrect | Conflict/clarify | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 Business scope | 2 | 0 | 4 | 0 | 0 | 1 | 7 |
| 02 Locations | 4 | 1 | 2 | 1 | 0 | 1 | 9 |
| 03 Things to do | 4 | 0 | 6 | 1 | 0 | 2 | 13 |
| 04 Hotels and accommodation | 0 | 0 | 0 | 15 | 0 | 0 | 15 |
| 05 Connections | 4 | 0 | 10 | 2 | 0 | 0 | 16 |
| 06 Seasonal intelligence | 7 | 0 | 7 | 2 | 0 | 0 | 16 |
| 07 Stay modules | 8 | 1 | 6 | 2 | 0 | 0 | 17 |
| 08 Route construction | 12 | 2 | 5 | 0 | 0 | 1 | 20 |
| 09 Traveller intelligence | 9 | 1 | 7 | 5 | 0 | 0 | 22 |
| 10 Planning constraints | 7 | 0 | 10 | 3 | 1 | 0 | 21 |
| 11 Commercial rules | 0 | 0 | 1 | 24 | 0 | 2 | 27 |
| 12 Testing and QA | 3 | 0 | 12 | 8 | 0 | 1 | 24 |

Reading: sections 01-03, 05-10 and 12 are mostly Verified or Partial. Section 04 (15) and most of section 11 (24 of 27) are Missing: hotels and the commercial engine are Phase 4/5 and the engine has no guest page yet (Phase 6; only `src/zz-scratch/panel-dump.test.ts` imports `planTrips`). Tables `itineraries` and `rule_versions` exist (migration 0060) but no code writes them.

## Conflicts (spec vs decisions.md vs code)

### A. Open: status 'Conflict/clarify' (owner or controller must settle)

**R01.05 / R08.16 keep the 31 packages**
- Spec: Spec/S01-05: "Keep them as curated products"; S08-16: "Preserve them as commercial products and use them as expert reference benchmarks".
- decisions.md: decisions.md 2026-12-17: "the 31 ready trips will be cut to about 12 clearly different packages plus some coastal packages ... Decide later"; 2026-12-18 pt 4: "Cut the ready trips at the Kotiya 2.0 launch ... every removed trip page redirects (301)".
- Code: adapters/ready-trip.ts:32 and benchmarks.test.ts still treat all 31 as references. Which 12 is undecided.

**R02.08 new locations immediately**
- Spec: Spec R02.08: "New locations become available immediately after adding ... no separate manual publishing gate".
- decisions.md: decisions.md 2026-12-17 (Task 6): the 7 new stops "stay hidden ... until Kotiya 2.0 goes live" (builder, to confirm); 2026-12-18 (6): items load as drafts and "Dulan approves each wave ... then Kotiya may plan them".
- Code: knowledge/load.ts:25,66 load only status=live; checkKnowledge (check.ts:9) runs in tests only, not on save.

**R03.11 (and R04.11, R07.16) publish after automatic validation**
- Spec: S03-11: "Immediately after saving, with automatic data validation".
- decisions.md: decisions.md 2026-12-18 (6): "loaded as drafts (not planned, not shown) ... Dulan approves each wave"; "Paid extras also need a named supplier and price".
- Code: types.ts:76 plannable() needs facts=checked; status is set by hand.

**R03.13 route kept when an activity is added**
- Spec: Spec R03.13: "Preserve selected accommodation routes by default; propose alternatives when needed".
- decisions.md: decisions.md 2026-12-17 Q3: "A tapped chip rebuilds the trip as a conditional rule: Kotiya adds it, or shows the trip without it and says why".
- Code: A chip re-runs planTrips from scratch (explain.ts:76 comment); no test that stays are kept.

**R11.18 / R11.19 / R12.14 availability and payment**
- Spec: S11-18: "Assume all services are available"; S11-19: "Immediately after generating an itinerary". Spec reconciles to provisional planning and conditional deposit (R12.14).
- decisions.md: decisions.md 2026-12-17 pt 7: "guests can pay a conditional deposit right after Kotiya makes the trip ... also while prices are samples ... replaces booking closed until BOOKING_OPEN=1". AGENTS.md rule: "Never invent data. Label sample prices".
- Code: Nothing built for K2. K1 gate is booking/open.ts:6 (BOOKING_OPEN). Resolved by the owner, but the quote must carry a non-removable pending label.

**R12.23 rollback vs removing Kotiya 1**
- Spec: Spec R12.23: "Disable affected behaviour or roll back to a verified version".
- decisions.md: decisions.md 2026-12-16 "Live when built ... no side-by-side period"; 2026-12-17: "Kotiya 1 code is removed in Phase 7".
- Code: No feature flag or kill switch in code. After Phase 7 rollback is a git revert and redeploy only.

### B. Incorrect: spec vs code (no decision covers it)

**R10.11 conservative defaults**
- Spec R10.11: "Transparent conservative defaults for appropriate optional missing data".
- decisions.md 2026-12-18 (Task 8, builder, to confirm): "a stop with no month rows counts 100 for season".
- Code: `rank/score.ts:101` `m[p.month]?.score ?? 100` (audit A11 confirmed). Unknown season is scored as perfect.

### C. Resolved overrides: the owner decided, spec text is out of date (status shows what the code does)

| Req | Spec says | decisions.md line that replaces it |
| --- | --- | --- |
| R05.06 | 20% driving allowance | 2026-12-17 pt 2: "road times stay OSRM x the hill factors (1.1-1.7) + 15%" |
| R12.09 / R12.22 | comparison and shadow, controlled rollout | 2026-12-17 pt 1: "no shadow comparison or staged rollout. Replaces S12-09 and S12-22" |
| R09.22 / R09.21 | saved profiles; accounts optional | 2026-12-17 pt 9: "no guest accounts in v1 ... Saved profiles (S09-22) come later" |
| R10.12, R10.13, R10.14, R06.14, R11.26 | admin dashboard, immediate overrides with audit | 2026-12-17 pt 8: "no admin dashboard in v1; rules, rates and closures change as versioned data with history (migrations)" |
| R02.07 | launch locations | 2026-12-17 Phase 2: 24 stops replace the 26 of 2026-12-16 |
| R05.13 / R11.09 | transfer-only coastal | 2026-12-17 pt 6: allowed in v1 |
| R09.16 | accessibility and special requirements | 2026-12-17 pt 5 and Q4: two ticks only (no hard climbs, easy walking) |
| R12.06 | experts, drivers, customers, operators | 2026-12-17 pt 10: AI expert reviewers first; real people after launch |
| R05.07 | automatic en-route discovery | 2026-12-18 builder (unconfirmed): hand-set bands per road leg; live detour maths later |

Lines marked 'builder; to confirm with Dulan' are not owner approval. Rows that rest only on such lines: R01.06 role names, R08.11 score weights, R05.07, R09.07 (kidsOk), R10.11, and the soft numbers in `rules/soft.ts`.

## Top 15 gaps by risk

1. **R06.05 (P0)**: One month (arrival month) is used for the whole trip: `validate/rules.ts:150`, `profile.ts:83`. A trip from 25 October is judged all October. Wrong closures and seasons on trips that cross a month.
2. **R10.05 / R03.05 / R09.12 (P0)**: A must-do or chip 'exception' is accepted from free text: `plan.ts:28-29` accepts "<m>: ... instead" without checking the replacement is in the days. A fabricated line passes.
3. **R08.19 / R12.17 (P0)**: No global operation budget or timeout. `plan.ts:114-128` retries up to 32 night values; the property test once saw 55-90 s for one call (comment `plan.ts:148-150`).
4. **R03.06 (P0)**: No check for overlapping fixed slots or impossible transfers; time is summed per day only (`days.ts`, audit A02). Opening hours are not in the data.
5. **R12.04 / R08.18 (P0/P1)**: No corrupted-itinerary suite. Validator shares day-load code with the scheduler (`rules.ts:8-9`) and the property oracle is the same validator, so a shared bug passes.
6. **R12.23 (P0)**: Rollback is not possible once Kotiya 1 is removed in Phase 7 and there is no kill switch. Conflicts with the spec.
7. **R10.11 (P1)**: Missing season data scores 100 (`score.ts:101`). Unknown is treated as best.
8. **R05.12 (P1)**: Only a boolean `earlyFlight`; no flight times, fatigue or airport buffers.
9. **R12.05 / R12.07 / R12.18 (P1)**: No 100-scenario expert set, no quality scoring, and the benchmark only checks 'at least one option' for the 31 ready trips (`benchmarks.test.ts:37`). The release gate (R12.21) does not exist.
10. **R07.17 / R10.17 / R06.06 (P1)**: Snapshots and rule versions are not stored (tables `itineraries`, `rule_versions` unused). No revalidate-before-booking, so no change operations (R07.12, R09.17) can be built safely.
11. **R01.05 / R08.16 (P1)**: Which ~12 of the 31 trips stay is undecided; benchmarks and the adapter still assume 31.
12. **R02.08 / R03.11 (P1)**: Publishing policy conflict (automatic vs approval waves); validation runs only in tests.
13. **R06.14 / R10.14 (P1)**: No date-range closure override or audit trail; closures are month rows changed by migration.
14. **R06.11 / R09.07 (P1)**: Season data are AI samples, not verified; `kidsOk` is an OR of kids flag and minimum age (`types.ts:87-90`, audit A03) and Phase 1 found min_age data empty. Unknown effort is allowed when a needs tick is set (audit).
15. **Sections 04 and 11 (P2, 39 rows Missing)**: Hotels, rooms, rates, margins, quotes, deposits, refunds: nothing for Kotiya 2.0. `wCommercial` is 0 (`score.ts:25`), stays carry `hotel: null`. The spec and decisions.md 2026-12-17 put all of it in v1, and no page calls the engine yet.

Historical audit items not re-verified here: A02, A04 (partly confirmed above), A06, A07, A08, A09, A10, A12-A16. Items confirmed by reading code: A01, A03, A04, A05, A11, A12 (hotel null).
