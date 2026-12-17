# Kotiya 2.0 Phase 3: Planning engine, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Kotiya 2.0 planner. It turns a guest's answers into up to 3 checked trips (Best match, Slower pace, Alternative) from the Phase 2 knowledge. It is not wired to any page yet. First it hides the 3 products Dulan removed (Task 0, the only live change) and adds the catalogue fields the research asks for (Task 1).

**Architecture:** One pure function `planTrips(answers, knowledge)` in `app/src/lib/kotiya/plan.ts`. It runs profile → routing (skeletons to stop orders) → nights (dynamic programming) → day scheduling → checker + bounded repair → rank (3 roles) → explain. Every number lives in a versioned rule registry (`rules/`). The Phase 1 checker (`validate/`) judges every trip; a trip with a violation is never returned. Kotiya 1 does not change.

**Tech Stack:** Next.js 16, TypeScript, Drizzle + Neon Postgres (PGlite in tests), Vitest, fast-check.

**Spec:** `docs/superpowers/specs/2026-12-16-kotiya-2-design.md` (§4 contract, §5 engine, §7 guest flow); the owner's master research `research/kotiya-2/master-discussion-2026-12-18.md` (Part II §13–24: result shape, rule catalogue H01–H18 / C01–C09 / S01–S06, beam search, score weights, tests) and the debate record `research/kotiya-2/debate-2026-12-18.md`; master requirements `research/kotiya-2/chatgpt-207-decisions-2026-12-16.md` (S03, S05, S07, S08, S09, S10); rule table `research/kotiya-2/rules-carry-over.md`; `decisions.md` 2026-12-16, 2026-12-17 and 2026-12-18; Phase 3 list in `research/kotiya-2/phase1-findings.md`.

## Global Constraints

- All Phase 1 and Phase 2 Global Constraints hold: every rule and number traces to a requirement ID or a dated `decisions.md` line; builder numbers go into `decisions.md` as "builder; **to confirm with Dulan**"; no AI in the engine; migrations guarded and replayed twice; `npm run check` and `npm run build` before each commit; commit style with who decided and the session's attribution lines.
- **Deterministic (S08-12):** the same answers and the same versions give the same trips, ids and order. No clock, no `Math.random`, no time budget. The search stops at a fixed candidate count (S08-09, S08-19).
- **Never return a failing trip (S08-18, S10-03, S10-07):** each returned itinerary has `validate(...) = []`, with no known-violations list.
- Hard limits 6 h driving and 10 h days (`DRIVE_LIMIT` 360, `DAY_LIMIT` 600, `src/lib/trips/day-load.ts`); **light airport days (Dulan 2026-12-18):** at most 180 minutes of driving on the arrival day and on the departure day; a farther first stop gets a night near the airport (or a closer first stop wins); a farther last stop, or an early flight, gets the last night near the airport. Pace preferred driving Relaxed 180 / Balanced 240 / Active 300 minutes a day (S05-04, decisions.md 2026-12-17 point 5). Balanced is the default (S09-08).
- **Unknown is never free, open or safe (research §2, builder consensus 2026-12-18, to confirm):** Kotiya plans only things that are `plannable` (Task 1: live, checked, offer `paid` or `discovery`). A missing fact makes a thing unplannable or the trip provisional, never a pass. The 3 removed products (spice garden, Lotus Tower, Kandy dance show) are never planned.
- Road time stays OSRM × hill factor + 15 % (decisions.md 2026-12-17 point 2), not the research's 20 %.
- Bad input is refused, not changed (research §21): nights outside 3–35 throw; the caller shows the guest the limits.
- Beach limit: at most 6 nights at one beach (`RULES.beachStay`), and never over a stop's own max nights (decisions.md 2026-12-17).
- Tile weights 1.0 / 0.6 / 0.4 by order (S09-05). Tiles are the 8 feeling tags: `wild`, `beach`, `hist`, `tea`, `adv`, `loc`, `ayur`, `coastal`.
- Day loads are counted only with `thingLoad` and `spreadLoad` from `src/lib/trips/day-load.ts`, so the planner and the checker count a day the same way.
- Months 0–11. A thing is closed in month `m` when it has month rows and `monthScores[m].closed`; with no rows, when `months` is set and leaves `m` out (as `openInMonth` in `validate/rules.ts`).
- Transport is `"driver"` on every stay in Phase 3. Transfer-only stays come with their price in Phase 4 (builder sequencing, decisions.md 2026-12-17 point 6).
- **Kotiya 1 does not change:** no edits to `src/lib/match.ts`, `planner.ts`, `trips/*`, `kotiya-rules.ts`, pages or components; `kotiya-freeze.test.ts` and `ready-trips.property.test.ts` pass unchanged. Guest words for reasons go into `messages/en.json` under a new `Kotiya2` key only.
- Performance (S12-16): one `planTrips` call ≤ 2 s for a standard request and ≤ 5 s for a complex one (must-dos or 21+ nights), measured in the test run.

## Questions for Dulan

All answered on 2026-12-17 (decisions.md): Q1, Q2, Q4, Q5, Q6 as recommended; Q3 changed (see its row). Also decided then: Kotiya 2.0 replaces Kotiya 1 everywhere; home keeps Kotiya (option A, one Best match card) and asks no nights (Kotiya picks them, Task 9).

Answered on 2026-12-18 after the master research review and the debate (decisions.md): hide the 3 removed products now (Task 0); keep our 8 feeling names; light airport days (Tasks 2, 4); preferred hotels per trip length 3–4N 1–2, 5–7N 2–3, 8–10N 3–4, 11–14N 4–5, 15–21N 5–7, 22–28N 6–8, 29–35N 7–10 (Tasks 2, 4, 8); all ~400 research items load as drafts and get their facts in waves (catalogue track, not this phase; Task 1 adds the fields they need).

