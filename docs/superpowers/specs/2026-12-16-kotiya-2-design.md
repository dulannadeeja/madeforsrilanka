# Kotiya 2.0: design (2026-12-16)

The decisions are in `decisions.md` (lines of 2026-12-16). This file explains the design. Where they differ, `decisions.md` wins.
Source of the idea: a ChatGPT chat Dulan shared ("modular constraint-based itinerary engine", "destination-first"). Its rule summary of today's Kotiya was checked against `app/src/lib/kotiya-rules.ts` and is correct.

## 1. The change in one line

| Today (Kotiya 1) | Kotiya 2.0 |
| --- | --- |
| Pick one of 31 trips, then stretch or cut it (2× / half) | Build the trip from **stop blocks** along an approved **route skeleton**, then check it |
| Package-first | **Destination-first**: Sri Lanka knowledge in the database, the engine builds |
| One trip + "Also good" | **3 built trips: Best match, Slower pace, Alternative** (a ready trip only when building fails) |
| Rules spread across `match.ts`, `planner.ts`, `liking.ts` | **Hard rules** (never broken, checked by an independent checker) and **soft wishes** (the score) |
| Freeze test: "did the answer change?" | **Property tests**: "is every answer valid?" (`fast-check`), plus snapshot tests per version |

No AI inside the engine (2026-12-15). An AI local-expert agent writes knowledge **content** before the site runs (blocks, nights, skeletons), marked sample; Dulan approves.

## 2. Three layers

| Layer | Holds | Changed by | Where |
| --- | --- | --- | --- |
| Knowledge | Regions, stops, stay blocks, links between stops, skeletons, roads, things to do, tags, hotels, seasons, prices | Data change (later: admin screen) | Postgres |
| Rules | Hard rules (ids, limits) and soft-wish weights, with a version | Dulan decides, builder codes | `app/src/lib/kotiya/rules/` |
| Engine | Profile → routes → nights → things → check → rank → price → explain | Builder | `app/src/lib/kotiya/` |

## 3. Knowledge model (new and changed tables)

| Table | Columns (main) | Notes |
| --- | --- | --- |
| `regions` | `id`, `name`, `kind` (culture, hills, wildlife, coast, adventure, gateway) | Skeletons are lists of regions |
| `places` (existing) | + `region_id`, `min_nights`, `max_nights`, `stop_months` (months it works as a base; null = all year), `status` (`draft`/`live`) | A stop = a place with `stop_kind` set |
| `stay_blocks` | `id`, `stop_id`, `nights`, `title`, `days` (jsonb: per day `title`, `text`, `included[]`, `extras[]`, `effort`), `months`, `is_sample`, `status` | "Sigiriya, 3 nights". The unit Kotiya builds from |
| `stop_links` | `a`, `b`, `allowed` (bool), `months` (null = all), `via` (`road`, `train`), `note` | Which stop may follow which; minutes and km stay in `road_legs` |
| `skeletons` | `id`, `name` (feeling name), `regions` (ordered `region_id[]`), `months`, `who_for[]`, `min_nights`, `max_nights`, `status` | 8–12, AI expert drafts, Dulan approves |
| `trip_stays` | `trip_slug`, `variant`, `position`, `block_id` | The 31 ready trips as lists of blocks |
| `tags`, `thing_tags` | `tags(id, kind: tile/chip/beach-style/need, name)`; `thing_tags(thing_id, tag_id, strength: main/extra)` | Replaces free-text `feelings` and `chip` |
| `experiences` (existing) | + `min_age`, `rain_ok`, `indoor`, `minutes` | Filters for add-ons and families |
| `thing_drives` | `thing_id`, `stop_id`, `km`, `minutes`, `source`, `checked_on` | Drive from every stop within 2 h 30, OSRM-measured |
| `road_checks` | `a`, `b`, `checked_on`, `depart_hour`, `month`, `minutes`, `source` (`google`), `note` | Google is a check only; a person sets `road_legs.minutes` |
| `quotes`, `bookings` (existing) | + `itinerary` (jsonb), `rules_version`, `data_version` | A saved plan never changes |

26 stops in version 1: the 17 we have + Ahangama, Hiriketiya, Pasikudah, Weligama, Madiha/Polhena, Kalpitiya, Haputale, Kitulgala, Wilpattu (sample hotels, OSRM roads). No Jaffna.

