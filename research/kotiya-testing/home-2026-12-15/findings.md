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
