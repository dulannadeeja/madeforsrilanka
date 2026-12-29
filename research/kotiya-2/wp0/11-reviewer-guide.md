# Kotiya 2.0: guide for a human code reviewer

**Draft, written by an AI; to be checked by a person.**

Written 2026-12-29 from the working tree on the Phase B branch (`feat/kotiya-2-quality` in `HANDOVER.md`; last commit seen `f6f63d9`). Code is still changing there (Phase B item 6b), so line numbers may move. Search for the function name if a line number is wrong.

Paths that start with `kotiya/` mean `app/src/lib/kotiya/`.

Words used here:

| Word | Meaning |
| --- | --- |
| Deterministic | The same input gives the same output every time |
| Checker | Code that tests a finished trip against rules. It does not build trips |
| Hard rule | A rule a trip must pass. A score can never outweigh it (`validate/validate.ts:10`) |
| Typed record | A fixed-shape piece of data (kind, id, reason), not a sentence |
| Work unit | A counted step of the planner, about 1 millisecond on the machine used to set it |
| Golden grid | 766 saved answers with their saved results, used as a regression test |
| Digest | A short, fixed text form of one result, so two results can be compared |

## 1. What Kotiya 2.0 does

1. The guest's answers go in (who, ages, feelings, nights, month, asked places, must-dos).
2. Up to 3 trip options come out (`kotiya/rank/pick.ts:18`), or none with status `needs-assistance`.
3. An independent checker tests every option before it ships (`kotiya/planner/gate.ts`).
4. There is no AI: rules choose the trip (`decisions.md`, 2026-12-15).
5. It is deterministic, except for the optional time limit `timeoutMs` (`kotiya/plan.ts`, `PlanOptions`).

State: WP1 (the correctness work) is complete and waits for Dulan to merge PR #126. The live site still runs Kotiya 1. No guest page calls Kotiya 2.0 yet (`HANDOVER.md` §0, §4).

## 2. Map of the planner

Entry: `planTrips(answers, knowledge, options)` in `kotiya/plan.ts`. The knowledge (places, things, roads, routes) comes from `kotiya/knowledge/load.ts`.

`plan()` in `plan.ts` runs these steps in order:

| # | Step | File | What it does |
| --- | --- | --- | --- |
| 1 | `toProfile`, `refuseBadInput` | `profile/profile.ts`, `plan.ts` | Reads the answers. Bad input throws `RangeError`; it is not silently changed |
| 2 | `newAcc` | `planner/budget.ts` | Starts the counters: work, cuts, diagnostics |
| 3 | `search` | `planner/search.ts` | Builds routes, builds trips, keeps those the checker passes. Tries nearby night counts when needed |
| 4 | `policy` | `planner/policy.ts` | Sets the order of trips: must-dos, then the first feeling, then pace |
| 5 | `askedStops` | `planner/asked.ts` | If the asked places do not all fit, finds which of them do |
| 6 | `rankPool`, `pickThree` | `plan.ts`, `rank/pick.ts` | Picks the first options; the first one is Best match |
| 7 | `showBoth` | `planner/show-both.ts` | When a must-do pushes out the first feeling, finds a trip that keeps the feeling |
| 8 | `longerTrip` | `planner/longer.ts` | A longer trip that adds asked places Best match lacks (up to 2 × nights) |
| 9 | `addOptions` | `planner/options.ts` | Puts the extra options in; never more than 3 |
| 10 | `sayRecords` | `planner/records.ts` | Writes why an option lacks an asked place or the first feeling |
| 11 | `searchEvidence`, `finalGate` | `plan.ts`, `planner/gate.ts` | Checks every option again as it ships; drops the ones that fail |
| 12 | `linesAndStatus` | `planner/lines.ts` | Writes Best match's guest lines and the status |
| 13 | `linesHold` | `plan.ts` | Checks the lines and status. A fault ships no option |

Helpers: `planner/kept.ts` (what a trip keeps), `planner/must-do.ts` (most must-dos first), `planner/pace.ts` (weak or "idle" stops), `planner/words.ts` (joining names).

Below step 3, one trip is built like this (`HANDOVER.md` §5):

| Part | Folder or file |
| --- | --- |
| Routes (which places, in which order) | `routing/routes.ts` |
| Nights per place | `nights/split.ts` |
| Day plan and time slots | `schedule/days.ts`, `timeline.ts`, `slot-day.ts`, `load.ts` |
| Repair and typed records | `repair/repair.ts` |
| Score | `rank/score.ts` |
| Reason lines | `explain/explain.ts` |

## 3. The checker

### 3.1 Two levels

| Function | File | What it checks |
| --- | --- | --- |
| `validate(trip, knowledge, guest)` | `validate/validate.ts` | Every hard rule on one trip. An empty list means pass |
| `validateResult(options, …)` | `validate/result.ts` | `validate` on each option at its own nights, then the result rules |
| `resultLines(options, …)` | `validate/result.ts` | Only the result rules, after status and guest lines exist |

