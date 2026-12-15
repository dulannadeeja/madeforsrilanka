# Home answers: proven faults (2026-12-15)

All 9,099 home answers (feeling tiles × group × season pill) were made by `app/src/sweep/home.sweep.ts`.
Three experts reviewed them: a ground guide, a travel agent and a guest panel (`expert-*.md`).
The builder checked every count below with `zcat answers.txt.gz | grep -c`. These are faults for Dulan to decide; nothing is changed yet.

| # | Fault | Example answer | Count |
| --- | --- | --- | --- |
| 1 | A season pill covers 2–4 months, but a trip that is good in only 1 of them still wins | `wild\|families\|oct-nov => wildlife-whales,-,little-trackers` (whale boats start mid-Nov); `beach\|families\|dec-mar => christmas,…` (Dec only) | whales in 153 Oct–Nov answers; Christmas best in 115 Dec–Mar answers |
| 2 | Family-named trips go to couples, slow travellers and guests with no group | `tea\|slow\|jun-sep => tea-hills-trains,-,summer-family` | slow 422, couples 128, no group 829 |
| 3 | An empty slot (no shorter or no longer trip) | `hist\|families\|dec-mar => the-classic,-,little-trackers` | 1,352 (families 504) |
| 4 | A good-fit trip is rarely or never shown | Gentle Island in Jun–Sep (24 answers); Giants at the Water for wildlife couples in Jun–Sep (best only when Ayurveda is a tile) | Barefoot South Coast 26, Heart of the Island 82, Kings, Temples & Tea 99 in all answers |
| 5 | The longer trip is a 28-night beach month for non-beach guests | `hist\|slow\|dec-mar => culture-temples,kandy-stopover,winter-sun` | A Month in the Sun in 2,160 answers |
| 6 | The shorter trip has a different feeling | `beach\|couples\|jun-sep => summer-island,rapids-peaks-mist,full-island` | 51 |

Travel facts the experts used (operator to confirm): whale boats mid-Nov to Apr; the south-west sea is rough May–Sep and wet in Oct; Yala closes about Sep to mid-Oct.

## After the fixes (same day; `after-fixes/`)

| # | Before | After |
| --- | --- | --- |
| 1 | Whale trip Best fit in Oct–Nov 37; Christmas Best fit in Dec–Mar 115; Little Trackers in Dec–Mar answers | 0; 0; 0 |
| 2 | Family-named trips: slow 422, couples 128, no group 829 | 0 for each (families only) |
| 3 | 1,352 "empty" slots | Not a real fault: an "Also good" card fills the place (the baseline now writes `also:<trip>`). 2 answers have fewer than 3 cards (Ayurveda first, families) |
| 4 | Shown in all answers: Barefoot South Coast 26, Heart of the Island 82, Kings, Temples & Tea 99, Giants at the Water 352 | 287, 236, 192, 761; Gentle Island in Jun–Sep 24 → 184 |
| 5 | A Month in the Sun in 2,160 answers | 2,063; as the longer card without a beach or Ayurveda tile: 56 |
| 6 | Beach couples in Jun–Sep: rafting trip as shorter | A Week on the Sunrise Coast |

Kotiya (the planner) sample compare: 1,284 of 31,416 answers changed trip, all because family-named trips now go last for couples (318), slow (182), honeymooners (58) and no group (726).
