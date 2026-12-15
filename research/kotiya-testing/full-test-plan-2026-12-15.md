# Kotiya full test, expert review and safe suggestions: plan (2026-12-15)

Asked by Dulan, 2026-12-15: "Plan full test with expert reviews and suggestions for improvements. Before proposing a suggestion, carefully look at what the Kotiya engine changes from that change."

Kotiya is **frozen** (decisions.md, 2026-12-15). This plan only **tests and proposes**. Nothing changes in the engine until Dulan says yes to a suggestion and unfreezes that one rule.

Limits (Dulan): no long runs. Every step runs in under about 3 minutes. Scripts do the bulk work; AI reads only short reports.

## Step 1. Script: every answer, home and planner (no AI, each part under 3 minutes, about 12 minutes in total)

| Part | What it covers | Size | Exists? |
| --- | --- | --- | --- |
| 1a Home | Feeling tiles × group × season pill | 9,099 answers | Yes (`kotiya-freeze.test.ts`, `src/sweep/home.sweep.ts`) |
| 1b Planner, group types | See Step 1e (layers A–D) | about 75,000 answers | New scripts, like the home sweep |
| 1c Planner, sample | The existing grid sample (part 7 of 200) | 31,416 answers | Yes (sample compare) |
| 1d Trip pages | Every trip × route × month: long days, prices above 0, closed included things, add-ons in season | 31 trips | Mostly in the tests; one summary script |

Each part writes: all answers (saved), groups (first tile × group × season or month) and flags.

## Step 1e. Planner: cover as many kinds of groups as we can (Dulan, 2026-12-15)

The planner asks much more than home: group, size, children's ages, pace, hotel level, "Anything special?" chips, needs, ticked things, month and nights. All mixes would be millions of answers. Four layers cover the kinds of groups without testing every mix:

**Layer A: every group type, on the core grid (script).** 23 group types, each run on 7 single tiles + 42 tile pairs × 12 months + "no month" × 5 trip lengths (4, 7, 10, 14, 21 nights): about 73,000 answers, in 3 parts of about 2 minutes each.

| Group | Types |
| --- | --- |
| Couples | couple; honeymooners |
| Solo | 1 traveller |
| Friends | 2, 4, 6, 8 people |
| Slow travellers | 1, 2, 5, 8 people |
| Families | 4 children's ages (under 5, 5–12, teens, mixed) × 3 sizes (1 adult + 1 child; 2 + 2; 4 adults + 3 children, such as grandparents) = 12 |

**Layer B: every pair of the other answers (script, "pairwise").** Pace (8 mixes), hotel level (3), chips (none + 8), needs (none + 3), ticked things (none, 1, 3) and the group types. "Pairwise" means every pair of values (for example "teens + diving chip" or "step-free room + slow pace") appears in at least one test. That needs about 1,500 answers instead of millions. Testers use it because most faults come from one answer or two answers together.

**Layer C: what should NOT change the trip (script, cheap).** The same answers with another group size, or another hotel level, should give the same trip and nights; only the price changes. The script checks this for every Layer A answer at one other size and one other level, and lists every answer where the trip changes. This covers the sizes without multiplying the grid.

**Layer D: real-life groups (guest panel expert + script).** The guest-panel expert writes about 40 real groups the grid can miss, for example grandparents with two grandchildren aged 5–12, honeymooners who surf, a wheelchair user and a friend, 6 friends on a 21-night budget trip, or a solo traveller aged 70. The script runs each one through all the planner's questions. For each one, the expert judges the whole result: trip, nights, hotel changes, long days, price for the group, and the "Good to know" box. A sample also checks that the price matches: Kotiya = trip page = Book.

Home vs the planner: for the same group, first tile and month, the planner's trip (at the home trip's own nights) should be home's Best fit. Every difference is listed.

## Step 2. Script: flags (no AI)

The same kind of flags as the home review, now for the planner too. A flag is a question, not a fault.

- The trip is not listed for the group, or it is a family trip for a non-family.
- The month is only "OK" while a "great" trip for the same first tile and group exists.
- The trip's main feeling is not one of the guest's tiles.
- The nights are stretched or cut a lot (more than 1.5× or under 0.7× the trip's own).
- Slow travellers or young families get many 1-night stops or a Hard day.
- A long day (over 10 h, or 6 h of driving) that is not an airport day.
- Home and the planner disagree for the same answers (same group, tile and month).
- A trip is almost never shown (under 1% of answers), or shown far too often (over 30%).

## Step 3. Expert review (once, 4 Sonnet agents in parallel, short reports)

| Expert | Looks at |
| --- | --- |
| Ground guide (20 years in Sri Lanka) | Seasons, roads, parks, safety, long days |
| Travel agent (UK, German, Dutch guests) | Fit for each group, variety, shorter and longer choices |
| Guest panel (couple, solo 60+, family with 9 and 14 year olds) | "Did I get what I asked for?", the reasons shown, surprises |
| Competitor check | The same guests on 3 to 5 other private-tour sites (research only, never named on our site): what they offer that we miss |

Rules for every expert:
- Each fault is proven with an exact answer from the saved files, plus a count.
- Travel facts say how sure they are.
- Rank A, B or C. At most 12 faults each.

The builder (top model) checks every count, merges the same faults and drops the unproven ones.

## Step 4. Impact check before any suggestion (the key step)

For each proven fault, the builder writes a fix **on a scratch branch only** and measures what it moves before proposing it:

| Check | Tool | Time |
| --- | --- | --- |
| Home answers moved | Freeze test (lists every moved answer) | 10 s |
| Planner answers moved | Core sweep (1b) and sample compare (1c), compared with Step 1 | about 3 min |
| Rules broken | Rule book tests (`kotiya-scenarios.test.ts`) | about 1 min |
| Price unchanged | Kotiya = trip page = Book tests | about 1 min |
| Side effects | Moved answers grouped by group, tile, month and "from → to" trip | script |

A suggestion is shown to Dulan only when:
- it fixes the proven fault,
- every moved answer is grouped and explained: the intended moves, and **any other moves (side effects)**,
- no other proven-good answer gets worse (spot-checked by the builder against the expert findings),
- the tests pass.

If a fix moves too much (for example, families when the fault was about couples), it is narrowed or dropped. Today's example: a planner change that moved 1,874 extra answers, families included, was undone.

## Step 5. Dulan decides, one suggestion at a time

Each suggestion comes as one question with:
- the fault and an example answer,
- the change in one sentence,
- what it moves: "fixes X answers, also moves Y others (list)", with the recommended answer.

Only after "yes": unfreeze that one rule (a dated line in decisions.md), build it, update the freeze file, run all checks and the browser check, and commit.

## Output

`research/kotiya-testing/full-<date>/`: the saved answers, groups and flags, the 4 expert reports, `findings.md` (proven faults) and `suggestions.md` (each with its impact table).

## Not in this plan

- No AI in Kotiya (Dulan, 2026-12-15: "No need ai").
- No new trips unless Dulan asks: a missing trip goes into `suggestions.md` as an idea only.
- No second expert round after the fixes (Dulan, 2026-12-15).

## Dulan's answers (2026-12-15, "Ask me how")

1. Scope: **home + planner**; trip pages get the script check only.
2. Experts: **all 4** (ground guide, travel agent, guest panel, competitor check).
3. Side effects: **allowed only when every one is listed, grouped and none is worse; Dulan decides** from the numbers.
4. Faults that need a new trip: **an idea list only**, with what each would fix; nothing built unless Dulan asks.
5. Suggestions come **one at a time**, the most important first.
