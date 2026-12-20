# Kotiya 2.0 — WP0 engineering plan (for approval)

Date 2026-12-19. Baseline commit: PR #125 head `71255d1` (branch `claude/amazing-bohr-uqudtp`, not merged). Production: `development` at `08651bb`.

Labels: **[V]** verified on the baseline commit; **[H]** historical (audit pack); **[A]** assumption; **[R]** recommendation; **[Q]** owner question.

This plan covers deliverables 6–15 of the WP0 brief: testing strategy, backlog, dependencies, performance, migration and rollback, risks, owner decisions and definition of done. The architecture map, target contracts and retain/extend/refactor/replace table are in `02-architecture.md`. The confirmed defects are in `07-defects.md`.

---

## 1. Ground rules for every work package

1. Owner decisions in `decisions.md` win over both specification packs. Where a Stage 01–17 decision conflicts with an owner line, the owner line stays until Dulan changes it (`04-trace-169-summary.md`, conflicts).
2. No AI inside Kotiya (Dulan, 2026-12-15). The AI clauses of Q03.3 and Q13.6 are not implemented. AI may draft knowledge data offline, marked draft or sample (decisions.md 2026-12-16).
3. Extend the existing `app/src/lib/kotiya/` module. No rewrite, no new services, no second database (Stage 05–17, instruction 2).
4. Test first. Each change starts with a failing test named after its requirement id. Tests are never weakened, skipped or deleted to pass.
5. Each work package lands as small pull requests into `development`. Dulan merges.
6. Data stays labelled sample until real data replaces it. Unknown stays unknown: never zero travel, free price, perfect season or confirmed availability.

---

## 2. Testing strategy

### 2.1 Layers

| Layer | What | Tool / place | Runs in |
|---|---|---|---|
| Unit | Pure functions per module (profile, routes, nights, schedule, score) | Vitest, next to each module | every `npm run check` |
| Contract | Each component's input/output types and versions; snapshot hash stable | Vitest + `version.ts` | every check |
| Independent validator | Recomputes every hard rule from knowledge, not from the planner's own numbers | `validate/` with its **own** day counting (see §4, WP1-07) | every check |
| Corruption | ≥100 hand-made broken itineraries; the validator must reject each with the right rule id | `validate/corrupt/*.json` | every check |
| Boundary | ≥500 cases: nights 3/35, Dec→Jan, month edges, ages 0/2/5/11/12/65+, empty tiles, every must-do | generated table | pull request |
| Multiple commitments | ≥1,000 cases with 2–4 must-dos, includes, excludes, chips | fast-check, fixed seed | extended CI |
| Property | Random valid guests; invariants (valid or honest "no trip", determinism, nights add up) | fast-check (100 per check, 2,000 extended) | check / extended |
| Metamorphic | Group size and hotel level never change the route (Dulan 2026-12-15); adding a must-do never removes another; shifting the start date inside one season keeps the trip | fast-check | pull request |
| Mutation | Flip each hard rule off; at least one test must fail | Stryker on `validate/` only [R] | release |
| Regression | Every confirmed defect keeps its failing-then-passing test | `regression/<id>.test.ts` | every check |
| Commercial integrity | Price = sum of lines; deposit rules; held quote unchanged; no price on unknown cost | Vitest | every check (from WP4) |
| Security | Bad input refused at the server boundary; no stack traces to guests; rate limits | Vitest + route tests | pull request |
| Performance | p50/p95/max on fixed hardware and seeds (§5) | timing test | extended CI |
| Stress | 10,000 → 100,000 profiles, progressive | script, not Vitest | release |
| End to end | Home → result → trip page → book (when wired, WP7) | Playwright | release |
| Expert acceptance | ≥100 scenarios scored blind on 6 dimensions; 31 ready trips compared | AI reviewers before go-live, real people after (decisions.md 2026-12-17 point 10) | release |

### 2.2 Tiers (keep everyday runs cheap)

| Tier | When | Budget | Contains |
|---|---|---|---|
| Local | `npm run check` | ≤ 5 min (today 4 min 17 s, 1,409 tests) | unit, contract, validator, corruption, regression, 100 property runs |
| Pull request | GitHub / Vercel check | ≤ 10 min | + boundary 500, metamorphic, security |
| Extended | manual or nightly | ≤ 30 min, split in parts (Dulan: "split them") | + 1,000 commitments, 2,000 property, 10,000 generated, timing |
| Release | before go-live | split runs | + mutation, stress to 100,000, expert suite, 31-trip comparison, end to end |

