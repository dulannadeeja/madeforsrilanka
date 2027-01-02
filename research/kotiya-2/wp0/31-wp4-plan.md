# WP4 plan: hotels and the commercial side (2027-01-02)

Status: **plan, approved order** (Dulan 2027-01-02). Built on **sample** prices until the owner gives real ones. The rows are the WP4 rows of `04-trace-169.csv` (Q03.8, Q07.7, Q09.1–Q09.10, Q10.1–Q10.10, Q12.6) and Dulan's "Full commercial in v1" (decisions.md 2026-12-17).

## What exists today (read-only map, 2027-01-02)

| Part | Today |
| --- | --- |
| Hotels | `hotels`: one row per place and level (Simple, Boutique, Luxury), 21 sample rows in 7 places. No rooms, no rates on the row |
| Hotel price | `price_settings` `hotel.<level>.per_room_night` (70 / 130 / 260, samples), the same level at every stop; Christmas `hotel.peak_percent` (50) |
| Kotiya 2.0 stays | `hotel: null` on every stay (`schedule/days.ts`); no hotel is chosen; only the level is priced |
| Rooms | counted, not stored: `ceil(heads / 2)` or the link's `rooms=` (`pricing/trip.ts`) |
| Car | a price tier by heads in the car line; the `vehicles` table is read only by the cost model |
| Rates with dates | none (no start or end date on any rate) |
| Margins and cost | `pricing/cost.ts`, `margin.*`, `cost.*`; the cost model is **off** (`pricing.cost_model` 0) |
| Quotes | `quotes` holds the price for 7 days (`quote.hold_days`); no version |
| Deposit | 30% (`booking.deposit_percent`), rounded up to USD 5; no "pending confirmation" line |
| Booking on the live site | closed until `BOOKING_OPEN=1` |

## Decisions for WP4 (Dulan, 2027-01-02)

| Question | Answer |
| --- | --- |
| Order | **Booking first, then hotels** |
| Hotel data | **AI research of real hotels**, confirmed once: **real names shown on the site**, with a "sample price, we confirm" line |
| Deposit | **On as soon as merged**, confirmed once: **on at merge** for Kotiya 2.0 trips (real money still needs PayHere live mode) |
| Hotel pick | **By level, first of the stop**; the 2 others are choices. Matching by character later, with real data |

## The steps

| Step | What | Trace rows | Needs first |
| --- | --- | --- | --- |
| **WP4-1 Booking** | A Kotiya 2.0 trip can be booked with the conditional deposit, open at merge (not behind `BOOKING_OPEN`). Quote, Book, My booking and the emails say the price and hotels are pending confirmation by our crew. Booking status and payment status apart (new, pending confirmation, confirmed, cancelled; unpaid, deposit paid, paid, refunded). PayHere callback tests for a Kotiya 2.0 plan | Q10.8 (P0), Q12.6 | the refund and balance questions below |
| **WP4-2 Hotel research** | Real hotels for each of the 23 stops: 3 levels × 3 choices (about 200), each with a source link and "AI research, not checked". Names, area and a short line only; prices stay the sample level prices. Researched by Sonnet agents, checked by the top model | Q09.1 | — |
| **WP4-3 Hotels in the trip** | Kotiya 2.0 sets a hotel on each stay: the stop's first hotel of the guest's level; 2 others as choices. The checker refuses a hotel of another stop. "Where you stay" shows the names with "sample price, we confirm"; the guest can swap to a choice (Make it yours, held prices). Knowledge format 3 | Q09.3, Q09.9, Q09.10 | WP4-2 |
| **WP4-4 Rooms and car** | Rooms for the group (double, twin, triple, family) stored on the plan; the car from the `vehicles` table by seats and luggage; priced from them | Q09.4, Q07.7, Q10.6 | WP4-3 |
| **WP4-5 Dated rates** | A rate table: hotel, room kind, start and end date, price, currency, sample flag. A rate past its end date makes a quote "needs checking", not a price. Quote versions (a changed plan is a new version; the old one stays) and "ready to quote" states | Q09.8, Q10.4, Q10.7, Q10.9 | WP4-4 |
| **WP4-6 Margins and money rules** | Margins by kind with a minimum, a contingency line, discounts with limits; exchange rates saved with each quote; estimated vs actual profit. The cost model stays off until the owner's numbers | Q10.1, Q10.2, Q10.3, Q10.5 | owner numbers to switch on |
| **WP4-7 Later** | Budget profile, hotel character (quiet, pool, family rooms), access for wheelchairs and older guests, exceptional stays as anchors, the hotel's area for day trips | Q03.8, Q09.2, Q09.5, Q09.6, Q09.7 | real hotel data from the owner |

Each step: measure first, test first, the full check and build before each commit, one commit per change, Dulan merges. Money rules get a test each (app/AGENTS.md). Every sample stays labelled.

## Questions still open (asked before the step that needs them)

| # | Question | Step |
| --- | --- | --- |
| W1 | When is the rest of the money due (the balance), and how? | WP4-1 |
| W2 | What happens to the deposit when our crew cannot confirm the price or hotels (full refund, or a new price the guest accepts)? | WP4-1 |
| W3 | What does the "pending confirmation" line say, and how long does the crew take to confirm? | WP4-1 |
| W4 | Which room kinds do we sell (double, twin, triple, family room), and at what price compared with a double? | WP4-4 |
| W5 | Meal plans (breakfast only, half board) and villas: in v1 or later? | WP4-4 / WP4-5 |
| W6 | The owner's real costs, margins and hotels, to replace the samples | WP4-6 |