| # | Question | Recommended answer | Used in |
| --- | --- | --- | --- |
| Q1 | Do you accept the builder advice in the 89-row rule table (`research/kotiya-2/rules-carry-over.md`) as Phase 3's start? | Yes. The open points are Q3 to Q6. | Task 2 |
| Q2 | No route covers 3–4 nights or 22–35 nights (the skeletons cover 5 to 21). What should Kotiya do? | Short trips: one or two regions near the airport (S08-08). Long trips: a stage may take a second base in its region; each stop keeps its own max (S07-14). | Task 4 |
| Q3 | ~~Is a chip a wish or a must-do?~~ **Answered 2026-12-17:** no chip step before the trip; after it, "Add to this trip" offers the chips that fit (Surf, Snorkelling, Birdwatching, Train rides only); a tapped chip is a conditional rule. | — | Tasks 2, 6, 9 |
| Q4 | What does "Easy walking" add beyond "No hard climbs"? | "No hard climbs": no Hard thing. "Easy walking": no Hard and no Moderate thing. | Task 2 |
| Q5 | Do slow travellers and families with a child under 12 start on Relaxed? | Yes, as today's Kotiya (`groupCalm`). The guest can change it. | Task 3 |
| Q6 | What does "Been here before" mean for a built trip? | Prefer routes with fewer of the most visited stops (Sigiriya, Kandy, Ella, Galle): a soft ×0.6 per route that has 3 or more of them. | Task 8 |

## Review Focus

- Asked nights that no skeleton covers (3, 4, 22, 35): a trip with exactly the asked nights (Q2), or the closest nights with a stated reason (S07-15). Never nights that do not add up → Task 9 test `edge nights`.
- A month in which a required stage has no open stop (every month 0–11, every skeleton): the route is dropped, never a half route or a closed stop → Task 4 test `closed month`.
- A must-do far from every route (Kalpitiya dolphins on a 5-night trip): the trip keeps it, or `provisional` says why and the reason reaches the guest (S03-05, S09-12) → Task 9 test `far must-do`.
- A family with a 4-year-old and the Adventure tile: no thing with `minAge` over 4 is planned, and the days are still filled (`ageLimit`, S09-07) → Task 6 test `young child`.
- A first or last drive over 3 h (Arugam Bay first or last): an airport night or another base, never an arrival or departure day over 180 minutes of road → Task 4 test `airport days`.
- A thing that is still a draft or misses a fact (a research item before its wave is approved): never planned, even when it matches every tile → Task 6 test `drafts never planned`.

---

### Task 0: Hide the 3 removed products (live site)

**Files:**
- Create: migration `0063_hide_removed_products.sql` (custom, guarded: `UPDATE experiences SET status = 'hidden' WHERE id IN ('spice-garden', 'lotus-tower', 'kandy-dance') AND status <> 'hidden'`), `app/src/db/hide-removed-migration.test.ts`
- Modify: the seed source that sets their status (`app/src/db/seed/things-new.json` or `seed.ts`), and any test that expects them listed or offered as new add-ons (update it in the same commit, AGENTS.md)

**Interfaces:**
- Uses today's `hidden` status: not listed and not offered as a new add-on; a trip or saved plan that already has one still shows and prices it (schema comment on `experiences.status`).

- [ ] **Step 1: Write the failing test**: after migrate + seed, and after running 0063 twice, the 3 ids have `status = 'hidden'`; the Things to do list data and a ready trip's new add-on list do not offer them; a saved plan that holds `kandy-dance` still prices it.
- [ ] **Step 2: Run** `npx vitest run src/db/hide-removed-migration.test.ts` → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `npm run check`, `npm run build`; look at `/things-to-do` and one Kandy trip page at 320, 390 and 1280 px. If `kotiya-freeze.test.ts` or `ready-trips.property.test.ts` changes, stop and report to the supervisor before touching them.
- [ ] **Step 5: Commit** `fix(things): hide spice garden, Lotus Tower and Kandy dance show` (body: Dulan, 2026-12-18). This is the only change a guest sees in Phase 3.

### Task 1: Phase 2 leftovers, catalogue fields and loader fields

