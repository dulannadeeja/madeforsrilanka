# The plan, in the right order (2026-12-31)

A check of the work tree, the branches, the pull requests and decisions.md after many jumps between tasks and questions.

## What the check found

| # | Found | State |
| --- | --- | --- |
| 1 | The fixes from the code review were not committed | **Fixed** (a846101) |
| 2 | Dulan's "Approve the table" was not in decisions.md | **Fixed** |
| 3 | Dulan's "Offer as an extra" (hard climbs) was not recorded | **Fixed** (recorded; not built yet) |
| 4 | Work tree, branches | Clean. Every branch is pushed. Nothing is left only on this computer |
| 5 | **23 pull requests are open, one on top of the other (#126 to #148), none merged** | The live site has none of Kotiya 2.0, the switchover, extensions, WP2 or WP3. Each new branch makes the pile taller |
| 6 | WP3 (`feat/kotiya-2-wp3`, 2 commits) has no pull request | Needs Dulan's OK to open one |
| 7 | Builder choices | Done: 92 confirmed by Dulan 2027-01-01 (`29-builder-choices.md`) |
| 8 | 3 data flags (answered 2027-01-01) | Ahangama and Hiriketiya score above Galle and Mirissa in every month (no weather source); Little Trackers is poor in Oct–Nov; Christmas has no great month (December is OK) |
| 9 | The safety check-in for the pull requests fired and is gone | The pull request watch itself is still on (GitHub events still arrive) |
| 10 | Old season notes ("planned for October and November…") | Done: the usual words (Dulan 2027-01-01) |

## The order

### Step 1. Stop the pile from growing (Dulan)
1. Merge the pull requests from the bottom: #126 first, then #128, #129 … #148 (#127 is separate, docs only). After each merge, GitHub moves the next one onto `development`.
2. After the last merge: the live database gets the new migrations, then `kotiya:publish` once (Dulan's go).
3. Then open the WP3 pull request.

Until step 1 is done, new work keeps going on top of WP3. That is safe, but every merge later is bigger.

### Step 2. Small open questions (Dulan, one at a time)
1. The 3 data flags in row 8.
2. The Relaxed limit that drops the Udawalawe safari (found in report 17-).
3. New season notes for the trip list, or keep the usual words.

### Step 3. Builder choices to confirm (Dulan)
105 lines. Go through them in groups, newest first, starting with the ones guests see (WP3, extensions, switchover S4–S7). A short list with one line each, not one question per line.

### Step 4. WP3 fixes (in the order of report 17-)
Each: measure, fix through ranking, build only if ranking cannot. Dulan sees every changed answer before it goes in.

| Order | Fix | State |
| --- | --- | --- |
| 1 | Older guests: hard climbs as an extra for Slow and easy | Done |
| 2 | Older guests: Relaxed days keep the safari | Done (Relaxed 4 h of driving) |
| 3 | Empty days (266 of 559) | Done (the place's highlight; beach days free) |
| 4 | Long drives (99 days) | Done (Relaxed 4 h; long drives kept) |
| 5 | Options: 3 really different, no repeated names | Done |
| 6 | Hotel hops and 2 airport nights | Done (4 h airport days; Slower pace kept) |
| 7 | Summer beach trips and the east coast | Done; N10 done 2027-01-01 (east coast in 6 nights when asked) |
| 8 | Child rules (minimum ages) | Done (36 ages, AI research approved by Dulan) |

### Step 5. Waiting on the owner (no work possible until then)
Real prices, real hotel and photo data, a human review, the SLTDA licence and other claims.
