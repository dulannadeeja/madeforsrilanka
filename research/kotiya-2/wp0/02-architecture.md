# Kotiya 2.0 — WP0 Architecture Review

Principal architect review, read-only. Date 2026-12-19.

**Code base reviewed:** `/home/user/mfsl-p3`, a detached worktree at PR #125 head `71255d1` ("fix(kotiya): the first choice wins over the season (N-1)").
**Production branch:** `origin/development`. It is PR #125 minus 47 commits: 62 files, +24,682 / −94; 28 of those files are in `app/src/lib/kotiya` (+4,907 / −60).
**Target:** the 17 stages in `Kotiya_2_Stages_01_to_04_Approved_Decisions.md` (39 decisions) and `Kotiya_2_Stages_05_to_17_Recommended_Decisions.md` (130 entries).

Labels used in this document:
- **[V]** Verified on this commit, with file:line evidence.
- **[H]** Historical finding from `Kotiya_2_Engine_Audit_Findings.md`, re-checked here and marked as confirmed or not.
- **[A]** Assumption.
- **[R]** Recommendation.
- **[Q]** Open question for the owner.

Unless stated otherwise, paths are relative to `app/src/lib/kotiya/`.

---

## 1. Repository architecture map

### 1.1 Engine modules (`app/src/lib/kotiya/`, 5,608 lines including tests)

| Module | Lines (src / test) | Responsibility | Public API | Inputs → outputs | Depends on |
|---|---|---|---|---|---|
| `types.ts` | 42 / – | The canonical Itinerary contract: one shape for ready and built trips | `Itinerary`, `ItineraryStay`, `ItineraryDay`, `DayItem` | – | – |
| `version.ts` | 32 / 53 | Version strings, stable JSON hash, itinerary id | `ALGO_VERSION` "2.1.5", `RULES_VERSION` "2.6.1" (`version.ts:4-5`), `dataVersion()`, `itineraryId()` | any → 12-hex SHA-256 | node:crypto |
| `knowledge/types.ts` | 123 / – | Knowledge snapshot types and two safety predicates | `Knowledge`, `KStop`, `KThing`, `KLeg`, `KSkeleton`, `KCluster`, `KTag`, `KLegStop`; `plannable()` (:76), `kidsOk()` (:87), `CHILD_UNDER` = 12 (:81) | – | – |
| `knowledge/load.ts` | 141 / 185 | Reads 11 tables into plain sorted data; computes `version` = hash of the content | `loadKnowledge(db)` (:17), `legOf(k,a,b)` (:139) | Drizzle db → `Knowledge` | `@/db/schema`, `version` |
| `knowledge/check.ts` | 61 / 148 | Completeness checks on the data (12 month rows, nights order, reachability, skeleton months, one primary feeling) | `checkKnowledge(k)` (:9) | Knowledge → string[] | knowledge/types |
| `profile/profile.ts` | 61 / 71 | Answers → Profile (weights, pace caps, month from start date); Profile → Guest for the checker | `Answers`, `Profile`, `FEELINGS`, `toProfile()` (:29), `guestOf()` (:55) | Answers → Profile | `@/lib/planner` (type `Who`), rules/soft, validate/rules (type) |
| `rules/soft.ts` | 62 / – | Soft-rule registry: 41 numbers, each with value, range, decision ref | `SOFT`, `BASES_PREFERRED`, `SoftRule` | – | – |
| `rules/registry.ts` | 15 / 38 | One registry (hard + soft + bases) and its hash; a test fails if it changes without a version bump | `REGISTRY`, `registryHash()` | – | validate/rules, rules/soft, version |
| `routing/routes.ts` | 334 / 220 | Skeleton variants → ordered bases by per-skeleton beam search; things "near" each stop | `candidateRoutes()` (:43), `searchRoutes()` (:48), `nearThings()` (:78), `routeMinutes()` (:298), types `Route`, `Base`, `Near`, `SearchStats` | Profile + Knowledge → Route[] (≤ 300) | **`@/lib/kotiya-rules` (RULES.beachStay)**, **`@/lib/trips/day-load` (DRIVE_LIMIT)**, rules/soft |
| `nights/split.ts` | 100 / 179 | Splits the nights over the bases by marginal night value | `nightValue()` (:39), `splitNights()` (:81) | Route → number[][] (≤ 3 splits) | routing (nearThings), rules/soft |
| `schedule/days.ts` | 272 / 472 | Places things on days: pace caps, free days, en-route stops, train day, open alternatives | `scheduleDays()` (:142), `thingValue()` (:43), `suitable()` (:60), `openAlternative()` (:76), `nearBase`, `listedAt` | Route + nights → Schedule (stays, days, extras, provisional) | **`@/lib/trips/day-load`**, **`@/lib/trips/days` (TRAIN_STATION)**, knowledge/load (legOf), routing, **validate/rules (loadData)** |
| `repair/repair.ts` | 329 / 370 | Builds the itinerary (assemble + plain line + name) and runs a repair loop of at most 5 rounds | `buildItinerary()` (:137), `repair()` (:147), `falseClaims()`, `regionLine()`, `Built` | Route + Profile → Built \| null | day-load, nights, schedule, **validate/rules (loadData, roadOf, FIRST_TILE_STOPS)**, validate, version |
| `validate/rules.ts` | 258 / – | 19 hard and conditional rules (`HARD`, ids at :101-251) plus helpers | `HARD`, `Guest`, `loadData()` (:72), `roadOf()` (:90), `FIRST_TILE_STOPS` (:46), `stopKey`, `firstTileKey`, `hasFirstTileStop` | Itinerary + Knowledge + Guest → failing places | **day-load (spreadLoad, thingLoad)**, **trips/days**, **kotiya-rules**, knowledge/load, rules/soft |
| `validate/validate.ts` | 11 / 374 (+88 property) | Runs every hard rule | `validate()` (:9), `Violation` | → Violation[] | validate/rules |
| `rank/score.ts` | 148 / 256 (shared) | Seven-part score (interest, season, efficiency, stay, diversity, pace, commercial = 0), then multipliers | `scoreItinerary()` (:21), `Score` | Itinerary + Route → Score | routing, rules/soft |
| `rank/pick.ts` | 31 / (shared) | Chooses Best, Slower and Alternative | `pickThree()` (:14), `Role`, `Candidate` | Candidate[] → ≤ 3 roles | rules/soft |
| `explain/explain.ts` | 82 / – | Reason keys (i18n), chips, the `PlanResult` and `PlanTrace` types | `reasons()` (:52), `chipsFor()` (:76), `PlanResult` (:22), `PlanOption`, `PlanTrace`, `Diagnostic`, `Reason`, `MONTHS`, `CHIPS_SHOWN` | → Reason[] | schedule (nearBase, suitable), profile, rank |
| `plan.ts` | 219 / 514 (+181 property) | The coordinator: nights search, retries, first-tile filter, dedupe, roles, conflicts, status, trace | `planTrips(a, k)` (:145); re-exports explain types | Answers + Knowledge → PlanResult | everything above |
| `adapters/ready-trip.ts` | 88 / – | Kotiya 1 ready trip and Plan → Itinerary, so the checker can judge ready trips | `fromReadyTrip()` (:32) | TripDetail + Plan → Itinerary | `@/lib/trips/plan` (derive), `@/lib/trips/days`, day-load, knowledge/load |
| `validate/known-violations.json` | 345 | The ready trips' known checker failures (baseline file) | – | – | – |