### 2.3 Approved targets vs proposed targets

| Target | Source | Status |
|---|---|---|
| 100% hard-rule compliance; zero critical defects; quality ≥ 8/10 average, no dimension < 6; ≥ 95% success on known feasible cases; 2 s standard / 5 s complex; deterministic replay; commercial integrity; rollback | 207 spec R12.x, decisions.md 2026-12-17 | **Approved** |
| ≥100 expert scenarios; 1,000-profile simulation | R12.05, decisions.md 2026-12-17 | **Approved** |
| ≥100 corrupted; ≥500 boundary; ≥1,000 commitments; ≥10,000 generated; stress to 100,000 | WP0 brief, audit pack | **Proposed** (adopted as plan targets) |

"Success on known feasible cases" is measured as: the planner returns a valid trip that meets every stated commitment. It is **not** an exact match to a reference itinerary (different trips can be equally good).

---

## 3. Work packages and dependencies

```
WP0 ──► WP1 ──┬──► WP3 ──┐
              │          ├──► WP5 ──► WP6 ──► WP7
       WP2 ◄──┘──► WP4 ──┘
(WP1 and WP2 interleave; the independent validator grows in every WP)
```

| WP | Needs | Can run beside | Exit gate (definition of done in §8) |
|---|---|---|---|
| WP1 Correctness | WP0 approved | WP2 (shared contracts where a fix needs them) | all confirmed defects fixed with regression tests; corruption suite ≥100 green |
| WP2 Foundation | WP1 started | WP1 | contract + replay tests green; snapshot stored and hash-stable |
| WP3 Tourism intelligence | WP1, WP2 | WP4 (different modules) | no hard regression; panel scores improve on the 24 WP0 scenarios |
| WP4 Accommodation + commercial | WP2 | WP3 | financial, occupancy and quote tests green; prices still labelled sample |
| WP5 Optimisation | WP3, WP4 | — | 31 ready-trip comparison; meaningful alternatives; performance gate |
| WP6 Acceptance | WP5 | — | all approved release criteria (§2.3) |
| WP7 Deployment | WP6 + owner sign-off | — | rollout model per Dulan's answer (§7, Q1) |

Phase map to the existing plan (`docs/superpowers/plans/2026-12-16-kotiya-2.md`): WP1–WP3 finish Phase 3; WP4 = Phase 4; booking parts of WP4/WP7 = Phase 5; WP7 pages = Phase 6; WP6 + switch = Phase 7.

---

## 4. Prioritised backlog

Each item: requirement ids → failing test first → smallest fix. Ids: R = 207 spec, Q = Stage decision, A = audit.

### WP1 — correctness (start here)