The guest object is `Guest` in `validate/rules.ts`. The checker reads only the trip, the knowledge and the guest (and, for results, the search evidence). It never calls the builder.

### 3.2 The final check (`planner/gate.ts`, `finalGate`)

- A failing option other than Best match is dropped. The others are checked again.
- After a drop, a record that pointed at the dropped option is written again (`repoint`).
- If Best match fails, no option is shown.
- Then `plan.ts` calls `linesHold`. If a line or the status is false, no option is shown.

### 3.3 Where each hard rule is

All 36 are in the `HARD` list, `validate/rules.ts` (starts at line 521). Each has `id`, `says`, `decided` (who decided) and `ref`. The `says` text is the best short description.

| Group | Rule ids (first line number) |
| --- | --- |
| Shape of the trip | `nightsAddUp` (523), `askedNights` (531), `knownStops` (539), `dayCount` (552), `dayNumbers` (560), `daysFollowStays` (568), `continuity` (587), `departureDayEmpty` (648), `knownHotel` (661), `monthRange` (673), `startMonth` (682) |
| Things and repeats | `oneEachDay` (598), `onceATrip` (612), `freeDayFree` (631), `plannableOnly` (1002), `variantOnce` (1013) |
| Roads and time | `roadKnown` (705), `driveMinTrue` (714), `trainMinTrue` (729), `legAllowed` (764), `dayLimit` (775), `timeline` (793), `landingAfternoon` (802), `airportDays` (986) |
| Stays | `stopNights` (737), `beachStay` (876) |
| Season and safety | `openInMonth` (818), `ageLimit` (846), `kidsOnly` (860), `noHardClimbs` (901) |
| What the guest asked | `mustDoKept` (887), `excludedStops` (915), `includedStops` (928), `firstTileStop` (936), `tileServed` (955), `chipKept` (968) |

A "tile" is a feeling the guest picks. A "chip" is a small extra wish, such as surf.

### 3.4 Result rules

All 16 are in the `RESULT` list, `validate/result.ts` (starts at line 138).

| Group | Rule ids | Question it asks |
| --- | --- | --- |
| Asked places | `needsNightsLonger`, `includeOtherOption`, `includeNoTripFits`, `includeNotChecked`, `includeNotWithOthers` | Is the reason for a missing place true? |
| First feeling | `firstTileOtherOption`, `firstTileNoTripFits`, `firstTileNotChecked`, `firstTileNotWithOthers` | Is the reason for a missing first feeling true? |
| Search evidence | `evidenceAlone`, `evidenceFits`, `evidenceCut` | Does the search's proof agree with what is shown? |
| Lines and status | `paceHours`, `mustDoLine`, `bestNights`, `exactWhole` | Are the guest lines and the status true? |

The **evidence** is a set of flags the search hands to the checker (`SearchEvidence` in `result.ts`). The checker does not run the search again. So it cross-checks the flags against the result, but it cannot prove a search was complete.

### 3.5 The registry and the pinned hash

- `rules/registry.ts` lists all hard rules, result rules and soft numbers (`rules/soft.ts`).
- A **hash** is a short fingerprint of that list. It changes when a rule's text, kind, source or value changes.
- `rules/registry.test.ts` pins it: rules version `2.29.0`, hash `bf4d4b311f43`, algorithm `2.27.0`.
- So a rule cannot change quietly. The author must raise the version in `version.ts` and update the pin.
- The hash covers the rule's **data**, not the code inside its `check` function. A change in that code does not change the hash. This follows from `registry.ts` mapping only `id, kind, says, decided, ref`. Review check code by reading it and its tests.

### 3.6 Why the checker has its own code

If the planner and the checker share one helper, one bug passes both.

| Checker's own file | What it does again | Test that compares it with the planner |
| --- | --- | --- |
| `validate/count.ts` | Day minutes, driving minutes, road lookup, the Ella train | `regression/wp1-07-validator.test.ts` |
| `validate/facts.ts` | Is a thing offered, closed in a month, fine for children; the month of a trip day | `validate/facts.test.ts` |

Limits of this independence (`HANDOVER.md` §0 item 5, `facts.ts` header):

- The checker still reads the rule values in `rules/soft.ts` and counts its work in `work.ts`, on purpose.
- It reads the same knowledge data as the planner. Wrong data passes both.
- A rule that both sides read wrongly in the same way passes the comparison. Only the rule tests can catch that.
- The checker no longer shares the planner's four helpers (Phase B step 5, `validate/facts.ts`); register Q12.1 stays Partial (`10-wp1-evidence.md` §6).

## 4. How to check a change