**Dependency graph [V]** (from the import lines of every non-test file):

```mermaid
graph TD
  plan --> profile & routing & repair & validate & rank_score & rank_pick & explain & rules_soft & version
  plan --> validate_rules
  repair --> nights & schedule & validate & validate_rules & version & day_load
  schedule --> routing & validate_rules & knowledge_load & day_load & trips_days
  nights --> routing
  rank_score --> routing
  explain --> schedule & profile & rank_pick
  validate --> validate_rules
  validate_rules --> day_load & trips_days & kotiya_rules & knowledge_load & rules_soft
  routing --> kotiya_rules & day_load & rules_soft
  profile --> K1_planner_types[lib/planner Who]
  adapter --> K1_trips_plan[lib/trips/plan derive] & day_load & trips_days
  registry --> validate_rules & rules_soft
  subgraph Kotiya1["Kotiya 1 code reused"]
    day_load[lib/trips/day-load.ts 78 l]
    trips_days[lib/trips/days.ts 226 l]
    kotiya_rules[lib/kotiya-rules.ts 81 l, mutable RULES]
  end
```

Three structural problems show in the graph:

1. **The builder depends on the validator.** `schedule` and `repair` import `loadData`, `roadOf` and `FIRST_TILE_STOPS` from `validate/rules.ts` (`schedule/days.ts:11`, `repair/repair.ts:11`).
2. **The builder and the "independent" checker run the same counting functions.** Both call `spreadLoad` and `thingLoad` from `lib/trips/day-load.ts`: `validate/rules.ts:8`, `schedule/days.ts:4`, `repair/repair.ts:4`. Q12.1 asks for a separate implementation of the invariants.
3. **The engine reads a mutable global.** `routing/routes.ts:122` and `validate/rules.ts:180-181` read `RULES.beachStay.value`. `RULES` changes at runtime through `setRules` (`lib/kotiya-rules.ts:74-79`). This value is outside `REGISTRY`, so it is outside `registryHash()` (`rules/registry.ts:9-15`).

### 1.2 Kotiya 1 (still the live engine)

| File | Lines | Used by Kotiya 2 |
|---|---|---|
| `lib/match.ts` | 410 | Only as a type (`MatchTrip`) in benchmarks |
| `lib/planner.ts` | 513 | Type `Who` (`profile/profile.ts:2`) |
| `lib/kotiya-rules.ts` | 81 | `RULES.beachStay` (routes, validate) |
| `lib/trips/day-load.ts` | 78 | `DAY_LIMIT`, `DRIVE_LIMIT`, `REPLACES_DRIVE`, `labelMinutes`, `thingLoad`, `spreadLoad` |
| `lib/trips/days.ts` | 226 | `TRAIN_STATION`, `Leg`, `dayLength` |
| `lib/trips/plan.ts` | 223 | `derive` (adapter only) |
| `lib/trips/liking.ts` | 317 | No |
| `lib/pricing/*` (hire 78, trip 127, …) | – | No: the engine has no price yet |
| `lib/booking/quote.ts` 172, `hold.ts`, `actions.ts` 69 | – | No |

### 1.3 Knowledge tables and migrations

**Kotiya 2.0 migrations [V]:**

| # | File | What it does | In `development`? |
|---|---|---|---|
| 0060 | `0060_kotiya2_knowledge.sql` (131 l) | New tables `regions`, `clusters`, `location_months`, `experience_months`, `skeletons`, `tags`, `thing_tags`, `thing_drives`, `itineraries`, `rule_versions`; adds `places.cluster_id`, `ideal_nights`…, `experiences.iconic`, `indoor`, `min_age`, `minutes`, `rain_ok` | yes |
| 0061 | `0061_kotiya2_data.sql` (1,343 l) | `places.stay_kind` with a check, skeleton `nights_min`/`nights_max`/`plain_line`, new table `events`, all sample knowledge rows | yes |
| 0062 | `0062_kotiya2_stop_nights.sql` | Guarded `UPDATE` of stop nights | yes |
| 0063 | `0063_hide_removed_products.sql` | Hides 3 products (decision 2026-12-18) | PR only |
| 0064 | `0064_kotiya2_catalogue_fields.sql` | `experiences.offer`, `fact_status`, `last_checked`, `needs_booking`, `parent_id`, `pillar` with checks; new table **`leg_stops`** (empty) | PR only |
| 0065 | `0065_kotiya2_ahangama_point.sql` | Corrects the Ahangama map point (guarded) | PR only |
| 0066 | `0066_kotiya2_train_time.sql` | `train.minutes = 210` (guarded `IS NULL`) | PR only |
| 0067 | `0067_kotiya2_other_shore_order.sql` | Reorders one skeleton's stages (guarded by the old value) | PR only |

