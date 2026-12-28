# Kotiya 2.0 — WP0: repository reconciliation (2026-12-19)

WP0 of the Kotiya 2.0 intelligence work. Research and plan only: **no production code was changed**.
Input pack (not copied, not changed): branch `docs/kotiya-2-intelligence-handover`, folder `research/kotiya-2/intelligence-handover/` (master spec of 207 requirements, Stage 01–04 decisions (39), Stage 05–17 decisions (130), the historical audit, the experience register, the handover README).

## Files

| # | File | Deliverable (WP0 brief §15) |
|---|---|---|
| — | `README.md` (this) | 1 Executive assessment; progress register |
| 02 | `02-architecture.md` | 2 Architecture map; 5 target architecture; 6 retain/extend/refactor/replace; 7 data and contract evolution; 11 performance (measured) |
| 03 | `03-trace-207.csv`, `03-trace-207-summary.md` | 3 Traceability: the 207 original requirements |
| 04 | `04-trace-169.csv`, `04-trace-169-summary.md` | 3 Traceability: the 169 enhancement decisions; conflicts; owner-approval items |
| 05 | `05-plan.md` | 8 Testing strategy; 9 backlog; 10 dependencies; 11 performance method; 12 migration and rollback; 13 risks; 14 owner questions; 15 definition of done |
| 06 | `06-tourism-panel.md`, `06-panel-outputs.md` | Tourism, driver-guide, hotel and guest review of 24 real planner outputs (**AI reviewers, not human experts**) |
| 07 | `07-defects.md`, `evidence/` | 4 Confirmed defect and gap register, with the reproduction tests |

## Who did what (and what it is worth)

| Work | Doer | Evidence level |
|---|---|---|
| Baseline tests, checks of every agent claim used here | supervisor (top model) | ran the code |
| Architecture review, timings | top-model agent | read the code, ran timing tests |
| Audit reproduction A01–A16 + new defects | top-model agent | failing tests in `evidence/` |
| Trace of the 207 and the 169 | two Sonnet agents | read code and tests; their own judgement for duplicates, WP and dependencies |
| Tourism panel | Sonnet agent playing 4 specialists | **AI opinion**, not verified human expert review; facts it was unsure of are marked "unverified" |

No human tourism expert or driver-guide reviewed this. That review is still needed (decisions.md 2026-12-17 point 10: real people score samples after launch).

## 1. Executive assessment

**Where the code is.**
- The newest Kotiya 2.0 engine is **PR #125** ("Phase 3: the new trip planner", head `71255d1`, 47 commits, open, not merged). `development` has Phases 1–2 (contracts, knowledge tables, 24 stops, seasons, skeletons, the first checker).
- **No guest page uses Kotiya 2.0.** The live site still runs Kotiya 1 in the browser.
- Kotiya was **unfrozen** for this rebuild on 2026-12-16. Dulan's later decisions (2026-12-16 to 12-19) stay in force over both specification packs.

**Baseline [V].** On `71255d1`: lint ✓, types ✓, **102 test files, 1,409 tests passed**, 4 min 17 s (4 vCPU container). Note: a stale local `node_modules` first hid `fast-check`; the repo declares it correctly.

**What is good.**
- A clean module layout already exists: profile → routing (beam search) → nights → day scheduler → validator → repair → rank → explain, with a rule registry and research ids.
- Region-level season fit is sound; honest "no fit" messages exist for some conflicts.
- Speed today meets the 2 s standard target on the 31 benchmarks (p95 766 ms).
- Migrations are additive; held quotes and bookings are protected by design.

