# AI guest evaluation: results (2026-12-06)

80 AI guests (50 typical, 30 hard) answered the app's real questions. The app's engines gave each one a planner trip, 3 home cards and 5 Kotiya picks. The real app, opened on a phone screen, showed the same trip for all 80 (0 page errors). 4 independent judges checked each guest's secret must-haves and deal-breakers. Data: `data/`.

## Result: the pass bar is not met

| Group | Pass bar | Pass | Strict pass (every must-have met) | A home card fits | Would ask for a quote (yes / maybe / no) |
| --- | --- | --- | --- | --- | --- |
| Typical (50) | 80% | **19 (38%)** | 12 (24%) | 42 (84%) | 19 / 25 / 6 |
| Hard (30) | 60% | **9 (30%)** | 2 (7%) | 14 (47%) | 5 / 9 / 16 |
| Deal-breakers | 0 | **26 guests** (about 24 real, see notes) | | | |

- Must-haves: 210 met, 63 not met, 47 "not shown" (the site has no such information).
- Kotiya's picks: typical guests want 3.8 of 5 on average, hard guests 3.1.
- Judges agree: a second judge re-judged 8 guests and agreed on pass or fail for all 8 (strict pass differed once).

## The problems, biggest first

| # | Problem | Guests hit | Example |
| --- | --- | --- | --- |
| 1 | **Too many hotel changes.** Our main trips move almost every night: Two Weeks in Paradise and Heart of the Island have 7 hotel changes. Couples cannot say "fewer moves"; the pace rule only covers slow travellers and young families. | about 15 | T01, T02, T44, H22, H29 |
| 2 | **The hard Sigiriya climb for guests who said no hard climbs.** It is in the trip, the best home card or the first pick. Only "trouble with walking" (mob) avoids it; fit guests who just don't want climbs, a pregnant guest and families with a 6–7 year old get it. | about 13 | T19, T21, T29, T42, T48, H04, H23 |
| 3 | **Interests with no tile.** Surf, birding, trains, diving, cricket, the Ramayana, the north, meditation, repeat visitors. They get the first-timer loop. Where a fitting trip exists (Wings & Wild, Ride the Waves, Ramayana Trail) it is only in "Also good", or not shown. | about 13 | H06, H07, H28, T30, T32 |
| 4 | **Nights options.** Only 5, 7, 10, 12, 14, 21, 28. Guests wanting 3, 6, 8, 9, 16, 17 or 35 get the nearest, often 2–3 nights off. | about 7 | T14, T19, T35, H01, H02 |
| 5 | **Solo and budget prices.** Solo guests pay 2–3 times their stated budget per night, with no explanation of single prices. | 6 | T08, T22, T32, H15 |
| 6 | **Beach season slips through "OK" months.** A May trip ends on the south-west coast (Galle), out of season then. | 2–3 | T50, T44 |
| 7 | **The second interest gets lost.** Wildlife chosen, but no leopard in the trip; tea chosen, but no tea hills. | 3 | T09, T20 |
| 8 | **Group sizes.** 3 adults + a toddler is priced as 4 adults + 1 child; 2 friends must pick "3". | 3 | H03, H07, H11 |
| 9 | **Ayurveda at 21 nights.** The rule says Winter Sun, but Winter Sun is 28 nights (more than 5 away), so the guest gets a trip with no Ayurveda. A code bug. | 1 | H30 |
| 10 | **Information the site never shows:** pools, step-free rooms, drive hours, vegan food, women-travel safety. | many "not shown" | T07, H04, H15, H16 |

## What works

- The real app always shows what the engines chose: 80 of 80, with no page errors.
- Home cards: for 84% of typical guests at least one of the 3 cards fits.
- Seasons: no closed park is shown as the plan without its "Not running" note; beach-in-season rules hold in almost every case.
- Gentle trips (Culture & Calm, Winter Sun) suit the slow couples they reach.

## Notes on the test

