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
| S8 | Clean-up: Kotiya 2.0 keeps its own `Who` and day count; `RULES` keeps only what the trip page uses, renamed as trip-page rules; old saved answers (`mfsl-kotiya`) and old `/plan?…` links still open the planner | `lib/kotiya-rules.ts` (planner numbers), the last Kotiya 1 tests. **Built 2026-12-30** (see the S8 row in §5) |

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

## 5. Ready trips and extensions, after Dulan's ChatGPT review (added 2026-12-30) [R]

Source: `research/kotiya-2/ready-trips-and-kotiya-chatgpt-2026-12-30.md` (advice). Dulan's own rule from it: ready trips are not cut shorter; they can be extended. Kotiya 2.0 builds trips of its own; it does not rearrange ready trips. S1–S8 above stay as they are; S7b already built the "never shorter" part.

| Step | What | Waits on |
| --- | --- | --- |
| S7c | Trip page: "Make it yours" is renamed "Extend your trip" and the Kotiya box "Build your own trip with Kotiya" (RQ2). Kotiya box: "Short on time, or want something different?" opens the planner with this trip's feelings, the guest's group, hotel level and month, but **not** its nights; Kotiya 2.0 builds a new trip and is not held to this route. **Built 2026-12-30** (`feat/kotiya-2-s7c-trip-link`) | — |
| S8 | As above: delete Kotiya 1. **Built 2026-12-30** (`feat/kotiya-2-s8-delete`): Kotiya 1 code, tests, page text and the weekly sweep deleted; `RULES` keeps `addedPerStop` and `beachStay` | — |
| E1 | Mark each ready trip's fixed parts in the data (stops, order, own nights, fixed things) and that extensions join only after the trip (RQ4). **Built 2026-12-30** (`feat/kotiya-2-e-extensions`): `lib/trips/extensions.ts` (`fixedParts`, `keepsFixed`, `extKinds`, `EXT_NIGHTS`); the trip's own days are its fixed parts (no new column); a beach trip offers no beach nights (EQ1) | RQ3, RQ4 |
| E2 | Extensions as small modules from Kotiya 2.0's knowledge (all four at once, RQ3: wildlife, hill country, wellness, Coastal Living; Coastal Living as an extension before its own page, RQ5); each joined trip checked by Kotiya 2.0's checker (roads, season, nights at a stop, pace); only extensions that pass are shown, with the reason **E2a built 2026-12-30**: the data it needs, Ahangama and Hiriketiya as trip-page stops (EQ9) and the sample "Ayurveda treatment at your hotel" (EQ8), seed + migration 0073. **E2b built 2026-12-30**: `ext=wild:2,coast:4` on the trip page (`extParts` in `lib/trips/extensions.ts`): the stays, the nights, the price (like added nights + the main thing's ticket), the day list, the booked trip, Book's summary and the Kotiya 2.0 copy (same price, tested); wellness waits for E3. **E2c built 2026-12-30**: every ready trip and route × 6 extension choices × 12 months through Kotiya 2.0's checker (`validate/extensions.property.test.ts`, over 1,000 joined trips): no rule fails that passes without the extension. It found two faults, now rules in `extParts`: a thing the trip already has is not taken again, and the last stay is at most 6 hours from the airport. Next: E3 | E1, RQ3 |
| E3 | Price: the extension's nights, car days and tickets at the ready trip rates (SQ2), shown as "Trip" + "Extension" = total. **Built 2026-12-30**: wellness one treatment a night (Dulan), on in the link; `derive().split`; cost-model km and tickets; the Kotiya 2.0 copy prices the same (tested). Money review: see HANDOVER | E2; money review |
| E4 | Trip page buttons and wording for extensions. **Built 2026-12-30**: "Add a stay after your trip" in "Extend your trip" (`extOffers` in `lib/trips/plan.ts`, `ExtStays` in `MakeItYours.tsx`); wording a draft | RQ2, E2 |

Rules for E1–E4: one knowledge and one checker (no second engine); a ready trip never gets shorter or loses a fixed stop; an extension never shows as booked before we confirm it.

Answered 2026-12-30 (decisions.md, EQ1–EQ7): no extension of the trip's own main kind (a beach trip gets no sea extension); for other trips both beach nights and Coastal Living; nights wildlife 2–3, hill country 2–4, wellness 3–7, Coastal Living 2–14, beach nights 1–14; up to 2 extensions, a sea one last; wellness = an Ayurveda stay with one treatment a day; each extension includes its main thing, other days free.

Questions for Dulan, one at a time:

| # | Question | Recommended |
| --- | --- | --- |
| RQ1 | The trip page's Kotiya box: change it to "Short on time, or want something different?" and carry the trip's feelings, not its nights (S7c)? | Yes, small, before S8. **Answered 2026-12-30: yes, before S8** |
| RQ2 | The buttons: rename "Make it yours" to "Extend your trip" and the Kotiya box to "Build your own trip with Kotiya"? | Yes, but only when E2 is built. **Answered 2026-12-30: change them now** (with S7c) |
| RQ3 | Which extensions first? | Wildlife (2–3 nights) and hill country (2–3 nights), next to today's beach nights. **Answered 2026-12-30: all four at once** (wildlife, hill country, wellness, Coastal Living) |
| RQ4 | Where may an extension go? | Before or after the trip only, at first; inside the trip later. **Answered 2026-12-30: after only** |
| RQ5 | Coastal Living: keep the 2026-12-18 order (its own page first), and later offer it as an extension too? | Yes. **Answered 2026-12-30: extension first, its own page later** (changes the 2026-12-18 order) |