**What is not good enough yet.**
- **Correctness.** Several historical audit faults are still present (exact list and counts in `07-defects.md`): one month for the whole trip; unknown season scores as perfect (`rank/score.ts:102`); free-text swaps accepted as kept must-dos; no global time budget; dawn items placed after long drives; a start date like `2027-13-15` accepted as month 12.
- **Independence.** The validator uses the same day-counting helpers as the builder, so a shared bug passes both.
- **Tourism quality (AI panel).** A beach-only couple in June gets no beach; an Ayurveda guest gets 1 treatment in 14 nights; a second tile can vanish while the status says "exact"; the 3 options are often the same trip.
- **Not built yet.** Hotels and rooms (stage 09), commercial and pricing (stage 10, the score's commercial part is always 0), resilience (14), learning (15); snapshots and replay (tables exist, nothing writes them).

**Traceability in numbers.**

| Register | Verified | Built, no test | Partial | Missing | Wrong | Conflict |
|---|---|---|---|---|---|---|
| 207 original | 60 | 5 | 70 | 63 | 1 | 8 |
| 169 enhancement | 0* | 0 | 113 | 41 | 5 | 10 |

\* The 169 agent ran no tests, so it marked nothing Verified. The baseline run passed every named test; rows will be upgraded when WP1 re-checks them. 150 of the 169 restate one of the 207, so they are built once.

**Defects [V].** Re-tested on `71255d1` with failing tests (`07-defects.md`, tests in `evidence/`): of the 16 historical findings, **12 confirmed**, 1 partial (A05), 2 not reproduced (A09, A15), 1 by design (A03, Dulan 2026-12-19). Extra targets: 6 confirmed, 2 need an owner ruling, 3 not reproduced. New: **5 confirmed** (e.g. N1 "history first" 5 nights gets a beach trip; N2 an asked stop turns 3 nights into 16; N3 a 540-minute Delft trip planned as one day), 1 needs data. No Critical; 8 High. Determinism and 3/35-night and year-end trips passed. The supervisor re-ran A01, A02 and A04: all 6 tests fail as reported.

**Recommendation.** Do not rewrite. Finish PR #125 as the base, then run WP1 (correctness, 16 items in `05-plan.md` §4) before any new intelligence. Ask Dulan 5 questions first (`05-plan.md` §7); 3 more wait for WP3, WP5 and WP7.

## Progress register

| Date | Step | State | Next |
|---|---|---|---|
| 2026-12-19 | WP0 reconciliation | **approved by Dulan** (decisions.md 2026-12-19, WP0 questions 1–5) | — |
| 2026-12-19 | WP1 correctness | started on `feat/kotiya-2-wp1` (from PR #125 + WP0). **WP1-01 input checks done** (16 of 17 A06 cases refused; the 17th, start date vs month, is by design). **WP1-02 date every day done** (A01: day builder, checker and season score use each day's own month; known limit: the candidate list and the "closed in …" wording still use the arrival month, so a thing closed on arrival but open later is not offered; follow-up) | WP1-03 done by decision (no season data = always open, full score; Dulan 2026-12-19); season-month research draft in `research/kotiya-2/season-68/`. **WP1-04 time line done** (A02: real slots, fixed times kept, nothing at the stop before arriving, checker rule `timeline`, repair keeps it; 37 Kotiya 1 clashes listed as known faults). **WP1-05 typed commitments done** (A04: must-do swaps and unkept asks are typed records, free text never counts; A13: extras only where a day can take them). **WP1-06 work budget done** (A05: one budget of 2,000 work units, optional time limit; A07: searchComplete with reasons). **WP1-07 independent validator done** (A10, N5: the checker counts days and roads on its own, `validate/count.ts`, no builder helpers; 11 new hard rules for the trip's shape; all 12 A10 cases fail with their own rule id; an unknown road is a fault, never 0; train-day drive minutes keep a named exception until WP1-08; no trip changes). **WP1-08 train day done** (A08: on the day into Ella with the train, `driveMin` is the road actually driven, to the station, and `trainMin` the train; pace scores the road, Slower pace compares road + train; the checker's train-day exception is gone, new rule `trainMinTrue`; 16 of 756 grid answers change options). **WP1-09 route fallback done** (A09: when no route of a route family passes the checker, the search goes on to the next family at the asked nights, until a checked trip or the work budget ends; regression with a changed copy of the data; 0 of 766 grid answers change). **WP1-10 corruption suite done** (R12.04, A14: `app/src/lib/kotiya/validate/corrupt/`: 10 saved base trips (9 planner answers + the ready trip The Classic) and 172 named breaks, each refused with its rule id; every one of the 32 hard rules has a case; switching any rule off fails at least one case; one checker gap fixed: a thing marked as free time passed every rule, now `freeDayFree` refuses it (rules 2.12.0); 10 known limits listed in `cases.ts`). **WP1-11 beach limit done** (Q01.5: the beach limit, 6 nights, is the Kotiya 2.0 registry value `SOFT.beachStay`, in the rules hash, no longer read from Kotiya 1's run-time `RULES`; a test keeps the two numbers equal; rules 2.13.0; 0 of 766 grid answers change). **WP1-12 tourism correctness done** (panel F-16 to F-19, defect N9: every picked tile is served (its kind of stop, and a planned thing with the tile as its main tag; Beaches: the stop) or the trip gives a typed reason (`tile`: noStop, noneNear, noFit) that the new checker rule `tileServed` tests; a picked tile Best match does not serve is a conflict and costs "exact"; the reason line counts only things whose main tag is the tile; the season line says when the route type is out of season (`seasonRoute`); a name or plain line says safari, leopards, elephants, wildlife, rainforest, Wilpattu or lagoon only with a planned thing that does it (a safari needs a park drive; grid options promising something not planned: 354 → 0); a picked tile gets no try beyond the guest's pace (Dulan 2026-12-27, "Keep Relaxed limits"); rules 2.14.1, algorithm 2.7.2; of 766 grid answers 0 change a trip, 63 change status (61 exact → alternatives, 2 provisional → alternatives), 68 get a tile conflict, 560 change a reason line, 271 a name or plain line). **WP1-13 short trips to the guest's interests done** (N1, A14; Dulan 2026-12-27 "Always, few stops": a short trip of 3-6 nights of a guest with tiles has 1-2 stops in the areas of the tiles, in every search, and must plan a thing for the first tile while some trip does; no tile: 3-4 nights near the airport as before; `shortTripMax` 6 in the registry; a 5-6 night short route is "Island Days, Your Way"; N1 grid of 96: 4 → 0 misses; benchmarks pass only for the right reason (nights, first-tile stop, tiles, status, own oracle; must-do run, 95 % kept): 31/31 and 31/31; rules 2.15.0, algorithm 2.9.0; of 766 grid answers 114 change (all 3-6 nights with tiles), 25 gain the first-tile stop, 32 alternatives → exact, 0 change nights, 4 worse by the independent check (Relaxed families, tea 5 N: one tea thing instead of two, less driving); median plan 223 → 303 ms; review 2, Dulan 2026-12-27 "Park only if activity": a trip of up to 6 nights with nothing planned for the first tile comes after the honest trips without the stop; algorithm 2.10.0; on the reviewer's 1,040 answers 16 → 0 lose a planned first-tile thing; N1 grid 2 of 96 (Tea hills, 3 nights) now say the hills are missing instead of a night there with nothing planned; review 3: a far interest stop in a short route must plan a thing for a tile (no Polonnaruwa with nothing planned for Beaches), algorithm 2.10.1; review 4: a 1-night stopover is not idle, thin trips last, algorithm 2.10.2; review 5: a stopover must be on the way, `stopoverDetour` 90, rules 2.16.0, algorithm 2.10.3). **WP1-14 an asked stop keeps the asked nights done** (N2, T2; Dulan 2026-12-19 "Offer a longer option"): Best match keeps the asked nights and drops only the blocking asked stops, with a typed record (`needsNights` / `noTripFits`) and a line from its own stays; the Alternative is the trip with every asked stop at the fewest extra nights, up to `askedStopFactor` 2 x the asked nights (builder, to confirm), labelled `longer`; include grid of 80: Best match at the asked nights 16 → 80; longer options +1 to +7 nights (20 answers); 766 grid: 3 answers change (all with asked stops; T2: fewer stops called missing), 0 asked-nights changes, 0 checker failures; rules 2.17.0, algorithm 2.11.0; review, Dulan 2026-12-28 "First interest wins" and "Up to 2 × nights": Best match keeps the first interest, the Alternative the most asked stops, the asked-stop searches stay in the work budget (12 asked stops: a trip, not needs-assistance), the longer trip ignores stops that cannot stay; new N10 (Trincomalee needs 16 nights) for Dulan; rules 2.17.1, algorithm 2.12.0; review 2, Dulan 2026-12-28 "Drop Slower pace": Best match, the trip with the most asked stops, then the longer trip; "needs more nights" only for a stop that does not fit alone; 0 false asked-stop lines on the grids; algorithm 2.13.0; review 3: the longer trip keeps what Best match keeps and the first interest, plus the missing stops; new reason otherOption; rules 2.18.0, algorithm 2.14.0). **WP1-15 a long activity counts its road done** (N3; builder, to confirm with Dulan): every activity counts its road there and back, a label of 6 h or more too (was "road included", 0 driving); the checker counts it on its own (`dayLimit`); Delft from Anuradhapura is never planned (must-do `noFit`); review: 4 day trips whose label already includes the road (gem mines, Mannar, Knuckles, waterfalls by 4×4) are marked `road_included` and add no road, interim until Dulan gives their times; 766 grid: 0 answers change against 20f859d, 0 checker failures; rules 2.19.1, algorithm 2.15.1; add-on, Dulan 2026-12-28 "Skip such stops": no stop whose activities for the feelings do not fit the pace while another trip is left (35 Relaxed answers change, 10 show fewer options); algorithm 2.16.0; review 1, Dulan 2026-12-28 "Only for beach guests": any stop with nothing planned for the feelings counts, a beach stop is allowed for beach guests only, and Best match never serves less (1,680-answer grid: empty interest stops 2,802 → 1,710, 0 nights changes, 0 checker failures); algorithm 2.16.1; review 2: must-dos and chips compared by name, algorithm 2.16.2 | WP1-16 T1/T7 (must-do vs first choice; an Ayurveda must-do) |
| — | WP2–WP7 | not started | see `05-plan.md` §3 |

Open state to remember across sessions:
- Scratch reproduction tests live in `evidence/`; they move into `app/src/lib/kotiya/regression/` as the first step of each WP1 fix.
- `app/AGENTS.md` still calls Kotiya "FROZEN"; decisions.md line of 2026-12-16 unfroze it. Fix that line in the first WP1 pull request.
