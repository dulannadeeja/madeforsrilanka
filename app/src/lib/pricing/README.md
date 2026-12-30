# Price engine (step 3)

Every price on the site is worked out here. Pages only show the results. Rules: `../../../../decisions.md` and `../../../../website/product-truth.md`.

| File | What it prices |
| --- | --- |
| `trip.ts` | Ready trips: car + driver-guide by group size; hotels (or the driver-guide's stay with own hotels); tickets by age; Ayurveda; treatments; honeymoon surprise; things to do; a hotel changed per stop (`hotelAdjustment`); the 30% deposit |
| `itinerary.ts` | Kotiya 2.0 trips (switchover S3; Dulan 2026-12-30, "Same rates"): the trip becomes a `TripPlan` for `priceTrip`, so every rate, the rounding and the cost model are the ready trips' own. In Kotiya 2.0 "included" means planned: each planned thing costs its ticket (once), else its "On your trip" price, else nothing (Dulan 2026-12-30); a ready trip keeps its page's way for its own included things and the extras added. Free time = nothing; 0–17 is a child, as on Book; honeymooners get the surprise; Christmas nights from the arrival date (Book) or the trip's start; a ready trip keeps its treatment package (an optional one with the Ayurveda tile); a built trip prices each planned treatment, no 3-day add-on. Known difference: a ready trip's second Udawalawe safari in Sep–Oct (its trip page charges the ticket twice) is one ticket here; the Kotiya 2.0 planner does not repeat a safari. Rates: `getItineraryRates()` (`lib/data/catalog.ts`). `itinerary.test.ts` prices every ready trip both ways (3 groups) and needs the same lines, and checks every planned thing is charged in real Kotiya 2.0 trips |
| `hire.ts` | Car + driver-guide by the day: vehicle by group size, day rate, km included per day, extra km, expressway tolls, the driver-guide's stay, things to do, days over about 6 h of driving |
| `own-hotels.ts` | Own hotel distance check: free within 15 km, otherwise there and back at the km rate |
| `geo.ts` | Road legs (known legs first, otherwise straight line × 1.35 at 45 km/h) and tolls |
| `experiences.ts` | A thing to do for N people (price for 2 + each extra person, rounded up to USD 5) |
| `currency.ts` | Display in USD, EUR, GBP or AUD (charged in USD) |
| `settings.ts` | Loads the amounts from `price_settings` (samples until the owner sets them) |

## Rules every result follows

- Whole USD.
- The total is rounded up to USD 5 **inside the first line** (car or day rate), never as a separate fee. The lines always add up to the total.
- The engine returns line **keys** (`car`, `hotels`, `tickets`…) and numbers. Pages turn keys into words, in English now and German later.

## Tests

`pricing.test.ts` checks 211 trip cases, 8 car hire cases, distances and things to do against the **mockup's own results** (`golden.test-data.json`, made from `website/fresh-short.html`), plus each money rule on its own.

One deliberate difference from the mockup: a road has one length both ways. The mockup had Yala → Mirissa as 141 km but Mirissa → Yala as 139 km. We use 141 km both ways; the one case affected is noted in the data.
