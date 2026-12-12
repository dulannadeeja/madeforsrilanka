# Final strict review: verdict (Agent 5, 2026-12-10)

Written by an AI (Opus), not a real Sri Lankan guide. Dulan or a real guide must confirm every "best" call. This file is advice only. Nothing else in the repository was changed.

**What was judged:** the 23 live trips (not 24), the 102 things to do, and the engine in pull request #96 (not merged yet). Details stay in the 4 agent files: `1-gaps.md`, `2-trips.md`, `3-tourists.md`, `4-competitors.md`.

Saved by the supervisor (the agent's tool could not save report files). The supervisor re-checked 3 claims against the data: Leopards & Whales Day 3 (Sigiriya to Yala, sold to families), 15 things with empty `months`, and 0 "great" trips in May and October. All 3 hold.

---

## 1. Summary (2 screens)

**Are we the best in Sri Lanka and better than the 10 competitors?** Not yet. We win on price, season honesty and a planner nobody else has. We lose on trust (no reviews, no named person). Ten trips have a "must fix". Most fixes are small.

| Area | Verdict | Main reason |
| --- | --- | --- |
| Trips | **Fail** | 10 of 23 trips have a must-fix. Leopards & Whales (sold to families) has a 12 h 40 day with 8 h 40 of driving. 4 routes end with a 5 h 40 to 7 h drive on the flight day. 5 trips do not include the thing they are named for. |
| Things to do | **Close** | 102 good things, no elephant rides. But 15 have best months only in text (the engine sees "all year"), and 35 are on no live trip. |
| Engine (#96) | **Close** | Our best trip for 27 of 50 tourists (strict), 38 of 50 by the panel's own lists. Main fault: a shorter trip loses its beach nights first, and a short trip can get up to 7 extra beach nights. |
| Practical planning | **Fail** | The engine never checks the drive to the flight. 3 trips sold as "slow" change hotel almost every night. No plan for night arrivals (19 of 23 trips start with a 3 h 30+ drive). |
| Seasons | **Close** | The two-coast rule is right on every trip. But May and October have 0 "great" trips for any group, November has none for families or slow guests, and Minneriya (included on 3 summer trips) is closed in June in our own data. |
| Prices | **Close** | Far below every private rival we could read (samples, search snippets). But tickets are a flat USD 110 for every trip and hotels cost the same at Christmas as in June: some trips may sell at a loss. |

**Top 10 fixes** (ranked by how many guests they help; details in section 2)

1. Price tickets per activity and add a Christmas–New Year hotel rate.
2. When Beaches or Surf is ticked, cut other stops first; cap extra beach nights.
3. Train start rule on the 15 train trips while Kandy–Nanu Oya is not confirmed open.
4. Fill `months` for the 15 things with best months in text; fix Minneriya in June.
5. Check the flight-day drive in the engine; fix the 7 over-long days.
6. Include the named thing on 5 trips.
7. Put one "great" trip live for October–November (and May).
8. Max one hotel change every 2 nights on trips marked "slow".
9. Stop giving family trips to slow couples (no-climb and "who for" rules).
10. Trust: real guest words, the real driver-guide's face and name, "land only" next to every price.

**Home vs planner (18 of 50 the same).** This is mostly the decided behaviour (decisions.md:1037). Of the 32 that differ, the planner's trip is in the panel's own "best" list for 23: the planner was right to use the guest's nights. Only 9 are real problems, and in 7 of them home was wrong too. Only 2 guests (T19, T50) got a better trip on home than in the planner. Fix: one line on the home card, "Kotiya fits this to your nights", plus fixes 2 and 9.

**Spot-checks:** 17 claims checked. **11 hold, 4 partly, 2 wrong** (table in section 9).

---

## 2. Top 10 fixes

| # | What | Why (proof) | File or trip | Job |
| --- | --- | --- | --- | --- |
| 1 | Turn on per-activity tickets. Add a peak hotel rate for about 20 Dec – 5 Jan. | Every booking. Tickets are one flat USD 110 per adult (`website/product-truth.md:125`). Leopards & Whales tickets cost about USD 207 per adult from our own samples (`ticket-prices.json`: yala 42 + jeep 55, udawalawe 45 + 65, whales 60, for 2 adults); 48 Hours in the Hill Capital about 18. No season in `app/src/lib/pricing/` (grep: no "season", no "peak"). Our own month note says Christmas weeks are peak prices. | `pricing/trip.ts` (a cost model exists, lines 89-105), `price-keys.ts`, Christmas trip | Medium. Owner sets the rates. |
| 2 | Shortening: when Beaches or Surf is ticked, take nights from other stops first. Stretching: cap one stay at about 6 nights; prefer a longer trip that already fits. | 9 of 50 tourists lost beach nights they asked for (T30: 4 beach nights to 1). 5 got +4 to +7 nights, some with no beach ticked (T15, T34, T49, T42, T47). Cut rule: `wt96 trips/days.ts:78-100` (`shorten`, beach stops score +100) and `match.ts:168-173` (`paceOf`). Stretch window +14 nights and 5% per night: `planner.ts:177-178`. | `trips/days.ts`, `match.ts`, `planner.ts` | Small–medium |
| 3 | Train rule: "We drive you to Nanu Oya and you ride to Ella" until the whole line is confirmed open. Check before each sale. | The train is included on **14** live trips and an add-on on 1 (my count). Kandy–Nanu Oya was still shut in September 2026; a 15 January 2027 "normal service" date is only a headline (`1-gaps.md` finding 2, news snippets). | `STOPS`, `TDAYS` text, trip pages | Small (text) + a monthly check |
| 4 | Fill `months` from `bestMonths` for 15 things. Fix June on the summer trips: Minneriya runs Jul–Oct in our data; use Hurulu (Feb–Jun) in June, or make the S season Jul–Sep. Also fix the swap: Kaudulla is Oct–Dec. | `things-new.json`: kaudulla, hurulu, wasgamuwa, elephant-ride, knuckles-trek, horton-plains, ella-rock, rekawa-turtle-watch, sinharaja, bundala, kumana-safari, gal-oya-boat-safari, wilpattu-leopard-safari, kalpitiya-kitesurfing, anawilundawa-birdwatching (`months` empty). 10 of 50 tourists got a top pick out of season; 5 hit closed Minneriya. `xsea.json` minneriya = Jul–Oct; `FT.S` great = Jun–Sep; `planner.ts:247` SWAPS. | `things-new.json`, `xsea.json`, `FT`, `planner.ts:247` | Small (data) |
| 5 | Let the engine check the flight-day drive (now skipped, `wt96 trips/plan.ts:110-111`). End every trip within about 4 h of the airport. Rebuild Leopards & Whales and Wings & Wild in the south. Give Heart of the Island's waterfalls their own day. | Over-limit days: Leopards & Whales Day 3 12 h 40 / 8 h 40 driving; Wings & Wild Day 8 7 h 40 driving; Heart of the Island Day 8 10 h 40. Flight days: Honeymoon on the Sunrise Coast 7 h (text says 6 h 30), Sunrise Coast & Ancient Kings 7 h, Ride the Waves May–Oct route 5 h 50, Elephants & Sandcastles 5 h 40 (its lead says "Short drives"). Limit: `day-load.ts:10` (10 h, 6 h driving). | 6 trips; `trips/plan.ts` | Medium (routes need a guide) |
| 6 | Include, in the price, the thing a trip is named for. | Wings & Wild: Sinharaja and Bundala are add-ons. Night of a Thousand Drums: the Perahera seat is an add-on. Ride the Waves: no surf lesson included (only `weligama-surf` as an add-on on the Nov–Apr route; nothing on the May–Oct route). In the Footsteps of Sita: Seetha Amman is not a thing; `ravana-falls` is not on the trip at all. The Long Way Round: Anuradhapura is an add-on. | `TDAYS`, `trip-addons.json` for these 5 trips | Small |
| 7 | Put one trip live that is "great" in October–November (and May). | 0 "great" trips for any group in May and October; November only Ride the Waves and Wings & Wild (none for families or slow) (`FT` × `TFT` × `TG`). October and November are now record months (search snippets: Nov 2026 220,539). June also has 0 for slow guests (my count). Ready drafts: "Little Trackers", `culture-temples` (`research/gaps/draft-trips.json`). | New trip | Medium + guide check |
| 8 | On trips marked `slow`: at most one hotel change every 2 nights. Make the "fewer changes" rule fire at half or more. | Heart of the Island: 8 hotels in 10 nights. Misty Hills & the Blue Train: 4 in 4. The Long Way Round: 10 in 21. T03 ticked "fewer" and got 9 changes in 21 nights: `match.ts:179` (`ones*2 > stops`). | 3 trips, `match.ts:179` | Medium |
| 9 | Slow couples: do not cut a trip for a Hard day when the rest-day swap exists; give `slow` ×0 on families-only trips. | T28 and T45 (couples in their 70s) got Elephants & Sandcastles, a families-only trip. `match.ts:90` (wrong group = ×0.5, families = ×0), `match.ts:105` (×0.6 per rule). | `match.ts:90, 105` | Small |
| 10 | Trust: real guest words (with permission), the real driver-guide's photo and name, "Land only, flights not included" next to every price, the money protection we really have. | Every top seller shows stars, a named expert or a brand (`4-competitors.md` findings 1-4). We have 1 finished tour. | Trip pages, home | Small–medium, owner |

---

## 3. Must-have gaps (add)

| Gap | Why | Fill with |
| --- | --- | --- |
| A "great" Oct–Nov trip | Record months; 0 great trips (fix 7) | Draft "Little Trackers" or a culture-and-hills trip |
| Short Buddhist and culture trip (4–6 nights) | Anuradhapura and Mihintale only on the 21-night trip; survey says over-60s travel for spirituality (snippet) | Re-open `culture-temples` or draft "Old Kings & Temple Drums" |
| A better Ramayana trip | India is 22.5% of 2025 arrivals; rivals sell this (section 4) | Add Munneswaram, Divurumpola, Kelaniya; include Seetha Amman and Ravana Falls; a 4–5 night version |
| Summer wildlife beyond Yala | Yala closes about mid-Sep to mid-Oct; Jun–Sep is UK and Dutch school holidays | Wilpattu draft, Kumana, Gal Oya |
| Short family trip (5–6 nights) with hills | T19: no family trip fits; Misty Hills is not for families | Let Misty Hills list families after fixing its hotel changes, or a new trip |
| Arrival and last-day options | Day 1 and the last day are empty on every trip; 8 Colombo/Negombo things are on no trip | Colombo half-day, Negombo lagoon; a "landed at night" first night near the airport |
| Planner chips: vegetarian, halal | Only "vegan", "step-free", "pool" (`planner.ts:27`) | Two chips |
| North trip, diving | Real but small; numbers not found | Later, after a guide checks roads and hotels |

---

## 4. Where the agents disagree, and my call

| Topic | Agent says | Other agent says | My call |
| --- | --- | --- | --- |
| Train trips | Agent 1: 13 | Agent 2: 14 included + 1 add-on | **Agent 2.** My count: 14 + 1 (Ride the Waves has it as an add-on). |
| Ramayana rivals | Agent 4: no rival sells a private Ramayana trip | Agent 2: rivals exist | **Agent 2.** Lakpura, in Agent 4's own top 10, sells private Ramayana trails of 5, 6 and 10 days; Ceylon Expeditions shows a 7-night one; srilanka.travel hosts sellers' Ramayana plans (search snippets, 2026-12-10, not opened). Do not claim "only". |
| India's 2025 share | One press source: 27% | Agent 1: 22.5% | **22.5%** (531,511 / 2,362,521 = 22.50%; both numbers from SLTDA search snippets). |
| Home vs planner (18 of 50) | Agent 3: "Should fix" | decisions.md:1037: decided | **Mostly decided.** Only 2 of 50 (T19, T50) are a real home-better-than-planner gap. Add one line on the home card. |
| Ayurveda-only trips | Agent 2: A Month in the Sun and Temples, Tea & Calm hidden unless Ayurveda is ticked: fix | decisions.md:1022: decided | **Keep the decision for now.** But ask Dulan (question 6): retired guests who want 4 weeks without treatments see no 28-night trip. |
| Where the beach-cut happens | Agent 3 cites `match.ts:168-172` and `planner.ts:239-244` | Code | **Claim holds; lines partly wrong.** The trip page cuts in `trips/days.ts:78-100`; `match.ts` scores; `planner.ts:239-244` only sets how many nights. |
| Kumana and Gal Oya months | Agent 1: both May–Jul | Data | **Data:** Kumana Apr–Jul, Gal Oya Mar–Jul. Small. |

---

## 5. Keep (best already, do not break)

| Strength | Proof |
| --- | --- |
| Two-coast seasons: no Dec–Apr trip goes east, no Jun–Sep trip to the south-west beach | `FT.W`, `FT.S`, `TFT` |
| Season notes per month and "ok month" rain lines on the plan | `FT`, `xsea.json`, live page (Agent 3) |
| Honest train wording ("drive to Nanu Oya, then the train") | `STOPS` |
| Ride the Waves has a winter and a summer route | `TRIPS.surf-chill.alt` |
| Calm shapes: Night of a Thousand Drums (2 hotels / 6 nights), Heal & Restore (3 / 14), A Month in the Sun (6 / 28) | Agent 2 script |
| Niche trips with few rivals: 28 nights, Ayurveda with a doctor, Perahera | Agent 4 rows 13, 16, 17 |
| No elephant rides on any live trip | `TDAYS`, `trip-addons.json` |
| Honeymooners get only honeymoon trips; Ayurveda guests with 14 nights get Heal & Restore | Agent 3 T05, T13, T33, T38, T40 |
| Home and planner match the real site (14 of 14), no page errors, no sideways scroll | Agent 3 section 5 |
| Price level far under private rivals | `4-competitors.md` section 4 (samples, snippets) |
| Day-load limits and the "no hard climbs" rest-day swap exist | `day-load.ts:10`, `trips/plan.ts:107-108` |

---

## 6. Questions for Dulan (most important first)

| # | Question | Recommended answer |
| --- | --- | --- |
| 1 | Do we price tickets per activity and hotels by season before selling Christmas? | Yes. At least 20 Dec – 5 Jan. |
| 2 | Must every trip end within about 4 h of the airport, and must the engine check the flight day? | Yes. Add a last night near the airport when the route cannot end close. |
| 3 | When a guest ticks Beaches or Surf, may we keep the beach nights and cut the hills instead? | Yes. And cap one stay at 6 nights; above that, suggest a longer trip. |
| 4 | Is the thing a trip is named for always in the price? | Yes (Perahera seat, surf lesson, Sinharaja, Bundala, Seetha Amman, Ravana Falls, Anuradhapura). |
| 5 | Which trip goes live for October–November? | The "Little Trackers" draft for families, after a guide checks it. |
| 6 | Should A Month in the Sun show only to Ayurveda guests? | No: make its treatments an option. Keep Heal & Restore Ayurveda-only. |
| 7 | Rebuild Leopards & Whales and Wings & Wild in the south only? | Yes. A real guide picks the order. |
| 8 | Max hotel changes on a "slow" trip? | One change every 2 nights at most. |
| 9 | What does a guest read while Kandy–Nanu Oya is not confirmed? | "We drive you to Nanu Oya and you ride from there." Check each month. |
| 10 | Which real person do we show, and what money protection do we really have? | The main driver-guide, once he agrees. Show only true protection; ask a lawyer or the bank. |

---

## 7. What a real local guide must still confirm

- The Kandy–Nanu Oya train status, each month.
- The new order of the wildlife and birding trips; where birders sleep near Sinharaja (Kudawa).
- Minneriya in June: are the elephants there or not?
- 1-night Yala stays: afternoon drive or dawn gate (a 3:30 pick-up from Ella cannot reach a 6:00 gate).
- Real drive times at night from the airport, and on Trincomalee–Kandy and Ella–Elpitiya.
- Which Ramayana places Indian guests expect, and food rules there.
- Oct–Nov weather by place, and the best trip for those months.
- Whether Pinnawala still offers rides; what the Udawalawe Transit Home allows.
- Toilet stops and rest days on long drives.
- The real cost of Christmas weeks at our hotel levels.

---

## 8. Limits of this review

| Limit | Effect |
| --- | --- |
| The network blocks competitor sites, sltda.gov.lk and ft.lk. | No competitor page and no SLTDA page was opened today. All arrival numbers and competitor prices are **search snippets** or earlier research (2026-11-30, 2026-12-06). A person must open the links before using a number. |
| Our prices are SAMPLES. | Price comparisons are rough. Hotel levels may differ. |
| An AI, not a real guide. | Every "best" call, route order and weather claim needs Dulan or a real guide. |
| 18 vs 102 things. | The unit tests use 18 things; the live site has 102. Agent 3's panel used 102: the planner trip changed for 8 of 50 and home for 14. Results based on 18 things only are not enough. |
| The engine is #96, not merged. | If #96 changes before merge, re-run the panel. The trip and thing data are the same as the main checkout (`cmp`); only `trips/days.ts` differs (an export). |
| 50 tourist types are built by design, not by share. | No source gives guest shares by group or interest by country. |
| Agent 2's day-load script imports the main checkout's `days.ts`. | The only difference in #96 is an `export`; results are the same. |

---

## 9. Spot-checks (Agent 5, 2026-12-10)

Run against the #96 code.

| # | Claim | Who | What I found | Result |
| --- | --- | --- | --- | --- |
| 1 | Leopards & Whales Day 3 = 12 h 40, 8 h 40 driving, sold to families | Agent 2 | `LEGS sigiriya\|yala` = 460 min; Yala from its stop = 300 min with 60 driving (`day-load.ts` FROM_STOP) → 760 / 520 min. `TG` = couples, families, friends, solo. | Holds |
| 2 | 3 trips end with a 5 h 40–7 h drive on the flight day; the engine skips it | Agent 2 | True for the 3 trips, and the engine skips it (`trips/plan.ts:110-111`). But a 4th route also does: Ride the Waves May–Oct, Yala → airport 5 h 50. | Partly |
| 3 | Train on 13 trips | Agent 1 | 14 included + 1 add-on (Ride the Waves). | Wrong |
| 4 | Train 14 included + 1 add-on | Agent 2 | Same as my count. | Holds |
| 5 | 5 trips miss their named thing | Agent 2 | All 5 confirmed (see fix 6). Ravana Falls is not even an add-on on the Ramayana trip. | Holds |
| 6 | Minneriya Jul–Oct vs summer trips great Jun–Sep | Agents 2, 3 | `xsea` [6–9], `FT.S` great [5–8]; Minneriya included on 3 S trips; Leopards & Whales lists it as a stop, sold Dec–Apr. | Holds |
| 7 | 15 things have best months in text, `months` empty | Agent 3 | Exactly 15 (list in fix 4). | Holds |
| 8 | Oct–Nov: no great trip for families and slow guests | Agents 1, 2 | May and Oct: 0 for every group. Nov: 2 trips, 0 for families and slow. Also June: 0 for slow (new). | Holds |
| 9 | India 22.5% of 2025 arrivals | Agent 1 | 531,511 / 2,362,521 = 22.50%. A press snippet says 27%: wrong. Snippets only. | Holds |
| 10 | No competitor sells a private Ramayana trip | Agent 4 | Lakpura (its own top 10) sells private 5-, 6- and 10-day Ramayana trails; others sell 7 nights (snippets). | Wrong |
| 11 | Beach nights cut first (`match.ts`, `planner.ts`) | Agent 3 | Rule confirmed; the real cut is `trips/days.ts:78-100`, scoring in `match.ts:168-173`; `planner.ts:239-244` only sets the count. | Partly |
| 12 | 35 of 102 things are on no live trip | Agent 1 | 67 used, 35 not. | Holds |
| 13 | Flat USD 110 tickets; Leopards & Whales ≈ 207 per adult; no season pricing | Agent 2 | `product-truth.md:125`; `ticket-prices.json` sums to 207; no "season" or "peak" in `lib/pricing/`. | Holds |
| 14 | Heart of the Island 8 hotels in 10 nights; Misty Hills 4 in 4 | Agent 2 | Confirmed by the script output. | Holds |
| 15 | 23 live trips | Agents 1, 2, 4 | 30 in `TRIPS`, 7 hidden. | Holds |
| 16 | Home = planner for only 18 of 50: a problem | Agent 3 | 18 confirmed. But 23 of the 32 differences are the planner rightly using nights (decisions.md:1037). Real gap: 2 guests. | Partly |
| 17 | `tripAllowed` hides 2 treatment trips: should fix | Agent 2 | True (`match.ts:40-41`), but decided on 2026-12-10 (decisions.md:1022). An owner question, not a bug. | Partly |

**Totals: 11 hold, 4 partly, 2 wrong.**

Sources for the web checks (search snippets, 2026-12-10, not opened): [SLTDA Year in Review 2025](https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf), [Daily FT 2025 record](https://www.ft.lk/top-story/Tourism-arrivals-grow-by-15-to-2-36-m-record-high-in-2025/26-786582), [Lakpura Ramayana 6 days](https://www.lakpura.com/products/ramayana-trail-6-days), [Lakpura Ramayana 5 days](https://www.lakpura.com/products/ramayana-trail-5-days), [Ceylon Expeditions 7 nights](https://ceylonexpeditions.com/ramayana-tour-package-sri-lanka-7-nights), [srilanka.travel Ramayana 7 nights](https://www.srilanka.travel/ramayanaya/resources/itineraries/Ramayana-Tour-in-Sri-Lanka-7-Nights.pdf).

An AI wrote this report. A real guide and Dulan decide.
