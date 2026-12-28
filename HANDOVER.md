# Handover: MadeForSriLanka (2026-12-20)

For the next Claude session (or person). Read this first, then `AGENTS.md`, then `app/AGENTS.md`.

## 1. What this is

Dulan's private Sri Lanka tour website: private round trips with one driver-guide, sold online with real prices.
Live: https://www.madeforsrilanka.com (Vercel project `madeforsrilanka`, production branch `development`).
Code: `app/` (Next.js 16, TypeScript, Tailwind, Drizzle + Neon Postgres, Vitest).

## 2. Working with Dulan

- Simple English, short sentences, tables. Explain technical words.
- One question at a time, with a recommended answer first (AskUserQuestion).
- Never decide an open item. A small builder choice is written in `decisions.md` as "builder; **to confirm with Dulan**".
- Work as the supervisor (`.claude/skills/supervisor/`): scripts and cheap agents for bulk work, the top model for decisions and the final check. The agent that wrote a change never reviews it.
- No long runs: Dulan said "Don't need to run massive 2h test" and "split them". Use the 10 s home check and the 80–150 s sample compare, never the full baseline.

## 3. Where the truth is (higher wins)

1. `decisions.md`: every decision, dated, with who decided. A later line replaces an earlier one.
2. `website/DESIGN.md` (its navigation section is locked).
3. `app/`. Keep `website/product-truth.md` (the current state) in step.
4. `research/`, `seo/`: advice only.

Change order: `decisions.md` → `website/DESIGN.md` → `app/`.

## 4. State today

| Item | State |
| --- | --- |
| Current work | **Kotiya 2.0, WP1 (correctness)**, on branch `feat/kotiya-2-wp1`, pushed. Worktree used: `/home/user/mfsl-p3` |
| Branch vs `development` | The WP0 report (`research/kotiya-2/wp0/`), Dulan's WP0 answers, WP1-01 to WP1-16. **Pull request #126 is open** (target `development`; Dulan merges); new WP1 commits are pushed to the same branch |
| Merged earlier | PRs #121–#125: Kotiya 1 clean-up and freeze, Kotiya 2.0 phases 1–3 (the new engine in `app/src/lib/kotiya/`) |
| Live site | Still runs **Kotiya 1**. No guest page uses Kotiya 2.0 yet |
| Database | Neon. It was **over its quota** on 2026-12-19: the live `/plan` gave an error 500. Fixing it is Dulan's action (plan or quota), not ours. The live database is never re-seeded |
| Tests | `npm run check` passes (WP1-16 review; run in parts: lint and types; `src/lib/kotiya`, 37 files, 692 tests; the rest, 85 files, 1,185 tests); `npm run build` passes; benchmarks 31/31 for the right reason, 31/31 keep the must-do |
| Speed | Kotiya 2.0 on the 766-answer test grid (WP1-16 review): half the plans under about 335 ms, slowest about 2.0 s (35-night trips, no must-do; the same answers take 1.6–1.7 s at both 1d77886 and now when timed alone, so machine load, not the change); target under 2 s, close at 35 nights |
| Booking | Closed on the live site until `BOOKING_OPEN=1`. PayHere in test mode |
| Trips | 31+ live trips. Hotels, prices, tickets, treatments are **samples** |

## 5. Kotiya 2.0 (the work in progress)

Kotiya 1 (`app/src/lib/match.ts`, `planner.ts`, `kotiya-rules.ts`) is **live and frozen**; its guard is `app/src/lib/kotiya-freeze.test.ts`. Do not change it.
Kotiya was **unfrozen on 2026-12-16** only for the Kotiya 2.0 rebuild in `app/src/lib/kotiya/`. **No AI in Kotiya** (Dulan 2026-12-15).

**The engine:** answers → `profile/` → `routing/` → `nights/` → `schedule/days.ts` (+ `timeline.ts`, `slot-day.ts`) → `validate/rules.ts` (the independent checker, hard rules) → `repair/repair.ts` → `rank/` → `explain/`. Entry: `planTrips(answers, k)` in `plan.ts`; knowledge: `loadKnowledge(await getDb())`. Versions in `version.ts` (rules 2.23.0, algorithm 2.21.0); the rule registry hash is pinned in `rules/registry.test.ts` (update both when a rule changes).

