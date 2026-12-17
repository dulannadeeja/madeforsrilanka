# Kotiya 2.0 Phase 2: Knowledge data, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fill the Kotiya 2.0 knowledge tables with the 24 launch stops, their nights, monthly scores, roads, route skeletons, tags (Coastal Living) and sample hotels, drafted by AI expert agents and approved by Dulan, and prove the data is complete with automatic checks.

**Architecture:** AI expert agents draft JSON files in `research/kotiya-2/phase2/` (data, not code). Dulan approves them on one review page. Approved files are copied to `app/src/db/seed/kotiya2/`; one guarded migration fills the live database and `seed.ts` fills a new one the same way. The Phase 1 loader reads the new data, and a data check plus the Phase 1 property test prove it. Kotiya 1 (today's site) must not change.

**Tech Stack:** Next.js 16, TypeScript, Drizzle + Neon Postgres (PGlite in tests), Vitest, fast-check; Python for road measuring (`research/roads/`).

**Spec:** `docs/superpowers/specs/2026-12-16-kotiya-2-design.md` (§3 Knowledge model); master requirements `research/kotiya-2/chatgpt-207-decisions-2026-12-16.md` (S02, S03, S05, S06, S08); `decisions.md` 2026-12-16 and 2026-12-17; Phase 1 plan `docs/superpowers/plans/2026-12-16-kotiya-2.md`; stop research `research/kotiya-2/stops-research-2026-12-16.md`.

## Global Constraints

- All Phase 1 Global Constraints hold (requirement IDs or dated decisions for every rule; `is_sample = true` on every AI-drafted or estimated row; no AI in the engine; deterministic; migrations guarded and replayed twice; `npm run check` and `npm run build` before each commit; commit style with who decided and the session's attribution lines).
- 24 launch stops: the 17 we have + Ahangama, Hiriketiya, Pasikudah, Kalpitiya, Haputale, Kitulgala, Wilpattu; Weligama and Madiha/Polhena are day trips from Mirissa; no Jaffna (decisions.md 2026-12-17, Phase 2 questions). 8 regions: the 7 of Phase 1 + `north-west` (Kalpitiya, Wilpattu); Ahangama, Hiriketiya → `south-coast`; Pasikudah → `east-coast`; Haputale → `hills`; Kitulgala → `rainforest` ("Rainforest and rivers").
- Beach limit: Kotiya never builds more than 6 nights at one beach; ready trips keep their designed stays (decisions.md 2026-12-17, question 4).
- Road time = OSRM time × hill factor (1.1–1.7) + 15 %, rounded up to 10 min, never below the researched time (decisions.md 2026-12-17 point 2; replaces S05-06's 20 %).
- Monthly suitability 0–100 per stop and per seasonal thing, with `closed` kept separate from the score (S06-01, S06-02). Months are 0–11 everywhere.
- Nights per stop: min, ideal, max; max is a recommendation unless `max_strict` (S02-04, S02-05).
- 8–12 route skeletons with required and optional stages, directions and months (S08-02…07); each has a feeling name plus a plain line (AGENTS.md trip-name rule).
- Tags: kinds `feeling` (the 8 tiles incl. `coastal`), `chip`, `need`; strength `primary` / `secondary` (S03-02; decisions.md 2026-12-17 point 4).
- **Kotiya 1 does not change:** no edits to `src/lib/match.ts`, `planner.ts`, `trips/*`, `kotiya-rules.ts`; `kotiya-freeze.test.ts` passes; no page or `messages/en.json` change.
- Sources: AI drafts cite a source or say "estimate"; no reviews, ratings, "best" claims, competitor names or car models.
- Network: road measuring needs `router.project-osrm.org` (and `nominatim.openstreetmap.org` for coordinates); both must be allowed in the environment first.

## Open questions for Dulan

All 4 answered on 2026-12-17 (decisions.md): 8 regions; 24 stops; road-measuring sites allowed; beach limit for nights Kotiya adds.

## Review Focus

- Kotiya 1 sees new stops: adding 7 places with `stop_kind` could change today's planner (beach extra nights, stop words). Expect: `kotiya-freeze.test.ts` and the Phase 1 property test pass unchanged → Task 6 runs both.
- A stop with every month closed or no month rows: no stop may have fewer than 12 `location_months` rows or 12 closed months → Task 6 data check.
- A skeleton stage whose region has no open stop in some month: the skeleton's `months` must leave that month out → Task 6 data check (each listed month has an open stop per required stage).
- A new stop with no road to its neighbours: every new stay stop has an allowed leg to at least one stop in its own or a neighbouring skeleton region, ≤ 360 min → Task 6 data check.
- Nights that can't add up: for each skeleton, the sum of required stages' `min_nights` ≤ the smallest trip length it serves and the sum of `max_nights` ≥ 14 → Task 6 data check.

---

### Task 1: Phase 1 leftovers (seed clears, integrity, month scores in the loader)

**Files:**
- Modify: `app/src/db/seed/seed.ts`, `app/src/lib/kotiya/knowledge/types.ts`, `app/src/lib/kotiya/knowledge/load.ts`
- Test: `app/src/db/kotiya2-migration.test.ts`, `app/src/lib/kotiya/knowledge/load.test.ts`

**Interfaces:**
- Also: `known-violations.json` beach reasons and `phase1-findings.md` row 2 change "Builder reading, to confirm with Dulan" to "Dulan confirmed 2026-12-17"; `regions.json` gets `north-west` and the rainforest name "Rainforest and rivers" (migration in Task 6).
- Produces: `KThing.monthScores: Record<number, { score: number; closed: boolean }>` (from `experience_months`, `{}` when none); `seed()` clears `location_months`, `experience_months`, `thing_tags`, `tags`, `thing_drives`, `skeletons`, `clusters`, `regions` (in FK order) before filling.

- [ ] **Step 1: Write failing tests**: `seed twice gives the same knowledge rows` (insert one `location_months` row, seed again, count is back to the seed's); `every place region exists` (`SELECT count(*) FROM places WHERE region_id IS NOT NULL AND region_id NOT IN (SELECT id FROM regions)` = 0); loader: an `experience_months` row shows in `monthScores` and changes `version`.
- [ ] **Step 2: Run** `npx vitest run src/db/kotiya2-migration.test.ts src/lib/kotiya/knowledge/load.test.ts` → FAIL.
- [ ] **Step 3: Implement** the clears and the loader field.
- [ ] **Step 4: Run** → PASS; `npm run check`, `npm run build`.
- [ ] **Step 5: Commit** `fix(kotiya): seed clears knowledge tables; loader reads thing month scores`.

### Task 2: Draft the stops (AI local expert)

**Files:**
- Create: `research/kotiya-2/phase2/stops.json`, `research/kotiya-2/phase2/clusters.json`, `app/src/db/seed/kotiya2/drafts.test.ts` (shape checks; reads the drafts from `research/kotiya-2/phase2/` until Task 6 copies them next to it)

**Interfaces:**
- Produces `stops.json`: `{ "<id>": { name, lat, lng, kind: "beach"|"hill"|"other", coast: "east"|"south-west"|null, region, cluster, roles: string[], minNights, idealNights, maxNights, maxStrict, sources: string[], isSample: true } }` for all 24 stops (existing 17: nights, cluster, roles only; new 7: everything). Ids: `ahangama`, `hiriketiya`, `pasikudah`, `kalpitiya`, `haputale`, `kitulgala`, `wilpattu`. Weligama and Madiha/Polhena are drafted as day-trip things from Mirissa in `research/kotiya-2/phase2/day-trips.json` (`{ id, name, fromStop: "mirissa", lat, lng, minutes, sources, isSample: true }`), unless a matching thing already exists in `experiences`.
- `clusters.json`: `{ "<id>": { name, region, stops: string[] } }`; one preferred stay base per cluster (S02-03), e.g. `galle-bay` (galle, ahangama), `south-bays` (mirissa, hiriketiya, tangalle).

- [ ] **Step 1: Write the shape test** `stops draft is complete`: 24 ids; every stop has a region from the 8 regions; `minNights ≤ idealNights ≤ maxNights`; `lat` 5.9–9.9 and `lng` 79.5–81.9; beaches have a coast; every cluster stop exists; `isSample` true; `sources` non-empty or `["estimate"]`.
- [ ] **Step 2: Run** → FAIL (no file).
- [ ] **Step 3: Draft** with the AI local-expert agent (Sonnet, web research) from `stops-research-2026-12-16.md`; the top model checks every `maxStrict: true` and every new stop's nights.
- [ ] **Step 4: Run** → PASS. **Step 5: Commit** `docs(kotiya): draft stops and clusters for Dulan`.

### Task 3: Draft the seasons (AI local expert)

**Files:**
- Create: `research/kotiya-2/phase2/location-months.json`, `research/kotiya-2/phase2/experience-months.json`, `research/kotiya-2/phase2/events.json`; extend `drafts.test.ts`

**Interfaces:**
- Produces `location-months.json`: `{ "<stop>": [ { month: 0..11, score: 0..100, closed: boolean, note: string } x12 ] }` for all 24 stops.
- `experience-months.json`: same shape, only for things with a season (whales, Yala, Minneriya gathering, Kitulgala rafting, kite surfing, snorkelling, turtles, surf, Horton Plains …); must agree with `experiences.months` (a month outside `months` is `closed: true`).
- `events.json`: `{ "<id>": { name, place, months: number[], verified: false, source } }` (Kandy Esala Perahera, Christmas, Vesak, Poson).

- [ ] **Step 1: Write the shape tests**: 24 × 12 stop rows; months 0–11 once each; scores 0–100; a coast's dry season scores ≥ 70 and its monsoon ≤ 40 (east dry May–Sep, south-west dry Dec–Mar; S06-04); experience rows agree with `experiences.months`; events are `verified: false` with a source.
- [ ] **Step 2: Run** → FAIL. **Step 3: Draft** (agent; the top model checks every `closed: true`). **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `docs(kotiya): draft monthly scores and events for Dulan`.

### Task 4: Draft skeletons and tags (AI local expert)

**Files:**
- Create: `research/kotiya-2/phase2/skeletons.json`, `research/kotiya-2/phase2/tags.json`; extend `drafts.test.ts`

**Interfaces:**
- `skeletons.json`: 8–12 entries `{ "<id>": { name, plainLine, stages: SkeletonStage[], directions: ("clockwise"|"anticlockwise"|"linear")[], months: number[], whoFor: string[], isSample: true } }` with `SkeletonStage` from `schema.ts` (`{ region, required, minNights, maxNights }`). Must cover: classic culture + hills + south coast; east-coast summer; coastal living (south-coast only, 1–2 bases); wildlife; a short 5–7 night; a long 14–21 night; north-west (Wilpattu, Kalpitiya).
- `tags.json`: `{ tags: { "<id>": { kind: "feeling"|"chip"|"need", name } }, thingTags: { "<thing>": { "<tag>": "primary"|"secondary" } } }`; the 8 feeling tags are today's 7 tiles + `coastal` ("Coastal Living"); chips from `seed/thing-chips.json`; needs `noclimb`, `easy`; every live thing gets exactly one primary feeling (from `experiences.feelings`, first = primary).

- [ ] **Step 1: Write the shape tests**: 8–12 skeletons; every stage region exists; names are a feeling name with a plain line (no place-name-only names); every live experience has one primary feeling; tag ids unique; `coastal` exists and has ≥ 5 primary things.
- [ ] **Step 2: Run** → FAIL. **Step 3: Draft** (agent; the top model checks every skeleton). **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `docs(kotiya): draft route skeletons and tags for Dulan`.

### Gate: Dulan approves the drafts

- [ ] Publish one review page (a short-lived claude.ai page, not kept in the repo; AGENTS.md) with simple tables: stops and nights, the 12-month colours per stop, skeletons with their names, the Coastal Living things. Ask Dulan one question at a time; each change goes into the draft files with a dated `decisions.md` line "Dulan approved Phase 2 drafts". No task below starts before this line exists.

### Task 5: Roads, thing drives and sample hotels for the 7 new stops

**Files:**
- Modify: `research/roads/measure.py` (only its stop list input), `research/roads/apply.py` if it needs the new stops; `app/src/db/seed/roads.json`
- Create: `research/roads/measured-<date>.json`, `app/src/db/seed/kotiya2/hotels-new.json`
- Test: `app/src/db/seed/roads.test.ts`

**Interfaces:**
- Produces: `roads.json` legs between every new stop and every stop within 6 h by map (both orders not needed: `a|b` sorted as the file does now), with hill factor per decisions.md 2026-12-17 point 2 (Haputale and Kitulgala legs into the hills use the hill table in `apply.py`), `source: "map"`, `measured` date; `thing_drives` rows for every live thing within 1 h 30 of a new stop (S03-01, S05-07); `hotels-new.json` with 3 levels per new stop named "Sample <level> stay, <stop>" and `isSample: true` (no real hotel names until Dulan gives them).

- [ ] **Step 1: Extend** `roads.test.ts`: each new stop has ≥ 2 legs; every leg `minutes` ≥ the researched estimate in `stops.json` sources when one exists; every leg minutes is a multiple of 10.
- [ ] **Step 2: Run** → FAIL. **Step 3: Measure** with `python3 research/roads/measure.py` (needs Open question 3), then `apply.py`. **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(roads): measure roads for the 7 new stops`.

### Task 6: Load the approved knowledge (migration + seed + data check)

**Files:**
- Create: `app/src/db/seed/kotiya2/` (copies of the approved drafts), the generated migration (`0061_kotiya2_data.sql` or drizzle's name), `app/src/lib/kotiya/knowledge/check.ts`, `app/src/lib/kotiya/knowledge/check.test.ts`
- Modify: `app/src/db/schema.ts` (new table `events(id, name, place_id, months smallint[], verified, source, is_sample)`), `app/src/db/seed/seed.ts`, `app/src/db/kotiya2-migration.test.ts`, `app/src/lib/kotiya/knowledge/{types,load}.ts` (clusters, skeletons, tags), `app/src/lib/kotiya/validate/known-violations.json`, `research/kotiya-2/phase1-findings.md`

**Interfaces:**
- Consumes: Task 1 loader; the approved files.
- Produces: `Knowledge` gains `clusters: Record<string, { region: string; stops: string[] }>`, `skeletons: Record<string, { name: string; stages: SkeletonStage[]; directions: string[]; months: number[]; whoFor: string[] }>`, `tags: Record<string, { kind: string; name: string }>`, `KThing.tags: Record<string, "primary" | "secondary">`; `checkKnowledge(k: Knowledge): string[]` (empty = complete).

- [ ] **Step 1: Write failing tests**: migration test: after migrate + seed, 24 stops with `stop_kind`, 288 `location_months` rows, 8 regions, 8–12 skeletons, replaying the new migration twice is unchanged, and the filled-database replay of Phase 1 still passes; `check.test.ts` one test per check: `twelveMonths`, `notAllClosed`, `nightsOrder` (min ≤ ideal ≤ max), `stopReachable` (an allowed leg ≤ 360 min to a stop in its own or a skeleton-neighbouring region), `skeletonMonthsOpen` (each listed month has an open stop in every required stage), `skeletonNightsFit` (sum of required min ≤ smallest length served, sum of max ≥ 14), `onePrimaryFeeling`, `coastalHasThings`; each check fails on a hand-broken Knowledge; the seeded Knowledge returns `[]`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** schema, migration (guarded: `INSERT … ON CONFLICT DO NOTHING`, `UPDATE … WHERE … IS NULL`), seed, loader fields and `checkKnowledge`.
- [ ] **Step 4: Run** `npx vitest run src/lib/kotiya src/db/kotiya2-migration.test.ts src/lib/kotiya-freeze.test.ts` → PASS. The Phase 1 property test now meets real data for `ageLimit`, `stopNights`, `openInMonth` (stops): sort each new failure as in Phase 1 (adapter bug → fix; Kotiya 1 fault → findings + known key); note in `phase1-findings.md` which rules now check real data.
- [ ] **Step 5: Run** `npm run check`, `npm run build`. **Step 6: Commit** `feat(kotiya): load the approved Phase 2 knowledge`.

### Phase 2 close

- [ ] `npm run check` and `npm run build` pass; `kotiya-freeze.test.ts` passes; no page or `messages/en.json` change.
- [ ] Push; open one pull request into `development` when Dulan asks; report: stops, skeletons, tags added, data check result, new findings.

**Deferred to Phase 3 (not in this plan):** `train_legs` (S05-11), `road_legs.months` and `version` (S05-15), `overrides` (admin later), a real stay-reason field, the planner skipping hidden things.
