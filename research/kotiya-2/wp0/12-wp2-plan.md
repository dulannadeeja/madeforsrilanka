# Kotiya 2.0 — WP2 plan: the shared foundation (questions answered by Dulan, 2026-12-29)

Date 2026-12-29. Base: branch `feat/kotiya-2-quality` (WP1 + Phase B; PR #126 not merged yet). Source: `05-plan.md` §4 WP2, `07-defects.md` (items deferred to WP2). Labels as in `05-plan.md`: **[V]** verified in the code today, **[R]** recommendation, **[Q]** owner question.

## 1. What WP2 is for, in plain words

WP1 made each answer honest and checkable. WP2 makes answers **repeatable and traceable**:

- every answer says exactly which data, rules and engine made it;
- the same data and the same answers always give the same trip, byte for byte, also months later;
- a sent or booked plan can be shown again exactly as the guest saw it, and explained;
- every change the planner makes to a trip is a named step with a reason;
- each part of the score counts one thing once.

No new features for guests. Trips change only where WP2-06 removes a double count, and then every changed answer is listed for Dulan first.

## 2. What exists today [V]

| Item | Exists | Missing |
| --- | --- | --- |
| WP2-01 snapshot | Knowledge hash (12 hex, SHA-256 of stable JSON, `version.ts`); each result has `versions: { algo, rules, data }` (`plan.ts`); one read-only REPEATABLE READ read (`knowledge/load.ts`, tested on real PostgreSQL) | A **published**, unchangeable copy of the knowledge; today each load reads the live tables |
| WP2-02 store | Tables `itineraries` and `rule_versions` (migration 0060) | Nothing writes or reads them; `trace.inputHash` is not stored |
| WP2-03 replay | "Same answers twice" tests (`plan.test.ts` and 5 others); no `Date.now` or `Math.random` in the engine; budgets in work units | A byte-identical replay test from a stored snapshot; `trace.ms` (clock) sits inside the result |
| WP2-04 evidence | `experiences.fact_status`, `last_checked`; source and date on `thing_drives` and `leg_stops` | A source and checked date per fact; `good_with_kids` cannot say "unknown" (not null, default false) |
| WP2-05 coordinator | `plan.ts` runs 16 named steps in order (since Phase B) | Candidate changes as named operations with id and revision (audit H); evidence records from the search (audit B); line-to-record check (M2) |
| WP2-06 objective registry | 7 score parts and 4 multipliers (`rank/score.ts`) | One owner per signal. Possible double counts: first-tile share in `interest` and `firstTileLead`; `season` and `outOfSeason`; road minutes in `pace` and `efficiency`; hotel count in `stay` and `efficiency` |

Deferred items from `07-defects.md` that land here: H, I, B (evidence), M2, A04, A16/T11 (missing-fact refusal), T8 (same-parent siblings once), W15–W17 (pick details), C-M1 and F (budget calibration, with WP5).

## 3. Tickets, in order [R]

One branch and one pull request per ticket into `development`; Dulan merges. Each starts with a failing test named after its id.

| # | Ticket | Test first | Done when |
| --- | --- | --- | --- |
| 1 | **WP2-01 Published knowledge.** A table `knowledge_snapshots` (version = the hash, created at, the whole Knowledge as JSON). `npm run kotiya:publish` reads the tables, runs `checkKnowledge` (refuses to publish on any error) and stores a new row only when the hash is new. The engine reads the newest published row, kept in memory per version. Results say `{ engine, rules, knowledge }`. | publish twice → one row; a broken thing → refused; a load after a table edit still gives the published version | the live site plans from a published version only (not met yet: nothing on the site calls Kotiya 2.0; switchover step S2 uses it). **Built 2026-12-29** (branch `feat/kotiya-2-wp2-publish`): tables `knowledge_snapshots` (text, not jsonb, so the key order stays) and `knowledge_publishes` (a log; going back = a new publish of an old copy), never changed (migration 0070); `publishKnowledge`, `loadPublishedKnowledge`, `loadKnowledgeVersion` (hash and `KNOWLEDGE_FORMAT` checked on load, frozen in memory; one publish at a time); `npm run kotiya:publish`; one copy is 119 KB. Result field names stay `{ algo, rules, data }` (builder: a rename would change every result for no gain; to confirm) |
| 2 | **WP2-03 Replay.** `trace.ms` moves out of the result; `replay(version, answers)` loads that snapshot and plans again. | 766 golden answers: plan, store, replay → byte-identical JSON | replay test in `npm run check`. **Built 2026-12-30** (branch `feat/kotiya-2-wp2-replay`): `trace.ms` became `planMs` (beside the result, never in it; engine 2.28.0); `replay(db, id)` / `replayWith` in `lib/kotiya/serve/replay.ts` (statuses same, differs, engineChanged, timedOut, noKnowledge, notFound); `serve/replay.test.ts` (plan, store, replay; a newer publish does not change a replay); the golden shards replay all 766 answers from the published copy, byte for byte |
| 3 | **WP2-02 Store plans.** Every answer (Q2), deleted after 30 days unless sent or booked; save it in `itineraries` with its versions and input hash; no personal data in the row. | a sent plan reads back equal; replay of it equal | My booking can show the plan as booked |
| 4 | **WP2-05 Coordinator steps.** Each change to a candidate trip is an operation (`add`, `cut`, `move`, `swap`) with an id, a revision number and a reason record; lines are made only from records (M2); search evidence is kept as records (B). | a trip's operations replay to the same trip; a line with no record fails | `planTrips` keeps its signature; golden grid the same. **Part 1 built 2026-12-30** (branch `feat/kotiya-2-wp2-ops`): `lib/kotiya/ops.ts` (`made`, `logged`, `replayOps`), `Itinerary.revision` and `ops`; repair logs one operation per round, the records and gate steps log theirs; the golden shards replay every option's operations; `ops.test.ts`, repair tests. **Part 2 built 2026-12-30** (branch `feat/kotiya-2-wp2-lines`): result rule `lineRecord` (`validate/lines.ts`, rules 2.30.0; `validate/lines.test.ts`). **Part 3 built 2026-12-31** (branch `feat/kotiya-2-wp2-evidence`): `PlanResult.tries` and result rule `evidenceTries` (rules 2.31.0; `regression/wp2-05-search-records.test.ts`). Ticket done |
| 5 | **WP2-06 Objective registry.** A table of signals (tile share, season, road minutes, hotel changes …) with one owner part each; the 4 overlaps above get one owner. | a signal read by two parts fails | grids run before and after; every moved answer listed for Dulan (Q4). **Built 2026-12-31** (branch `feat/kotiya-2-wp2-objectives`): trial list `13-wp2-06-moved-answers.md`; Dulan kept today's answers; `rank/objectives.ts`, `rank/objectives.test.ts` (rules 2.32.0) |
| 6 | **WP2-04 Evidence.** Source and checked date for the facts Kotiya uses (minutes, months, ages); unknown kept as unknown, never as the best value; `good_with_kids` stays yes or no (Q3). | an unknown fact never scores as good | data check lists facts with no source. **Built 2026-12-31** (branch `feat/kotiya-2-wp2-facts`): `unknownMonth` 75 (Dulan; 25 answers moved, `14-wp2-04-moved-answers.md`), `fact_sources` (migration 0074), `factGaps` (`knowledge/evidence.ts`, test `evidence.test.ts`). **WP2 done.** |

Order reason: 1 and 2 are the base of everything else; 3 needs 2; 4 needs 2 (to prove operations replay); 5 can move answers, so it comes after replay can prove what moved; 6 needs owner data decisions.

## 4. Questions for Dulan (asked one at a time) [Q]

| # | Question | Recommended | Needed by |
| --- | --- | --- | --- |
| W2-Q1 | When does new data (a new thing, a changed time) reach guests: when someone presses "Publish" (the admin later; until then a command we run), or straight away? | Only on Publish, after the data check passes. **Answered 2026-12-29: only on Publish** | Ticket 1 |
| W2-Q2 | Which plans do we keep: every answer Kotiya gives, or only plans a guest sends to themselves or books? | Only sent or booked plans (smaller database, no tracking of browsing). **Answered 2026-12-29: every answer, unsent and unbooked ones deleted after 30 days** (measure one answer's size first) | Ticket 3 |
| W2-Q3 | "Good with kids" for a thing nobody has checked: may it say "not known yet" (Kotiya then never counts it as good)? | Yes. **Answered 2026-12-29: no, keep yes or no** (ticket 6 without it) | Ticket 6 |
| W2-Q4 | Removing a double count can change some trips. Fix it and show you every changed answer first, or keep today's answers? | Fix, show the list, you approve. **Answered 2026-12-29: fix, show the list first** | Ticket 5 |

## 5. Risks

| Risk | Mitigation |
| --- | --- |
| Neon is over its quota; the published snapshot adds a table | One row per publish (the whole knowledge, a few hundred KB; not measured yet); the engine reads it once per version and keeps it in memory, about the same data as today's 11 tables |
| A stored plan holds old prices | Prices stay with quotes and bookings (`lib/booking/hold.ts`); the stored plan is the trip only |
| Ticket 4 is a large refactor | Golden grid the same at every commit; one operation kind per commit |
| Replay breaks when the engine changes | A replay uses the stored versions; a different engine version says so instead of claiming the same answer |

## 6. Definition of done

As `05-plan.md` §8, plus the WP2 gate: every golden answer replays byte-identical from its published snapshot, and the snapshot hash is stable.
