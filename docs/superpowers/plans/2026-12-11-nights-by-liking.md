# Kotiya: nights by what the guest likes — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kotiya adds extra nights at the stops the guest likes most (with a suggested thing for each extra day) and cuts nights from the stops they like least, only where everything still fits; the trip page opens with that exact plan and stays free to edit.

**Architecture:** One pure module `app/src/lib/trips/liking.ts` scores each stay for a guest and plans longer/shorter trips from precomputed stay data (`Stay[]`, built on the server). Kotiya (`planner.ts`) uses it for its plan, link, price and ranking; the trip page reads the plan from the link (`cut=`, `sug=`, existing `xn=`/`nd=`) and applies it in `derive`.

**Tech Stack:** Next.js 16, TypeScript, Vitest + PGlite, next-intl (`messages/en.json`).

**Spec:** `docs/superpowers/specs/2026-12-11-nights-by-liking-design.md`

**Branch:** `feat/nights-by-liking` from `feat/keep-beach-nights` (PR #103). One PR into `development`, based after #103. Run `git config --add remote.origin.fetch +refs/heads/feat/nights-by-liking:refs/remotes/origin/feat/nights-by-liking` after creating it.

## Global Constraints

- Simple English in all page text; page text lives in `app/messages/en.json`; `src/i18n/strings.test.ts` must pass.
- Text ≥ 14 px (reading 16 px); buttons ≥ 44 px tall; no sideways scroll at 320, 390, 1280 px; no page errors.
- Money: whole USD; prices come from the price engine, never typed.
- Never remove a stop. Never add a paid thing to the price without the guest's tap.
- Up to 3 added nights per stop (`MAX_ADDED_NIGHTS`); beach nights follow `beachPlan` (6 per beach, then a second); ≤ 14 extra nights total.
- Tile weights `WEIGHT = [1, 0.6, 0.4]` (match.ts); tile tags `FEEL_TAGS` (planner.ts); `DAY_LIMIT = 600`, `DRIVE_LIMIT = 360` (day-load.ts).
- Before every commit in `app/`: `npm run check` and `npm run build`. Commits `type(scope): summary`, body "Decided by: Dulan (2026-12-11)" plus the session trailer lines.
- Golden tests: sets changed on purpose are counted with a named constant, never skipped silently.

## Review Focus

1. A route that sleeps at one place twice (e.g. airport/Negombo at start and end): `cut` must hit the right stay → test in Task 4 (`cutNights` by day index).
2. A link with bad `cut`/`sug` values (unknown day, too many nights, unknown thing, thing not on that stop): ignored, no crash → test in Task 4.
3. Ayurveda trips: treatment-day stays never lose nights or count as "added night" candidates → test in Task 2.
4. A ticked thing that becomes hidden, or a guest who ticks then changes trip: no suggestion or cut uses a thing the trip doesn't have → test in Task 5.
5. The guest presses − or + on the trip page after Kotiya's plan: Kotiya's `cut` and `xn` stay, + adds beach nights, − uses `shorten` on the nights left; nights and price stay consistent → test in Task 4.

---

### Task 1: Liking scores and the "still fits" check

**Files:**
- Create: `app/src/lib/trips/liking.ts`
- Test: `app/src/lib/trips/liking.test.ts`

**Interfaces:**
- Produces:
  - `type StayThing = { id: string; feelings: string[]; popularity: number; total: number; drive: number; slot: string | null; slotFixed: boolean; included: boolean }` (`total`/`drive` = minutes from `thingLoad`; `included` false = an add-on)
  - `type Stay = { day: number; place: string; nights: number; road: number; treatment: boolean; things: StayThing[] }` (`day` = index of the route day where the stay starts; `road` = drive minutes on its first day)
  - `type LikeAsk = { feel: Feel[]; sp?: string[]; ticks: string[]; drop?: string[] }`
  - `thingValue(x: StayThing, ask: LikeAsk): number` — 3 if ticked; else weight of the first tile (in `ask.feel` order) whose `FEEL_TAGS` meet `x.feelings`, else 0; plus `0.5 * popularity / 100`
  - `stayLiking(s: Stay, ask: LikeAsk): number` — sum of `thingValue` over things that are included (not in `drop`) or ticked
  - `knowsLikes(ask: LikeAsk): boolean` — any tile or any tick
  - `fitsWith(s: Stay, nights: number, ask: LikeAsk): boolean`

- [ ] **Step 1: Write the failing tests** in `liking.test.ts`:
  - `thingValue`: ticked → `3 + 0.5*pop/100`; tea-tagged thing with `feel: ["wild","tea"]` → `0.6 + …`; no match → `0.5*pop/100` only.
  - `stayLiking` skips dropped included things and counts ticked add-ons only.
  - `knowsLikes({feel: [], ticks: []})` is false; with one tile or one tick true.
  - `fitsWith`: a 2-night stay with road 240 + things 300 + 300 fits at 2, not at 1; a stay already over at its planned nights fits at nights−1 only if its longest day is no longer than at its planned nights (spec call 3); two `slotFixed` things in the same slot fit at 2 nights, not at 1.
- [ ] **Step 2: Run** `cd app && npx vitest run src/lib/trips/liking.test.ts` — expected FAIL (module missing).
- [ ] **Step 3: Implement** the types and functions. `fitsWith` spreads `total`/`drive` over `nights` days with the same greedy as `dayLoad` (day-load.ts:49–62; road on day 1), counting included (not dropped) and ticked things; "fits" = no day over `DAY_LIMIT`/`DRIVE_LIMIT`, or (if already over at `s.nights`) the longest day ≤ the longest at `s.nights`; and for each slot, `slotFixed` things in it ≤ `nights`.
- [ ] **Step 4: Run** the test — PASS.
- [ ] **Step 5: Commit** `feat(trips): liking score per stay and the still-fits check`.

### Task 2: Plan a longer and a shorter trip

**Files:**
- Modify: `app/src/lib/trips/liking.ts`
- Test: `app/src/lib/trips/liking.test.ts`

**Interfaces:**
- Consumes: Task 1 types; `beachPlan`, `BEACH`, `MAX_ADDED_NIGHTS` from `days.ts`.
- Produces:
  - `type Longer = { xn: Record<string, number>; nd: number; sug: Record<string, string[]> }`
  - `planLonger(stays: Stay[], extra: number, ask: LikeAsk, o: { east?: boolean; beachLike?: number } = {}): Longer`
  - `type Shorter = { cut: Record<number, number>; done: number }` (`cut` keyed by `Stay.day`)
  - `planShorter(stays: Stay[], k: number, ask: LikeAsk): Shorter`
  - `beachTailLike(ask: LikeAsk): number` — weight of the Beaches tile in `ask.feel` (1/0.6/0.4), or 1 if `sp` has "surf", else 0

- [ ] **Step 1: Write the failing tests:**
  - No tiles, no ticks → `{ xn: {}, nd: extra, sug: {} }` (today's beach rule; spec call 1).
  - Tea hills guest on stays Kandy(1, tea add-on) · Ella(2, tea add-on) · Yala(1, wild) → 2 extra nights go to the tea stops; `sug` names their best unticked add-ons, one per extra night, no repeats per stop.
  - A ticked thing's stop wins over a tile match.
  - Cap: a stop never gets more than 3; overflow goes to the next best, then the beach tail.
  - Beaches picked (`beachTailLike` 1) and no stop gain above it → nights go to `nd` (beach); `beachPlan` handles 6+.
  - Treatment stays and the airport never get nights.
  - `planShorter`: cuts the least-liked stay with 2+ nights first; skips a stay where `fitsWith(s, nights-1)` is false; never a treatment stay; returns `done < k` when nothing more can be cut; a place slept at twice is cut by its `day` key.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement.** Longer: for each night, gain(stay) = `stayLiking` + best unticked, unsuggested add-on value at that stay; beach tail gain = `beachTailLike(ask)` (+ `o.beachLike`); pick the highest, ties by trip order (beach tail last). If `!knowsLikes(ask)` return all as `nd`. Shorter: for each night, candidates sorted by `stayLiking` ascending, ties as `shorten` (beach first, then longest stay); take the first that `fitsWith` one night fewer (counting earlier cuts).
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(trips): plan longer and shorter trips by liking`.

### Task 3: Build stays on the server and cut nights by day

**Files:**
- Modify: `app/src/lib/trips/liking.ts` (add `buildStays`), `app/src/lib/trips/days.ts` (add `cutNights`), `app/src/lib/data/planner.ts`, `app/src/lib/data/match.ts`, `app/src/lib/planner.ts` (`PlannerTrip.stays: Stay[]`, `PlannerThing.popularity`), `app/src/lib/match.ts` (`MatchTrip.stays?: Stay[]`)
- Test: `app/src/lib/trips/liking.test.ts`, `app/src/lib/trips/days.test.ts`

**Interfaces:**
- Produces:
  - `buildStays(days: Day[], things: Record<string, { feelings: string[]; popularity: number; slot: string | null; slotFixed: boolean } | undefined>, ld: LoadData): Stay[]` — one per sleeping day (not the drive to the airport), using `dayPlaces`, `dayLength`, `isTreatment`, `thingLoad(id, place, ld)` and the leg minutes for `road`.
  - `cutNights(days: Day[], cut: Record<number, number>): { days: Day[]; changes: { place: string; from: number; to: number }[]; done: number }` — same shape as `shorten`; takes `cut[i]` nights off route day `i` (never below 1, never a treatment day), relabels days.
  - `PlannerTrip.stays: Stay[]` replaces PR #103's `[string, number][]`; `PlannerThing.popularity: number`; `MatchTrip.stays` filled only in the planner's match data (`data/match.ts`), not on home.

- [ ] **Step 1: Failing tests:** `buildStays` on The Classic's days (from `getTripDetail("the-classic")`) gives one stay per sleeping day, nights summing to the trip's nights minus the airport drive; `cutNights` with `{ 3: 1 }` relabels like `shorten` and ignores a cut on a 1-night or treatment day.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement**; fill `stays` in both loaders.
- [ ] **Step 4: Run** `npx vitest run src/lib/trips` — PASS.
- [ ] **Step 5: Commit** `feat(trips): stays for Kotiya and nights cut by day`.

### Task 4: The plan carries Kotiya's cuts and suggestions

**Files:**
- Modify: `app/src/lib/trips/plan.ts`, `app/src/components/trip/context.tsx` (if it reads `nights`)
- Test: `app/src/lib/trips/plan.test.ts`, `app/src/lib/trips/beach-nights.test.ts`

**Interfaces:**
- Consumes: `cutNights` (Task 3).
- Produces:
  - `Plan.cut?: Record<number, number>` (link `cut=4:1,7:1`, day index : nights, each 1–13); `Plan.sug?: Record<string, string>` (link `sug=ella:little-adams-peak`, only an add-on of a day at that place).
  - `cutTotal(p: Pick<Plan, "cut">): number`.
  - `derive()`: applies `cutNights` first, then `shorten` for `nd < 0`; `nights = t.nights + p.nd + addedNights(p) - cut done`; `toTripPlan` `shorterBy = max(0, -nd) + cut done`; returns `sug` filtered to places that still have an added night.

- [ ] **Step 1: Failing tests:** link round trip for `cut` and `sug`; bad values dropped (unknown day, `cut=2:99`, unknown thing, thing not at that place); the-classic with `cut` has `nights` and `price.total` equal to the same trip with the same cut done by hand; after `cut`, `nd=-1` still cuts one more (via `shorten`) and `nd=2` adds beach nights (Review Focus 5); a repeated place is cut at the named day (Review Focus 1).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** in `planFromQuery`, `planToQuery`, `derive`, `toTripPlan`, and every `t.nights + p.nd` in plan.ts.
- [ ] **Step 4: Run** `npx vitest run src/lib/trips` — PASS.
- [ ] **Step 5: Commit** `feat(trips): trip page reads Kotiya's cut nights and suggestions`.

### Task 5: Kotiya plans, prices and ranks with liking

**Files:**
- Modify: `app/src/lib/planner.ts`, `app/src/lib/match.ts`
- Test: `app/src/lib/trips/beach-nights.test.ts` (rename to `kotiya-nights.test.ts`), `app/src/lib/planner.test.ts`, `app/src/lib/trips/days.test.ts`

**Interfaces:**
- Consumes: `planLonger`, `planShorter`, `beachTailLike` (Task 2); `PlannerTrip.stays`, `MatchTrip.stays` (Task 3); `Plan.cut/sug` link keys (Task 4).
- Produces:
  - `likeAsk(a: Answers, withTicks = true): LikeAsk`
  - `kotiyaNights(a: Answers, t: PlannerTrip): { nd: number; xn: Record<string, number>; cut: Record<number, number>; sug: Record<string, string[]> }` — replaces `nightsSplit`; longer → `planLonger`; shorter → `planShorter` (nd = 0, cut set).
  - `canCut(a: Answers, t: PlannerTrip): number` — `planShorter(t.stays, t.nights, likeAsk(a, false)).done`; `fitsFor` uses it instead of `maxShort`.
  - `paceOf(days, tripNights, n, o: { stays?: Stay[]; ask?: LikeAsk; east?: boolean })` — with `stays`, uses `planLonger`/`planShorter` (tiles only, spec call 2) for the nights per stop.
  - `planQuery` writes `xn`, `nd` (beach only), `cut`, `sug` (first suggestion per place); `planPrice` uses `stopNights` = Σxn, `shorterBy` = cut done, `beachNights` = nd.
  - Remove PR #103's `spreadNights`, `nightsSplit`, `keepBeach`-in-ranking and the `kb` link writing (`Plan.kb` stays readable).

- [ ] **Step 1: Failing tests:**
  - Kotiya's price = the trip page's price from `planQuery` for: Tea hills +3 on the-classic, Wildlife −1 on the-classic, Beaches +3, no tiles +2 (all `toBe` equal totals).
  - Tea hills +2 on the-classic → added nights only at tea-tagged stops; `sug` things are add-ons of those stops.
  - A ticked thing the chosen trip doesn't offer gives no `sug` and no tick value (Review Focus 4).
  - Ayurveda Retreat shorter: no treatment stay cut (Review Focus 3).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement.** Then run all tests; update counted golden constants (`SPREAD_SETS`, `ENGINE_OTHER`, `RESPREAD`) to the new numbers, recording in the comment how many sets changed only the pace count and how many the trip.
- [ ] **Step 4: Run** `npm run check` — PASS.
- [ ] **Step 5: Commit** `feat(planner): Kotiya places and cuts nights by what the guest likes`.

### Task 6: Show it to the guest

**Files:**
- Modify: `app/src/components/planner/Planner.tsx`, `app/src/components/trip/DayList.tsx`, `app/messages/en.json`
- Test: `app/src/i18n/strings.test.ts` (existing), page check scripts in the scratchpad

**Interfaces:**
- Consumes: `kotiyaNights` (Task 5), `derive().sug` (Task 4).
- Produces (en.json):
  - `Plan.moreAt`: `"{n, plural, one {# more night} other {# more nights}} in {places}"`; `Plan.fewerAt`: `"{n, plural, one {# fewer night} other {# fewer nights}} in {places}"`; `Plan.andMore`: `"and {n} more"`; `Plan.extraDay`: `"Your extra day in {place}: {thing}"`
  - `Trip.Days.extraDay`: `"Your extra day: {thing}"`

- [ ] **Step 1:** Kotiya's "Set to your N nights: …" uses `moreAt`/`fewerAt` (up to 3 place names, then `andMore`); beach nights keep `extraSea`. Under it, each suggestion shows `extraDay` with `AddPrice` and an Add button that adds the id to `a.do` (≥ 44 px).
- [ ] **Step 2:** On the trip page, the first row of a stop with an added night and a `sug` shows `Trip.Days.extraDay` with the existing add button style and price (adds to `plan.adds`); hidden once added.
- [ ] **Step 3: Run** `npm run check` and `npm run build`; start the site and check Kotiya (Tea hills +3, Wildlife −1) and its trip link at 320, 390, 1280 px: no page errors, no sideways scroll (except the known Grand Island photo row), text ≥ 14 px.
- [ ] **Step 4: Commit** `feat(planner): say where the nights go and suggest the extra day`.

### Task 7: Docs and PR

**Files:**
- Modify: `decisions.md`, `website/product-truth.md`, `app/AGENTS.md`; add `docs/superpowers/specs/2026-12-11-nights-by-liking-design.md` and this plan.

- [ ] **Step 1:** decisions.md: one dated line for the design (Dulan, 2026-12-11: liking = tiles + ticks + popularity; longer → liked stops with a suggestion; shorter → least-liked, only if it fits, no stop removed; trip page free; the 6 builder's calls). product-truth "Beach nights" row → "Nights in Kotiya". AGENTS.md planner paragraph: replace the PR #103 spread/keepBeach text with `liking.ts`, `kotiyaNights`, `cut=`/`sug=`.
- [ ] **Step 2:** `npm run check`, `npm run build` — PASS.
- [ ] **Step 3: Commit** `docs: nights by what the guest likes`; push `feat/nights-by-liking`; open the PR with REST (`gh api repos/dulannadeeja/madeforsrilanka/pulls … -f base=development`), body in simple English with a table of what changed, the counted golden numbers, the checks, "Based on #103", and the PR footer lines.