## 4. The itinerary contract

One format for ready trips and built trips, used by Kotiya, the trip page, Book, quotes and "Your trip":

```ts
type Itinerary = {
  id: string;                                   // stable hash of the content
  source: { kind: "ready"; trip: string; variant: string } | { kind: "built"; skeleton: string };
  name: string; plainLine: string;              // ready: the trip's; built: skeleton name + stops and nights
  month: number | null; totalNights: number;
  stays: { stop: string; nights: number; block: string | null }[];
  days: { n: number; stop: string; from: string | null; driveMin: number; included: string[]; extras: string[]; effort: "Easy" | "Moderate" | "Hard" }[];
  rulesVersion: string; dataVersion: string;
};
```

## 5. The engine (`app/src/lib/kotiya/`, one app, clear folders)

| Folder | Job | In → out |
| --- | --- | --- |
| `profile/` | Answers → `Profile` (hard needs: nights, month, ages, pace; soft wishes: tile weights, chips, beach styles) | `Answers` → `Profile` |
| `knowledge/` | Load and check the knowledge | db → `Knowledge` |
| `routing/` | Skeletons allowed for the profile → stop sequences (bounded search over `stop_links`, regions in skeleton order, each region 0–2 stops) | `Profile, Knowledge` → `Route[]` |
| `nights/` | For each route, the best split of nights over stay blocks (dynamic programming over the block lengths each stop has) | `Route` → `Stay[]` or none |
| `things/` | Days from the blocks; add-ons per day ranked for the guest (filters, score, variety) | `Stay[]` → `Itinerary` |
| `validate/` | Independent checker: every hard rule, returns `Violation[]`. A plan with any violation is never shown | `Itinerary` → `Violation[]` |
| `rank/` | Soft-wish score; pick Best match, Slower pace (fewest hotel changes and drive hours within 90% of the best score), Alternative (best plan with a different skeleton or 2+ different stops) | `Itinerary[]` → 3 |
| `pricing/` | Adapter to the existing price engine | `Itinerary` → price |
| `explain/` | "Why this trip" lines from the score parts | |

Fallback when nothing passes: the closest ready trip that passes the checker; if none, "Talk to us".

## 6. Rules

- Every Kotiya 1 rule carries over (Dulan, 2026-12-16). A table in `research/kotiya-2/rules-carry-over.md` lists each as **hard** (validator) or **soft** (score), with keep / change / drop advice; Dulan reviews it once.
- Replaced: `RULES.stretch`, `RULES.shrink`, `NIGHT_STEPS`, `pickTrip`'s package choice (by blocks, stop min/max nights and skeletons).
- Hard-rule examples: nights add up; each stop within its min/max; links allowed in the month; day ≤ 10 h and ≤ 6 h driving except airport days; things open in the month; age limits; beach hotel ≤ 6 nights; last stop > 6 h from the airport → a Negombo night; Ayurveda trips only with Ayurveda first; honeymoon-only blocks only for honeymooners.

## 7. Pages

- Home "Plan your kind of trip": 3 **ready** trips, picked by the new engine (the ready trip whose itinerary scores best for the answers).
- Kotiya (`/plan`): 3 built trips (cards: name, plain line, price, 2 why lines). Optional beach-style chip row when Beaches is a tile (DESIGN.md first).
- Built trip page: the trip page layout at `/trips/built?it=<encoded itinerary>`; Book and quotes price it again on the server from the itinerary.
- Old links (`/trips/<slug>?xn=…&cut=…`), saved plans and held quotes keep working at their price.

## 8. Road checks

Monthly script: Google Routes API, traffic-aware, for every linked stop pair (both directions, 3 departure hours). Free up to 5,000 a month, then USD 10 per 1,000; budget alert. Results go to `road_checks`. A report lists legs where our time is short by more than 15 min or off by more than 20%. A person sets the new `road_legs.minutes`. Google numbers are never copied as our times. Google is not used for finding places.

## 9. Go live

When built and its tests pass (Dulan, "Live when built"). The release gate: zero hard-rule violations over the property tests and sweeps, nights always equal to the asked nights (or a stated reason), Kotiya price equal to the Book price, p95 build time under 1 s per answer set.