**Files:**
- Modify: `app/src/lib/kotiya/knowledge/types.ts`, `app/src/lib/kotiya/knowledge/load.ts`, `app/src/db/kotiya2-migration.test.ts`, `app/src/db/schema.ts`, `app/src/db/seed/seed.ts`
- Create: migration `0064_kotiya2_catalogue_fields.sql` (generated, then guarded). On `experiences`: `offer text NOT NULL DEFAULT 'paid'` (check: `paid`, `discovery`, `specialist`, `editorial`, `withheld`), `fact_status text NOT NULL DEFAULT 'checked'` (check: `checked`, `draft`, `withheld`), `last_checked date`, `parent_id text` (a variant's main thing), `needs_booking boolean NOT NULL DEFAULT false`, `pillar text` (`scenic`, `living`, `forgotten`, `wild`, `contemporary`; editorial only, never used by the planner). New table `leg_stops (a text, b text, thing_id text, band text CHECK (band IN ('quick','short','excursion')), extra_minutes int NOT NULL, source text, checked_on date, PRIMARY KEY (a, b, thing_id))`, empty for now (the crew fills it by hand later). Data: live things with no price → `offer = 'discovery'` (builder); `train` and `coast-train-colombo-galle` → `needs_booking = true`; the 3 removed products → `offer = 'editorial'`. Debate 2026-12-18, builder, to confirm.
- Create: migration `0065_kotiya2_ahangama_point.sql` (custom; `UPDATE places SET lat = 5.973, lng = 80.364 WHERE id = 'ahangama' AND lng = 80.37`); the seed already writes the draft point (check, and fix `seed.ts` if not)
- Test: `app/src/lib/kotiya/knowledge/load.test.ts`

**Interfaces:**
- Produces on `KThing`: `offer: "paid" | "discovery" | "specialist" | "editorial" | "withheld"`; `facts: "checked" | "draft" | "withheld"` (from `fact_status`); `parent: string | null`; `needsBooking: boolean`; `pillar: string | null`. New `plannable(t: KThing): boolean` = `live && facts === "checked" && (offer === "paid" || offer === "discovery")`. `Knowledge.legStops: { a: string; b: string; thing: string; band: "quick" | "short" | "excursion"; extra: number }[]`. Also on `KThing`: `drives: Record<string, number>` (stop id → one-way minutes, from `thing_drives`; `{}` when none); `popularity: number` (0–100); `iconic: boolean`; `slot: string | null`; `slotFixed: boolean`; `kids: boolean` (`good_with_kids`); `chip: string | null`; `openInstead: string[]`; `dayTrip: boolean` (`is_day_trip`); `feelings: string[]` (`experiences.feelings`, for `rom`). All feed `version`.
- The 0060 replay test compares region names again: it reads names from 0060's own SQL, not from `regions.json`.

- [ ] **Step 1: Write failing tests**: 0064 runs twice with no change; `offer = 'x'` is refused; `plannable` is false for a draft, a withheld, an editorial and a hidden thing; a `leg_stops` row shows in `legStops` and changes `version`; loader: `thing_drives` row for `polhena-snorkel` from `mirissa` shows in `drives.mirissa`; `popularity`, `iconic`, `chip`, `openInstead` match the `experiences` row of one thing; adding a `thing_drives` row changes `version`. Migration: Ahangama's point is 5.973, 80.364 after migrate + seed and after running 0065 twice; replay test compares `regions.name`.
- [ ] **Step 2: Run** `npx vitest run src/lib/kotiya/knowledge/load.test.ts src/db/kotiya2-migration.test.ts` in `app/` → FAIL.
- [ ] **Step 3: Implement** (generate 0064 with `npm run db:generate` after the schema change; 0065 with `TZ=UTC DATABASE_URL=postgres://x@localhost/x npx drizzle-kit generate --custom --name kotiya2_ahangama_point`; guard every statement).
- [ ] **Step 4: Run** → PASS; `npm run check`, `npm run build`.
- [ ] **Step 5: Update** the Phase 3 list in `research/kotiya-2/phase1-findings.md` (the 3 items done). **Commit** `feat(kotiya): catalogue layers and checks on things; loader reads thing drives and facts; Ahangama map point`.

### Task 2: Rule registry and new hard rules

**Files:**
- Create: `app/src/lib/kotiya/rules/soft.ts`, `app/src/lib/kotiya/rules/registry.ts`, `app/src/lib/kotiya/rules/registry.test.ts`
- Modify: `app/src/lib/kotiya/validate/rules.ts`, `app/src/lib/kotiya/validate/validate.test.ts`, `app/src/lib/kotiya/version.ts`

**Interfaces:**
- `Guest` gains optional fields (old callers keep working): `needs?: ("noclimb" | "easy")[]`, `exclude?: string[]` (stops), `include?: string[]` (stops that must be in the trip), `firstTile?: string | null`.
- New `HARD` rules (ids fixed): `noHardClimbs` (hard, S09-16, decisions.md 2026-12-14: with `noclimb` no Hard thing; with `easy` no Hard and no Moderate thing, Q4); `excludedStops` (hard, S09-11); `includedStops` (hard, S09-11: each `include` stop has a night, or `provisional` says why); `firstTileStop` (conditional, carry-over rows 40 and 75: the first tile has at least one night at a stop with an open thing tagged primary for it, unless no such stop is open in the month); `chipKept` (conditional, Q3: each chip's thing is in the trip, or `provisional` says `"chip-<x>: <why>"`); `airportDays` (hard, Dulan 2026-12-18: the arrival day (day 1) and the departure day (last day) each have at most 180 minutes of road; after an airport night the next day is a normal travel day (controller ruling 2026-12-18); with `earlyFlight` the last night is at the airport); `plannableOnly` (hard, research §2: every `included` or `extra` item is `plannable`); `variantOnce` (hard, research §2: a thing and its `parent` are never both in one trip). `Guest` also gains `chips?: string[]` and `earlyFlight?: boolean`. `dayLimit` keeps its 6 h / 10 h check and no longer skips airport days. Kotiya 1's adapter trips may break `airportDays`: add those keys to `known-violations.json` with the reason, never change a ready trip.
- Every rule, hard and soft, carries `ref`: its id in the research catalogue (`H01`…`H18`, `C01`…`C09`, `S01`…`S06`, master research §17) or `—`, so Task 10 can build the traceability table from code. Per the research, one-night stops (C03), one base per cluster (C04) and backtracking (C05) stay soft or conditional, never hard.
- `SoftRule = { id: string; says: string; decided: string; value: number; min: number; max: number }`; `SOFT: Record<string, SoftRule>` with these ids and builder values (all "builder; to confirm with Dulan" unless a date is given): `tileWeights` 1.0/0.6/0.4 as three rules `tile1` 1.0, `tile2` 0.6, `tile3` 0.4 (S09-05, Dulan 2026-12-10); `paceDriveRelaxed` 180, `paceDriveBalanced` 240, `paceDriveActive` 300 (Dulan 2026-12-17 point 5); `paceDayRelaxed` 360, `paceDayBalanced` 480, `paceDayActive` 600 (planned minutes a day, S03-06); `thingIncluded` 2 (Dulan 2026-12-05); `tickedThing` 3 (Dulan 2026-12-11); `popularLiked` 0.5 (Dulan 2026-12-11); `iconic` 1 (S07-10); `repeatPenalty` 0.5 (S07-11); `decayToIdeal` 0.8, `decayAfterIdeal` 0.4 (S07-05); `relaxNight` 0.3 (S07-06); `oneNightPenalty` 0.5, `oneNightPenaltyRelaxed` 1.0 (S07-07, carry-over row 18); `sideTripMax` 120 (one-way minutes for a day trip from a base, S05-08); `backtrack` 0.3 (S05-09); `seasonWeight` 1.0 (S06-01); `romance` 0.25 (Dulan 2026-12-10); `beenBefore` 0.6 (Q6); `otherTrips` 0.5 (Dulan 2026-12-05); `candidateLimit` 300 (S08-09); `beamWidth` 40 (research §16); `nightSplits` 3 (best night splits kept per route, research §16); `airportDrive` 180 (Dulan 2026-12-18); `legStopsMax` 2 (en-route stops per leg, debate 2026-12-18); `relaxedFreeMinutes` 60 (free time a day on Relaxed, debate 2026-12-18); score weights (research §16, "experimental"): `wInterest` 0.35, `wSeason` 0.20, `wEfficiency` 0.15, `wStay` 0.10, `wDiversity` 0.10, `wPace` 0.05, `wCommercial` 0.05 (the part is 0 until Phase 4). Also `BASES_PREFERRED: { maxNights: number; min: number; max: number }[]` = up to 4 nights 1–2, 7 → 2–3, 10 → 3–4, 14 → 4–5, 21 → 5–7, 28 → 6–8, 35 → 7–10 (Dulan 2026-12-18).
- `REGISTRY = { hard: HARD.map(id, kind, says, decided), soft: SOFT }`; `registryHash(): string` = `dataVersion(REGISTRY)`; `RULES_VERSION = "2.1.0"`, `ALGO_VERSION = "2.1.0"`.

- [ ] **Step 1: Write failing tests**: one per new hard rule in `validate.test.ts`, each title starting with its id (positive, negative and boundary: an Easy thing passes `easy`, a Moderate one fails it and passes `noclimb`); `registry.test.ts`: every soft value is within `[min, max]`; every rule has a non-empty `decided`; `registryHash()` equals a pinned string next to `RULES_VERSION` (changing a rule without a new version fails, S08-20, S10-15).
- [ ] **Step 2: Run** `npx vitest run src/lib/kotiya/validate src/lib/kotiya/rules` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS, and `ready-trips.property.test.ts` still passes with its 105 known keys (new rules see no needs, stops or tiles there).
- [ ] **Step 5: Add** one dated `decisions.md` line listing the builder soft values, "to confirm with Dulan", plus the Q1 and Q4 answers. **Commit** `feat(kotiya): rule registry with soft weights; new hard rules for needs, stops and first tile`.

### Task 3: Profile

**Files:**
- Create: `app/src/lib/kotiya/profile/profile.ts`, `app/src/lib/kotiya/profile/profile.test.ts`

**Interfaces:**
- Consumes: `Who` from `src/lib/planner.ts` (type only); `SOFT`, `Guest`.
- Produces:
  - `Answers = { who: Who; ages: number[]; tiles: string[]; nights: number | null; month: number | null; start: string | null; pace?: "relaxed" | "balanced" | "active"; needs?: ("noclimb" | "easy")[]; mustDo?: string[]; include?: string[]; exclude?: string[]; chips?: string[]; been?: boolean; earlyFlight?: boolean }`
  - `Profile = { who: Who; ages: number[]; tiles: string[]; weights: Record<string, number>; nights: number; month: number | null; start: string | null; pace: "relaxed" | "balanced" | "active"; driveCap: number; dayCap: number; needs: ("noclimb" | "easy")[]; mustDo: string[]; include: string[]; exclude: string[]; chips: string[]; been: boolean; earlyFlight: boolean; surprise: boolean }`
  - `toProfile(a: Answers): Profile`; `guestOf(p: Profile): Guest`.
- Rules: tiles are cut to the first 3 known feeling tags, in order (S09-04); `weights` = `tile1/2/3`; no tiles → `surprise: true` and every feeling 0.4 (S09-15, builder); no pace → Relaxed for `slow` and for families with an age under 12 (Q5), else Balanced (S09-08); nights outside 3–35 throw a `RangeError` (S01-02; research §21: 2 and 36 are bad input, not clamped), `null` kept (home asks no nights, Dulan 2026-12-17; `Profile.nights` is then set per route in Task 9); `month` from `start` when `start` is given (S06-05); `easy` also implies `noclimb`; a chip `x` means the tag `chip-x` (`been` has no tag and only changes ranking); lists deduplicated and sorted except `tiles`.

- [ ] **Step 1: Write failing tests**: tile order sets weights 1.0/0.6/0.4; a 4th tile is dropped; unknown tile ignored; no tiles → `surprise` and 8 weights of 0.4; `slow` → relaxed; family with ages [35, 8] → relaxed, [35, 14] → balanced; given pace wins; `start: "2027-02-10"` → `month: 1`; nights 2 and 36 throw, 3 and 35 pass; `guestOf` carries ages, month, nights, mustDo, needs, include, exclude and `firstTile` = first tile or null.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): guest profile from answers`.

### Task 4: Routing

**Files:**
- Create: `app/src/lib/kotiya/routing/routes.ts`, `app/src/lib/kotiya/routing/routes.test.ts`

**Interfaces:**
- Consumes: `Profile`, `Knowledge`, `legOf`, `SOFT.candidateLimit`, `DRIVE_LIMIT`.
- Produces: `Base = { stop: string; stage: number; minN: number; maxN: number }`; `Route = { skeleton: string; direction: string; airportNight: boolean; airportLastNight: boolean; bases: Base[]; stageNights: { min: number; max: number }[]; preScore: number; inSeason: boolean }`; `candidateRoutes(p: Profile, k: Knowledge): Route[]` (at most `candidateLimit`, sorted by `preScore` then by `skeleton|direction|stops` text).
- How it builds (S08-02…09):
  1. Skeletons whose `months` hold `p.month` (or any skeleton when `month` is null) are `inSeason`. Use the others only when no in-season route is found (S06-08); they get `inSeason: false`.
  2. For each skeleton, each direction, and each subset of optional stages (S08-06): stage order as stored for `linear` and `clockwise`; `anticlockwise` reverses the non-gateway stages.
  3. Each stage gets 1 base, or 2 bases from the same region when `p.nights` needs it (Q2) or when the region has two Phase 2 clusters and the stage max is 5+. Base candidates: stops of the region with role `stay`, not in `p.exclude`, not closed in the month. One stop appears once per route.
  4. Airport days (Dulan 2026-12-18): `airportNight` is true when the leg airport → first base is over `airportDrive` (180); the airport then gets 1 night as the first base. `airportLastNight` is true when the last base → airport is over 180, or with `p.earlyFlight`; the airport then gets 1 night as the last base. `preScore` − 1 per airport night, so a closer first or last stop wins when there is one.
  5. Each move between bases needs an allowed leg ≤ `DRIVE_LIMIT` (S05-03, S05-14).
  6. Feasible nights: Σ stage min ≤ `p.nights` ≤ Σ stage max, where each base's `minN` = max(1, stop min) and `maxN` = min(stop max, 6 for a beach). Short trips (`p.nights` ≤ 4, Q2): add one-region and two-region routes from `culture`, `south-coast` and `hills` that pass the same checks, with `skeleton: "short:<region>[+<region>]"`.
  7. Every `p.include` stop and the stop (or `driveStop`, or a `drives` stop) of every `p.mustDo` thing must be a base, else the route is dropped.
  8. `preScore` = Σ over bases of the tile weights of the open things there (primary 1, secondary 0.5), minus `backtrack` × (route minutes − the shortest order of the same bases), minus 0.5 when the number of bases is outside `BASES_PREFERRED` for `p.nights` (soft, Dulan 2026-12-18).
- Search: bounded beam search (research §16). Stage by stage, keep the best `beamWidth` partial routes by `preScore` (ties by the joined stop ids). Cut early on a dead leg, a closed stop or nights out of range. Keep at least one partial route per skeleton in the beam, so special routes are not lost. Stop at `candidateLimit` full routes.

- [ ] **Step 1: Write failing tests** on the seeded knowledge: 12 nights, January, `hist`+`beach` → routes exist, all `inSeason`, every move has an allowed leg ≤ 360; `exclude: ["kandy"]` → no route has Kandy; `include: ["kalpitiya"]` → every route has Kalpitiya; `closed month`: for every skeleton and every month 0–11, no route has a stop closed then; `airport days`: a route whose first base is over 180 minutes from the airport has `airportNight` true, one whose last base is over 180 has `airportLastNight` true, and `earlyFlight` always gives `airportLastNight`; 21 nights → most routes have 5–7 bases; 3 nights → at least one `short:` route; same profile twice → equal lists; at most `candidateLimit` routes; `exhaustive`: on a small fixture (8 stops; skeletons Island Classic, Salt Surf and Sunsets, Into the Wild; research §23) the beam's best route equals the best of a full search.
- [ ] **Step 2: Run** `npx vitest run src/lib/kotiya/routing` → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): routing from skeletons with bounded beam search`.

### Task 5: Nights

**Files:**
- Create: `app/src/lib/kotiya/nights/split.ts`, `app/src/lib/kotiya/nights/split.test.ts`

**Interfaces:**
- Consumes: `Route`, `Profile`, `Knowledge`, `SOFT`.
- Produces: `nightValue(stop: string, n: number, p: Profile, k: Knowledge): number`; `splitNights(r: Route, p: Profile, k: Knowledge): number[][]` (up to `nightSplits` best splits, best first, nights per base in route order; `[]` when no split fits; research §16: several splits, so a split the scheduler cannot fill has a fallback).
- Value of base `b` with `n` nights (S07-03…07): `v` = Σ tile weights of open things at or near `b` (primary 1, secondary 0.5) × month score / 100, plus `relaxNight` for a beach when the tiles hold `beach`, `coastal` or `ayur` or the pace is Relaxed. Night `j` (1-based) adds `v × decayToIdeal^(j−1)` up to the stop's ideal nights, then `× decayAfterIdeal` per night after. One night at a base without role `safari-base` or `gateway` costs `oneNightPenalty` (Relaxed: `oneNightPenaltyRelaxed`).
- Dynamic programming over bases × nights used, with the base bounds and each stage's min / max sum. Ties: the split that is smallest as a list compared left to right.

- [ ] **Step 1: Write failing tests**: the split adds up to `p.nights` and keeps every bound; Kandy, Ella, Mirissa over 10 nights with `beach` first gives Mirissa the most nights; with `hist` first Kandy gets more than with `beach` first; no beach gets 7; a 1-night split appears only when nothing else fits; Relaxed has no more one-night bases than Active for the same route; impossible bounds → `[]`; up to 3 different splits, best first; same input twice → same list.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): night split by dynamic programming`.

### Task 6: Day scheduler

**Files:**
- Create: `app/src/lib/kotiya/schedule/days.ts`, `app/src/lib/kotiya/schedule/days.test.ts`

**Interfaces:**
- Consumes: `Route`, nights from Task 5, `Profile`, `Knowledge`, `thingLoad`, `spreadLoad`, `REPLACES_DRIVE`, `SOFT`.
- Produces: `Schedule = { stays: ItineraryStay[]; days: ItineraryDay[]; extras: Record<string, string[]>; provisional: string[] }`; `thingValue(id: string, p: Profile, k: Knowledge, used: string[]): number`; `scheduleDays(r: Route, nights: number[], p: Profile, k: Knowledge): Schedule`.
- Day frame as the adapter: day 1 moves from the airport; each base's first day is its move day; the last day drives to the airport with no items.
- A thing can go on a base's days when it is `plannable` (Task 1), open in the month, allowed for every age, not ruled out by the needs (Q4), not an Ayurveda treatment unless `ayur` is a tile (carry-over row 37), and at the base, or with a `drives` / `driveStop` time from the base ≤ `sideTripMax`. On a move day, things of the origin or the destination also count, costed with `thingLoad(id, to, data, from)` (S05-07, S07-08).
- `thingValue` = Σ tile weights of its tags (primary 1, secondary 0.5) × `thingIncluded` + `tickedThing` for a chip thing (Q3) + `popularLiked` × popularity / 100 (only when the tag sum is above 0) + `iconic` when iconic − `repeatPenalty` per tag already used twice (S03-03, S07-10, S07-11). `surprise` profiles use their 0.4 weights.
- Order: must-dos first (S03-05); then by value, highest first. A thing goes on the first day of the stay where the day stays within `p.dayCap` and the driving within `p.driveCap`, and never over `DAY_LIMIT` / `DRIVE_LIMIT`. A closed thing is replaced by its first open `openInstead` (S03-09).
- Free time (S03-10): a stay of 3+ nights (Relaxed) or 4+ nights (Balanced) keeps its last full day free: one item `{ thing: "free", slot: "any", minutes: 0, kind: "free" }`. Active keeps none.
- `extras`: per base, the next 2 suitable things by value that are not in the days (S03-04).
- En-route stops (debate 2026-12-18): on a move day, the `legStops` of that leg (either direction) are candidates: at most `legStopsMax`, never on an airport day, never when the day's road is already over 80 % of `DRIVE_LIMIT`. Each costs its `extra` minutes of road plus its own time. The table is empty until the crew fills it, so tests use fixture rows.
- A thing with `needsBooking` (trains) adds `"<thing>: tickets to confirm"` to `provisional` (debate 2026-12-18).
- A thing and its `parent` never both go into one trip.
- Relaxed keeps at least `relaxedFreeMinutes` free on every full day (debate 2026-12-18).
- A must-do that does not fit adds `"<thing>: does not fit in <n> nights"` to `provisional`.

- [ ] **Step 1: Write failing tests**: every day's load (counted with `spreadLoad`) is ≤ 600 minutes and ≤ 360 driving; no day over `dayCap` when a smaller split is possible; `young child`: ages [35, 4] with `adv` → no thing with `minAge` > 4 and at least one included thing per stay of 2+ nights; `noclimb` → no Hard thing; May whales at Mirissa → never planned (closed) and its open alternative or free time appears; Relaxed 4-night stay ends with a free day, Active does not; must-do `sigiriya` appears; `extras` hold no planned thing; `drafts never planned`: a draft thing tagged primary for every tile is never planned, nor an editorial one (the 3 removed products); a fixture `legStops` row appears on its move day and never on an airport day; the Ella train adds `"train: tickets to confirm"`; every Relaxed full day has ≥ 60 free minutes; same input twice → same schedule.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): day scheduler fills days by interest and pace`.

