# WP3 fix 5: options that are really different (2026-12-31)

Dulan: "Strict, lower the bar", then "Same trip, new name line". Algorithm 2.34.0. Numbers from the 766 golden answers.

| | Before | Strict only | Built |
| --- | --- | --- | --- |
| Answers with 1 / 2 / 3 options | 95 / 334 / 337 | 189 / 348 / 229 | 95 / 334 / 337 |
| Another idea repeats an earlier name and line | 176 | 0 | 0 |
| Another idea shares 2/3+ of nights with Best fit | 127 | 0 | 16 |
| Best fit and Slower pace share the name (same trip, slower) | 191 | 191 | 191 |

- A lower bar (40%, 30%, 20%, 0% of Best fit's score) found no more trips: the missing ones are not weak, they do not exist. 147 of the 189 one-option answers have only one route type for their nights and month (e.g. 18 nights: only The Whole Island, Slowly).
- Built (rank/pick.ts, planner/names.ts): another route type first; else the same route type with half its stops different and its own line, "The same kind of trip, with Yala, Kitulgala, Hikkaduwa and Hiriketiya."; last, another route type with more stops in common. 168 options have their own line. 433 answers moved.
- Later idea (not built): new trips for the night counts with only one route type.
