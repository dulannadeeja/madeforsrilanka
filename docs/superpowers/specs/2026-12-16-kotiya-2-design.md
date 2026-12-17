# Kotiya 2.0: design (2026-12-16, revised 2026-12-17)

**Authority:** the 207 decisions in `research/kotiya-2/chatgpt-207-decisions-2026-12-16.md` (IDs S01-01 … S12-24) are the master specification. `decisions.md` (lines of 2026-12-16 and 2026-12-17) records where Dulan changed them; `decisions.md` wins. This file explains the design and cites IDs.

## 1. What changes

| Today (Kotiya 1) | Kotiya 2.0 |
| --- | --- |
| Pick one of 31 trips, then stretch (2×) or cut (½) it | **Build** the trip: route skeleton → stops → nights → days filled from things to do → check → price (S08-01) |
| Package-first | **Destination-first**: Sri Lanka knowledge in the database |
| One trip + "Also good" | **Best match, Slower pace, Alternative** (S01-06, S08-14); fewer if fewer are valid (S08-15) |
| Rules spread over `match.ts`, `planner.ts`, `liking.ts` | **Central versioned rule registry**: hard, conditional, soft (S10-01, 02) |
| Price engine with sample prices, levels Simple / Boutique / Luxury | **Full commercial engine**, separate from planning, with feedback (S11-01…27), sample costs until real ones |
| Booking closed until `BOOKING_OPEN=1` | **Conditional deposit right after the trip is made**, live with 2.0, also on sample prices (Dulan 2026-12-17) |

Unchanged: no AI in the engine; TypeScript, Next.js, Postgres; OSM + OSRM + MapLibre; road times OSRM × hill factor + 15% plus our own corrections; Google later; the 31 trips stay as products and expert benchmarks (S01-05, S08-16); home shows 3 ready trips; no admin dashboard and no guest accounts in v1.

## 2. Three assets

| Asset | Holds | Where |
| --- | --- | --- |
| **Knowledge** | Regions, clusters, locations (with roles), connections, seasons, things to do, hotels, suppliers, rates | Postgres |
| **Intelligence** | Profile → routing → nights → day scheduling → validator + repair → ranking → explain; versioned rule registry | `app/src/lib/kotiya/` |
| **Operations** | Commercial engine, quotations, deposits, bookings, payments, actual costs | `app/src/lib/kotiya/commercial/`, existing booking code via adapters (S11-27) |

## 3. Knowledge model (reuse existing tables where they fit)

| Area | Tables | Key fields (IDs) |
| --- | --- | --- |
| Locations | `regions`; `clusters`; `places` + `region_id`, `cluster_id`, `roles[]` (stay, excursion, en-route, transport), `min_nights`, `ideal_nights`, `max_nights`, `max_strict` (bool), `status` | S02-01…09; one stay base per cluster preferred (S02-03); recommended max with validated exceptions (S02-05); new locations live after automatic validation (S02-08) |
| Seasons | `location_months(place_id, month, score 0–100, closed, note)`; `experience_months(…)`; `events(id, name, place, dates, verified)`; `overrides(target, from, to, closed, note, by, at)` | S06-01…16 (hard restrictions separate from scores) |
| Things to do | `experiences` + `minutes`, `min_age`, `rain_ok`, `indoor`, `iconic`, `quality`; `tags` (kind: feeling, chip, need, coastal) + `thing_tags(strength: primary/secondary)`; `thing_alternatives`; `thing_drives(thing, stop, km, minutes, source, checked_on)` | S03-01…13 (independent coordinates, local / excursion / en-route discovery) |
| Connections | `road_legs` (existing: km, minutes, source) + `allowed`, `months`, `scenic`, `version`; `train_legs` | S05-01…16 (6 h driving, 10 h days; pace preferences 3 / 4 / 5 h; backtracking penalised) |
| Routes | `skeletons(id, name, stages jsonb: [{region, required, min_nights, max_nights}], directions, months, who_for)` | S08-02…07 (8–12 families, optional stages, clockwise / anticlockwise) |
| Hotels | `hotels` (existing) + `type` (hotel, resort, villa, bungalow, guesthouse, homestay), `rank`, `capacity`; `hotel_rooms(type, max_adults, max_children, beds)`; meal plans | S04-01…15 |
| Commercial | `suppliers`; `rates(supplier, item, model: person/room/property/group/vehicle/session, currency, amount, valid_from, valid_to, season, meal_plan, is_sample)`; `margins(category, target, minimum)`; `allowances`; `discounts`; `fx_snapshots`; `vehicles` (existing); `transfer_services` | S11-01…18 |
| Products | `itineraries(id, snapshot jsonb, rules_version, data_version, algo_version)`; `quotations(itinerary_id, version, lines, totals, currency, valid_to)`; `bookings` (existing) + `reservation_status`, `payment_status`; `payments` (existing); `actual_costs` | S07-17, S11-15…25 |
| Rules | `rule_versions(version, rules jsonb, reason, by, at)` | S10-02, S10-15, S10-19 |