All of them are additive or guarded updates. None drops or renames anything.

Tables the engine reads (`knowledge/load.ts:18-30`): `places` (where `stay_kind` is set), `location_months`, `road_legs`, `experiences`, `experience_months`, `clusters`, `skeletons` (live only), `tags`, `thing_tags`, `thing_drives`, `leg_stops`.

Tables that are created but never read or written by any code [V]:
- `itineraries` (`db/schema.ts:584`)
- `rule_versions` (`:594`)
- `events` (`:571`)
- `regions`: only referenced through FKs and ids.

A grep for writers of `itineraries` and `ruleVersions` finds only `schema.ts`.

**Seeds [V]:**
- `db/seed/kotiya2/` holds 11 JSON files: `stops`, `clusters`, `location-months`, `experience-months`, `events`, `skeletons`, `tags`, `day-trips`, `roads-new`, `thing-drives-new`, `hotels-new`.
- They are loaded in `db/seed/seed.ts:15-25,122,225`. Every row is labelled a sample.
- Loaded snapshot today: 24 stops, 106 things, 264 legs, 10 live skeletons (measured, §6).

### 1.4 Tests per module [V]

| Test file | Tests (`it`/`test`) |
|---|---|
| plan.test.ts | 37 |
| validate/validate.test.ts | 29 |
| schedule/days.test.ts | 29 |
| rank/rank.test.ts | 20 |
| repair/repair.test.ts | 19 |
| nights/split.test.ts | 17 |
| knowledge/check.test.ts | 17 |
| routing/routes.test.ts | 14 |
| profile/profile.test.ts | 11 |
| knowledge/load.test.ts | 11 |
| plan.property.test.ts | 5 (fast-check; `KOTIYA_RUNS` env, 2,000 in `test:kotiya-property`) |
| rules/registry.test.ts | 5 |
| version.test.ts | 5 |
| validate/ready-trips.property.test.ts | 2 |
| benchmarks.test.ts | 1 (31 cases) |
| **Total** | **222 test cases** in 15 files |

There are also `db/kotiya2-migration.test.ts` (120 l) and `db/hide-removed-migration.test.ts`.

### 1.5 CI and deployment [V]

- `.github/workflows/app.yml` runs `npm ci → lint → typecheck → test → build` on push and PR (paths `app/**`). There is one tier only. The property test runs at its default small `RUNS`; the 2,000-run variant is manual (`package.json:21`).
- `.github/workflows/sweep.yml` is a weekly Kotiya 1 answer sweep (cron Saturday 21:17 UTC, 300 min). It does not cover Kotiya 2.
- `app/vercel.json`: `regions: ["fra1"]` only.
- `vercel-build` = `npm run db:setup && next build` (`package.json:18`). **Every deploy runs migrations against the production database** (`db/scripts.ts:22-26`). This is a migration-safety risk (§5, §7).

### 1.6 Website integration [V]

- **No page, route, server action or component imports `lib/kotiya/`.** The only importer outside the folder is `src/zz-scratch/panel-dump.test.ts`.
- The routes under `src/app/api/` are `payhere` and `refresh` only.
- Home (`components/home/PlanKind.tsx`) and the planner (`components/planner/Planner.tsx`) are `"use client"`. They run Kotiya 1 in the browser on data sent once (`lib/data/planner.ts:19-20`).
- Kotiya 2 is therefore **not live**. Wiring it in needs a new server boundary: a route handler or server action. Kotiya 2 cannot run in the browser as it is, because `version.ts:1` imports `node:crypto`.

---

## 2. The 17 stages mapped to code

