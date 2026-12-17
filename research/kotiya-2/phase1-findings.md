# Kotiya 1 findings from the Phase 1 property test

Test: `app/src/lib/kotiya/validate/ready-trips.property.test.ts`, 2000 random answer sets, seed 42, rules 2.0.0 (checked 2026-12-17).
Each answer set goes through today's planner, then the new checker. 676 of 2000 sets still show something below: 556 with a failing rule (rows 2 to 5) and, together with those, 152 with the "closest trip" case (row 1). 32 sets are in both groups.
Exact "known" cases are in `app/src/lib/kotiya/validate/known-violations.json` (24 keys). Kotiya 2.0 must not repeat any of them.

Words: an "answer set" is one made-up guest: who, month, nights and what they like. A "violation" is one broken rule in one trip. One answer set can have several violations, so the two counts differ.
Words: "beach tail" = the extra beach nights Kotiya 1 adds at the end of a trip, after the last stop.

| # | Rule | Trips | Count (violations in answer sets) | Example answers | What Kotiya 1 does | What Kotiya 2.0 does |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | askedNights | slow-coast-healing 33, summer-family 26, full-island 51, wildlife-whales 17, green-season-east 10, ayurveda-retreat 7, ramayana-trail 3, kandy-perahera 2, the-classic 1, winter-sun 1, family-island 1 | 152 violations in 152 sets | friends, Jan, 3 nights, tiles Ayurveda + Wildlife: slow-coast-healing, 6 nights. Family, Aug, 34 nights, tile Adventure: summer-family, 28 nights. | Answers with the closest trip and says so. Not an error. | Does the same, with a stated reason (S07-15). Not a known-violation: the test counts askedNights only when Kotiya 1 offers the trip at the asked nights (`fitsFor`). |
| 2 | beachStay | winter-sun (tangalle, mirissa, galle, trinco, arugam), ayurveda-retreat (bentota) | 1117 violations in 501 sets | Couple, Aug, 28 nights, tile Wildlife: winter-sun east route, Arugam 7 and Trincomalee 8 nights. | The trip is designed with more than 6 nights at one beach. Builder reading, to confirm with Dulan: the designed stays of the ready trip are kept. Kotiya 1's own tests allow max(6, the trip's own nights) (`nights-edges.test.ts:394`). decisions.md 2026-12-14 says "at most 6 nights in one beach hotel, also on very long trips". | Each stop has its own max nights. Listed as designed stays (controller ruling R1). |
| 3 | beachStay | big-kids-island (arugam) | 1 violation in 1 set | Family, Jun, 24 nights, tiles Adventure + Beach: Arugam 5 nights in the route, then 2 more in the beach tail = 7. | Real fault: the beach tail pushes one beach to 7 nights. | Never plans a stop above its max nights. |
| 4 | openInMonth | wildlife-whales, wildlife-birds (whales), family-island (snorkel) | 13 violations in 13 sets | Slow, May, 6 nights: wildlife-whales with whale watching, which is closed in May. | Keeps the closed thing and has no open nearby thing to offer. (Minneriya has one: Kaudulla or Hurulu. The adapter swaps it, as the page tells the guest.) | Never plans a closed thing; leaves free time or an open alternative (S06-07). |
| 5 | dayLimit | summer-family (11 days), summer-honeymoon (2), big-kids-island (2), surf-chill (1) | 43 violations in 42 sets | Solo, May, 17 nights, tiles Beach + Wildlife, no hard climbs: surf-chill, day 13, Yala to Trincomalee 530 min. Family, Jun, 24 nights: day 18, Udawalawe to Trincomalee 520 min. | The beach tail starts with the drive from the last stop to the first beach. It is not checked against the 6 hour driving limit. | Checks every move, also the one to the beach tail, and picks a nearer beach (S05-03). |

Rules that check nothing yet, because the data is empty: ageLimit (every min_age is empty), stopNights (no stop has min or max nights), legAllowed (every leg is allowed; it only checks that a leg exists), openInMonth for stops (location_months is empty) and mustDoKept (the test never draws a must-do). So "no violations" for these is not proof. They start to work in Phase 2.

Counts above: beachStay in all is 1118 violations in 502 sets (rows 2 and 3); in total 676 sets show something.

Checker fix found on the way: the checker first had no map points, so it counted side trips too long (surf-chill day 2 showed as over the limit while the trip page says it is fine). Fixed in commit "fix(kotiya): checker uses coordinates like the trip page".