24 launch stops (Dulan 2026-12-17, replaces the 26 of 2026-12-16): the 17 we have + Ahangama, Hiriketiya, Pasikudah, Kalpitiya, Haputale, Kitulgala, Wilpattu; Weligama and Madiha/Polhena are day trips from Mirissa. No Jaffna. 8 regions (adds north-west).

## 4. The itinerary contract

One format for ready and built trips; saved as a snapshot (S07-17, S10-17).

```ts
type Itinerary = {
  id: string;
  source: { kind: "ready"; trip: string; variant: string } | { kind: "built"; skeleton: string };
  name: string; plainLine: string;
  start: string | null; month: number | null; totalNights: number;   // start = arrival date when known (S06-05, S06-06)
  stays: { stop: string; nights: number; transport: "driver" | "transfer"; hotel: string | null }[];
  days: { n: number; stop: string; from: string | null; driveMin: number;
          items: { thing: string; slot: string; minutes: number; kind: "included" | "extra" | "free" }[] }[];
  provisional: string[];                                             // missing data that makes it provisional (S10-10)
  rulesVersion: string; dataVersion: string; algoVersion: string;
};
```

## 5. The engine (`app/src/lib/kotiya/`, one app with clear folders)

| Folder | Job | IDs |
| --- | --- | --- |
| `profile/` | Answers → hard needs (nights, dates, ages, needs, must-dos, mandatory / excluded stops) + soft wishes (8 tiles, weights 1.0 / 0.6 / 0.4, pace, budget) | S09-01…20 |
| `knowledge/` | Load, validate data, versions | S02-08, S03-11, S05-16 |
| `routing/` | Skeletons for the profile → candidate stop sequences, bounded graph search, early filtering, candidate limits, deterministic | S08-04…12 |
| `nights/` | Best split of nights over the stops (dynamic programming, diminishing value per extra night, min / ideal / max, no needless 1-night stops) | S07-02…07 |
| `schedule/` | Fill each day: included and extra things by interest, popularity, quality, convenience, variety; en-route detours; protected free time by pace; one shared schedule over transfer days; must-dos mandatory | S03-03…10, S07-08…11 |
| `validate/` | Independent checker of every hard and conditional rule; never shows a failing plan | S08-18, S10-03, S10-06 |
| `repair/` | Ordered, bounded repairs (swap thing, move night, other route), never relaxing a must-do silently | S10-07…09 |
| `rank/` | Weighted score; Best match, Slower pace, Alternative with meaningful differences | S08-11, S08-14 |
| `commercial/` | Costs per item and model, margins, allowances, discounts, vehicles, transfer-only, hotels and rooms, currencies, quotation; feasibility feedback to the planner | S11-01…18 |
| `explain/` | Short guest reasons; detailed internal diagnostics | S10-16 |
| `rules/` | Registry: each rule = id, type, says, decided, version, test | S10-01…05, S10-19 |

Computation limit: return the best validated candidates found, else "Talk to us" (S08-19, S12-17).

## 6. Rules carried over

Every Kotiya 1 rule carries over (Dulan, 2026-12-16) into the registry as hard, conditional or soft. `research/kotiya-2/rules-carry-over.md` lists each with keep / change / drop advice; Dulan reviews it once. Replaced by design: `RULES.stretch`, `RULES.shrink`, `NIGHT_STEPS`, the package choice in `pickTrip`, fixed day texts.

## 7. Guest flow

1. Questions (progressive, S09-09…10): group, 1–3 of 8 tiles (Coastal Living added), nights, month or dates; then pace (Relaxed / Balanced / Active) and 2 needs ticks (no hard climbs, easy walking), hotel level, must-dos, budget (optional).
2. Result: up to 3 built trips with price and 2 reasons each.
3. Built trip page = the trip page layout (days, stays, hotels with 2 alternatives, map, price, change nights, add extras), revalidated on every change (S07-12, S03-08).
4. Book: conditional deposit right away; quote says "price and hotels pending confirmation by our crew" (Dulan 2026-12-17); booking and payment status tracked apart (S11-23).
5. Home: 3 ready trips picked by the engine. Old links and held quotes keep their price.

## 8. Go live (Dulan 2026-12-17: live when built)

Acceptance (S12-16…21): zero known hard-rule failures; commercial integrity (Kotiya price = quote = Book); 100+ real-life cases scored by AI expert reviewers, average 8/10, no point under 6/10; ≥ 95% success on known-feasible benchmarks; 2 s standard and 5 s complex generation; 1,000 simulated profiles first, growing in batches; every fixed bug gets a permanent test.
