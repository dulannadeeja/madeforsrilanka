# Kotiya 2.0 answer grids

Fixed answer grids to measure what a change does to Kotiya 2.0's trips. The grids are in `src/lib/kotiya/golden/grids.ts`, the digest of one plan in `src/lib/kotiya/golden/digest.ts` (what the guest sees and what the checker says; no times, work counts or versions).

| Grid | Answers | What |
| --- | --- | --- |
| `766` | 766 | 6 groups × 12 feeling sets × 8 months, a Tea / Local life block, 10 edge cases (also the golden test) |
| `must` | 639 | one or two must-dos, Ayurveda without its tile, a must-do with asked stops |
| `sweep` | 300 | random answers from a fixed seed: asked stops, must-dos, chips |
| `bd` | 288 (280 different; 8 repeat) | month boundaries: Wildlife, a closing must-do, arrival on the 25th, 28th, 31st |
| `bd2` | 288 | month boundaries with History, Tea, Beaches or Local life first |
| `chips` | 280 | each chip with 3 feelings, 3 months, 2 groups, 2 lengths, and month-crossing starts |
| `pairs` | 360 | two must-dos where one is the other's stand-in |

## Run and compare

Run inside `app/`:

```sh
npm run grid:run -- --grid 766 --out /tmp/after/766.json          # one grid (about 2 min with 4 workers)
npm run grid:run -- --grid all --out-dir /tmp/after                # every grid (about 8 min)
npm run grid:diff -- /tmp/before/766.json /tmp/after/766.json      # changed answers by cause
```

`--workers N` sets the parallel shards (default: CPU count − 1, at most 4). Times go to stdout and to `<out>.ms.json`, never into the digest file.

## Compare two commits

Export the older commit with `git archive`, link its `node_modules`, and run both:

```sh
BASE=fd055b0
mkdir -p /tmp/base && git archive "$BASE" app | tar -x -C /tmp/base
ln -s "$PWD/node_modules" /tmp/base/app/node_modules
# a commit before these scripts existed: copy them in (they read only the planner's public API)
cp -r scripts/kotiya-grids /tmp/base/app/scripts/ && cp -r src/lib/kotiya/golden /tmp/base/app/src/lib/kotiya/
(cd /tmp/base/app && npm run grid:run -- --grid all --out-dir /tmp/before)
npm run grid:run -- --grid all --out-dir /tmp/after
for g in 766 must sweep bd bd2 chips pairs; do npm run grid:diff -- /tmp/before/$g.json /tmp/after/$g.json; done
```

Causes, most serious first: checker failure, must-do lost, nights, status, route, days only, lines only. List the changed answers in the commit body; a change Dulan has not decided goes to him first.