Run all commands inside `app/` (`app/AGENTS.md`, `package.json`).

| Command | What it does |
| --- | --- |
| `npm run check` | Lint, format check, type check, all tests (the golden grid is one of them) |
| `npm run build` | Production build |
| `npx vitest run src/lib/kotiya/golden` | Only the golden grid (5 test files) |
| `npm run grid:run -- --grid all --out-dir <folder>` | Writes digests for all 7 grids (about 8 minutes) |
| `npm run grid:diff -- before.json after.json` | Lists changed answers, grouped by cause |
| `npm run test:coverage` | Coverage with thresholds (about 10 minutes; not in `check`) |
| `KOTIYA_TIMING=1 npx vitest run --no-file-parallelism <files>` | Real speed in seconds; the file list is in `HANDOVER.md` §5 |
| `npm run test:kotiya-property` | 2,000 random guests instead of the usual 100 (about 25 minutes) |

To compare two commits, follow `app/scripts/kotiya-grids/README.md`.

`UPDATE_GOLDEN=1` rewrites the saved results. Use it only when answers change on purpose. Then the commit body must list the changed answers (`HANDOVER.md` §5).

### 4.1 What "the golden grid is the same" proves

It proves: for these 766 answers, on the test database, these fields did not change (`golden/digest.ts`): status, nights, closest nights, guest lines, truncation, search evidence, result-rule failures, and for each option its role, name, stays, days (route, drive and train minutes, thing and slot), reasons, label, records and hard-rule failures.

It does **not** prove:

| Not covered | Why |
| --- | --- |
| Other answers | The 766 grid is a sample. It has no start dates and only a few must-dos (`golden/grids.ts`, `main`). Run the other grids for those |
| Scores, extras, hotels, trip ids | These are not in the digest |
| Work counts, speed, diagnostics, versions | Left out of the digest on purpose |
| The result under a time limit | The test calls `planTrips` without `timeoutMs` |
| The live database | Tests use the sample database built in memory |
| That the trips are good | It only says they are the same as before |
| That the checker is right | The same checker produces the saved results |

### 4.2 Coverage and speed

- Coverage measured on 2026-12-29: statements 97.6 %, branches 91.7 %, functions 97.6 %, lines 99.4 %. Thresholds: 95 / 90 / 95 / 95 (`10-wp1-evidence.md` §10). Coverage says a line ran, not that a test checks it.
- Speed tests count work units, not seconds (`testing/speed.ts`). They miss code that makes each step slower. Use `KOTIYA_TIMING=1` on a quiet machine, or the manual GitHub job "kotiya timing".

## 5. Reading order (about 2 hours)

The minutes are a suggestion, not a measurement.

| Minutes | Read | Look for |
| --- | --- | --- |
| 10 | `HANDOVER.md` §0, §4, §5 | State, next steps, what is frozen |
| 10 | `10-wp1-evidence.md` intro, §6, §10 | What was proved and what was left |
| 10 | `kotiya/types.ts`, `profile/profile.ts` | The trip shape, typed records, input refusal |
| 15 | `plan.ts` | The whole flow on a few screens |
| 15 | `planner/budget.ts`, `planner/search.ts` | Work counting, cuts, route families |
| 30 | `validate/validate.ts`, `rules.ts` | `missSaid`, `fitsSomeDay`, then the `HARD` list |
| 15 | `validate/result.ts`, `planner/gate.ts` | The final check |
| 5 | `validate/count.ts`, `facts.ts` | The checker's own counting |
| 5 | `rules/registry.ts`, `registry.test.ts` | The pin |
| 5 | `validate/corrupt/cases.ts` (the `LIMITS` list) | Broken trips one trip alone cannot catch |

If time is left: `planner/asked.ts`, `longer.ts`, `policy.ts`, `pace.ts`. They hold the most choice logic.

## 6. Checklist

Kotiya 2.0 handles no money. The planner has no prices and chooses no hotel; the commercial score weight is 0 (`rank/score.ts`, `knowledge/types.ts`). Look for these instead.

### 6.1 Determinism

- [ ] No random numbers. No clock in any decision. `performance.now()` is only for `trace.ms` and `timeoutMs`.
- [ ] Every sort has a tie-break (usually by id). Object key order is not relied on by accident.
- [ ] A shared value is not changed by one plan and read by the next. `work.ts` has one active meter; it relies on one plan at a time per thread.

### 6.2 Work budget

- [ ] A new loop that searches or builds asks `spent(acc)` or a `cutAt` share first (`planner/budget.ts`).
- [ ] New costly work is counted (`tick` in `work.ts`, or an `Acc` counter).
- [ ] A cut or trimmed search never leads to "no trip fits". It must lead to `notChecked` (`search.ts`, `asked.ts`, `records.ts`).
- [ ] The budget is 2,000 units, up to 2 × for a cut search (`rules/soft.ts`, `workBudget`, `workLonger`).
- [ ] The 5-second guest limit is the caller's job: a guest page must pass `timeoutMs: 5000` (`HANDOVER.md` §4).