**The plan:** `research/kotiya-2/wp0/` (README = progress table; `05-plan.md` §4 = the WP1–WP7 backlog; `07-defects.md` = the audit faults A01–A16, N1–N3, T1, T7; `evidence/` = tests that reproduce them).

**WP1 progress:**

| Item | State | What |
| --- | --- | --- |
| WP1-01 | Done | Bad guest answers are refused (A06) |
| WP1-02 | Done | Each day is judged by its own date (A01) |
| WP1-03 | Done by decision | No season data = always open, full score (Dulan 2026-12-19). Research draft for 68 things in `research/kotiya-2/season-68/` (not in the database; Dulan must approve) |
| WP1-04 | Done | Every day keeps a time line: real slots, fixed times kept, nothing at the stop before arriving; checker rule `timeline` (A02). 37 Kotiya 1 travel-day clashes are listed in `validate/known-violations.json` |
| WP1-05 | Done | Must-do swaps and unkept asks are typed records (`substitutions`, `unresolved` in `types.ts`); free text never satisfies the checker; extras only where a day can take them (A04, A13) |
| WP1-06 | Done | One work budget (`SOFT.workBudget` 2,000) across all searches, an optional time limit, `searchComplete` with `truncation` reasons (A05, A07) |
| WP1-07 | Done | Independent validator: the checker counts days and roads itself (`validate/count.ts`, never `day-load.ts` or `schedule/load.ts`); 11 shape rules (N+1 days, day numbers, days follow stays, continuity, no thing twice, free day, departure day, known hotel, month 0–11, unknown road = fault, true drive minutes) (A10, N5) |
| WP1-08 | Done | Train day: `driveMin` is the road actually driven (to the station), `trainMin` the train; pace scores the road, Slower pace compares road + train; the `driveMinTrue` exception is gone, new rule `trainMinTrue` (A08). 16 of 756 grid answers change options |
| WP1-09 | Done | Route-family fallback: when no route of a family (in season, in season stretched, out of season, out of season stretched) passes the checker, the search goes on to the next family at the asked nights, until a checked trip or the work budget ends (A09). 0 of 766 grid answers change |
| WP1-10 | Done | Corruption suite (`validate/corrupt/`): 10 saved base trips, 172 named breaks, each refused with its rule id; every hard rule has a case (a new rule needs one); a rule switched off fails at least one case. Gap fixed: a thing marked as free time passed every rule (`freeDayFree`, rules 2.12.0). Known limits (taken as given, or no rule yet) listed in `cases.ts` `LIMITS` (R12.04, A14) |
| WP1-11 | Done | Beach limit: the 6-night beach limit is a Kotiya 2.0 rule value (`SOFT.beachStay`), in the registry hash; Kotiya 1's run-time `RULES.beachStay` no longer moves Kotiya 2.0; a test keeps the two equal (Q01.5, rules 2.13.0). 0 of 766 grid answers change |
| WP1-12 | Done | Tourism correctness (panel F-16 to F-19, N9): every picked tile is served (its kind of stop and a planned thing with it as main tag; Beaches: the stop) or has a typed reason (`tile`: noStop, noneNear, noFit), checked by the new rule `tileServed`; a tile Best match does not serve is a conflict (`tileNoStop`, `tileNoneNear`, `tileNoFit`) and the status is "alternatives", not "exact"; the reason line counts only things whose main tag is the tile ("{days} of your days have something for {tile}"); the season line says when the route type is out of season (`seasonRoute`); names and plain lines say "safari", "leopards", "elephants", "wildlife", "rainforest", "Wilpattu" or "lagoon" only with a planned thing that does it (a safari needs a park drive, `SAFARI_THINGS`; 0 of 1,864 grid options promise something not planned; 354 before); a picked tile with nothing planned gets no try beyond the guest's pace (Dulan 2026-12-27, "Keep Relaxed limits") (rules 2.14.1, algorithm 2.7.2). Grid: 0 of 766 answers change a trip, 63 change status, 68 get a tile line |
| WP1-13 | Done | Short trips go to the guest's interests (N1, A14; Dulan 2026-12-27 "Always, few stops"): a short trip of 3–6 nights (`SOFT.shortTripMax`) of a guest with tiles has 1–2 stops in the areas of the tiles (`interestAreas`: stops with a thing for a tile near them; Beaches: beach stops; or an asked stop), in every search; it counts only when it plans a thing for the first tile while some trip does; no tile: 3–4 nights near the airport as before; a 5–6 night short route is "Island Days, Your Way". Benchmarks pass only for the right reason (asked nights, first-tile stop, tiles, status, own oracle; a must-do run, 95 % kept): 31/31 and 31/31. Grid: 114 of 766 answers change (all 3–6 nights with tiles), 25 gain the first-tile stop, 0 change nights, 4 worse by the independent check; median plan 223 → 303 ms. Review 2 (Dulan 2026-12-27, "Park only if activity"): a trip of up to 6 nights that plans nothing for the first tile comes last, after the honest trips without the stop; Relaxed guests get no park without an activity that fits their pace; review 3: in a short route a far stop the guest did not ask for (more than 180 min from the airport) must plan a thing for one of the tiles, else the trip is thin (no more airport > Polonnaruwa with nothing planned > Bentota for Beaches); review 4: a 1-night stopover that breaks a long drive (Kandy on the way to Nuwara Eliya) is not idle, and a thin trip is shown only when nothing else is left; review 5: a stopover must be on the way (at most `stopoverDetour` 90 min longer than straight) (rules 2.16.0, algorithm 2.10.3) |
| WP1-14 | Done | An asked stop keeps the asked nights (N2, T2; Dulan 2026-12-19 "Offer a longer option"): when asked stops do not fit, Best match keeps the asked nights and leaves out only the stops that block (the smallest sets), each with a typed record (`include`: `needsNights` when the longer trip has it, else `noTripFits`) and a line from Best match's own stays (`includeNeedsNights` or `includeMissing`; a stop in the trip is never called missing); status "alternatives". The Alternative becomes the trip with every asked stop at the fewest extra nights, at most `SOFT.askedStopFactor` (2) × the asked nights (builder, to confirm), with `PlanOption.longer` (`longerForStop`). No longer trip within the cap: only the line. Nothing found at the asked nights even without the stops: the nights near them, as before. Include grid (80): Best match at the asked nights 16 → 80, longer options +1 to +7 nights (20); 766 grid: 3 answers change (asked stops only), 0 nights changes for asked nights, 0 checker failures (rules 2.17.0, algorithm 2.11.0). Review (Dulan 2026-12-28, "First interest wins" and "Up to 2 × nights"): Best match keeps the first interest; each asked stop is tried alone, then the most that fit together, then the trip without them; the Alternative keeps the most asked stops (`keeps`, `keepsAskedStops`) unless the longer trip has more; the longer trip looks only for stops that can stay; each asked-stop search uses at most a quarter of the work left and says when cut. Many-stops grid (3–12 stops × 3/7 N × 2 tiles): needs-assistance 10 → 0, max 2.9 → 1.3 s. N10 (Trincomalee needs 16 nights) is an owner question (Dulan 2026-12-28: after WP1) (rules 2.17.1, algorithm 2.12.0). Review 2 (Dulan 2026-12-28, "Drop Slower pace"; "First interest wins"): the options are Best match, the trip with the most asked stops at the same nights (`keeps`), then the longer trip (`longer`); Slower pace only when a place is free; among trips that keep the first interest, Best match has the most asked stops; the search starts as in WP1-14 (every asked stop but one, each in turn) and tries stops alone only when needed; "needs more nights" only for a stop that does not fit alone at the asked nights (else `includeOtherTrip`); names "A, B and C". Grids: 0 false asked-stop lines (766, include 80, many 40, reviewer grids 384 and 628), 0 searches cut for their share, 0 checker failures (algorithm 2.13.0). Review 3: the longer trip is Best match's trip plus the asked stops it lacks (it keeps Best match's asked stops and the first interest; it lets one go only when none fits within the cap, the first interest last, and then says so with `longerForStopNoFirst`); a stop another shown option has gets the record `otherOption` (9 N Tea: the longer trip has Arugam Bay, Ella and Yala, was Arugam Bay alone). 21 grid answers keep fewer of Best match's stops; a separate search confirms no trip within the cap has them all (rules 2.18.0, algorithm 2.14.0) |
| WP1-15 | Done | A long activity counts its road (N3; builder, to confirm with Dulan): in Kotiya 2.0 every activity counts its road there and back from the night's stop (on a moving day its detour), a label of 6 h or more too (Kotiya 1 counted it as "road included", 0 driving); the road is driving for the 6 h limit and the pace; only the Ella train and Yala keep their own counts (`schedule/load.ts` `thingLoad`; the checker on its own in `validate/count.ts`, rule `dayLimit`). A day that no longer fits loses the activity, with a typed reason for a must-do (`noFit`). Delft, Jaffna and the Knuckles trek can no longer be a day trip from any stop. Kotiya 1 (`lib/trips/day-load.ts`) unchanged. Review: 4 day trips whose label already includes the road from the pickup town (gem mines, Mannar, Knuckles, waterfalls by 4×4) are marked `road_included` (migration 0068) and count their label alone, interim until Dulan gives their times; grid: 0 of 766 answers change against 20f859d (rules 2.19.1, algorithm 2.15.1). Add-on (Dulan 2026-12-28, "Skip such stops"): a trip with a stop where nothing for the guest's feelings fits their pace comes after the trips without one; 35 of 766 answers change (all Relaxed), 10 show fewer options (algorithm 2.16.0). Review 1 (Dulan 2026-12-28, "Only for beach guests"): any stop where the trip plans nothing for the feelings counts, also one with nothing for them near; a beach stop is allowed for beach guests only; such a trip gives way only to a trip without one that serves at least as much (the same asked stops, tiles, must-dos and chips; no open item when it has none), and Best match never serves less than before. Reviewer grid (1,680 answers) against a10e34f: empty interest stops in all options 2,802 → 1,710 (not at a beach 1,462 → 582), 0 nights changes, 0 checker failures, 0 status worse (21 better), 305 answers show fewer options (295 of them lost only trips with an empty stop). 766 grid: 327 answers change, 15 go from exact to provisional, 34 Best matches plan fewer first-tile things (mostly Tea: Kandy–Ella–Ahangama gives way to Sinharaja–Ella–Bentota; Dulan kept "beach guests only") (algorithm 2.16.1). Review 2: the must-dos and chips are compared by name, so a trip that keeps a must-do never gives way to one that does not; 1,680 probe 0 changes, 766 grid 1 change (a 3-night trip now keeps the train chip) (algorithm 2.16.2) |
| WP1-16 | Done | Must-do and first choice (T1, T7; Dulan 2026-12-19, "Show both as options", "Plan it"): the must-dos come before the first choice (`plan.ts` `mustFirst`), so Best match keeps the must-do; when Best match lacks the first choice, another option keeps it (`keeps: keepsFirstChoice`, "This trip has more for {tile}, your first choice, but it has no room for {things}") and Best match says `firstTileOtherTrip`; a shown trip without a first-tile stop while another shown trip has one carries `firstTile otherOption` (was "no trip … fits"); with asked places that do not all fit too: Best match, the first-choice trip, the longer trip, never more than 3 (Dulan 2026-12-28, "Drop 'most places'"). A named Ayurveda must-do is planned without the Ayurveda tile (`schedule/days.ts` `suitable`); the checker refuses "only with the Ayurveda tile" for it. Builder choices 1–5 to confirm (decisions.md). Must-do grid (639): must-dos in Best match 284 → 383 of 648, first choice in some option 468 → 468, Ayurveda must-do without the tile 0 → 88 of 96; 766 grid: 0 changes; 0 nights changes, 0 checker failures. New W16 (no feelings, 5 N: the must-do stop is never searched) and W17 (Wilpattu safari from Anuradhapura) for WP2 (rules 2.20.0, algorithm 2.17.0). **Review round 1 (algorithm 2.18.0; Dulan 2026-12-28, "Must-do wins"):** Best match keeps the must-do with as many asked places as fit, the others go to the longer trip with a line (`includeOtherTripMust`); the first-choice trip is searched again at Best match's nights without needing a must-do stop ("show both" in 37 of 57 probe clashes, was 15; the 20 left are Tea at 3 nights, where no Tea trip fits even without the must-do); the longer trip keeps Best match's must-dos or says what it lacks (`longerForStopNoMust`, `longerForStopNoMustFirst`, `longerForStopNoFirst`); Best match's line agrees with its record (`firstTileOtherOption`); a plan-level check for `firstTile otherOption` (`plan.property.test.ts`) and a corruption limit case. Reviewer probe (504): asked places beating the must-do 15 → 0, false lines 3 → 0; must-do grid: must-dos in Best match 383 → 392, first choice in some option 468 → 511; 766 grid: 0 changes. 0 nights changes, 0 checker failures, never more than 3 options |
| Audit G | Done | A final check over every shipped option, as it ships (independent audit of a10e34f, 2026-12-28; builder, to confirm with Dulan): `plan.ts` `finalGate` runs `validate/result.ts` `validateResult` after the last change to the options: every hard rule with the final records, the guest's full answers, at each option's own nights, plus 5 result rules for the records that point at other options (`needsNightsLonger`, `includeOtherOption`, `includeNoTripFits`, `firstTileOtherOption`, `firstTileNoTripFits`; in the registry, `REGISTRY.result`). A failing option is dropped (the others are checked again); a failing Best match shows no option ("needs-assistance"). `plan.property.test.ts` now calls the result check. 766 grid, must-do grid (639) and reviewer probe (504) against 682ea81: 0 options dropped, 0 changes, 0 checker failures. The id still stays the same when records are added (audit H, WP2) (rules 2.21.0, algorithm 2.19.0) |
| Audit A | Approved | Status "exact" when any option at the asked nights has no open item, even when Best match is provisional (Dulan 2026-12-28, "Any option is enough"); pinned by `regression/audit-a-status.test.ts` |
| Audit B | Done (one trip's part) | The checker proves "does not fit" from the trip's own days (`validate/rules.ts` `fitsSomeDay`, its own counts): a must-do or chip noFit is refused when a day takes the thing within the hard limits, a tile noFit when a tile thing fits a day at the guest's pace (`Guest.pace`). Necessary condition only (things on the road between stops not proved). "No trip fits" with one option shown needs search evidence (WP2-05). Review M1: after a drop, another option's "another option has it" is said again (`plan.ts` `repoint`), so Best match is not dropped for it; M4 checked (rules 2.22.0, algorithm 2.20.0). Review round 1: the proof reads a day as the scheduler does (a thing listed at the night's stop is done there on a moving day; Relaxed free hour only on a full day; open or closed per day); after a drop, `firstTileNotThisTrip` in place of "no trip … fits" (rules 2.22.1, algorithm 2.20.1). M2, M3 in `07-defects.md` §7 |
| Audit C | Done | A cut search is never shown as "no trip fits" (Dulan 2026-12-28, "Search longer", "Up to 5 seconds"): "no trip fits" only with proof (the stop tried alone in a search that was not cut); a stop a checked trip has says "does not fit in this trip with your other answers" (`notWithOthers`); a stop the search did not get to says "We did not get to check a night in {stop}; ask our crew" (`notChecked`); `PlanResult.evidence` carries the proof and `validate/result.ts` tests every such line against it. The work budget counts what the plan costs (`work.ts`; route searches, routes built × nights × tiles, scheduler tries, nights checked; 1 unit ≈ 1 ms, builder, to confirm with Dulan), and a cut search goes on to `workBudget` × `workLonger` (2,000 × 2 units, about 4 s). Grids: 0 options, status or nights changed; the slow family case 6.2 s → 4.2 s; `regression/audit-c-cut-search.test.ts` |
| **Next** | | **Audit fixes D–E** (decision of 2026-12-28: "Plan Yala on an open day"; the rest of F, and H, I go to WP2; see `07-defects.md` §7), then WP2 |

**Owner answers that WP1 follows** (decisions.md 2026-12-19): Q5 must-do vs first choice → show both (Best match keeps the must-do, another option keeps the first choice; done in WP1-16). Q6 asked stop does not fit → Best match keeps the nights without the stop, another option adds the nights (WP1-14). Q7 an Ayurveda treatment named as a must-do is planned even without the Ayurveda tile (done in WP1-16).

**How each WP1 item was done (keep the same way):**
1. Read the item in `05-plan.md` and its fault in `07-defects.md` + `evidence/`.
2. Fix in the engine; add a regression test in `app/src/lib/kotiya/regression/` that fails without the fix (check this by switching the fix off once).
3. If a rule changes: bump `version.ts`, update the pinned hash, write a dated line in `decisions.md` (a builder choice says "**to confirm with Dulan**").
4. `npm run check`, `npm run build`, benchmarks (`npx vitest run src/lib/kotiya/benchmarks.test.ts --silent=false`), then a fresh **code-reviewer** agent (Sonnet). Say in the report that it is an AI review, not a human one.
5. Update the progress line in `research/kotiya-2/wp0/README.md`; one commit `fix(kotiya): … (WP1-nn)`; push to `feat/kotiya-2-wp1`.
6. Report to Dulan in simple English (table), then ask whether to start the next item.

Note: `npm run check` can show one timing failure ("14 nights … < 2000 ms") when the machine is busy. Run `plan.test.ts` alone; it passes.

## 6. Open items for Dulan

| Item | Note |
| --- | --- |
| Builder lines to confirm | decisions.md 2026-12-19 (WP1-01 input checks) and 2026-12-20 (WP1-04 time line; WP1-05: "does not fit" taken as given, the free day keeps no extra). Also: stops with no season data = always open (same rule as things). WP1-16 (2026-12-28): 5 builder choices (most must-dos; chips after the first choice; same nights; "another option has it"; a stand-in treatment still needs the tile). Audit G (2026-12-28): a shipped option that fails the final check is dropped; a failing Best match shows no option. Audit B: noFit proved on the trip's days (a minimum check) |
| Season draft for 68 things | `research/kotiya-2/season-68/`: approve before it goes into the database; a possible Wasgamuwa closure 1 Sep–15 Oct is to check |
| Pull request for `feat/kotiya-2-wp1` | Only when Dulan says yes |
| Neon quota | The live `/plan` page fails until the database is back |
| Times at the place for 4 day trips | Dulan 2026-12-28: "I will give the times". Ratnapura gem mines (6 h from Colombo), Mannar (6 h from Anuradhapura), Knuckles trek (8 h from Kandy), waterfalls by 4×4 (7 h, south coast): their labels include the road, so they are marked `experiences.road_included` (migration 0068) as an interim. When the times come: **one** migration sets `minutes` and clears `road_included` for the 4 together (never one without the other; reviewer, 2026-12-28), and the seed the same |
| N10: east coast in short trips | How many stops a short trip may have, so it can reach the east coast (Arugam Bay at about 7 nights; today it needs 10, Trincomalee 16). Dulan 2026-12-28: after WP1 ("okay, look at it after WP1"). No code change yet |
| Later owner questions | Q1 rollout (before WP7), Q3 season source (WP3), Q4 meaning of "Slower pace" (WP5); `05-plan.md` §14 has the recommended answers |
| Operator data | Yala's September closure dates; Minneriya or Kaudulla by month; Arugam Bay surf safety; teen age limits for surf and the Ella zipline; Negombo hotels for Soft Landing |
| Real hotels, prices, tickets, treatments, costs | Owner. Each is a data change (a migration that also fills existing rows) |
| German pages | Later (`messages/de.json`) |

## 7. Checks before every commit (in `app/`)

```bash
npm run check
```

```bash
npm run build
```

Then look at changed pages at 320, 390 and 1280 px: no sideways scroll, no page errors. Text at least 14 px (reading text 16 px), buttons at least 44 px tall.

## 8. Gotchas

- Never commit secrets, `.env` files or customer documents. Never ask for secrets in chat.
- Never force-push or rewrite pushed history. Never use bare `git stash` (the stash is shared with other worktrees).
- GitHub: use `gh api` (REST) only. `gh pr` and GraphQL are refused here.
- A migration's journal entry: `TZ=UTC DATABASE_URL=postgres://x@localhost/x npx drizzle-kit generate --custom --name X`. Every statement must be guarded, so it is safe on a fresh database and safe to run twice.
- Stop only the processes you started. To stop the local server, kill `next-server` by its process id after checking that its folder is `app/`.
- Scratch tests go in `app/src/zz-scratch/` and are deleted, never committed.
- Commit format: `type(scope): summary`, with "Decided by Dulan, <date> (decisions.md)" in the body.
- To update `development` locally: `git fetch origin +refs/heads/development:refs/remotes/origin/development`.
- Kotiya 2.0 scratch tests (e.g. checking all ready trips) go in `app/src/zz-scratch/` and are moved out before a commit.
