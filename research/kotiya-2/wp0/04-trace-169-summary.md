# Kotiya 2.0 — traceability of the 169 enhancement decisions (WP0)

Register: `04-trace-169.csv` (169 rows, ids checked against the two decision documents).

## Evidence base and limits
- Code: `/home/user/mfsl-p3`, HEAD `71255d1cc926dcc98e7f32cd2b89c0a4be0873fb` (same commit as the historical audit; PR #125 head). Paths in the CSV are relative to `app/src/lib/kotiya/` unless they start with `app/`, `schema.ts` (= `app/src/db/schema.ts`), `pricing/`, `booking/` (= `app/src/lib/...`), `db/`.
- **No test was run.** Every "tests" entry is a test that exists in the repo (file:line of its `it(`), not a result I observed. For that reason **no row is "Verified" or "Implemented-untested"**: no decision is fully covered by a test whose pass I have seen. Fragments that have a named test are listed in the `tests` column.
- Audit findings A01–A16 were re-checked by reading the code at this commit (not by running): A01, A02, A04, A05, A07, A08, A11, A12, A14, A15 reproduce by reading; A03 is settled by an owner decision (see conflict 3); A06, A09, A10, A13, A16 are partly fixed or partly open (details in the rows Q11.1, Q07.4, Q12.2/Q12.3, Q05.2, Q05.9).
- Integration: no UI or booking file imports `planTrips` (grep over `app/src`, only `zz-scratch/*.test.ts` do). Kotiya 2.0 is not yet connected to the site, pricing or booking.
- `itineraries` and `rule_versions` tables exist (`schema.ts:584,594`) but nothing writes them.
- "Duplicates" = my judgement of which of the 207 requirements (R-ids of the Master Specification; decisions.md calls the same items S01-01…S12-24) a decision restates or overlaps. 150 of 169 decisions point to at least one R-id (168 distinct R-ids touched). These are implemented once: the 207 requirement is the binding statement, the decision adds acceptance detail. 19 decisions restate none (new scope): Q01.4, Q02.9, Q03.10, Q04.10, Q05.10, Q06.10, Q07.10, Q08.1, Q08.6, Q08.8, Q08.10, Q14.10, Q15.1, Q15.3, Q15.5, Q15.6, Q15.8, Q15.9, Q17.5.

## Counts
| Status | Count |
|---|---|
| Verified | 0 |
| Implemented-untested | 0 |
| Partial | 113 |
| Missing | 41 |
| Incorrect | 5 |
| Conflict/clarify | 10 |
| **Total** | **169** |

Incorrect: Q06.2 (month only, bad date accepted), Q06.9 (unknown season = 100), Q07.5 (train day keeps full road in `driveMin`), Q12.5 (free text satisfies a must-do), Q13.4 (slower = fewer hotels).
Conflict/clarify: Q01.9, Q03.3, Q03.4, Q10.1, Q13.9, Q14.8, Q16.6, Q17.7, Q17.8, Q17.9.

| Stage | Partial | Missing | Incorrect | Conflict | Total |
|---|---|---|---|---|---|
| 01 Architecture | 9 | 0 | 0 | 1 | 10 |
| 02 Data and contracts | 9 | 0 | 0 | 0 | 9 |
| 03 Traveller | 6 | 2 | 0 | 2 | 10 |
| 04 Destination | 9 | 1 | 0 | 0 | 10 |
| 05 Experience | 8 | 2 | 0 | 0 | 10 |
| 06 Seasonal | 7 | 1 | 2 | 0 | 10 |
| 07 Transport | 8 | 1 | 1 | 0 | 10 |
| 08 Rhythm | 4 | 6 | 0 | 0 | 10 |
| 09 Accommodation | 1 | 9 | 0 | 0 | 10 |
| 10 Commercial | 6 | 3 | 0 | 1 | 10 |
| 11 Construction | 7 | 3 | 0 | 0 | 10 |
| 12 Validation | 8 | 1 | 1 | 0 | 10 |
| 13 Quality | 8 | 0 | 1 | 1 | 10 |
| 14 Resilience | 2 | 7 | 0 | 1 | 10 |
| 15 Learning | 5 | 5 | 0 | 0 | 10 |
| 16 Testing | 9 | 0 | 0 | 1 | 10 |
| 17 Migration | 7 | 0 | 0 | 3 | 10 |

Stage 01–04 = 39 approved; Q05.1 individually approved; 129 recommended-authorised (Q05.2–Q17.10). Total 169 (Q05.1 counted once).
Priority: P0 23, P1 69, P2 53, P3 24. Work package: WP0 1, WP1 25, WP2 18, WP3 45, WP4 23, WP5 42, WP6 11, WP7 4. (My allocation: the document gives work packages, not per-decision assignment. `depends_on` is also mine.)

## Conflicts with decisions.md and with the 207 requirements
1. **Shadow, pilot, flags, staged rollout (Q01.9, Q17.7, Q17.8, Q17.9, WP7; R12.09, R12.22).**
   - Decision Q01.9: "Baseline/shadow on same snapshots without side effects … Feature flags, pilot, rollback." Q17.9: "Progress from internal testing to shadow, limited pilot and approved release." Q17.8: "Use feature flags and stable adapters; preserve Kotiya 1 and existing booking flows until authorised transition."
   - decisions.md 2026-12-17 (Dulan): "**Kotiya 2.0 goes live when it is built and passes its acceptance tests** (S12-21 …), with no shadow comparison or staged rollout. Replaces S12-09 and S12-22." Also 2026-12-16: "Kotiya 2.0 replaces the old engine when it is built and its tests pass, with no side-by-side period." And 2026-12-17: "Kotiya 2.0 replaces Kotiya 1 everywhere".
   - Not in conflict: rollback (R12.23) and protecting existing bookings and held quotes (decisions.md 2026-12-16, builder line "old trip links, saved plans and held quotes keep working").
2. **AI (Q03.3, Q13.6; also Q02.1, Q15.9).**
   - Q03.3: "controlled AI-assisted interpretation … Capture accepted AI interpretation for deterministic replay." Q13.6: "optional AI presentation cannot invent facts."
   - decisions.md 2026-12-15 (Dulan, "No need ai"): "**Kotiya stays a rule engine, with no AI.** The rules choose the trip; no AI picks trips, writes Kotiya's lines or reads guests' free text."
   - Q02.1 and Q15.9 (AI research proposes, humans verify, core works without AI) are compatible only as offline content work: decisions.md 2026-12-16 "This is content made before the site runs, not AI inside Kotiya." The code has no AI call (grep of `app/src/lib/kotiya`).
3. **Children under 12 (Q03.4; touches Q05.5, Q12.4).**
   - Q03.4: "Children under 12 only activities suitable for kids AND age eligible, subject to frozen policy." Audit A03 calls the OR logic a defect.
   - decisions.md 2026-12-19 (Dulan, "Keep it"): "with a guest under 12, Kotiya 2.0 plans only things marked good with kids (or with a minimum age the youngest guest meets); a thing we know nothing about is left out." Code: `kidsOk` `knowledge/types.ts:190-193` (OR), `kidsOnly` `validate/rules.ts:174`, plus `ageLimit` `rules.ts:166` which separately enforces a set minimum age. The only difference from AND: a thing not marked good with kids whose minimum age is met.
4. **Road buffer (Q07.3 vs R05.06).** R05.06: "Start with a 20% driving allowance"; Q07.3: "Reconcile the original 20% allowance with the audited road-data method". Already settled by the owner: decisions.md 2026-12-17 point 2: "road times stay OSRM × the hill factors (1.1–1.7) + 15% … Replaces … S05-06's flat 20%." Not an open conflict; no change without Dulan.
5. **Unknown season (Q06.9 vs a builder line).** Q06.9: "unknown month scores do not default to 100". decisions.md 2026-12-18 (builder, **to confirm with Dulan**, not owner-approved): "a stop with no month rows counts 100 for season." Code `rank/score.ts:133`. Q06.9 and A11 point one way; the builder line is unconfirmed. Ask Dulan.
6. **Who scores quality (Q13.9, Q16.6; R12.06).** Q13.9: "blind expert comparison"; Q16.6: "Use driver-guides, tourism specialists and target customers"; R12.06: "Review with travel experts, driver-guides, target customers and business operators." decisions.md 2026-12-17 point 10: "quality before go-live = 100+ real-life cases scored by AI expert reviewers … real people (Dulan, driver-guides, guests) score samples after launch."
7. **Money unit (Q10.1, Q01.4).** Q01.4: "integer minutes/metres/money minor units"; Q10.1: "Use integer minor units and explicit currency." `app/AGENTS.md` Rules: "Money: whole USD." `schema.ts:4`: "Money is whole US dollars (integer columns ending in `_usd`)." (R11.16 keeps the supplier currency.)
8. **Staff tools (Q14.8, Q17.8).** "staff see authorised operational detail", "staff verification tools" vs decisions.md 2026-12-17 point 8: "no admin dashboard in v1; rules, rates and closures change as versioned data with history (migrations) … 'Customer screens only' stays for v1."
9. **Persistent profiles and learning (Q02.5, Q03.3, Q15.5).** "versioned profiles", "reversible profile evolution" vs decisions.md 2026-12-17 point 9: "no guest accounts in v1; answers stay in the browser … Saved profiles (S09-22) come later." Scope clarification, not a rule change.
10. **Confirmation versus conditional deposit (Q09.8, Q10.4, Q10.7, Q12.6).** "unavailable or unverified mandatory components block unsupported confirmation"; "stale or missing rates prevent unsupported firm quotes" vs decisions.md 2026-12-17 point 7: "guests can pay a conditional deposit right after Kotiya makes the trip … also while prices are samples … the quote says the price and hotels are pending confirmation." Compatible only if the quote stays labelled "pending, not confirmed" (R12.14). Owner to confirm the wording.
11. **Slower pace and number of options (Q13.4).** decisions.md 2026-12-16 (Dulan) fixes three results Best match, Slower pace, Alternative; the *meaning* of Slower is a builder line (2026-12-16, 2026-12-18 "to confirm"): fewest hotels and no more driving (`rank/pick.ts:20`). Q13.4 and audit A15 require a real leisure or burden gain.
12. **Performance target.** Q16.8 keeps 2 s and 5 s (R12.16). decisions.md 2026-12-17 (builder, to confirm) takes S12-16's 2 s and 5 s, replacing the earlier 1 s design. Consistent.

## Decisions that need owner approval before they change anything
Approval classes: F = frozen or owner rule, C = commercial policy, S = safety or eligibility, D = irreversible database or data, P = production or deployment.

| Decisions | Class | Why |
|---|---|---|
| Q03.4, Q05.5, Q12.4 | F, S | Under-12 rule (conflict 3). |
| Q03.3, Q13.6 | F | AI clauses (conflict 2). |
| Q01.9, Q17.7, Q17.8, Q17.9, WP7 | P, F | Rollout model (conflict 1). |
| Q06.9, Q04.4 | F, S | Whether unknown season may count 100 (conflict 5). |
| Q07.3, Q15.4 | F | Any change to the hill factor plus 15% road rule; use of driver-guide timings (decisions.md 2026-12-16 leaves it open). |
| Q07.7, Q08.3, Q08.4, Q03.5, Q06.5, Q12.4 | S | Driver rest, accessibility and wildlife wording: "no invented medical thresholds"; needs verified operating policy. |
| Q10.1, Q01.4 | C, D | Money unit; changing integer columns is an irreversible migration. |
| Q10.3, Q10.5, Q10.8, Q09.8, Q11.5 | C | Minimum margins, contingency, discounts, deposits and refunds, rate expiry; real prices are samples until the owner gives them. |
| Q10.8 | C, P | Conditional deposits on sample prices (decisions.md 2026-12-17 point 7); PayHere live mode; `BOOKING_OPEN`. |
| Q13.9, Q16.6 | F | Who scores quality (conflict 6). |
| Q14.8, Q17.8 | F | Staff screens (conflict 8). |
| Q13.2, Q15.7 | C | Scoring weights: at least 17 of the 41 soft rules and 4 hard rules in code are still "builder; to confirm with Dulan" (`rules/soft.ts`, `validate/rules.ts`). |
| Q13.4 | F | Meaning of "Slower pace" (conflict 11). |
| Q02.3, Q05.1 | D | `experiences.good_with_kids` is `NOT NULL DEFAULT false` (schema), so "unknown" is lost; making it nullable is a data change. |
| Q02.1, Q15.2, Q17.4 | D | Persisting `itineraries` (privacy and retention), and "controlled retirement" of Kotiya 1 tables and code (decisions.md 2026-12-17: "Kotiya 1 code is removed in Phase 7"). |
| Q05.9, Q15.6 | F | Each research wave is approved by Dulan before things are planned (decisions.md 2026-12-18 point 6). |
| 31 trips cut to about 12 | F, P | decisions.md 2026-12-17 "Decide later"; affects Q13.4 and Q16.7 baselines. |

## WP0–WP7 as the document states them
Source: Stages 05–17 document, "Cross-stage implementation sequence" (the stages are design domains, not 13 sequential projects; implement in dependency-aware vertical slices).

| WP | Scope | Exit gate |
|---|---|---|
| WP0 Baseline | Repository audit, original requirements mapping, frozen rules, current CI and benchmark | Reproducible baseline and gap register |
| WP1 Correctness | Runtime inputs, dates, structural validator, timelines, commitments, eligibility, missing travel, global budget | Regression and corruption tests pass |
| WP2 Shared foundation | Canonical contracts, evidence, snapshots, objective registry, tracing and cache dependencies | Contract and replay tests pass |
| WP3 Tourism intelligence | Traveller, destination, experience, season, transport and rhythm; observe then rank then construct | Independent expert improvement and no hard regression |
| WP4 Accommodation/commercial | Properties, rooms, vehicles, costs, quotes, availability and conditional booking integration | Financial, occupancy and sandbox gates pass |
| WP5 Coordinated optimisation | Candidate diversity, bounded repair, resilience, explanations and revision handling | Reference, integration and performance gates pass |
| WP6 Acceptance | Full expert suite, original 31 ready-trip comparisons, extended properties, security and stress | All original release criteria satisfied |
| WP7 Rollout | Feature flags, shadow, pilot, authorised release, monitoring and rollback | Owner sign-off and operational readiness |

Dependencies stated in the document:
- "WP1 and WP2 may be interleaved where correctness fixes require shared contracts."
- "Independent validation is developed alongside every work package, not left until WP6."
- Audit priority: "WP0 reproduce and trace; WP1 fix confirmed correctness defects; WP2 shared contracts; WP3 tourism intelligence; WP4 commercial; WP5 coordinated optimisation; WP6 independent acceptance; WP7 controlled deployment."
- Q01 / instruction 4: observe quality metrics first, then calibrated ranking, then construction changes; safety, binding commitments, financial integrity and correctness fixes apply from the outset.
- Q17.5: implement domain intelligences "in dependency order"; each passes contract and independent acceptance gates before broader influence.
- No explicit per-decision dependency graph is given; the `depends_on` column is my proposal.
- WP7 as written ("shadow, pilot") conflicts with decisions.md 2026-12-17 (conflict 1): the work package needs the owner's ruling before it is planned.

## P0 list (start of WP1)
Q01.4, Q02.4, Q03.4, Q04.4, Q05.5, Q05.6, Q06.2, Q06.9, Q07.2, Q07.5, Q08.2, Q10.8, Q11.1, Q11.4, Q11.8, Q12.1, Q12.2, Q12.3, Q12.4, Q12.5, Q16.3, Q17.1, Q17.3.