| # | Item | Ids | Size |
|---|---|---|---|
| WP1-01 | Strict input check at the boundary: real dates (`2027-13-15` refused), ages, counts, enums, nights | R01.02, Q12.1, A06 | S |
| WP1-02 | Date every day of the trip; season, closures and events by each day's date, across month and year ends | R06.05, Q06.2, A01 | M |
| WP1-03 | ~~Unknown season is unknown, not 100~~ **Settled by Dulan 2026-12-19: no season data = always open, full score**; tests pin the rule (no engine change) | R10.11, Q06.9, A11 | S |
| WP1-04 | Timeline per day: fixed slots and sunrise items cannot sit after a long drive; overlaps rejected | R03.06, Q08.2, A02 | M |
| WP1-05 | Commitments as structured ids: a must-do is kept only by a real planned occurrence; a swap is a typed record (from, to, reason, authority), never free text | R10.05, Q12.5, A04, A13 | M |
| WP1-06 | Global work budget (operations + time) across all searches; honest `searchComplete` with truncation reasons | R08.19, R12.17, Q01.6, A05, A07 | M |
| WP1-07 | Independent validator: own day counting (no shared `day-load` helpers with the builder); missing road = violation, not 0; N+1 days; exact nights; continuity | R12.04, Q12.2, A10 | L |
| WP1-08 | Train day: exported drive time and ranking use the real road + train | Q07.5, A08 | S |
| WP1-09 | Route-family fallback continues until a valid trip or the budget ends | A09 | S |
| WP1-10 | Corruption suite: 100+ broken itineraries, each rejected with its rule id | R12.04, A14 | M |
| WP1-11 | Determinism: beach limit read into the rule registry and hash (today read from Kotiya 1's run-time `RULES`) | Q01.5 | S |
| WP1-12 | Tourism faults that are correctness, not taste: a one-tile guest gets things for that tile or an honest "no fit"; a dropped tile makes status not "exact"; reasons lines match the plan | R03.x, panel faults 2–4 | M |
| WP1-13 | First choice kept at short trips: "history first" 5 nights in January gets a culture stop or an honest status; the benchmark checks the first tile, not "≥ 1 option" | N1, A14 | S |
| WP1-14 | An asked stop never moves the nights far from what the guest asked (needs Q6) | N2 | S |
| WP1-15 | A long label (6 h+) still counts its road from the stop; Delft from Anuradhapura cannot be a one-day "exact" | N3 | S |
| WP1-16 | Filter order: must-do and first-tile stop ranked per Q5; explicit Ayurveda must-do per Q7 | T1, T7 | S |

### WP2 — shared foundation

| # | Item | Ids |
|---|---|---|
| WP2-01 | Knowledge snapshot with content hash; every result carries `{engine, rules, knowledge}` versions | Q02.9, R07.17 |
| WP2-02 | Store itinerary + trace in the existing `itineraries` / `rule_versions` tables (privacy: no personal data) | Q01.5, R10.17 |
| WP2-03 | Replay: same snapshot + answers → byte-identical result | Q01.5 |
| WP2-04 | Evidence and uncertainty on attributes (`fact_status`, source, checked date); unknown kept as null (needs nullable `good_with_kids`, an owner-approved data change) | Q02.3, Q02.7 |
| WP2-05 | Central coordinator: components assess and propose; only coordinator operations change a candidate (`plan.ts` becomes the coordinator, `planTrips` signature kept) | Q01.1, Q01.2 |
| WP2-06 | Objective registry: each score part has one owner (no double counting) | Q13.2 |

### WP3 — tourism intelligence (observe → rank → construct)

Experience identity and anchors (Q05.x); date-aware season layers and wildlife windows (Q06.x); multimodal journeys, gateway and flight times, driver rest (Q07.x); daily timeline, cumulative fatigue, protected leisure, emotional arc (Q08.x); one-activity-day and empty-day policy; family and elder capability (Q03.5). Each starts by **measuring** on the WP0 panel scenarios, then a ranking change, then construction only where ranking cannot fix it.

### WP4 — accommodation and commercial

Properties, rooms and offers; room and vehicle allocation; supplier rates with dates and expiry; margins, contingency, discounts; quotes and versions; conditional deposit labelled "pending confirmation" (decisions.md 2026-12-17 point 7). Reuse `lib/pricing/` and `lib/booking/` (no second price engine).

### WP5 — optimisation

Meaningfully different alternatives (2+ stops or another skeleton, else fewer options); "Slower pace" defined by measured free time and burden (needs Q4 answer); bounded repair; resilience notes; revisions with consent.

### WP6 / WP7

See §2 and §6.

---

## 5. Performance and scalability

Measured [V] (4 vCPU container, Xeon 2.3 GHz, Node 22, PGlite, warm): 31 benchmark answers p50 282 ms, p95 766 ms, max 944 ms; 35 nights "surprise me" 1,947 ms; 30 nights with two must-dos 2,000 ms. 20 of 31 hit the 300-route cap. No global budget (an earlier property run took 55–90 s before a narrow fix [H]).

Method [R]:
- Fixed hardware profile recorded with each run (CPU, RAM, Node version), knowledge snapshot hash, seed.
- Warm runs only after one discarded run; 5 repeats; report p50, p95, max.
- "Standard" = 7–14 nights, ≤ 1 must-do; "complex" = 21–35 nights or ≥ 2 commitments.
- Targets: standard p95 ≤ 2 s, complex p95 ≤ 5 s, hard stop at the global budget with an honest partial result.
- Production check: measure once on a Vercel function with the same inputs before go-live.

---

## 6. Migration and rollback

- All Kotiya 2.0 migrations are additive or guarded (0060–0067) [V]. New ones stay additive; existing rows are filled by the migration (the live database is never re-seeded).
- Stored quotes and bookings keep their saved price and plan; a new engine never re-prices them (`lib/booking/hold.ts`).
- Old trip links keep working (decisions.md 2026-12-16).
- Rollback depends on Dulan's answer to Q1. Recommended: one switch returns the site to Kotiya 1 until Phase 7 removes Kotiya 1. Phase 6 of the existing plan already says this.
- Production migrations run on every Vercel build today (`package.json` `vercel-build`) [V]. Moving them out is a deployment change for Dulan (not in WP1).

---

## 7. Owner questions (asked one at a time)

Answered by Dulan on 2026-12-19 (decisions.md): Q2 unknown, to check; Q5 show both as options (Best match keeps the must-do, another option keeps the first choice); Q6 offer a longer option (Best match keeps the nights without the stop, another option adds the nights); Q7 plan it; Q8 approved, WP1 starts.

Asked now, because WP1 needs them (as asked):

| # | Question | Why | Recommended |
|---|---|---|---|
| Q2 | A stop or thing with no season data for the month: count as perfect (100, builder line of 2026-12-18) or as unknown (low score + "to check")? | A11, Q06.9 | **Answered 2026-12-19: always open, full score** (replaces the first answer "Unknown, to check") |
| Q5 | A guest's must-do and their first tile need different stops and both cannot fit: which wins? | T1 | The must-do |
| Q6 | An asked stop does not fit the asked nights: drop the stop (and say so) before moving the nights by more than 2? | N2 | Yes |
| Q7 | A guest names an Ayurveda treatment as a must-do without the Ayurveda tile: plan it? | T7 | Yes |
| Q8 | Approve WP0 and start WP1 in the order of §4? | Gate | Yes |

Asked later, before the work package that needs them:

| # | Question | Needed by | Recommended |
|---|---|---|---|
| Q1 | Rollout: shadow + pilot (Stage 17, WP7) or "live when built" (Dulan 2026-12-17)? | WP7 | Live when built, **plus** a switch back to Kotiya 1 until Phase 7 (no shadow, no pilot) |
| Q3 | Stop month scores (Phase 2, approved with rain data) vs a ready trip's "great" months: which wins? | WP3 | Phase 2 month scores; ready trips are benchmarks only |
| Q4 | What does "Slower pace" mean? | WP5 | Measured: more free hours and less driving than Best match, not just fewer hotels |

Already decided by Dulan (recorded, not asked again): children under 12 (2026-12-19 "Keep it", the OR rule stays; audit A03 is by design); no AI (2026-12-15); AI reviewers before go-live, real people after (2026-12-17); no staff screens in v1 (2026-12-17); drafts approved in waves (2026-12-18); road times = map × hill factor + 15% (2026-12-17); whole USD for money we charge.

Deferred to their work package: margins, deposits, refunds, rate expiry (WP4); nullable `good_with_kids` (WP2, data change); 31 trips cut to about 12 ("decide later"); 17 soft numbers marked "to confirm" (calibrated in WP3 with measurements).

---

## 8. Definition of done (every work package)

A work package is done only when all are true:
1. Every requirement in scope has a test named after its id, and the traceability register row says Verified with that test.
2. `npm run check` and `npm run build` pass; the tier tests for that WP pass (§2.2).
3. No hard-rule regression on the 31 ready trips and the 24 panel scenarios.
4. Determinism: the same input gives the same output twice.
5. A reviewer that did not write the change has reviewed it (code-reviewer; spec-reviewer for money and rules).
6. `decisions.md`, `app/AGENTS.md` and this register are updated; limits and new debt are listed.
7. Dulan has merged the pull request.

Extra gates: WP1 corruption suite ≥ 100 green; WP2 replay byte-identical; WP4 commercial integrity tests green and prices labelled sample; WP6 all approved release criteria; WP7 Dulan's written go-live line in `decisions.md`.

---

## 9. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Validator shares code with the builder, so a shared bug passes both | High (true today) | High | WP1-07 own counting; corruption suite |
| Knowledge data is AI-drafted samples (seasons, minutes, ages) | High | High | Evidence fields, waves approved by Dulan, operator checklist; "unknown" never favourable |
| Search time explodes on rare inputs | Medium | High | Global budget (WP1-06), stress tier |
| Built trips feel worse than the 31 hand-made ones | Medium | High | Panel scenarios + 31-trip comparison as gates before go-live |
| No rollback after go-live | Medium (depends on Q1) | High | Switch until Phase 7 |
| Real prices, hotels and suppliers missing | High | Medium | WP4 built on samples, labelled; conditional deposit wording |
| Spec volume (376 items) slows delivery | High | Medium | 150 of 169 duplicate the 207: built once; vertical slices |
| Test time grows past "no long runs" | Medium | Medium | Tiers (§2.2), split runs |
| Production migrations on every build | Low | High | Additive migrations only; owner decision before changing the build |
| AI expert scores mistaken for human review | Low | Medium | Every report carries the AI disclaimer |