### 6.3 Typed records, not free text

- [ ] A promise the trip does not keep has a record in `unresolved` or `substitutions` (`types.ts`).
- [ ] Text in `provisional` never satisfies the checker (`validate/rules.ts`, comment above `MISS`).
- [ ] A new reason is added to `MISS`, and the checker can test it, or the code says it is "taken as given".
- [ ] A guest line agrees with its record (`lines.ts`, rule `mustDoLine`). The message key exists in `messages/en.json`.
- [ ] Records and lines added after the first check still pass `finalGate`.

### 6.4 Fail-closed reads

"Fail closed" means: when a fact is missing, do the safe thing.

| Missing fact | What the code does | Where |
| --- | --- | --- |
| Is the thing offered or checked? | Not offered | `validate/facts.ts`, `offered` |
| Is it good for children? | Not safe | `validate/facts.ts`, `childFine` |
| Road between two stops | A fault, never 0 minutes | rule `roadKnown` |
| Pace not given to the checker | Uses the tightest (Relaxed) | `validate/rules.ts`, `Guest` |
| One of the database reads fails | The whole read is rolled back (one read-only snapshot) | `knowledge/load.ts` |

Two cases go the **other** way. Both are Dulan's decisions, so do not report them as bugs without asking:

- No season data means always open (2026-12-19).
- No effort level counts as easy (2026-12-29, "Treat as easy").

### 6.5 General

- [ ] A rule change: version raised, hash pin updated, dated line in `decisions.md`.
- [ ] A bug fix: a test in `kotiya/regression/` that fails without the fix.
- [ ] A refactor: golden grid unchanged, and for large moves the other grids too.
- [ ] Kotiya 1 is not touched (`app/src/lib/kotiya-freeze.test.ts`).
- [ ] The checker does not import the builder's helpers.
- [ ] Engine lines at most 120 characters; `npm run format` (builder; **to confirm with Dulan**).

## 7. Known limits and open items

All reviews of WP1 so far were by AI agents, not people (`10-wp1-evidence.md`).

### 7.1 Limits

| Limit | Where next |
| --- | --- |
| No separate budget per stage; cost model not kept up to date | WP2-03 / WP5 |
| A trip id stays the same when its records change | WP2-01, 02, 05 |
| No published, unchangeable knowledge version (today: one read-only transaction) | WP2-01 |
| Some reasons need the search to prove them (for example `noTripFits` with one option) | WP2-05 |
| Routes are valued by the arrival month; events have no dates | WP2 / WP3 |
| Tile, season and chip guest lines are not yet checked against the records | WP2-05 / WP6 |
| Speed: slowest grid answer 4.90 s; with timing on, one family case took 5.2–5.7 s on a 4-CPU container (over 5 s) | WP2-03 |
| East coast in short trips: designed, not built (`09-east-coast-design.md`) | After WP1 (WP3) |
| Most "intelligence" stages are still partial or missing; WP1 is the correctness layer only | WP2–WP6 |

Sources: `10-wp1-evidence.md` §6 and §9, `HANDOVER.md` §4–§6.

### 7.2 Builder choices, to confirm with Dulan

A "builder" choice is one the AI made while building. The full list is `08-owner-confirm.md` (31 rows) and `decisions.md`. Those that matter most to a code reviewer:

| Choice (builder; to confirm with Dulan) | Where |
| --- | --- |
| The final check over every shipped option | `planner/gate.ts` |
| The work weights, and 1 unit ≈ 1 ms | `planner/budget.ts`, `WORK` |
| Half of the work is kept back for later search steps | `planner/budget.ts`, `RESERVE` |
| The checker's extra rules, such as no thing on two days | `decisions.md` 2026-12-29 (`onceATrip` itself was later decided by Dulan) |
| The wording of the must-do guest lines | `08-owner-confirm.md` row 30 |
| 120-character lines and Prettier | `decisions.md` 2026-12-29 |

### 7.3 Open items (`HANDOVER.md` §0, §6)

- Dulan: merge PR #126; fix the Neon database quota; answer `08-owner-confirm.md`; approve the season draft; give times for 4 day trips; answer the 6 east-coast questions.
- Phase B left: shorter functions (`attempt`, `linesAndStatus`, `askedStops`, `pace`, `sayRecords`, `longerTrip`), mutation testing on `validate/` (a tool makes small bugs on purpose to see if tests catch them), and the snapshot read on a local Postgres.
- Real hotels, prices, tickets and treatments are still samples.
- Only Dulan can choose the human reviewer (`HANDOVER.md` §0 item 9).