| Stage | Status | Evidence |
|---|---|---|
| 01 Architecture principles | **Partial** | Pure, deterministic pipeline in `plan.ts:1-3,145-218`. A registry with versions exists (`rules/registry.ts`). Gaps: no immutable snapshot plus proposal contracts. Modules call each other directly; `repair` rebuilds through `schedule` (`repair.ts:137-145`). The validator shares code with the builder (§1.1). There is no global operation budget (Q01.6, Q11.8) [H A05 confirmed: `plan.ts:114-143` loops `attempt` up to 64 night counts × 2 include passes × first-tile re-search]. |
| 02 Data models and contracts | **Partial** | `types.ts` Itinerary, `knowledge/types.ts`, `PlanResult` (`explain.ts:22-33`), version hash (`load.ts:135`). Gaps: no per-day dates (only `month`, `types.ts:33`); no occurrence ids; no evidence or uncertainty fields; missing facts become favourable values (season 100, `rank/score.ts:102`, `routing/routes.ts:86`) [H A11 confirmed]; no runtime schema validation; the snapshot is never persisted (`itineraries` unused). |
| 03 Traveller intelligence | **Partial** | `profile/profile.ts:29-52`: weights, pace, needs, been, earlyFlight, surprise. Gaps: incomplete validation. `ages`, `month` range, `start` format and `who` are unchecked; unknown tiles are silently dropped (`:34`), which contradicts its own "refused, not changed" comment (`:30`) [H A06 confirmed]. No budget, no per-person model. |
| 04 Destination intelligence | **Partial** | `KStop` roles, kind, coast, nights, months (`knowledge/types.ts:3-21`); `FIRST_TILE_STOPS` (`validate/rules.ts:46-51`); clusters; `checkKnowledge`. Gaps: no identity or atmosphere attributes, no evidence state, 24 stops. |
| 05 Experience intelligence | **Partial** | `KThing` with offer/facts/parent/slot/kids/chip (`knowledge/types.ts:26-73`); `thingValue`, `suitable` (`schedule/days.ts:43-75`); `plannable()`; `variantOnce`. Gaps: no duration ranges, opening windows, occurrences or anchors. Child rule: `kidsOk` lets `minAge ≤ youngest` replace `kids` (`knowledge/types.ts:87-90`) [H A03 confirmed as code; it is decisions.md 2026-12-18 I2 "builder, to confirm" → **[Q]**]. |
| 06 Seasonal intelligence | **Partial** | Month scores and closures for stops and things; `openInMonth` (`validate/rules.ts:150-164`); out-of-season multiplier (`score.ts:47`). Gaps: one month for the whole trip (`profile.ts:39-41`, `it.month` in `validate/rules.ts:153`) [H A01 confirmed]; unknown counts as 100. |
| 07 Transport and route | **Partial** | `road_legs` with `allowed`; beam search; backtrack via `routeMinutes` (`routes.ts:298`); train rule. Gaps: `driveMin` reports the full road even on the train day (`schedule/days.ts:258` `driveMin: d.road`), while the checker uses the station road (`validate/rules.ts:90-95`) [H A08 confirmed]. A missing station leg counts as 0 (`validate/rules.ts:93` `?? 0`) [H A10 partially confirmed]. Fallback between route families is decided before scheduling succeeds (`routes.ts:56-60` stops at the first non-empty set) [H A09 confirmed]. `legOf` is a linear scan (`load.ts:139-141`). |
| 08 Holiday rhythm | **Partial** | Pace caps, free days `FREE_DAY_NIGHTS`, relaxed free minutes, one-night penalty, slot sort (`schedule/days.ts:27,259`). Gaps: no time-of-day timeline; fixed slots are sorted, never checked for overlap [H A02 confirmed: only `rank(slot)` sorting at `:259`; no overlap rule in `HARD`]. |
| 09 Accommodation | **Absent** | `hotel: null` always (`schedule/days.ts:115`, `adapters/ready-trip.ts:45`) [H A12 confirmed]. |
| 10 Commercial | **Absent** in the engine | `wCommercial` weight with `commercial: 0` (`score.ts:24`). Pricing exists only in Kotiya 1 (`lib/pricing/*`, `lib/booking/quote.ts`). |
| 11 Construction and optimisation | **Partial** | `plan.ts` attempt/search; beam per skeleton (`routes.ts:166-205`); 3 night splits; dedupe by id. Gaps: no budget; `searchComplete` counts only the final list cut (`plan.ts:50`), not beam pruning (`routes.ts:177`) [H A07 confirmed]; no lineage. |
| 12 Validation and repair | **Partial** | 19 rules (`validate/rules.ts:99-258`), bounded repair of 5 rounds (`repair.ts:20,159-178`). Gaps: no N+1 day count or day-continuity rule (only `nightsAddUp`/`askedNights`, `:101-109`) [H A10 confirmed]; the checker shares day-load code; free-text `provisional` lines satisfy `mustDoKept`, `includedStops`, `chipKept` and `firstTileStop` (`whyGiven`, `:36`) and `plan.ts:28-29` [H A04 confirmed]; `plan.ts:163` changes `provisional` **after** validation. |
| 13 Quality and recommendations | **Partial** | `scoreItinerary`, `pickThree` (Slower = fewer hotels and no more drive, `pick.ts:19-20`) [H A15 confirmed], structured `Reason` keys. Gaps: no independent quality rubric; status uses `whole` options while conflicts use `best` (`plan.ts:186-207`), a possible mismatch [H, investigation target]. |
| 14 Resilience and confidence | **Absent** | Only `provisional: string[]`. |
| 15 Continuous learning | **Absent** | `PlanTrace` holds counters only (`explain.ts:17-20`); no event writer. |
| 16 Testing and acceptance | **Partial** | 222 tests; fast-check property test; metamorphic tests; benchmark requires only "≥ 1 option" for 95 % (`benchmarks.test.ts:44-49`) [H A14 confirmed]; no corruption suite, no expert scenarios in code, no CI tiers. |
| 17 Migration and implementation | **Partial** | Additive guarded migrations; `known-violations.json` baseline; `scripts/traceability.ts`. No feature flag, no shadow, no rollback switch. Conflict: decisions.md 2026-12-17 says "no shadow comparison or staged rollout", but Q01.9 and Q17 call for shadow and pilot → **[Q] escalate**. |

---

## 3. Retain / extend / refactor / replace

