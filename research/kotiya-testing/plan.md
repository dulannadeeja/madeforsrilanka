# How we test Kotiya (the planner)

Kept by Dulan, 2026-12-15 (decisions.md). This is the plan; each layer is built step by step.

## What we can prove, and what we can't

- **Rules:** we can prove them. A script checks every answer a guest can give (6,246,240 answers).
- **"Best trip":** no script can prove it, because "best" is a judgement. We check it three ways instead:
  - no other trip is clearly better on everything (layer 2)
  - Dulan's expert answers (layer 3)
  - expert reviews of typical guests (layer 4)

## The 4 layers

| Layer | What it checks | Who does it | Cost |
| --- | --- | --- | --- |
| 1. Rules | No answer breaks a rule: never a banned trip, the nights always fit, Kotiya's price = the trip page's price | Script, all answers (`npm run sweep`, weekly on GitHub) | Free (GitHub, public repository) |
| 2. "No clearly better trip" | For each answer, no other allowed trip beats the chosen one on everything at once (tiles, month, nights, group). The few answers where one does go on a short list | Script | Free |
| 3. Dulan's expert answers | About 100 typical guests written as "these answers → this trip, never that trip" | Dulan decides; a test checks them on every change | Free once written |
| 4. Expert review | AI experts (a local ground expert, a European travel agent, the guest's view) judge a picked set of typical guests | Script builds the case file; Sonnet agents review; the top model joins the results | Small: only short files are read |

## Rules for running it

- **Scripts do the heavy work.** AI never runs millions of answers; it reads only short reports and case files.
- **No long jobs.** Big runs are split into parts of about 15 minutes that run side by side, then one short job joins the reports.
  Locally we only run the sample compare (about 80 s).
- **AI uses some credits.** It can't be zero. We keep it small: Haiku sorts, Sonnet judges a short list, the top model decides.
- **Experts advise; Dulan decides.** Every "a better trip exists" goes to Dulan as a question before the engine changes.

## Steps

1. Split the weekly GitHub check into short parallel jobs.
2. Add the "no clearly better trip" script (layer 2).
3. Turn Dulan's answers on the expert review into the expert answers test (layer 3).
4. One command writes the case file for an expert review (layer 4), so the review can be repeated after each change.

## Expert reviews done

| Date | Cases | Result |
| --- | --- | --- |
| 2026-12-15 | 48 typical guests (couples, honeymoon, families, friends, solo, slow, Ayurveda; all seasons; 5–21 nights) | `review-2026-12-15.md` (cases and the 3 reviews in `review-2026-12-15/`) |
