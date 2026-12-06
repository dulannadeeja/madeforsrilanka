# AI guest evaluation (2026-12-06)

Question: does a guest who uses our site find a trip, and things to do, that really match them?
Decided by Dulan, 2026-12-06 (see decisions.md): AI personas only, on the app, 80 guests (50 typical + 30 hard).

## Pass bar

| Group | Pass |
| --- | --- |
| Typical guests (50) | at least 80% get a trip that fits all their must-haves |
| Hard guests (30) | at least 60% |
| Deal-breakers | 0: no guest is ever shown one as their trip or a top pick |

## Steps

| Step | Who does it | Output |
| --- | --- | --- |
| 1. Write 80 guests: who, from where, when, how long, interests in their own words, **secret** must-haves and deal-breakers (checkable) | Sonnet agent A (writer) | `personas.json` |
| 2. Each guest answers the site's real questions (planner and home), in their own judgement; notes what they could not say | Sonnet agent B (sees the questions, not the engine) | `answers.json` |
| 3. Run the app with those answers: planner trip, "Also good", hotel changes, not-running notes, add-ons; home 3 trips; Kotiya's picks; plus a real-browser check of the planner result for a sample | Script (app code + Playwright) | `runs.json`, screenshots |
| 4. Judge each guest: must-haves met, deal-breakers shown, would they ask for a quote, what confused them | Sonnet judges C (did not write the guests) in 4 batches; 10% judged twice to check the judges agree | `judged.json` |
| 5. Totals against the pass bar, problems ranked, fixes proposed | Supervisor | `report.md` |

## Rules for the AI guests
- Hard guests test edges: 3 or 35 nights, toddlers and grandparents, wheelchair or a stick, monsoon months, interests we barely cover, tight budgets, solo women, vegetarians, festival dates, first-timers vs repeat visitors.
- Must-haves and deal-breakers must be checkable from what the site shows (a place, a thing, an effort level, a month, a price per person, the number of hotel changes).
- No invented facts about Sri Lanka in the judging: the judge uses our data (months a thing runs, effort, places) and says "unsure" when our data does not say.
- Hotel and some prices are samples; price must-haves are judged as "about".
