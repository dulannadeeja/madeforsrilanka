# Kotiya 2.0: choices for Dulan to confirm (WP1 gate, 2026-12-29)

This page lists every choice the builder made during WP1 that is marked "to confirm with Dulan" in `decisions.md` (from 2026-12-19, when WP1 started). Each row says what the choice does, gives a guest example, and gives our recommended answer. Nothing here is decided until Dulan answers. One question at a time is fine.

Words: **must-do** = a thing the guest said they must do. **Stand-in** = an open activity planned in place of a closed one. **Checker** = the part of Kotiya that says yes or no to every trip.

## 1. Builder choices (recommended answer: "Yes, keep it" unless the row says otherwise)

| # | Date (decisions.md) | What it does | Guest example | Recommended |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-19, question 2 | "Wildlife first" needs a night at a safari base; "Tea hills first" a night in the hills; "Beaches first" a night at a beach. | Wildlife first, 7 nights: the trip sleeps at Yala, Udawalawe or Wilpattu. | Yes |
| 2 | 2026-12-19, question 3 | A trip's plain line names only places the trip stays in. | "Trails and Thrills" with no coast night does not say "coast". | Yes |
| 3 | 2026-12-19, question 5 | Today's site keeps its "7 h" train label (Kotiya 1 is frozen); Kotiya 2.0 uses 3.5 h. | A guest on today's site still reads "7 h". | Yes, until Kotiya 1 is switched off |
| 4 | 2026-12-19, question 6 | "Summer on the Other Shore" keeps its plain line after the new stop order. | The line still says "old cities, hills and the east coast beaches". | Yes |
| 5 | 2026-12-19, WP1-01 | When a guest gives a start date and a month, the start date wins. | Start 3 February, month March: the trip is planned for February. | Yes |
| 6 | 2026-12-19, WP1-03 | A stop with no month rows counts as open, full score (as for things). See also question B. | Today all 24 stops have rows, so no guest is affected now. | Yes |
| 7 | 2026-12-20, WP1-04 | Every thing gets a real time slot (6, 9, 12, 15, 18 o'clock); a fixed-time thing keeps its own slot; drives leave at 8 am. | A whale boat stays in the early morning; nothing else is put in that slot. | Yes |
| 8 | 2026-12-20, WP1-05 | A must-do counts only when it is planned, or a stand-in is planned with a typed record; free text never counts. | "Yala closed, Udawalawe instead" counts only if Udawalawe is in the days. | Yes |
| 9 | 2026-12-20, WP1-06 | One work budget (2,000 units) per plan; no clock by default, so the same answers give the same trip. | A guest with many asked places gets the best checked trips found in the budget. | Yes |
| 10 | 2026-12-27, WP1-07 | The checker counts days and roads with its own code and checks the shape of the trip. | A trip with a missing day is refused. | Yes |
| 11 | 2026-12-27, WP1-08 | On the train day, the drive is only the road to the station (Kandy to Ella: 190 min, was 330); the pace counts driving only. | A Kandy to Ella train day shows 3 h 10 by road, then the train. | Yes |
| 12 | 2026-12-27, WP1-09 | If no trip in season passes the checker, Kotiya tries the next group of routes (with an extra hotel, then out of season) at the asked nights. | A guest gets a checked trip at their nights instead of other nights. | Yes |
| 13 | 2026-12-27, WP1-10 | 205 broken trips are refused by the checker in tests; a thing marked as free time is refused. | Not seen by guests; protects every trip. | Yes |
| 14 | 2026-12-27, WP1-11 | The beach limit (6 nights) is in Kotiya 2.0's own rule list. | 7 nights at one beach is never planned. | Yes |
| 15 | 2026-12-27, WP1-12 | A picked feeling is "served" only with a stop of its kind and a planned activity for it; otherwise the trip says why. | A Tea hills guest gets a night in the hills and a tea activity, or an honest line. | Yes |
| 16 | 2026-12-27, WP1-13 | Short trips (up to 6 nights) go to the areas of the guest's feelings (a stop within a 2-hour side trip); a stopover must be on the way (90 min detour at most). | History, 5 nights, January: a night in the old cities. | Yes |
| 17 | 2026-12-27, "Park only if activity" | For Relaxed guests, a short trip with nothing planned for the first feeling comes after the honest trips. | A family, 3 nights: no 5.5 h drive to a park where nothing fits their pace. | Yes |
| 18 | 2026-12-28, WP1-15 | Every activity counts its road there and back, also a long one. | Delft from Anuradhapura (9 h each way) is never planned as one day. | Yes |
| 19 | 2026-12-28, WP1-16 | (1) With must-dos that do not all fit, Best match keeps the most of them; (2) chips stay after the first choice; (3) the first-choice trip has Best match's nights; (4) "another option has it"; (5) a stand-in for a closed Ayurveda must-do still needs the Ayurveda feeling. | Must-dos Yala and Wilpattu that do not both fit: Best match keeps one and says why. | Yes |
| 20 | 2026-12-28, audit G | Every option is checked again as it ships; a failing option is dropped (a failing Best match shows no option). | A guest never sees a trip the checker refuses. | Yes |
| 21 | 2026-12-28, audit B and review | "Does not fit" is proved from the trip's own days. | A must-do said "does not fit" while a free day could take it is refused. | Yes |
| 22 | 2026-12-28, audit C | The search time is a work count (1 unit is about 1 ms), not a clock; a cut search may go on to 2 × the budget (about 4 s). | A guest with 8 asked places waits up to about 4 s, then gets a checked trip. | Yes |
| 23 | 2026-12-28, audit C review | A search that was trimmed proves nothing: the guest reads "we did not get to check …; ask our crew". | Galle not checked: no false "no trip fits". | Yes |
| 24 | 2026-12-28, audit D | "A day it could be done" = a day at a stop that lists the thing, or the move day leaving it; never the free day or the flight home. | Yala arriving 25 October: 1-2 November at Yala count. | Yes |
| 25 | 2026-12-28, audit D minor 1 | A must-do open on some days but fitting on none of them gets its stand-in. | Yala open only on a day that is full: Udawalawe instead, with a line. | Yes |
| 26 | 2026-12-28, audit D minor 2 | Must-dos are counted before the first choice when Kotiya orders trips (`mustFirst`). See question C. | History first, must-do Wilpattu: Best match keeps Wilpattu. | Yes (it follows "Must-do wins") |
| 27 | 2026-12-28, audit D minor 3 | "Nothing near" for a feeling reads open or closed per day at that stop. | A thing open on the last days of the stay counts as near. | Yes |
| 28 | 2026-12-28, audit E | Two fixed-time things on the road never share a time slot. | Not seen today (no such day); protects later data. | Yes |
| 29 | 2026-12-29, WP1-10 gaps | The checker refuses a start date in another month, and chip reasons that the data does not prove. (The same activity twice is decided: Dulan 2026-12-29, "No second safari".) | A trip dated 3 March in a January plan is refused. | Yes |
| 30 | 2026-12-29, gate review I2 | The guest lines for a must-do Kotiya could not plan as asked: "{thing} is closed on your dates, so we planned {other} instead"; "{thing} has no open day that fits your trip, so we planned {other} instead" (open on some days, none fits; gate re-review); "… is not right for your group, so we planned {other} instead"; "{thing} is closed on your dates"; "… is not open to children of your group's ages"; "… is harder than the walking you asked for"; "… is at a place you asked us to skip"; "… is part of the same visit as {other}, which is already in your trip". "… does not fit this trip; ask our crew" only when it truly does not fit. | Must-do Yala in September: "Spot a leopard at sunrise is closed on your dates, so we planned Elephant safari at Udawalawe instead". | Yes, or give your own words |
| 31 | 2026-12-29, gate review I2, I3, M1 | The guest lines and the status are checked as the result ships; if one is untrue, no option is shown and the guest is asked to talk to our crew. | Not seen on the test grids (0 answers). | Yes |

## 2. Open owner questions

| # | Question | Why it matters | Recommended |
| --- | --- | --- | --- |
| A | **Who scores trip quality, and when?** (Q13.9, Q16.6: the quality rubric and the 100+ expert scenarios.) The 2026-12-19 line does not name expert scoring. | Kotiya needs a quality score before go-live (an average of 8, none under 6). | AI reviewers before go-live; a sample of real local experts after launch. |
| B | **A stop with no month rows: open, full score?** (R10.11; row 6 above.) "Open, full score" is decided for things; for stops it is a builder reading. | A new stop added without season rows would count as great all year. | Yes, but warn in the admin when a stop has no rows. |
| C | **Must-dos before the first choice** when ordering trips (`mustFirst`, audit D minor 2). | Decides which trip is Best match when a must-do and the first feeling clash. | Yes (same as "Must-do wins"). |
| D | **The time at the place for 4 day trips** whose labels include the road: Ratnapura gem mines (6 h from Colombo), Mannar and Adam's Bridge (6 h from Anuradhapura), Knuckles trek (8 h from Kandy), hidden waterfalls by 4×4 (7 h, south coast). Dulan 2026-12-28: "I will give the times". | Until then Kotiya counts each label as the whole day. | Dulan gives the 4 times; we then remove the interim mark. |
| E | **The season draft for 68 things** (`research/kotiya-2/season-68/`): may it go into the database? A possible Wasgamuwa closure (1 Sep–15 Oct) is still to check. | Without it these things count as open every month. | Approve after a local check of Wasgamuwa. |

## 3. After WP1: east coast

Today Trincomalee needs about 16 nights and Arugam Bay about 10 before Kotiya can plan them (defect N10). The design is in `09-east-coast-design.md`: new route rows in the data, not special code. It is planned for WP3. The 6 questions, one at a time:

| # | Question | Recommended |
| --- | --- | --- |
| 1 | May Kotiya offer a short east-coast trip, Trincomalee or Arugam Bay in 6–9 nights, with a 1-night stop on the way there and back (for example Sigiriya or Kandy)? | Yes |
| 2 | Which months? | April–September, the east-coast season in our data; in other months only when the guest asks for the place. |
| 3 | Is it OK that a 6-night trip has 5 driving days of 3–5½ hours? | Yes, but only when the guest asked for the place; not offered on its own to Relaxed guests. |
| 4 | The Summer route goes from Trincomalee to the hills, but that road is too long for one day. May the route return from Trincomalee via the old cities? | Yes |
| 5 | Names and plain lines for the new trips? | Kotiya drafts them; Dulan approves them. |
| 6 | Is there a train or a flight to the east coast that we want to sell? | Not now. |