### Task 7: Build, check and repair

**Files:**
- Create: `app/src/lib/kotiya/repair/repair.ts`, `app/src/lib/kotiya/repair/repair.test.ts`

**Interfaces:**
- Consumes: Tasks 4–6, `validate`, `guestOf`, `itineraryId`, versions. `buildItinerary` tries the splits of Task 5 in order and keeps the first that passes `validate` (after repair).
- Produces: `buildItinerary(r: Route, p: Profile, k: Knowledge): { itinerary: Itinerary; extras: Record<string, string[]> } | null` (name and plain line from the skeleton; `source: { kind: "built", skeleton }`; `provisional` from the schedule, plus `"month: unknown"` when `p.month` is null, S06-06, S10-10); `repair(it: Itinerary, r: Route, p: Profile, k: Knowledge): Itinerary | null`.
- Repair order, at most 5 rounds (S10-07, S10-08): (1) `dayLimit` → move the day's lowest-value thing to another day of the same stay, else drop it; (2) `openInMonth`, `ageLimit`, `noHardClimbs` → swap to an open `openInstead`, else drop; (3) `stopNights`, `beachStay` → split the nights again with that base's max lowered by one; (4) `airportDays` → rebuild with the airport night that rule asks for; (5) anything else, or a repair that would drop a must-do → `null` (S10-09: a must-do is never dropped silently). A `null` route is skipped by the caller.