| Unit | Verdict | Reason |
|---|---|---|
| `types.ts` Itinerary | **Extend** | Good single shape (ready + built). Add v2 fields additively: dates, occurrence ids, typed commitments, `schemaVersion` (§4). |
| `version.ts` | **Retain + extend** | Stable hash is sound (`:7-23`). Add `configVersion` (registry hash) and `snapshotHash` to every result. Move `node:crypto` behind an interface if a browser build is ever needed [A]. |
| `knowledge/types.ts` | **Extend** | Add evidence/uncertainty per attribute (`Known<T>`), and the hotel, vehicle and price layers. Make unknowns explicit instead of `?? 100`. |
| `knowledge/load.ts` | **Extend** | Keep the sorted, deterministic loader. Add (a) indexed maps (`legIndex: Map<"a|b", KLeg>`) and freeze the snapshot, (b) persisting the snapshot by hash, (c) a light runtime shape check. Replace the linear `legOf` (`:139`) with the index. |
| `knowledge/check.ts` | **Retain + extend** | Becomes the independent knowledge quality gate (Q02.8, Q04.9). |
| `profile/profile.ts` | **Refactor** | Split into `context/normalise.ts` (boundary validation returning structured errors, Q11.1) and `traveller/assess.ts`. Remove the K1 import of `Who` by moving the type into the Kotiya 2 contract. |
| `rules/soft.ts`, `registry.ts` | **Extend** | The right foundation for Q01.7. Bring `RULES.beachStay`, `DAY_LIMIT`, `DRIVE_LIMIT`, `FREE_DAY_NIGHTS`, `EN_ROUTE_ROAD` and `MAX_ROUNDS` into the registry so the hash covers every number. Keep `rule_versions` as its history table. |
| `routing/routes.ts` | **Extend** | The beam search is reasonable and tested. Add pruning counters to `SearchStats` (honest completeness), an operation budget, and continuation to the next family after downstream failure. |
| `nights/split.ts` | **Retain** | Small and tested; it gets the budget and dated days later. |
| `schedule/days.ts` | **Refactor** | Too many jobs: placing things, train rules, free days, en-route stops, open alternatives, the plain-line provisional text. Split into a timeline builder (dated, slot windows) and proposals from experience and rhythm. Fix `driveMin` on the train day. |
| `repair/repair.ts` | **Refactor** | Keep the bounded loop. Make each step a typed coordinator operation with lineage and cycle detection (Q12.8, Q12.9). Move naming and plain-line text (`:22-131`) to `explain/`. |
| `validate/rules.ts` | **Refactor (independence)** | Keep the 19 rules and their ids and tests. Re-implement day and road counting inside `validate/` without importing `lib/trips/day-load`. Add structure rules (N+1 days, continuity, start and end at gateway, unique ids, slot overlap). Move `loadData`, `roadOf` and `FIRST_TILE_STOPS` out to `domain/` so the builder no longer imports the validator. |
| `validate/validate.ts` | **Extend** | Return `{rule, severity: invalid \| unresolved, entities, evidence}` (Q12.7). |
| `rank/score.ts` | **Extend** | Keep the parts. Unknown season must not count as 100. Score from realised occurrences only (Q13.1). Commercial part in WP4. |
| `rank/pick.ts` | **Refactor** | Slower must be judged on free time and burden (Q13.4). Add a duplicate-option test. |
| `explain/explain.ts` | **Extend** | Already structured i18n keys. Move `PlanResult` and `PlanTrace` to a `contracts/` file. Absorb the naming and plain-line code from repair. |
| `plan.ts` | **Refactor into the coordinator** | Keep the external function `planTrips(a, k)` as a thin wrapper. Inside: snapshot → stages with a budget → proposals → operations → validate → rank. Remove the after-validation change (`:163`). Make status come from the displayed best option. |
| `adapters/ready-trip.ts` | **Extend, then retire with K1** | Needed for shadow comparison of the 31 ready trips. It duplicates `spreadLoad` (`:14-24`) and its own closed-month logic (`:34` uses only `months`, not `monthScores`): **fix to share the domain helper**. |
| `lib/trips/day-load.ts` (K1) | **Retain for K1; fork for K2** | It is the trip page's rule and is used in 7 K1 places. Kotiya 2 should use its own `domain/dayLoad.ts` (same approved limits, 600/360) for the builder, and a second independent implementation in `validate/`. Remove the K2 → K1 import. |
| `lib/trips/days.ts` `TRAIN_STATION` | **Move the constant** | Into the knowledge data (a stop role or a train-route table). |
| `lib/kotiya-rules.ts` `RULES` (K1) | **Retain for K1 only** | A mutable global must not feed the deterministic engine (`:74-79`). Copy `beachStay` into `SOFT` or the hard-policy registry. |
| `lib/pricing/*`, `lib/booking/*` | **Retain + wrap** (WP4) | Proven money code with tests. Kotiya 2 calls it through a commercial adapter. It does not rewrite it. |
| `lib/match.ts`, `planner.ts`, `liking.ts` | **Replace at go-live** (decisions.md 2026-12-17 line 1254) | Keep running until the K2 acceptance gate. Remove in Phase 7. |
| `itineraries`, `rule_versions`, `events` tables | **Retain, start using** | Already migrated. They are the persistence for the snapshot, history and seasonal events. |

---

## 4. Target architecture

### 4.1 Shape [R]

```
Answers ──► normalise (boundary) ──► PlanningContext {answers, profile, knowledge snapshot ref, config hash, budget}
                                          │ (frozen, read-only)
          ┌───────────────────────────────┼────────────────────────────────┐
          ▼                               ▼                                ▼
 traveller.assess   destination.assess   experience.assess   season.assess   transport.assess   rhythm.assess   (commercial.assess, WP4)
          │  Assessment<T> + Proposal[] (pure; no DB; no mutation)
          ▼
 COORDINATOR (plan.ts → coordinator/) — the only code that applies Operations
   generate routes → allocate nights → build timeline → apply proposals → revision N+1 (lineage)
          ▼
 VALIDATOR (validate/, independent re-computation; no builder imports) ── violations ──► bounded repair ops (coordinator)
          ▼
 QUALITY (rank/, from realised occurrences) → pick ≤ 3 → EXPLAIN (reasons from evidence)
          ▼
 PlanResult v2 + Trace (summary | decisions | debug) ; replay(trace.input, snapshotHash, configHash) ≡ same result
```

The boundary rules that enforce this:
- An ESLint `no-restricted-imports` rule: `validate/**` may import only `contracts/`, `knowledge/types` and `validate/**`.
- `assess/**` may not import `coordinator/**`.
- Nothing in `lib/kotiya/**` imports `lib/kotiya-rules`, `lib/trips/*` or `lib/planner`.

### 4.2 Contract sketches (types only; they evolve today's types)

