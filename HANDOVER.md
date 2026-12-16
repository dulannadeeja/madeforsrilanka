# Handover: MadeForSriLanka (2026-12-15)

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
| Branch | `refactor/kotiya-rules` (worktree `/home/user/mfsl-build`), pushed |
| Pull requests | #121 was merged into `development` on 2026-12-15, and the live site is updated. No pull request is open. Branch `docs/no-ai-kotiya` (the no-AI decision, the test plan and this note) is pushed, with no pull request yet |
| Preview | Vercel preview of the branch builds (READY) and shows the trips |
| Database | Dulan added a **new Neon database** through the Vercel integration on 2026-12-15 (the old free one hit its quota). `vercel-build` runs `db:setup`, so a build migrates it and fills an empty database. Rows saved only in the old database (call-back requests, sent plans, test quotes) are not in the new one |
| Tests | `npm run check`: 1,011 tests pass (with the freeze test); `npm run build` passes |
| Booking | Closed on the live site until `BOOKING_OPEN=1` (see `app/AGENTS.md`). PayHere is in test mode |
| Trips | 31 live trips. Hotels, prices, tickets and treatments are **samples** until the owner gives real ones |

## 5. Kotiya (the trip matcher) is FROZEN

Dulan froze it on 2026-12-15 after clearing every doubt (see `decisions.md`, the last lines of 2026-12-15).

- **Rules are frozen**: `BANS`, `SCORE`, `pickTrip` (`app/src/lib/match.ts`), `RULES` (`app/src/lib/kotiya-rules.ts`), `NIGHT_STEPS` (`app/src/lib/trips/liking.ts`) and the planner's choice of trip and nights (`app/src/lib/planner.ts`). Change them only when Dulan says "unfreeze", with a dated line in `decisions.md`.
- **Data may change**: trips, months, hotels, prices, things to do, add-ons.
- **The guard**: `app/src/lib/kotiya-freeze.test.ts` keeps all 9,099 home answers in `kotiya-freeze.test-data.txt.gz`. If a change moves any answer, the test fails.
  - On purpose (a data change), run this in `app/`, then list the moved answers for Dulan and commit the file with the change:
    `UPDATE_FREEZE=1 npx vitest run src/lib/kotiya-freeze.test.ts`
  - Not on purpose: find the cause, don't update the file.
- **The planner** is checked with the sample compare (`app/AGENTS.md`, about 80–150 s). The last saved sample is not in the repository. Make a fresh one before a change, then compare after it.
- **Reports** from the home review: `research/kotiya-testing/home-2026-12-15/` (findings, 3 expert reviews, answers before and after the fixes). Sweep script: `app/src/sweep/home.sweep.ts`.

## 5b. Next task: the full Kotiya test (planned, not run)

Dulan asked for it on 2026-12-15 and answered the 5 "how" questions. It is not started yet: run it in a new session.
- Plan and answers: `research/kotiya-testing/full-test-plan-2026-12-15.md`
- Scope: home and the planner, with every kind of group (23 group types × every tile and pair × every month × 3–35 nights; pairwise for the other answers; every thing to do ticked once; 80 real-life groups). Experts: all 4. Side effects: list every one, Dulan decides. New trips: an idea list only. Suggestions: one at a time, every proven fault, with full reports (see the plan's "Reports" section).
- Rule for the test: group size and hotel level never change the trip, only the price.
- Kotiya stays frozen while testing. Every fix is measured on a scratch branch before it is proposed.
- No AI in Kotiya (Dulan, 2026-12-15: "No need ai").

## 6. Open items (none blocks the freeze)

| Item | Who | Note |
| --- | --- | --- |
| Merge branch `docs/no-ai-kotiya` (docs only) | Dulan | Needs a pull request first |
| Operator data checklist | Operator, then a data change | Yala's September closure dates; Minneriya or Kaudulla by month; Arugam Bay surf safety and coaches; teen age limits for surf and the Ella zipline; Ella rain in summer; Negombo hotels for Soft Landing |
| Real hotels, prices, tickets, treatments | Owner | Replace the samples. Each is a data change (migration that fills existing rows; the live database is never re-seeded) |
| May and October are weak months | Dulan | Few trips are great then. A new trip is a data change, but ask Dulan first |
| Cost model (`pricing.cost_model` = 0) | Owner's real costs | Off until real numbers come |
| German pages | Later | `messages/de.json` |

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