- AI guests only (Dulan's choice). They show where the logic fails, not real feelings of trust.
- The runner listed each trip's base days, not the days after nights were added or taken off. Judges called this a "display bug"; it is a limit of the runner, not checked in the real trip page.
- Spot check of 4 deal-breakers: 3 were right; 1 was wrong (T49 "east coast in January": the trip's beach is Mirissa).
- Hotel prices and some others are samples, so price findings are about the shape (solo pays far more), not exact numbers.

## After fix 1–2 (2026-12-06): "How do you like to travel?"

The same 80 guests were run again. 36 of them would tick something on the new question (from their must-haves and deal-breakers). Engine check only, not judged again.

| Check | Before | After |
| --- | --- | --- |
| Guests who want no climbs, but the plan has the hard Sigiriya climb | 6 of 20 | 0 of 20 |
| The same guests, with a Hard thing in Kotiya's 5 picks | 7 of 20 | 0 of 20 |
| Guests with a hotel-change limit whose trip keeps to it | 9 of 20 | 13 of 20 |

Still over the limit: H07 (2), H11 (4), T03 (4), T04 (8), and 3 more by one change. Our trips have many one-night stops; the engine cannot fix that alone.

## After fix 3 (2026-12-06): "Anything special?"

29 of the 80 guests would tick a chip (from their must-haves and story; most often Train rides). Engine check only.

| Check | Before | After |
| --- | --- | --- |
| Special wishes the trip has (or Kotiya adds) | 20 of 34 | 29 of 34 |

- Fixed: H06 (birds → Wings & Wild), H07, T22, T30 (surf → Ride the Waves), H28 (Ramayana → In the Footsteps of Sita), H20 (been before → Temples, Tea & Calm), T15, T18, T40.
- Still missed: H25 and T18 want surf in summer (the east-coast surf at Arugam Bay is on no trip yet); H26 and T03 want scuba diving and H27 the north: no trip has these, so the result now says so honestly.

## After fix 4 (2026-12-06): any number of nights

Each guest now gives their real nights (3 to 35). Engine check only.

| Check | Before | After |
| --- | --- | --- |
| Guests whose trip has exactly the nights they want | 67 of 80 | 80 of 80 |
| Average nights off | 0.33 | 0 |

Review fixes in the same change: "Has your: …" now counts an added thing only while the guest keeps it ticked; Back and "Start again" clear unsaved ticks; a "want" link and the chip things are both pre-ticked; an "Also good" trip keeps the chip things.

## After fix 5 (2026-12-06): solo prices said early

No price change (Dulan). Solo guests now read the cost per night (about USD 197 with Simple hotels, sample) right after picking Solo, and the result shows the price a night and the price each with a friend. The 4 solo guests with USD 80–90 budgets would now see the gap at step 2, not at the end.

## After fix 6 (2026-12-06): month note in "OK" months

No ranking change (Dulan). T50 (May, wanted the east coast) still gets Heart of the Island, but the result now says "May: some rain is possible this month. For a drier beach in May, ask us to end on the east coast." T44 (January) was a judge mistake: Galle is in season then.

## After fix 8 (2026-12-06): any group size

The group questions now end with "Another size" (− / + counters). H03 can enter 3 adults and 1 child (before: priced as 4 adults and 1 child). H07 and H11 can enter 2 friends (before: had to pick 3). Checked in the mockup test and in the app.

Problem 7: 3 new draft trips were added to `research/gaps/draft-trips.json` (Two Bases, No Rush; Elephants & Tea Mist; Under the Reef). They are hidden until the owner checks them, so the guest results do not change yet.

## After fix 9 (2026-12-06): Ayurveda by nights

H30 (21 nights, Ayurveda) now gets Winter Sun shortened to 21 nights: 5 hotel changes, no hard climb, 7 cure days, USD 6,130 (sample). Before: The Long Way Round, 9 changes, a hard climb, 3 Ayurveda days. Guests asking 17–20 nights get the Ayurveda Retreat (10 cure days) with extra beach nights.

## After fix 10 (2026-12-06): Good to know

The planner result now shows a "Good to know" box: the longest drive, food, pools, step-free rooms, and links to Safety and the FAQ. Guests can tick "Step-free room", "Vegan or vegetarian food" or "Need a pool"; this goes with the plan to the trip page and the booking. It answers the drive-hours guests (11), the food guests (5), the step-free guests (4), the pool guests (2) and the safety guests (2) with facts we already have. The trip choice and prices do not change.