- [ ] **Step 1: Write failing tests**: a built 12-night trip passes `validate` with `[]`; a hand-made itinerary with an 11-hour day is repaired to `[]` with the same stays; one with a closed thing gets its alternative; one that only works by dropping a must-do returns `null`; the repaired trip's `id` changes and its versions are set.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): build itineraries, check them and repair in bounded steps`.

### Task 8: Rank and the 3 roles

**Files:**
- Create: `app/src/lib/kotiya/rank/score.ts`, `app/src/lib/kotiya/rank/pick.ts`, `app/src/lib/kotiya/rank/rank.test.ts`

**Interfaces:**
- Produces: `Score = { total: number; parts: { interest: number; season: number; efficiency: number; stay: number; diversity: number; pace: number; commercial: number } }` (each part 0–1, research §16); `scoreItinerary(it: Itinerary, r: Route, p: Profile, k: Knowledge): Score`; `Role = "best" | "slower" | "alternative"`; `pickThree(c: { it: Itinerary; route: Route; score: Score }[]): { role: Role; it: Itinerary; score: Score }[]`.
- Parts (S08-11, research §16, each 0–1): `interest` = ½ × (Σ over tiles of weight × share of that tile's best reachable value, / Σ weights) + ½ × share of days with a thing for a tile (carry-over rows 1, 3, 4, 7, 47, 48); `season` = night-weighted mean month score / 100 (S06-01; 12-month mean when month is null); `efficiency` = 1 − min(1, `backtrack` × extra route minutes over the shortest order / route minutes), − 0.1 when the base count is outside `BASES_PREFERRED` (floor 0); `stay` = mean over bases of min(1, nights / ideal nights), − `oneNightPenalty` / bases per one-night stop (Relaxed: `oneNightPenaltyRelaxed`, row 18) (floor 0); `diversity` = distinct primary tags / planned things (S07-11); `pace` = 1 − min(1, minutes over `driveCap` summed over days / (60 × days)) (S05-04); `commercial` = 0 until Phase 4. `total` = Σ weight × part, then × (1 + `romance` × share of days with a thing whose `feelings` hold `rom`) for honeymooners (row 22, as `match.ts`), × `beenBefore` when `p.been` and 3+ of Sigiriya, Kandy, Ella, Galle are bases (Q6), × 0.7 for an out-of-season route (carry-over row 9 meaning, builder).
- Roles (S01-06, S08-14, S08-15): `best` = highest total. `slower` = the best one with fewer bases than `best` and no more drive minutes. `alternative` = the best one with another skeleton, or at least half of its bases different, and `total` ≥ `otherTrips` × best. A role with no candidate is left out. Ties break by itinerary id.

- [ ] **Step 1: Write failing tests**: every part is within 0–1; a trip with more tile things scores higher; a closed-season month lowers `season`; Relaxed scores a 1-night-stop trip lower than Active does; `pickThree` returns `best` first, `slower` has fewer bases, `alternative` differs in skeleton or half the bases; 1 candidate → only `best`; same input twice → same order.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): rank trips and pick Best match, Slower pace and Alternative`.

### Task 9: Explain and `planTrips`

**Files:**
- Create: `app/src/lib/kotiya/explain/explain.ts`, `app/src/lib/kotiya/plan.ts`, `app/src/lib/kotiya/plan.test.ts`
- Modify: `app/messages/en.json` (new `Kotiya2.reason.*` keys only)

**Interfaces:**
- Also produces `CHIPS_SHOWN = ["surf", "snorkel", "birds", "train"]` and `chipsFor(it: Itinerary, p: Profile, k: Knowledge): string[]` (the shown chips not yet in the trip that have an open thing at or near one of its bases in its month; Q3). Calling `planTrips` again with `chips` added rebuilds the trip; with no trip holding the chip, the options come without it and carry the reason `Kotiya2.reason.chipMissing`.
- Produces: `Reason = { key: string; params: Record<string, string | number> }` (`key` under `Kotiya2.reason`); `Diagnostic = { stage: "routing" | "nights" | "schedule" | "validate" | "repair"; at: string; detail: string }`; `reasons(it: Itinerary, s: Score, p: Profile, k: Knowledge): Reason[]` (exactly 2: the strongest tile part and the season or pace part, S10-16); `PlanOption = { role: Role; itinerary: Itinerary; score: number; reasons: Reason[]; extras: Record<string, string[]> }`; `PlanResult = { status: "exact" | "provisional" | "alternatives" | "needs-assistance"; options: PlanOption[]; asked: number | null; nights: number; closest: Reason | null; conflicts: Reason[]; searchComplete: boolean; versions: { algo: string; rules: string; data: string }; trace: PlanTrace; diagnostics: Diagnostic[] }` (research §13: `exact` = every asked thing kept at the asked nights; `provisional` = exact but with items to confirm; `alternatives` = only other nights, or without a must-do or chip, with `conflicts` saying why; `needs-assistance` = no trip; `searchComplete` is false when `candidateLimit` cut the search). `PlanTrace = { inputHash: string; who: string; tiles: string[]; month: number | null; nights: number | null; routesTried: number; built: number; passed: number; ms: number }` (the fields the marketing team's events need, debate 2026-12-18; no personal data; `ms` is the only clock value and never changes a decision). `planTrips(a: Answers, k: Knowledge): PlanResult`.
- No nights (home, Dulan 2026-12-17): for each in-season skeleton, nights = Σ of the ideal nights of its required stages' best base stops, clamped to the skeleton's `nights` range and 3–35; build with that profile; the best-scoring trip of all wins and the others fill the other roles. `PlanResult.nights` reports it.
- Flow: `toProfile` → `candidateRoutes` → for each route `buildItinerary` → `validate`, `repair` when needed → keep only `validate = []` → `scoreItinerary` → `pickThree` → `reasons`. No option at the asked nights: try nights −1, +1, −2, +2 … within 3–35 until one works, then `closest` = `Kotiya2.reason.closestNights` with both numbers (S07-15). Still none: `status: "needs-assistance"` (S01-07, S08-19, S10-21). A must-do in `provisional` adds the reason `Kotiya2.reason.mustDoMissing` (S03-05).
- `en.json` keys (plain English): `tiles` ("Lots of {tile} on {days} of your days"), `season` ("{month} is a good month for these places"), `seasonPoor` ("{month} is not the best month here; we chose the best open places"), `pace` ("At most {hours} hours of driving most days"), `closestNights` ("We could not plan {asked} nights well, so this trip has {nights} nights"), `mustDoMissing` ("{thing} does not fit this trip; ask our crew"), `provisionalMonth` ("Tell us your month and we check every day again"), `chipMissing` ("{chip} does not fit this trip in {month}").

- [ ] **Step 1: Write failing tests**: 14 nights, February, couple, `beach`+`hist` → 2 or 3 options, roles in order, each `validate = []`, each with 2 reasons whose keys exist in `en.json`; `edge nights`: 3, 4, 22 and 35 nights each return options with that exact night count or a `closest` reason; `far must-do`: 5 nights with must-do `kalpitiya-dolphins` returns a trip with it or a `mustDoMissing` reason; nights null, January, `beach` → options whose nights lie inside their skeleton's range, same result twice; month null → `provisional` holds `"month: unknown"`; a 10-night January south-coast trip lists `surf` in `chipsFor`; `chips: ["surf"]` in July gives trips with a surf thing (east coast) or a `chipMissing` reason; `diving` is never in `chipsFor`; same answers twice → equal `PlanResult` except `trace.ms`; `status` is `exact` for the 14-night couple, `alternatives` when a far must-do is left out, `provisional` with month null.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(kotiya): planTrips returns up to 3 checked trips with reasons`.