```ts
// contracts/versions.ts — extends version.ts output
export type Versions = { algo: string; rules: string; data: string; config: string /* registryHash() */; contract: "itinerary@2" };

// contracts/known.ts — Q01.4, Q02.7: unknown is never zero, free, open or 100
export type Evidence = { source: string; checkedOn: string | null; status: "verified" | "researched" | "provisional" | "unavailable" };
export type Known<T> = { kind: "known"; value: T; evidence?: Evidence } | { kind: "unknown"; reason: string };

// types.ts — Itinerary v2: additive; v1 fields kept so stored snapshots still parse
export type DayItem = {
  thing: string; slot: string; minutes: number; kind: "included" | "extra" | "free";
  occurrenceId?: string;                       // v2: stable id `${itId}:${day}:${thing}`
  window?: { start: number; end: number };     // v2: minutes from midnight, for overlap checks (Q11.4)
  commitment?: string;                         // v2: the Commitment id it fulfils
};
export type ItineraryDay = { n: number; stop: string; from: string | null; driveMin: number; items: DayItem[];
  date?: string;                               // v2: ISO date when arrival is known (Q06.2, A01)
  roadMin?: number; trainMin?: number;         // v2: split road and train so ranking and checker agree (A08)
};
export type Commitment = { id: string; kind: "mustDo" | "include" | "exclude" | "chip" | "firstTile"; ref: string; binding: boolean };
export type Substitution = { commitment: string; replacedBy: string; reason: ReasonKey; authority: "rule" | "guest" | "crew" };
export type Itinerary = /* all v1 fields */ {
  id: string; source: { kind: "ready"; trip: string; variant: string } | { kind: "built"; skeleton: string };
  name: string; plainLine: string; start: string | null; month: number | null; totalNights: number;
  stays: ItineraryStay[]; days: ItineraryDay[]; provisional: string[];
  rulesVersion: string; dataVersion: string; algoVersion: string;
} & {
  schemaVersion?: 2;                           // absent = v1
  commitments?: Commitment[];                  // v2: typed (replaces free-text satisfaction, A04)
  substitutions?: Substitution[];              // v2
  unresolved?: { what: string; reason: ReasonKey }[]; // v2: typed replacement for `provisional`
  configVersion?: string; revision?: number; parentId?: string | null; // v2 lineage
};

// contracts/assessment.ts — Q01.2, Q01.4, Q11.6
export type Finding = { code: string; severity: "info" | "quality" | "unresolved" | "invalid"; entities: string[]; params?: Record<string, string | number> };
export type Operation =
  | { op: "setNights"; stay: number; nights: number }
  | { op: "addItem"; day: number; item: DayItem } | { op: "moveItem"; from: number; to: number; thing: string }
  | { op: "dropItem"; day: number; thing: string } | { op: "substitute"; s: Substitution }
  | { op: "setBases"; bases: string[] };
export type Proposal = { by: AssessorId; op: Operation; gain: number; reason: ReasonKey };
export type Assessment<T> = { by: AssessorId; version: string; input: { itineraryId: string; revision: number };
  value: T; findings: Finding[]; proposals: Proposal[] };
export type AssessorId = "traveller" | "destination" | "experience" | "season" | "transport" | "rhythm" | "commercial";

// contracts/plan.ts — PlanResult v2 extends today's (explain.ts:22)
export type Violation = { rule: string; at: string; severity?: "invalid" | "unresolved"; entities?: string[] }; // v1 = {rule, at}
export type SearchReport = { complete: boolean; routesFound: number; routesKept: number; beamPruned: number;
  opsUsed: number; opsBudget: number; stoppedBy: null | "budget" | "timeout" };
export type PlanResult = { /* every v1 field kept */ status: "exact" | "provisional" | "alternatives" | "needs-assistance";
  options: PlanOption[]; asked: number | null; nights: number; closest: Reason | null; conflicts: Reason[];
  searchComplete: boolean; versions: Versions; trace: PlanTrace; diagnostics: Diagnostic[];
  search?: SearchReport; snapshotHash?: string; contract?: "plan@2" };
export type PlanTrace = { inputHash: string; who: string; tiles: string[]; month: number | null; nights: number | null;
  routesTried: number; built: number; passed: number; ms: number;
  level?: "summary" | "decisions" | "debug"; decisions?: { stage: string; chose: string; over: string[]; why: ReasonKey }[] };

// coordinator entry (keeps planTrips' signature)
export type PlanningContext = Readonly<{ answers: Answers; profile: Profile; k: Readonly<Knowledge>; config: Readonly<typeof REGISTRY>; budget: { ops: number; emergencyMs: number } }>;
export declare function planTrips(a: Answers, k: Knowledge, opts?: { budget?: number; trace?: PlanTrace["level"] }): PlanResult;
export declare function replay(trace: { input: Answers }, k: Knowledge, expect: { snapshotHash: string; config: string }): PlanResult;
```

### 4.3 Duplicate logic today, and how to remove it [V]

| Duplicate | Where | Fix |
|---|---|---|
| Day load: builder and checker use the same `spreadLoad`/`thingLoad` | `schedule/days.ts:4`, `repair/repair.ts:4,225`, `validate/rules.ts:8,138` | `domain/dayLoad.ts` for the builder; a separate re-implementation in `validate/` with cross-tests (both must agree on fixtures; a corruption test proves the validator catches what the builder flags wrong) |
| Spread algorithm copied | `adapters/ready-trip.ts:14-24` re-implements `spreadLoad` | Call the domain helper |
| `closedIn` × 3, and a 4th variant | `schedule/days.ts:34`, `validate/rules.ts:86`, `explain/explain.ts:70`; `adapters/ready-trip.ts:34` (months only) | One `knowledge/season.ts` `closedIn(t, date)` (validator keeps its own copy by design) |
| `loadData(k)` rebuilt per call | `validate/rules.ts:138` (every validate), `repair.ts:210,259`, `schedule/days.ts:146` | Build once per snapshot (memoised on the frozen Knowledge) |
| Constants `AIRPORT` ×6, `SLOTS` ×2, `MONTHS` ×2, `TRAIN_TO` ×2 | routes:19, split:8, repair:18,21, score:14, days:20-26, rules:64-66, explain:38 | `contracts/constants.ts`, or better, knowledge roles (gateway, train station) |
| Soft numbers in two registries | `rules/soft.ts` tile1-3, thingIncluded, tickedThing, popularLiked, romance, beenBefore vs `lib/kotiya-rules.ts:19-63` | Kotiya 2 owns `SOFT`; K1 keeps `RULES` until K1 is removed; a registry test asserts K2 never imports `RULES` |
| Two engines | K1 `match.ts`/`planner.ts`/`liking.ts` (browser) vs K2 `plan.ts` (server) | Shadow on the same snapshot via `fromReadyTrip`, then a flag swap, then delete K1 (Phase 7) |

