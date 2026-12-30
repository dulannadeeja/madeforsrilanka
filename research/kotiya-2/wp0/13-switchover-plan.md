# Kotiya 2.0 on the site, Kotiya 1 deleted: the switchover plan (questions answered by Dulan, 2026-12-30)

Date 2026-12-29. Decision (decisions.md, Dulan 2026-12-29): Kotiya 2.0 goes on the site as soon as possible and Kotiya 1 is deleted completely, with no switch back. Base: branch `feat/kotiya-2-wp2-publish`. Facts from the code [V]; recommendations [R]; questions for Dulan [Q].

## 1. Where Kotiya 1 is today [V]

| Screen | Kotiya 1 parts it uses |
| --- | --- |
| Home, "Plan your kind of trip" | `lib/match.ts` (`matchTrips`, `SEASONS`), `lib/planner.ts` (`TRIP_FEELS`, `MAX_FEELS`), `lib/data/match.ts`, `components/home/PlanKind.tsx`; "Continue planning" (`components/planner/KotiyaContinue.tsx`, `lib/useKotiya.ts`) in the layout |
| The planner `/plan` | `components/planner/Planner.tsx`, `lib/data/planner.ts`, `lib/planner.ts` (questions, `chooseTrip`, `kotiyaNights`, `planQuery`), `lib/kotiya-rules.ts` `RULES` |
| Things to do, "Kotiya's picks" | `components/things/KotiyaPicks.tsx`, `lib/thing-picks.ts` |
| Trip page, booking, basket | No planner, but `lib/trips/plan.ts` (`derive`, `planFromQuery`, `planToQuery`) reads `RULES` and the nights rules of `lib/trips/liking.ts` for its own + / − |
| Kotiya 2.0 itself | Borrows `Who` from `lib/planner.ts` and the day count from `lib/trips/day-load.ts` |

