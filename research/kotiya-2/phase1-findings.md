# Kotiya 1 findings from the Phase 1 property test

Test: `app/src/lib/kotiya/validate/ready-trips.property.test.ts`, 2000 random answer sets, seed 42, rules 2.0.0 (checked 2026-12-17).
Each answer set goes through today's planner, then the new checker. 556 of 2000 sets still show something below.
Exact "known" cases are in `app/src/lib/kotiya/validate/known-violations.json` (24 keys). Kotiya 2.0 must not repeat any of them.

Words: "beach tail" = the extra beach nights Kotiya 1 adds at the end of a trip, after the last stop.

| # | Rule | Trips | Count (answer sets) | Example answers | What Kotiya 1 does | What Kotiya 2.0 does |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | askedNights | slow-coast-healing 33, summer-family 26, full-island 51, wildlife-whales 17, green-season-east 10, ayurveda-retreat 7, ramayana-trail 3, kandy-perahera 2, the-classic 1, winter-sun 1, family-island 1 | 152 | friends, Jan, 3 nights, tiles Ayurveda + Wildlife: slow-coast-healing, 6 nights. Family, Aug, 34 nights, tile Adventure: summer-family, 28 nights. | Answers with the closest trip and says so. Not an error. | Does the same, with a stated reason (S07-15). Not a known-violation: the test counts askedNights only when Kotiya 1 offers the trip at the asked nights (`fitsFor`). |
| 2 | beachStay | winter-sun (tangalle, mirissa, galle, trinco, arugam), ayurveda-retreat (bentota) | 1117 | Couple, Aug, 28 nights, tile Wildlife: winter-sun east route, Arugam 7 and Trincomalee 8 nights. | The trip is designed with more than 6 nights at one beach. The 6-night cap is for nights Kotiya adds (decisions.md 2026-12-11, 2026-12-14). | Each stop has its own max nights. Listed as designed stays (controller ruling R1). |
| 3 | beachStay | big-kids-island (arugam) | 1 | Family, Jun, 24 nights, tiles Adventure + Beach: Arugam 5 nights in the route, then 2 more in the beach tail = 7. | Real fault: the beach tail pushes one beach to 7 nights. | Never plans a stop above its max nights. |
| 4 | openInMonth | wildlife-whales, wildlife-birds (whales), family-island (snorkel) | 13 | Slow, May, 6 nights: wildlife-whales with whale watching, which is closed in May. | Keeps the closed thing and has no open nearby thing to offer. (Minneriya has one: Kaudulla or Hurulu. The adapter swaps it, as the page tells the guest.) | Never plans a closed thing; leaves free time or an open alternative (S06-07). |
| 5 | dayLimit | summer-family (11 days), summer-honeymoon (2), big-kids-island (2), surf-chill (1) | 43 | Solo, May, 17 nights, tiles Beach + Wildlife, no hard climbs: surf-chill, day 13, Yala to Trincomalee 530 min. Family, Jun, 24 nights: day 18, Udawalawe to Trincomalee 520 min. | The beach tail starts with the drive from the last stop to the first beach. It is not checked against the 6 hour driving limit. | Checks every move, also the one to the beach tail, and picks a nearer beach (S05-03). |

Checker fix found on the way: the checker first had no map points, so it counted side trips too long (surf-chill day 2 showed as over the limit while the trip page says it is fine). Fixed in commit "fix(kotiya): checker uses coordinates like the trip page".
