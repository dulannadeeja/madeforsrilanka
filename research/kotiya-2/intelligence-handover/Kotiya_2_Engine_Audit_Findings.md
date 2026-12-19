# Kotiya 2.0 — Historical engine audit and regression backlog
MadeForSriLanka | 19 December 2026

## Evidence and limitations
Reconstructed digest of the prior read-only review of PR #125, branch `claude/amazing-bohr-uqudtp`, commit `71255d1cc926dcc98e7f32cd2b89c0a4be0873fb` in `dulannadeeja/madeforsrilanka`. PR: https://github.com/dulannadeeja/madeforsrilanka/pull/125. GitHub Actions run 50469974089 reported successful lint, typecheck, tests and build. PR reported 1,407 tests and 31/31 benchmark cases returning an option; 2,000 property tests were reported before the final N-1 change. These are historical reported results, not a fresh independent execution. Local clone failed due to DNS; independent subagents were not available. Review used specialist perspectives, not independent agent outputs. No repository changes. The latest branch, all 207 requirements and every catalogue entry have not been re-audited. Reproduce each finding on the current commit before treating it as an open defect.

Paths below are relative to `app/src/lib/kotiya/` unless otherwise noted; line references are historical and may drift.

| ID | Historical finding / evidence | Required regression or acceptance |
|---|---|---|
| A01 | High: `profile/profile.ts` 39–41 and `validate/rules.ts` 150–163 use arrival month for entire trip. | Date every day; test month/year boundaries and changing seasonal eligibility. |
| A02 | High: `schedule/days.ts` 175–185, 257–259 aggregate duration and sort slots without full chronological conflict checking. | Reject overlapping fixed slots and impossible transfers even when total minutes fit. |
| A03 | High: `knowledge/types.ts` 87–90 kidsOk OR logic can admit unsuitable experiences when minAge met. | Separate child suitability and age eligibility; confirm frozen under-12 policy with owner. |
| A04 | High: `plan.ts` 27–33 accepts provisional substitution text without verifying actual replacement. | Structured commitment IDs, actual replacement occurrence, authority and objective; reject fabricated text. |
| A05 | High: `plan.ts` 114–163 multiple searches/near durations without global budget. | Deterministic global operation budget and separate timeout; validated candidates only. |
| A06 | Medium: `profile/profile.ts` 29–51 incomplete runtime input checks. | Invalid dates, ages, counts, enum values and missing required data fail safely. |
| A07 | Medium: `routes.ts` 166–199 searchComplete does not reflect beam pruning. | Explicit truncation reasons and honest search completeness. |
| A08 | Medium: `schedule/days.ts` 129–133, 257–259 train replaces some driving load but exported driveMin may retain original. | Recompute actual road legs, train duration, transfers and rank inputs. |
| A09 | Medium: `routes.ts` 48–68 route-family fallback stops before scheduling/validation success. | If preferred route cannot yield valid candidate, bounded alternative search continues. |
| A10 | Validator gaps: day continuity, N+1 days, exact nights, actual flight timing, missing legs treated as zero, detour load, capacity, accessibility, rest. | Independent corrupted fixtures; reject missing/overlapping days, unknown required legs, impossible flights and resource conflicts. |
| A11 | `rank/score.ts` 96–102 missing month suitability defaults to 100. | Unknown remains unknown; critical missing facts trigger verification, not favourable scores. |
| A12 | `schedule/days.ts` hotel:null; knowledge loader lacks hotels/prices. | Integrate room/vehicle allocation, costs, availability, margin, discount and contingency; verify independent commercial integrity. |
| A13 | Optional extras not fully feasibility checked; provisional strings and commitment removal may obscure what is included. | Separate included/optional/conditional; optional cannot satisfy mandatory fulfilment; disclose alternatives. |
| A14 | `benchmarks.test.ts` 36–49 checks options.length > 0; property tests limited random commitments, dates and same validator oracle. | Independent feasibility/quality scenarios, exact durations, multiple commitments, boundary dates and corrupted candidates. |
| A15 | `rank/pick.ts` slower option uses fewer bases and no more drive, not necessarily more leisure; alternative skeletons may be similar. | Measure actual free time, activity load and tradeoffs; meaningful diversity or fewer options. |
| A16 | Knowledge/operations: launch loader 24 stops; research candidates not individually verified; opening windows, actual access, capacity and supplier readiness incomplete. | Attribute-level evidence, role-specific readiness, publication gates and local expert review. |

## Additional investigation targets
- `plan.ts`: filters first tile before keepsAll, drops all includes in fallback, provisional mutation after validation, possible best-option versus overall status mismatch. Check immutable revisions, consent and status consistency.
- `validate/rules.ts`: missing leg/station travel may become zero; unknown effort allowed; exclusions may only cover overnight stops. Recompute actual locations, load and eligibility independently.
- `schedule/days.ts`: parent/child versus sibling conflicts, Ayurveda tile dependency for mandatory activity, arrival/departure opportunities, stale extras after repair. Test actual occurrence dependencies and resource use.
- `routing/routes.ts`: nearThings may not consider age/effort; optional subset bit shifts; short routes treated in season. Test bounded search and eligibility without silently pruning commitments.
- `knowledge/load.ts`: verify snapshot consistency, leg-stop data, stable identity and version hash. No unsupported defaults.

## Tourism and operations improvements
Use iconic anchors and meaningful local discoveries; Coastal Living needs actual lifestyle suitability and protected leisure. Model activity-to-activity routes, mountain travel, safari recovery, actual flight timing, driver rest, luggage, scenic travel, disruption and en-route opportunities. Existing road data used OSRM with hill factor and +15% buffer; original specification references +20%. Reconcile policy rather than stacking buffers blindly. Preserve Dulan's frozen decisions, including child suitability, first-choice representation, and approved Ella train duration; unresolved builder numbers and seasonal route policies need owner review.

## Acceptance strategy
Preserve original requirements: independent quality average >=8/10, no dimension below 6/10, >=95% exact-match success on independently known feasible cases, standard 2s and complex 5s targets under documented conditions, zero critical defects at release. Compare all 31 ready trips, >=100 expert scenarios, >=100 corrupted cases, 500 boundary cases, 1,000 multi-commitment cases, 10,000 extended generated cases and progressive 100,000 stress profiles. Additional volumes are proposed targets; tier CI. Record baseline commit, data/config versions, hardware, seeds and replay evidence. Independent tourism and driver-guide acceptance still pending.

## Priority
WP0 reproduce and trace; WP1 fix confirmed correctness defects; WP2 shared contracts; WP3 tourism intelligence; WP4 commercial; WP5 coordinated optimisation; WP6 independent acceptance; WP7 controlled deployment. Continue the existing modular engine rather than rewrite without evidence. Historical review found no guest page using new engine yet; verify current integration status.