### Task 10: Property test, benchmarks and speed

**Files:**
- Create: `app/src/lib/kotiya/plan.property.test.ts`, `app/src/lib/kotiya/benchmarks.test.ts`
- Modify: `research/kotiya-2/phase1-findings.md` (a "Phase 3: built trips" section), `decisions.md`

**Interfaces:**
- Consumes: `planTrips`, `validate`, `guestOf`, `toProfile`, the 31 ready trips as Kotiya 1's matcher reads them (`src/lib/match.ts`: `goodFor`, main feeling, great months), read only.

- [ ] **Step 1: Write the property test**: `fc.assert(..., { numRuns: 2000, seed: 42 })` over `who` from `WHOS`, ages fitting `who`, 0–3 tiles from the 8, month 0–11 or null, nights 3–35, pace, needs, 0–1 must-do from live things, 0–1 excluded stop. Each answer set: every option has `validate = []` (no known list), nights add up, ids unique, roles in order; each answer set has ≥ 1 option, a `closest`, or `status: "needs-assistance"`. Print the seed and answers on failure (S12-12).
- [ ] **Step 2: Write the benchmark test** (S08-16, S12-18): for each ready trip, answers from its main feeling, its nights and its first great month; `planTrips` gives ≥ 1 option for at least 95 % of them. List the misses in the test output.
- [ ] **Step 2b: Metamorphic tests** (research §21): adding a closure in the month of a planned thing removes it; adding an unrelated draft thing changes nothing; changing only `pace` never breaks a hard rule; the same tiles in another order change the weights, never validity.
- [ ] **Step 2c: Traceability**: a script writes `research/kotiya-2/traceability.md` from the registry: one row per research id H01–H18, C01–C09, S01–S06 → our rule id → test title; rooms, budget, flights and payments (H09, H13, H14, H16–H18) say "Phase 4/5".
- [ ] **Step 3: Speed** (S12-16): in the property test, time each call; the slowest standard call ≤ 2,000 ms and the slowest complex call (must-do, or 21+ nights) ≤ 5,000 ms.
- [ ] **Step 4: Run** both; sort each failure: a planner bug → fix it in the owning task's file and add a test there; a data gap → list it in `phase1-findings.md` for Dulan. Never loosen a hard rule.
- [ ] **Step 5: Run** `npm run check` and `npm run build`; `kotiya-freeze.test.ts` and `ready-trips.property.test.ts` pass unchanged.
- [ ] **Step 6: Add** a dated `decisions.md` line for the answers to Q2, Q3, Q5, Q6 and the builder numbers used. **Commit** `test(kotiya): built trips pass the checker for 2000 guests; metamorphic tests, benchmarks, speed and traceability`.

### Phase 3 close

- [ ] Final review of the whole branch (most capable model) against this plan and the spec.
- [ ] Nothing a guest sees changed except Task 0 (the 3 removed products hidden): no page, component or Kotiya 1 file; only new `Kotiya2` keys in `en.json`.
- [ ] Push; report to Dulan in simple English: what the planner does, sample trips for 3 example guests, the benchmark score, the speed, and the open data gaps. Open the pull request only when Dulan asks.