---

## 5. Data model and contract evolution

1. **Additive only.** New columns are nullable or have a default. New tables are used through FK on new rows. Every data `UPDATE` is guarded by its old value, as 0062 and 0065-0067 already are. No drop or rename until K1 is retired and backups are verified. Migration tests in the style of `db/kotiya2-migration.test.ts` are required for each one.
2. **Planned migrations [R]** (numbers are indicative):
   - `knowledge_snapshots(hash PK, content jsonb, created_at)`.
   - `itineraries` gains `config_version`, `schema_version smallint default 1`, `snapshot_hash`, `parent_id`.
   - `rule_versions` gets written by a registry publish script.
   - Hotel layer: `properties`, `room_types`, linked to `places`. This is the WP4 entry; hotels already exist in K1 tables, so reuse them.
   - `plan_events` for Q15 metrics. No personal data: input hash only, as `PlanTrace` already promises (`explain.ts:16`).
3. **Versioning.** `Itinerary.schemaVersion` (absent = 1) and `PlanResult.contract`. Readers accept v1 and v2; writers write v2. A contract test round-trips v1 fixtures, including `known-violations.json` items and stored `itineraries` rows.
4. **Stored quotes and bookings.** `quotes.query`/`lines` and `bookings.plan`/`price_lines` (`db/schema.ts:347-367,428-441`) are Kotiya 1 shapes priced by `lib/booking/quote.ts`. They must keep booking at their held price (`hold.ts`, decisions.md 2026-12-05). [R] Kotiya 2 adds new nullable columns `quotes.itinerary_id` and `bookings.itinerary_id` that point to `itineraries`. Old rows keep `null` and are always priced and shown through the K1 path. Never re-interpret an old `plan` with the new engine.
5. **Deploy-time migrations.** `vercel-build` runs `db:setup` on every build, including preview builds if they share `DATABASE_URL` [A]. [R] Run migrations only from a gated step: a manual workflow, or production-only with a pre-migration backup or branch (Neon branching). Each PR needs a rollback note: the down SQL or "forward-fix only".

---

## 6. Performance

### 6.1 Measured [V]

The scratch file is `app/src/zz-scratch/arch-timing.test.ts`. It copies the benchmark setup and has PGlite, the seeded data and the same 31 answers.

Machine: 4 vCPU container, Intel Xeon @ 2.30 GHz, Node v22.23.5, Vitest 5.1.2, single process, no concurrency.

| Run | n | p50 | p95 | max | sum |
|---|---|---|---|---|---|
| Cold (first pass) | 31 | **282 ms** | **766 ms** | **944 ms** (winter-sun 28 N) | 8,647 ms |
| Warm (second pass, same process) | 31 | 269 ms | 713 ms | 958 ms | 8,292 ms |

- `loadKnowledge` on PGlite took 30 ms (24 stops, 106 things, 264 legs, 10 skeletons).
- 20 of the 31 hit the 300-route cap (`searchComplete=false`). 11 completed. Time grows roughly with routes × nights (summer-island 15 routes: 12 ms; honeymoon 9 N, 300 routes: 766 ms).

Extra probes, from `arch-timing.test.ts` and `arch-worst.test.ts`:

| Probe | Time |
|---|---|
| Home "surprise", no nights | 831 ms |
| hist/tea/beach, 21 N | 960 ms |
| Surprise, 35 N | **1,947 ms** |
| ayur/loc/adv, 30 N, two must-dos | **2,000 ms** |

Asked 4 N with an east-coast include gave 10 N in 28 ms (the closest-nights search worked).

So:
- The **standard 2 s** target (R12.16) is met by the 31 benchmarks with about 2.6× headroom at p95.
- **Long complex trips reach about 2 s** on this machine, against the 5 s complex target.
- The property-test file records an earlier 55-90 s pathological case, fixed only by refusing gateway exclusion (`plan.ts:148-150`). There is **no structural guard** (no budget). [H A05 confirmed]

Likely hot spots [A, from code reading; not profiled]:
- `validate()` runs on every repair round and every route. `dayLimit` rebuilds `loadData(k)` each call (`validate/rules.ts:138`).
- `legOf` linear scans over 264 legs (`load.ts:139-141`), 9 call sites.
- `nearThings` is recomputed per call site (`routes.ts:78`; `score.ts` caches only `reachable`).

### 6.2 Benchmark method for the 2 s / 5 s targets [R]

1. **Classes, fixed before measuring** (Q16): standard = nights < 21, no must-do, no include. Complex = must-do or include or nights ≥ 21 or no nights. This is already the property-test definition (`plan.property.test.ts:71`).
2. **Workload, versioned in the repo:**
   - the 31 benchmark answers;
   - 400 ordered-feeling contract cases;
   - 1,000 seeded fast-check profiles (fixed seed);
   - 50 named pathological cases (35 N surprise, multi-must-do, conflicting include/exclude, all-closed month).
