# Benchmark: our recommendations vs competitor packages (2026-12-06)

Decided by Dulan, 2026-12-06 (see decisions.md). Work in progress.

| File | What |
| --- | --- |
| `scenarios.json` | 30 guest types (who, month 0=Jan, nights, interests) |
| `ours-app.json` | Our live engines on the app's data (102 things, trip add-ons): the planner's trip, nights, price (Boutique, samples), "Also good", home 3 trips, Kotiya's 5 picks |
| `conflicts.txt` | Scan of every listed trip: things out of season, hard days for families or slow travellers, long drive days (5 h or more; missing roads estimated as straight line x 1.35 at 45 km/h) |

| `theirs.json` | 58 competitor packages (4–5 per guest, opened 2026-12-06 or reused from earlier research), with URLs, routes, inclusions and prices as shown; `like_for_like` marks private driver trips with similar hotels |

| `scores.json` | Independent scores per guest (7 criteria, 0–2), ours vs the best competitor |
| `findings.md` | The report: totals, ranked problems, strengths |