Kotiya 2.0 is not on any page: nothing outside `lib/kotiya/` calls `planTrips`. It gives up to 3 options, each a made-to-measure itinerary (stays, days, things, reasons). It has **no price** yet (its score's commercial part is 0; prices were WP4), and no page shows an itinerary.

About 30 test files and 4 test-data files exist only for Kotiya 1, among them the 9,099-answer freeze test.

## 2. The big choice [Q]

What does a guest get from the planner?

| | A. Kotiya 2.0's own trip (recommended) | B. Kotiya 2.0 picks one of our ready trips |
| --- | --- | --- |
| What the guest sees | A made-to-measure trip on a new "Your trip" page: days, hotels by stop, map, price, Book | One of the 31 ready trips with its nights set, on today's trip page |
| Uses what Kotiya 2.0 is built for | Yes: its own routes, must-dos, asked stops, honest reasons | Only partly: Kotiya 2.0 plans free routes, not ready trips, so new code is needed to pick and fit a ready trip |
| New work | A price for any itinerary (hotel nights per stop and level, driver-guide and car per day, tickets, the same price settings as today), the new page, booking from a saved plan | A matcher from Kotiya 2.0's answer to a ready trip and its link (`xn`, `nd`, `cut`) |
| Kotiya 1 fully deleted | Yes | Yes, but Kotiya 2.0 loses much of its value |

## 3. Steps for choice A [R]

One branch and one pull request each; golden grid and `npm run check` at every step; Dulan merges.

| # | Step | Deletes from Kotiya 1 |
| --- | --- | --- |
| S1 | WP2 ticket 1, published knowledge (built) | — |
| S2 | Kotiya 2.0 on the server: one server action plans from the published knowledge, with a 5-second limit; every answer saved for 30 days (WP2 ticket 3, Dulan 2026-12-29) with an id. **Built 2026-12-30:** `POST /api/kotiya/plan`, `lib/kotiya/serve/serve.ts`, table `kotiya_answers` (migration 0071); no page calls it yet (S4/S5) | — |
| S3 | Price an itinerary on the server (money rules get their tests and a money review): the same `price_settings` and hotel levels as ready trips. **Built 2026-12-30:** `lib/pricing/itinerary.ts` (`priceItinerary`, rates `getItineraryRates`); every ready trip priced both ways gives the same lines; Ayurveda: each planned treatment (Dulan 2026-12-30) | — |
| S4 | The "Your trip" page `/your-trip/<id>`: days, stays, map, price; Book and "Send me this plan" from the saved plan (the price is checked again on the server, never taken from the browser) | — | **S4a built 2026-12-30:** Book and "Send me this plan" price a saved plan (`plan=<id>`) on the server; sent or booked plans are kept (Dulan 2026-12-30: the page looks like a ready trip page; an added extra costs its "On your trip" price). **S4b built 2026-12-30:** the page `/your-trip/<id>` (days, photos, Kotiya's notes, hotel levels, rooms, price, Book, "Send me this plan", phone price bar). **S4c built 2026-12-30:** "Make it yours" (add nights at a stay, add Kotiya's extras at their "On your trip" price).
| S5 | `/plan` shows Kotiya 2.0's options (the same questions, the answers Kotiya 2.0 takes). **S5a built 2026-12-30** (`feat/kotiya-2-s5-planner`: each child's age, picks, cards); **S5b built 2026-12-30** (`feat/kotiya-2-s5b-delete`): the planner page loads no Kotiya 1 data (3 numbers from the server). Deleting the Kotiya 1 planner code moved to S8: about 25 tests mix it with the home and trip-page rules that S6 and S7b replace, so it goes once nothing on the site uses Kotiya 1 (builder, 2026-12-30) | `lib/planner.ts` planning parts, `lib/data/planner.ts`, `liking.ts` planner parts, their tests |
| S6 | Home cards from Kotiya 2.0 (no nights: it plans per route). **Built 2026-12-30** (`feat/kotiya-2-s6-home`): a season = its first month, groups as their price (Dulan); `lib/match.ts` and its tests go in S8 | `lib/match.ts`, `lib/data/match.ts`, the freeze test, `src/sweep/` |
| S7 | Things to do picks chosen by Kotiya 2.0 from its own data (SQ4): the guest's interests, month and group, live things only. **Built 2026-12-30** (`feat/kotiya-2-s7-things`): Kotiya 2.0's rule, filled to 5 (Dulan); `lib/thing-picks.ts` deleted | `lib/thing-picks.ts`, `KotiyaPicks` on Kotiya 1 |
| S7b | Ready trip pages: only add nights at the trip's own stops and extra things to do (SQ3); the code moves out of Kotiya 1. **Built 2026-12-30** (`feat/kotiya-2-s7b-trip`): no fewer nights; `cut`, `sug`, `kb` no longer read; beach nights at the end kept (Dulan) | `planShorter`, `planLonger`, `cut`, `sug`, `nd` (old links still open, without them) |
| S8 | Clean-up: Kotiya 2.0 keeps its own `Who` and day count; `RULES` keeps only what the trip page uses, renamed as trip-page rules; old saved answers (`mfsl-kotiya`) and old `/plan?…` links still open the planner | `lib/kotiya-rules.ts` (planner numbers), the last Kotiya 1 tests |

Known costs:
- Guests may get a less good trip until WP3 (no quality comparison yet; Dulan accepted this).
- Speed on a Vercel function is not measured yet (slowest grid answer 4.9 s in this container).
- Kotiya 2.0 runs on sample data (season scores, minutes).

## 4. Questions for Dulan, one at a time [Q]

| # | Question | Recommended |
| --- | --- | --- |
| SQ1 | A or B (§2)? | A. **Answered 2026-12-30: A** |
| SQ2 | The price of a made-to-measure trip: the same rates as a ready trip (hotel per night by level and stop, driver-guide and car per day, tickets)? | Yes, the same rates. **Answered 2026-12-30: the same rates** |
| SQ3 | The ready trip pages keep their own + / − nights and shorter or longer trips (today Kotiya 1's rules): keep them as trip-page rules, or take them out so guests change a trip only in the planner? | Keep them, renamed as trip-page rules. **Answered 2026-12-30: only add nights at the trip's own stops and add extra things to do; shorter trips, fewer nights and new stops only in the planner** |
| SQ4 | "Kotiya's picks" on Things to do: keep the same picks without the Kotiya name, or remove them? | Keep, renamed "Popular now". **Answered 2026-12-30: picks from Kotiya 2.0** (new work, S7) |