3. **Statistic:** p50, p95, p99 and max per class, plus operation counts (routes, splits, validate calls, repair rounds) and peak RSS. Timing never changes a decision; only `trace.ms` is read.
4. **Hardware:** (a) this 4 vCPU container, (b) the GitHub `ubuntu-latest` runner, (c) a Vercel function in fra1 at the chosen memory size, via a preview deploy. Report all three. The gate is (c).
5. **Procedure:** load the knowledge once, 1 warm-up pass, then 5 measured passes. Run in a separate Vitest config (`vitest.perf.config.ts`) with `--pool=forks --poolOptions.forks.singleFork`, so test parallelism does not distort it.
6. **Gate:** PR tier = the 31 benchmarks p95 ≤ 2 s on the CI runner (warn at 1.5 s). Nightly = the full workload, standard p95 ≤ 2 s and complex p95 ≤ 5 s, no case over the emergency timeout, and every truncated case labelled.
7. **Concurrency** (Vercel): planTrips is synchronous CPU. One call blocks that instance's event loop for up to about 2 s. Measure 10 concurrent requests on the preview. [R] A route handler with `maxDuration`, per-IP rate limit (as the callback flow already does), and a cache keyed `hash(answers) + snapshotHash + configHash`. Deterministic results make caching safe.

---

## 7. Security, data integrity and technical debt

### 7.1 Security and integrity

| # | Note | Evidence |
|---|---|---|
| S1 | **No API boundary yet.** When one is added it needs schema validation (types, ranges, enum values, array lengths, ISO date) before `toProfile`. Today `ages`, `month`, `start`, `who`, `pace` and `needs` are unchecked; unknown tiles are silently dropped; huge `include`/`exclude`/`mustDo` arrays are accepted. The validator returns `RangeError` throws, not structured errors. | `profile/profile.ts:29-52`; `plan.ts:148-152` |
| S2 | **Determinism holds** for a fixed snapshot: no `Math.random` or `Date` in decisions; sorted ties (`pick.ts:15`, `routes.ts:62-66`); `trace.ms` only. **Exception:** `RULES.beachStay` is mutable at runtime (`setRules`) and not in `registryHash`, so two runs with the same versions could differ. | `lib/kotiya-rules.ts:74-79`; `routes.ts:122`; `validate/rules.ts:180` |
| S3 | `versions.data = k.version` is computed by the loader. A caller-built or edited `Knowledge` (as tests do with `structuredClone`) keeps a stale version. [R] Freeze the snapshot and re-hash in debug or replay mode. | `load.ts:135`; `plan.property.test.ts` `closeIn` |
| S4 | No AI in the engine (decision 2026-12-16, line 1217). Holds: no model SDK is imported in `lib/kotiya`. | grep |
| S5 | No secrets in the engine. The DB URL comes via `getDb`. Deploy-time `db:setup` needs production credentials at build. | `package.json:18`; `db/scripts.ts:18-26` |
| S6 | `PlanTrace` holds no personal data (input hash, who, tiles, month). Keep it that way in `plan_events`. | `explain.ts:16-20` |
| S7 | Integrity of commitments: free text in `provisional` can satisfy hard rules (`whyGiven`). A corrupted itinerary with any "<id>: x" line passes `mustDoKept`. | `validate/rules.ts:36,189`; `plan.ts:28-29` |
| S8 | `known-violations.json` (345 lines) hides ready-trip failures from the checker. Each needs an owner and a removal plan (Q01.9). | `validate/known-violations.json` |

### 7.2 Technical debt list

1. The builder imports validator helpers. The validator is not independent: it shares `day-load` (§1.1).
2. Kotiya 2 → Kotiya 1 imports: `RULES`, `day-load`, `trips/days`, the type `Who`, `trips/plan` derive.
3. No global operation budget or emergency timeout (`plan.ts:114-143`).
4. `searchComplete` ignores beam pruning (`routes.ts:177` vs `plan.ts:50`).
5. Unknown month score counts as 100 (`score.ts:102`, `routes.ts:86`).
6. One month per trip; no dated days (`profile.ts:39-41`).
7. Train-day `driveMin` ≠ checker road (`days.ts:258` vs `rules.ts:90-95`).
8. Missing station leg = 0 minutes (`rules.ts:93`).
9. No structural rules: N+1 days, continuity, gateway start and end, slot overlap.
10. Free-text satisfaction of commitments; `provisional` changed after validation (`plan.ts:163`).
11. `hotel: null`; commercial = 0.
12. Duplicated constants and `closedIn` ×4; the spread copy in the adapter; `loadData`/`legOf` inefficiency.
13. Unused tables `itineraries`, `rule_versions`, `events`. The snapshot is not persisted, so there is no replay.
14. `schedule/days.ts` and `repair/repair.ts` mix guest-facing text (names, plain lines, `REGION_WORDS` at `repair.ts:30-50`) with logic.
15. Benchmark requires only ≥ 1 option; there are no corruption, expert or perf tiers in CI; the property test is small by default.
16. Every Vercel build runs production migrations.
17. Documentation drift: `app/AGENTS.md` still says Kotiya 1 is "FROZEN (Dulan, 2026-12-15)". decisions.md line 1218 (2026-12-16) unfroze it.
18. About 40 numbers are marked "builder; to confirm with Dulan" (`rules/soft.ts:16-50`) and are not yet approved policy.

### 7.3 Items to escalate to the owner [Q]

1. **Rollout.** decisions.md 2026-12-17 ("no shadow comparison or staged rollout", line 1234) conflicts with Q01.9, Q17 and WP7 (shadow, pilot, flags). Recommended: a shadow run with no customer effect, plus a feature flag with instant rollback.
2. **Child rule.** Should `minAge` alone admit a thing for under-12s (`kidsOk` OR, `knowledge/types.ts:87-90`, "builder, to confirm")? Q12.4 says age alone cannot override child suitability. Recommended: require `kids === true` for under-12s.
3. **Performance target.** The builder line 1232 says "under 1 s (p95)"; R12.16 says 2 s standard / 5 s complex. Recommended: R12.16, with the hardware defined as in §6.2.
4. **Deploy-time migrations.** Moving `db:setup` out of `vercel-build` is a production deployment change.
