# Agent 2: Trip checker, one trip at a time (final review, 2026-12-10)

**Read this first.** I am an AI (Opus), not a real Sri Lankan guide. Every "best" or "better" call here must be checked by Dulan or a real guide. This file is advice only. It changes nothing in the repository.

**What I checked**

| Item | How |
| --- | --- |
| Trips | The **23 live trips** (no `hide`, no `to`) in `app/src/db/seed/mockup-data.json` (`TRIPS`). 7 hidden trips are named only where they fill a gap. |
| Engine | Pull request #96, read-only at `/tmp/claude-0/s/744743385977/scratchpad/wt96`. Its data files are byte-identical to the main checkout (`cmp`, 2026-12-10). So the trip data below is the same for #96. |
| Days | `TDAYS`, The Classic from `STOPS`/`CINC`/`CADDS`, Ride the Waves from its two `alt` routes (the seed uses `alt` and ignores `TDAYS.surf-chill`, `app/src/db/seed/seed.ts:128-134`). Add-ons from `trip-addons.json` (key = day row, 0-based). |
| Drive times and day load | A script in my scratchpad (`/tmp/claude-0/s/744743385977/scratchpad/a2/load.ts`, output `/tmp/claude-0/s/744743385977/scratchpad/a2/out.txt`). It calls the app's own `dayPlaces`, `stayNights`, `tripFacts` (`app/src/lib/trips/days.ts`) and `dayLoad` (`app/src/lib/trips/day-load.ts`) with `LEGS` and `roads.json`. Limit: a day over 10 h, or over 6 h of driving, is too long (`day-load.ts:10`). |
| Seasons | `FT` + `TFT` (months 0-based), `xsea.json`, `bestMonths` in `things-new.json`. |
| Prices | Our samples from Agent 4 (`4-competitors.md` section 4, from `research/benchmark/ours-app.json`, 2026-12-06). Competitor prices: Agent 4's, **not re-opened by me** (the network blocks competitor sites). |
| Web | Web search only (2026-12-10). Pages not opened are marked "not opened". |

**Note on day load:** the app checks each day **except the drive to the airport on the last day** (`app/src/lib/trips/plan.ts:110-111` builds `rows` without the departure day). So a 7-hour drive to a flight is never flagged. I checked those days by hand from `LEGS`.

---

## 1. Findings (whole set and the worst trip problems)

| # | Finding | Proof | How bad | What to do |
| --- | --- | --- | --- | --- |
| 1 | **3 trips have a day over our own limit.** Leopards & Whales Day 3: Sigiriya to Yala 7 h 40 drive plus the safari = 12 h 40, 8 h 40 driving. Wings & Wild Day 8: Yala to Sigiriya 7 h 40 driving. Heart of the Island Day 8: Yala to Elpitiya 3 h 40 plus the waterfalls day (7 h) = 10 h 40. | Script output; `LEGS` `sigiriya\|yala` = [288 km, 460 min]; `EXP` falls `t: "7 h"`; limit `day-load.ts:10`. | **Must fix** | Re-route the two wildlife trips (see their tables). Move the waterfalls to its own day in Heart of the Island. |
| 2 | **3 trips end with a 5 h 40 to 7 h drive on the flight day.** Honeymoon on the Sunrise Coast: Trincomalee to the airport 7 h (the day text says "about 6 h 30"). Sunrise Coast & Ancient Kings: ends in Ella, 7 h to the airport. Elephants & Sandcastles (a family trip that promises "short drives"): Udawalawe to the airport 5 h 40. The engine does not check this day. | `LEGS` `airport\|trinco` [240, 420], `airport\|ella` [218, 420], `airport\|udawalawe` [187, 340]; `TDAYS.summer-honeymoon` last row; `plan.ts:110-111`. | **Must fix** | End every trip within about 4 h of the airport, or add a last night near the airport. Also check the departure day in the engine. |
| 3 | **The headline of 5 trips is not included, only an add-on.** Wings & Wild: Sinharaja and Bundala (the birding days) are not included. Night of a Thousand Drums: the Perahera seat is an add-on. Ride the Waves: no surf lesson is included; on the May–Oct route there is no surf thing at all. In the Footsteps of Sita: Seetha Amman and Ravana Falls are not included (Seetha Amman is not even a thing). The Long Way Round: Anuradhapura is not included on the 2 nights there. | `TDAYS.wildlife-birds` rows 1 and 4 have `[]`; `trip-addons.json:602+`; `TDAYS.kandy-perahera` row 2 `[]`, `esala-perahera` only in `trip-addons.json:347`; `arugam-bay-surf` on 0 live trips, `weligama-surf` add-on only (my count); `TDAYS.ramayana-trail` rows 2-3; `TDAYS.grand-island` row 1 `[]`. | **Must fix** | Include the thing the trip is named for, in the price. |
| 4 | **The trips sold for "slow" guests change hotel too often.** Heart of the Island ("slower days", who for: slow): 8 hotels in 10 nights. Misty Hills & the Blue Train (who for: slow): 4 hotels in 4 nights. The Long Way Round: 10 hotels. | Script `hotels=` and `stay=`; `TG`. | **Must fix** | At most one hotel change every 2 nights on any trip marked `slow`. The hidden draft "Two Bases, No Rush" (3 hotels in 12 nights) is a ready answer (`research/gaps/draft-trips.json`). |
| 5 | **May and October have 0 "great" trips for every group. November has 2 (surf, birds), and none for families or slow guests.** | My count from `TG` × `FT`/`TFT` (all 23 live trips). Agrees with Agent 1 finding 1. | **Must fix** | Owner picks: put one Oct–Nov trip live. The draft "Little Trackers" (families, Oct–Nov) already exists (`research/gaps/draft-trips.json`). |
| 6 | **Things out of season are sold as the trip's point.** Leopards & Whales lists "Minneriya" as a stop but sells Dec–Apr; Minneriya runs Jul–Oct. Minneriya is included on 3 Jun–Sep trips, but June is not a Minneriya month. Wings & Wild sells "elephants at the old lakes" Nov–Apr: Kaudulla is Oct–Dec, Hurulu Feb–Jun, so January is a gap. Ride the Waves' winter route opens with "Rapids", but rafting is May–Dec only. | `TRIPS.wildlife-whales.stops`; `xsea.json` minneriya [6,7,8,9], rafting [4..11]; `FT.S` [5,6,7,8]; `things-new.json` kaudulla "Oct–Dec", hurulu "Feb–Jun". | **Should fix** | Use the right park by month (Hurulu in June, Kaudulla Oct–Dec). Remove "Minneriya" from Leopards & Whales. Say "rapids Nov–Dec only" or swap in canyoning (planner already swaps, `planner.ts` `SWAPS`). |
| 7 | **The price does not follow what a trip includes, or the season.** Tickets are one flat USD 110 per adult per trip (product truth). Hotels are one flat rate all year (Boutique USD 130 a room-night), so Christmas costs the same as June, although our own month note says "Christmas weeks: peak prices". Example with our own sample ticket costs: Leopards & Whales tickets ≈ USD 207 per adult; 48 Hours in the Hill Capital ≈ USD 18. Both pay 110. | `website/product-truth.md:125`; `app/src/db/price-keys.ts:7-9`; no season in `app/src/lib/pricing/*` (grep); `HOLI["11"]`; `ticket-prices.json` (yala 42 + jeep 55, udawalawe 45 + 65, whales 60, for 2 adults). A per-activity cost model exists (`pricing/trip.ts:89-105`); which one is live: **not checked**. Planned seasons: `decisions.md:144`. | **Must fix** (owner) | Turn on per-activity tickets. Add a peak hotel rate for 20 Dec – 5 Jan at least. Christmas is the trip most at risk of a loss. |
| 8 | **The arrival day is a 3 h 30 to 4 h 40 drive on 19 of 23 trips.** The other 3 drive 3 h 00–3 h 20. Only The Classic sleeps near the airport. The Long Way Round drives 4 h 40 to Anuradhapura on Day 1. Night flights are common (Agent 1 finding 7). | Script `arrive=`; `STOPS[0].w`. | **Should fix** | Ask the landing time. After about 18:00, add a night near the airport (Negombo) and start next morning. |
| 9 | **One night at Yala on 6 trips, with a "gate opening" safari.** Guests drive in from Ella (2 h 50). A 6:00 gate means a 3:30 pick-up (`EXD.yala.st`). The Classic's note says "Start 5:00 am · jeep included": from Ella at 5:00 you reach Yala about 7:50, after the gate opens. | `STOPS[4].w`; `LEGS` `ella\|yala` [.., 170]; `EXD.yala`; `slots.json` yala ["sunrise","afternoon"]. | **Should fix** | Say "afternoon safari on arrival" on 1-night Yala days. Fix The Classic's note. For families give 2 nights or the afternoon drive only. |
| 10 | **Hard add-ons on easy trips.** Gentle Island ("no climbs") offers the Knuckles trek (8 h, Hard), Adam's Peak (Hard) and Ella Rock (Hard). Little Explorers (families) offers Adam's Peak and Ella Rock (both `goodWithKids: false`). | `trip-addons.json:154-160`, `:254+`; `things-new.json` knuckles-trek, adams-peak, ella-rock. Whether the planner hides them for these guests: **not checked** (Agent 3 tests it). | **Should fix** | Remove Hard add-ons from trips whose who-for is only `slow` or `families`. |
| 11 | **Overlap: 4 east-coast summer trips, 3 nearly the same.** Sunrise Coast & Ancient Kings (12n) and Elephants & Sandcastles (14n) share the same first 12 days of shape (Sigiriya 3, Trincomalee 4, Kandy 2, Nuwara Eliya 1, Ella 2). A Week on the Sunrise Coast (8n) is the same start without the hills. | Script `stay=`; `TROUTE`. | **Should fix** | Keep one summer round trip per group. Turn the 8-night one into a different summer shape (summer wildlife: the Wilpattu draft, `research/gaps/draft-trips.json`). |
| 12 | **Missing lengths.** Friends: nothing over 12 nights in any month, and only 5, 7 and 10 in Dec–Apr. Families: no 8–11 night trip in Dec–Apr (5 is broken, see #1). Slow guests in Jun–Sep: only 4 and 7 nights. Solo in Jun–Sep: only 12 nights (plus 2 and 4). | My count from `TG` × `FT`/`TFT`. | **Should fix** | Add friends and solo to Two Weeks in Paradise's `TG`. Re-open a family trip of 8–10 nights (hidden `family-adventure`, 8n, or the draft "Little Trackers"). |
| 13 | **In #96, two trips disappear unless the guest ticks Ayurveda.** Temples, Tea & Calm (for solo and couples who want an easy pace) and A Month in the Sun (retired guests) have a treatment line, so `tripAllowed` hides them for everyone else. A retired couple who want 4 weeks without Ayurveda never see our only 28-night trip. | `wt96/app/src/lib/match.ts:40-41`; `TRIPS` `tx` on `culture-calm`, `winter-sun`. | **Should fix** (owner) | Either make the treatments an option on these two trips, or accept that they are Ayurveda-only and fill "calm temple trip" with another trip. |
| 14 | **The Ramayana trip misses the best-known sites near the airport.** Munneswaram (near Chilaw), Kelaniya (Colombo) and Divurumpola (near Nuwara Eliya) are named on most trail lists; our trip has none of them. The planner's "Ramayana" chip points to `ravana-falls`, which is not on this trip. Agent 4 says no competitor sells a private Ramayana trip; the official tourism site and a local seller publish Ramayana tours (not opened). | Web search 2026-12-10: [Tripoto](https://www.tripoto.com/trip/sri-lankas-ramayana-trail-a-guide-to-key-sites-3e648fca6e16703e4), [Lakpura Ramayana 6 days](https://www.lakpura.com/products/ramayana-trail-6-days), [srilanka.travel 7-night itinerary PDF](https://www.srilanka.travel/ramayanaya/resources/itineraries/Ramayana-Tour-in-Sri-Lanka-7-Nights.pdf) (search summaries, not opened); `wt96/app/src/lib/planner.ts:35`. | **Should fix** | Add Munneswaram on Day 1 or the last day, Divurumpola on the Nuwara Eliya day. Include Seetha Amman and Ravana Falls. A guide with Indian guests must confirm the list. |
| 15 | **Sinharaja is 2 h 20 each way from Elpitiya**, but Wings & Wild sleeps 3 nights in Elpitiya "for Sinharaja". Birders stay at Kudawa, at the forest edge. | `roads.json` things sinharaja ["elpitiya", 185, 140]; [BirdForum, Sinharaja Forest](https://birdforum.net/opus/Sinharaja_Forest) (search summary, not opened). | **Should fix** | Add a Sinharaja (Kudawa) stop, or say clearly that it is a long day trip. |
| 16 | **Two long days on the "easy" Ayurveda trips.** A Month in the Sun and Temples, Tea & Calm drive Ella to Elpitiya 5 h 40 and then a 4-hour cooking class: exactly 10 h and 6 h of driving, on our limit, for retired and slow guests. | Script; `LEGS` `ella\|elpitiya` [221, 340]. | **Should fix** | Go Ella to Mirissa first (4 h 40), then the Ayurveda nights in Elpitiya (1 h 40), and fly home from Elpitiya (3 h 00 instead of 3 h 50 from Mirissa). |
| 17 | **Names and lines that the days do not keep.** "A Week on the Sunrise Coast": 3 of 8 nights on the coast. Elephants & Sandcastles "short drives": 4 h 50, 5 h 40. Heart of the Island "slower days": see #4. Barefoot South Coast "a hidden waterfall": add-on only. Gentle Island "a short train ride": it is the full Nanu Oya to Ella ride (`train` "7 h"). | `TRIPS` `lead`/`best`; script. | **Should fix** | Change the line or the days. A guest who reads "short drives" and gets 5 h 40 will not trust the next promise. |
| 18 | **Agent 1 counts the train on 13 live trips; it is included on 14 and an add-on on 1 (15).** Small, but the train-status risk (Agent 1 finding 2) is bigger than stated. | My count over `TDAYS`, `CINC`, `alt`. | Nice | Use 15 in the final report. |

---

## 2. The 23 trips, one by one

Legend for "Practical": nights per stop from `stayNights`; "arrive"/"depart" = drive from or to the airport; "longest" = longest drive between stops. All drive times from `LEGS` (OpenStreetMap + 15 %, `roads.json` note). Prices: Boutique, 2 adults, SAMPLE, from Agent 4 (2026-12-06 run).

### 2.1 First Love (`the-classic`, 7 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | The right 5 highlights for a first week (Sigiriya, Kandy, train, Yala, Galle). No beach night, which is honest for 7 nights. A guide would put the Sigiriya climb at sunrise, not after a 3 h 50 drive. |
| Practical? | 6 hotels in 7 nights (airport 1, Sigiriya 1, Kandy 1, Ella 2, Yala 1, Galle 1). Day 2: airport to Sigiriya 3 h 50 + climb = 7 h 50; the note "Start 6:30 am" puts the climb near midday heat. Day 6 note "Start 5:00 am · jeep included" cannot reach the 6:00 gate from Ella (2 h 50). Depart Galle 3 h 20. No day over the limit. |
| Season | Dec–Apr great; May, Oct, Nov ok (`FT.W`). Yala open in all great months (`xsea.json`). Good. |
| Who for | Couples, families, friends, solo. Fine. One Hard day (Sigiriya); "No hard climbs" gives the water gardens (`TALT`). |
| Price sense | 955 pp (136 pp a night). TourRadar private 9 nights ≈ 169 pp a night (Agent 4 row 1). Good value. |
| **Verdict** | **Fix (small):** climb Sigiriya on the morning of Day 3 or late afternoon, and correct the Yala start note to "afternoon safari". Keep the airport night only for late arrivals (finding 8). |

### 2.2 Heart of the Island (`deep-dive`, 10 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | Good content (old cities, tea, falls). But a guide would not move hotel for Polonnaruwa: it is 1 h 30 from Sigiriya, and Polonnaruwa to Kandy (3 h 40) is longer than Sigiriya to Kandy (2 h 30). |
| Practical? | **8 hotels in 10 nights.** Day 8 Yala to Elpitiya + waterfalls = **10 h 40 (over)**. Polonnaruwa→Kandy 3 h 40, Kandy→Nuwara Eliya 3 h 10 on back-to-back days. Depart Galle 3 h 20. |
| Season | Dec–Apr. Fine. |
| Who for | `slow`, couples. **Does not match**: "slower days" with a hotel change almost every night. |
| Price sense | 1,318 pp; Tourlane 10 days ≈ EUR 2,500 pp (Agent 4 row 2). Strong on price. |
| **Verdict** | **Fix (must):** Sigiriya 3 nights with Polonnaruwa as a day trip; waterfalls on a day without a drive (2 nights Elpitiya); Kandy 2 nights. Target 6 hotels. |

### 2.3 Two Weeks in Paradise (`full-island`, 14 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | The classic UK shape (round trip + 5 beach days), like GHC's lead 14-night trip (Agent 4 2.3). Same Polonnaruwa-night problem as 2.2. Kandy only 1 night. |
| Practical? | 8 hotels in 14 nights. No day over the limit. Longest 3 h 40 (Polonnaruwa→Kandy). Depart Mirissa→Galle→airport 3 h 20. |
| Season | Dec–Apr. Whales, snorkel in season. Fine. |
| Who for | Couples, families, solo. **Friends missing** although this is the length UK and Dutch groups buy (Agent 4 finding 7). |
| Price sense | 1,800 pp land only vs GHC 2,477 GBP pp with flights. Not comparable, as Agent 4 says. |
| **Verdict** | **Fix (should):** Sigiriya 3 nights instead of the Polonnaruwa night, Kandy 2 nights; add `friends` to `TG`. |

### 2.4 Honeymoon Bliss (`honeymoon`, 9 nights, Dec–Apr; Honeymooners only in #96)

| Check | Finding |
| --- | --- |
| Best of the best? | Good honeymoon shape: rock, train, 3 beach nights, Galle dinner. Titles promise "spa afternoon" and "dinner for two"; included things are only `sigiriya`, `tooth`, `train`, `galle`. A honeymoon price line exists (`pricing/trip.ts:41`); what it holds: **not checked**. |
| Practical? | 5 hotels in 9 nights. Ella→Mirissa 4 h 40. No day over. Depart Galle 3 h 20. |
| Season | Dec–Apr. Fine. |
| Who for | Couples; Honeymooners only (`wt96 match.ts:38`). Fine. |
| Price sense | Our 9-night price not in the run; 10 nights = 1,348 pp. Tourlane honeymoon: not read (Agent 4 row 4). |
| **Verdict** | **Keep.** Make sure the spa and dinner are in the price, or remove the words. |

### 2.5 Leopards & Whales (`wildlife-whales`, 5 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | **No.** 2 of 5 nights are in Sigiriya with nothing included ("Elephants in a nearby park, chosen on the day"), then the longest drive in the whole set to Yala. Minneriya, listed as a stop, is out of season in every sold month. A guide would do Udawalawe → Yala (2 nights) → Mirissa. |
| Practical? | **Day 3 = 12 h 40, 8 h 40 driving (over).** 4 hotels in 5 nights. Last morning: whales (5:30–11:00, `EXD.whales`) then 3 h 50 to the airport on a flight day. |
| Season | Dec–Apr: Yala, Udawalawe and whales all in season. Good, except Minneriya. |
| Who for | All 4 groups incl. families. A 12 h 40 day with children is not acceptable. |
| Price sense | Not in the run. Flat tickets (USD 110) are below its real sample ticket cost (≈ 207 per adult, finding 7). Agent 4: no 5-night rival. |
| **Verdict** | **Fix (must): rebuild in the south only.** Example from our own `LEGS`: Airport → Mirissa 1 night (3 h 50; whales next dawn) → Udawalawe 1 (3 h 00) → Yala 2 (2 h 50; two safaris) → Galle 1 (3 h 20) → airport (3 h 20). Longest drive 3 h 50, no day over. Remove "Minneriya". A real guide must confirm the order. |

Note: do not start at Udawalawe: `LEGS` `airport|udawalawe` is 340 min (5 h 40).

### 2.6 Gentle Island (`slow-gentle`, 12 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | Good slow shape: Kandy 3, beach 6. The last Galle night is one extra hotel move after 6 nights in Mirissa. |
| Practical? | 5 hotels in 12 nights. Ella→Mirissa 4 h 40 is the longest. No day over. |
| Season | Dec–Apr. Fine. |
| Who for | Slow, couples. **Add-ons break the promise:** Knuckles trek (Hard, 8 h), Adam's Peak (Hard), Ella Rock (Hard) (`trip-addons.json:154-160`). "A short train ride" is the full ride. |
| Price sense | 1,560 pp vs Experience Travel Group ≈ 6,800 GBP pp (Agent 4 row 6). Strong on price. |
| **Verdict** | **Fix (should):** remove Hard add-ons; either a truly short train (e.g. part of the line, guide to choose) or remove the word "short". |

### 2.7 A Week on the Sunrise Coast (`green-season-east`, 8 nights, Jun–Sep)

| Check | Finding |
| --- | --- |
| Best of the best? | Fine shape (Sigiriya 3, Trincomalee 3, Kandy 2), but the name says "a week on the coast" and only 3 nights are on the coast. Trincomalee days include nothing; whales, Pigeon Island and Koneswaram are add-ons. |
| Practical? | 3 hotels in 8 nights: very good. Trincomalee→Kandy 4 h 50 + temple = 7 h 10. Depart Kandy 3 h 30. |
| Season | Jun–Sep east coast: right. Minneriya included on Day 3, but June is not a Minneriya month (`xsea.json`). |
| Who for | Couples, families, friends. Fine. |
| Price sense | Not in the run. |
| **Verdict** | **Replace (or rename):** it repeats the start of Sunrise Coast & Ancient Kings (finding 11). Either rename it to what it is ("rock, elephants and 3 beach days") or replace it with a summer wildlife week (Wilpattu draft). Swap Minneriya for Hurulu in June. |

### 2.8 In the Footsteps of Sita (`ramayana-trail`, 7 nights, Jan–Apr and Jul–Sep great)

| Check | Finding |
| --- | --- |
| Best of the best? | **No.** Misses Munneswaram, Kelaniya and Divurumpola (finding 14). The temples it names are not included things. |
| Practical? | 5 hotels in 7 nights. Ella→Mirissa 4 h 40. Depart Galle 3 h 20. No day over. |
| Season | Inland temples work most months. Nov 2026 was India's biggest month (68,096, Agent 1, search summary), but Nov is only "ok" here. |
| Who for | Families, slow. Fine. No vegetarian rule in the planner (Agent 1 finding 9). |
| Price sense | 808 pp (2 adults + 2 children). Agent 4 found no rival; my search shows Ramayana tours exist at a local seller and on the official tourism site (not opened). |
| **Verdict** | **Fix (should):** add the 3 sites, include Seetha Amman and Ravana Falls, make Nov–Dec "great" if a guide agrees on hill rain. |

### 2.9 Misty Hills & the Blue Train (`tea-hills-trains`, 4 nights)

| Check | Finding |
| --- | --- |
| Best of the best? | Right places; too many for 4 nights. |
| Practical? | **4 hotels in 4 nights.** Day 4 Ella→Galle 5 h 20, then Galle→airport 3 h 20 next day. 597 km in 5 days. |
| Season | Jan–Apr, Jul–Sep great. Fine. |
| Who for | Couples, solo, **slow**: not with a new hotel every night. |
| Price sense | 5-night sample 715 pp (ours-app S19). No rival (Agent 4 row 9). |
| **Verdict** | **Fix (must for "slow"):** remove `slow` from `TG`, or make it 5 nights with 2 in Kandy. A guide picks the exit (Galle or back to Kandy). |

### 2.10 Barefoot South Coast (`beach-romance`, 4 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | OK as a beach add-on. The "hidden waterfall" in the lead is only an add-on. The last night moves inland to Elpitiya for no included reason. |
| Practical? | 3 hotels in 4 nights. Short drives (max 1 h 40). Airport 3 h 20 / 3 h 00. |
| Season | Dec–Apr. Fine. |
| Who for | Couples (also the short honeymoon in #96, `planner.ts:39`). Fine. |
| Price sense | Not in the run. |
| **Verdict** | **Fix (small):** include the waterfall or drop it from the lead; consider Galle 1 + Mirissa 3. |

### 2.11 Little Explorers (`family-island`, 12 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | Good family list (rock, train, Yala, turtles, village lunch). Sigiriya 3 nights is smart. |
| Practical? | 7 hotels in 12 nights. Longest 3 h 10. 1 night at Yala: a 3:30 pick-up for a 6:00 gate with children (finding 9). No day over. |
| Season | Dec–Apr. Fine. |
| Who for | Families. Add-ons Adam's Peak and Ella Rock are `goodWithKids: false` (finding 10). Sigiriya is Hard; "No hard climbs" is available. |
| Price sense | 10-night run 1,119–1,473 pp; Rickshaw from 2,144 GBP per adult (Agent 4 row 11). Strong. |
| **Verdict** | **Fix (should):** afternoon safari or 2 Yala nights; remove adult-only add-ons. |

### 2.12 Ride the Waves (`surf-chill`, 10 nights, 2 routes)

| Check | Finding |
| --- | --- |
| Best of the best? | Good idea (two surf coasts by season). But **no surf lesson is included on either route**, and `arugam-bay-surf` is on no trip. Winter route opens with rafting, which runs only May–Dec. |
| Practical? | Winter: 6 hotels, Kandy→Ella 5 h 30 on Day 2. Summer: 4 hotels, Arugam→Yala 4 h 20, **depart Yala→airport 5 h 50**. Day 1 rafting right after a long-haul flight. |
| Season | Summer route sleeps 2 nights at Yala with a Yala safari; Yala is closed about mid-Sep to mid-Oct (`xsea.json`), inside the May–Oct route. |
| Who for | Friends, solo. Fine. |
| Price sense | Probably below TourRadar surf trips (US$2,100–2,200 pp, Agent 4 row 12); not like for like. |
| **Verdict** | **Fix (must):** include surf lessons (Weligama Oct–Mar, Arugam May–Sep); in Sep–Oct use Kumana or Udawalawe and end nearer the airport; move rafting off Day 1. |

### 2.13 Night of a Thousand Drums (`kandy-perahera`, 6 nights, Jul–Aug)

| Check | Finding |
| --- | --- |
| Best of the best? | Good shape: Kandy 3, Sigiriya 3, Minneriya in its best months. But the parade seat is not included. |
| Practical? | 2 hotels in 6 nights: excellent. Longest 2 h 30. Depart Sigiriya 3 h 50. |
| Season | Sold Jul–Aug. The 2026 Perahera ran 18–28 Aug (`things-new.json` esala-perahera note). A guest who picks early July gets no parade. |
| Who for | Families, couples, friends. Fine. |
| Price sense | 835 pp vs FantAsia 630 pp (Agent 4 row 13). Close; their seat: not checked. |
| **Verdict** | **Fix (must):** include a parade seat; sell only on the year's Perahera dates. |

### 2.14 48 Hours in the Hill Capital (`kandy-stopover`, 2 nights)

| Check | Finding |
| --- | --- |
| Best of the best? | Fine for a long stopover. 7 h of driving in 48 h (3 h 30 each way). A near-airport version (Colombo, Negombo: 8 things on no trip, Agent 1 finding 6) would suit short stopovers better. |
| Practical? | 1 hotel. No day over. |
| Season | Jan–Apr, Jul–Sep great; other months "ok". Fine. |
| Who for | Solo, couples. Families also do stopovers: could be added. |
| Price sense | Flat tickets 110 vs ≈ 18 sample cost (finding 7): over-priced on tickets. |
| **Verdict** | **Keep.** Check the ticket line. |

### 2.15 The Long Way Round (`grand-island`, 21 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | The only trip with Anuradhapura, but its sacred city is not included (Day 2 `[]`). Same Polonnaruwa-night problem. 8 nights in Mirissa then 1 in Galle. |
| Practical? | 10 hotels in 21 nights. **Arrival 4 h 40** to Anuradhapura. Max day 7 h 50. Depart 3 h 20. |
| Season | Dec–Apr. Fine. Free 30-day ETA is enough (Agent 1 finding 11). |
| Who for | Slow, couples. 10 hotels is a lot for "slowly". |
| Price sense | 2,645 pp vs BTR 21 days US$3,500 pp (Agent 4 row 15). Good. |
| **Verdict** | **Fix (should):** include Anuradhapura; Sigiriya 3 nights instead of Polonnaruwa; offer a first night near the airport. |

### 2.16 A Month in the Sun (`winter-sun`, 28 nights, Dec–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | A real niche (no rival at 28 nights, Agent 4 row 16). Ayurveda week before the beach is good. |
| Practical? | 6 hotels in 28 nights: good. **Day 7 Ella→Elpitiya 5 h 40 + cooking = 10 h, 6 h driving: on the limit** (finding 16). |
| Season | Dec–Apr. Planner does not pick it May–Sep (`product-truth.md:81`). Fine. |
| Who for | Slow, couples (retired). In #96 shown only with the Ayurveda tile (finding 13). |
| Price sense | 3,910 pp. No rival. Flat hotel rate across Christmas weeks if dates overlap (finding 7). |
| **Verdict** | **Fix (should):** Ella→Mirissa first, then Elpitiya Ayurveda, then Galle. Decide the Ayurveda-only rule. |

### 2.17 Heal & Restore (`ayurveda-retreat`, 14 nights, Dec–Apr great, rest ok)

| Check | Finding |
| --- | --- |
| Best of the best? | Strong: 11 nights in one place with a doctor, then Galle and the beach. Few rivals (Agent 4 row 17). |
| Practical? | 3 hotels. Max 4 h 20 day. Depart Mirissa 3 h 50 (Galle 1 night could be a day trip from Elpitiya, 1 h). |
| Season | Treatments all year; sea rough May–Oct (`FT.Y`). Honest. |
| Who for | Slow, couples, solo. Fine. |
| Price sense | Treatments USD 600 pp for 10 days (`TRIPS.tx`). Rivals not read. |
| **Verdict** | **Keep.** Small: "A slow beach day" is 2 days. |

### 2.18 Sunrise Coast & Ancient Kings (`summer-island`, 12 nights, Jun–Sep)

| Check | Finding |
| --- | --- |
| Best of the best? | Good summer shape. The Perahera add-on on the Kandy days is a nice touch in August. |
| Practical? | 5 hotels. Trincomalee→Kandy 4 h 50 + temple = 7 h 10. **Ends in Ella: 7 h to the airport on the flight day** (finding 2). |
| Season | Right coast. Minneriya in June: no (finding 6). |
| Who for | Couples, friends, solo. Fine. |
| Price sense | 1,560 pp vs Insight Guides US$2,334 per adult (Agent 4 row 18). Good. |
| **Verdict** | **Fix (must):** end within about 4 h of the airport (e.g. reverse to finish in Kandy, or a last night on the way). A guide picks the order. |

### 2.19 Elephants & Sandcastles (`summer-family`, 14 nights, Jun–Sep)

| Check | Finding |
| --- | --- |
| Best of the best? | Good family content. Nearly the same as 2.18 (finding 11). |
| Practical? | 6 hotels. Trincomalee→Kandy 4 h 50 + temple = 7 h 10 with children. **Depart Udawalawe 5 h 40.** The lead promises "short drives". |
| Season | Right coast. Minneriya included on Day 2; June is not a Minneriya month. |
| Who for | Families. Fine apart from drives. |
| Price sense | 1,533 pp average vs Rickshaw 1,849 GBP per adult (Agent 4 row 19). Strong. |
| **Verdict** | **Fix (must):** cut the last drive (end in Kandy or near the airport), break the Trincomalee→Kandy day (e.g. a stop at Dambulla for lunch and a pool), change "short drives" if it stays. |

### 2.20 Honeymoon on the Sunrise Coast (`summer-honeymoon`, 10 nights, Jun–Sep; Honeymooners only in #96)

| Check | Finding |
| --- | --- |
| Best of the best? | Good: Kandy, Sigiriya sunrise, 6 calm sea nights. |
| Practical? | 3 hotels. **Last day Trincomalee→airport 7 h** (text says 6 h 30; `LEGS` says 420 min). |
| Season | Right coast. |
| Who for | Honeymooners. Fine. |
| Price sense | 1,348 pp; few rivals show a summer east-coast honeymoon (Agent 4 row 20). |
| **Verdict** | **Fix (must):** reverse it (Airport → Sigiriya → Trincomalee → Kandy → airport 3 h 30), like A Week on the Sunrise Coast. Fix the 6 h 30 text. |

### 2.21 Christmas by the Indian Ocean (`christmas`, 12 nights, 20 Dec – 2 Jan)

| Check | Finding |
| --- | --- |
| Best of the best? | Good shape: sights first, 5 nights by the sea over Christmas and New Year. |
| Practical? | 6 hotels. Max 7 h 50 (Yala day). Depart Galle 3 h 20. 1-night Yala (finding 9). |
| Season | Right. Yala, whales in season. |
| Who for | Couples, families. Fine. |
| Price sense | **Risk:** hotels priced at the flat yearly rate in the peak fortnight (finding 7). 1,326 pp vs Scott Dunn US$5,500–7,800 pp (Agent 4 row 21): the gap is so large that guests may not believe it, and our cost may be above our price (not checked). |
| **Verdict** | **Fix (must, price):** peak hotel rate for these dates. Trip shape: keep. |

### 2.22 Wings & Wild (`wildlife-birds`, 10 nights, Nov–Apr)

| Check | Finding |
| --- | --- |
| Best of the best? | **No.** Sinharaja and Bundala, the reasons birders come, are not included. Sinharaja is 2 h 20 each way from the Elpitiya base. The 3 final nights in Sigiriya need a 7 h 40 drive and the "old lakes" elephants are off in January. "A local bird guide" is promised but not included. |
| Practical? | **Day 8: 7 h 40 driving (over).** 4 hotels. Depart Sigiriya 3 h 50. |
| Season | Nov–Apr is right for migrants, Sinharaja (Dec–Apr) and Bundala (Oct–May). |
| Who for | Solo, couples, friends. Fine. |
| Price sense | Not in the run. Rivals' wildlife trips are 14 nights (Agent 4 row 22). |
| **Verdict** | **Fix (must): rebuild.** Sinharaja stop (Kudawa) 2 nights → Udawalawe → Yala 2 → Bundala included → end on the south coast near the airport; drop Sigiriya or put it first. A birding guide must confirm. |

### 2.23 Temples, Tea & Calm (`culture-calm`, 12 nights, Dec–Apr; Ayurveda-only in #96)

| Check | Finding |
| --- | --- |
| Best of the best? | Good calm mix. Sigiriya rock itself is only an add-on, which fits "calm". |
| Practical? | 6 hotels. **Ella→Elpitiya 5 h 40 + cooking = 10 h, 6 h driving: on the limit.** Depart Mirissa 3 h 50. |
| Season | Dec–Apr. Fine. |
| Who for | Solo, couples, slow. In #96 hidden unless Ayurveda is ticked (finding 13). Add-ons Knuckles (Hard), Adam's Peak (Hard) on a slow trip. |
| Price sense | Run used 14 nights (1,980 pp). Rivals ≈ 6,800 GBP (Agent 4 row 23). |
| **Verdict** | **Fix (should):** Ella→Mirissa→Elpitiya order; remove Hard add-ons; decide the Ayurveda-only rule. |

---

## 3. Verdict count

| Verdict | Trips |
| --- | --- |
| **Keep (3)** | Honeymoon Bliss, 48 Hours in the Hill Capital, Heal & Restore |
| **Fix (19)** | Must: Heart of the Island, Leopards & Whales, Misty Hills & the Blue Train, Ride the Waves, Night of a Thousand Drums, Sunrise Coast & Ancient Kings, Elephants & Sandcastles, Honeymoon on the Sunrise Coast, Christmas by the Indian Ocean (price), Wings & Wild. Should/small: First Love, Two Weeks in Paradise, Gentle Island, In the Footsteps of Sita, Barefoot South Coast, Little Explorers, The Long Way Round, A Month in the Sun, Temples, Tea & Calm |
| **Replace (1)** | A Week on the Sunrise Coast (or rename and keep as the short summer trip) |
| **Remove (0)** | None |

---

## 4. The set as a whole

**Coverage of Agent 1's main interests**

| Interest (Agent 1) | Our live trips | Judgement |
| --- | --- | --- |
| Culture, temples | Most round trips | Strong. Anuradhapura only on the 21-night trip and not included. No short culture trip (hidden `culture-temples`; draft "Old Kings & Temple Drums"). |
| Tea hills and train | 15 trips | Strong, but the whole set leans on one railway line (Agent 1 finding 2). |
| Leopards, elephants | 9 trips with Yala | Strong in Dec–Apr. Summer: only Minneriya/Udawalawe; no Wilpattu trip. |
| Whales | 1 included, 14 add-on | Fine. |
| Birds | Wings & Wild | Weak: its birding is not included (finding 3). |
| Beach by coast | Both coasts | Strong Dec–Apr and Jun–Sep. **May, Oct, Nov empty** (finding 5). |
| Surf | Ride the Waves | Weak: no lesson included. |
| Ayurveda | 3 trips | Strong and rare. |
| Festivals | Perahera | Parade not included. |
| Ramayana | 1 trip | Misses key sites. |
| Buddhist pilgrimage, north, diving | None | Gaps (Agent 1 findings 3-5). Not a trip-check failure, but real. |
| Food and village | Cook on many trips | Medium. Draft "Open Doors" exists. |

**Overlaps:** the 3 summer east-coast round trips (finding 11). First Love, Heart of the Island, Two Weeks in Paradise and The Long Way Round are one route at 4 lengths: that is fine (it is the core product), if each length has its own reason.

**Missing lengths:** see finding 12. The biggest holes: no friends trip over 12 nights, no family trip of 8–11 nights in Dec–Apr, no slow trip of 8–14 nights in Jun–Sep, nothing "great" in May or October.

**Hidden trips that would fill a gap:** `family-adventure` (8n, families, Dec–Apr), `culture-temples` (4n, all year, short culture), `adventure-4x4` (6n, friends, May–Sep). Each must be checked one by one like the 23 above before going live. **Not checked** by me.

---

## 5. What is already strong (do not break)

| Strength | Proof |
| --- | --- |
| Two-coast seasons are right on every summer trip and every Dec–Apr trip. | `FT.W`, `FT.S`; no Dec–Apr trip sends guests to the east coast, no Jun–Sep trip to the south-west beach. |
| 20 of 23 trips have no day over our limit with all included things (the flight-day drive is apart, finding 2). | Script output. |
| Night of a Thousand Drums (2 hotels in 6 nights), A Week on the Sunrise Coast (3 in 8), Heal & Restore (3 in 14), A Month in the Sun (6 in 28): calm shapes. | Script `hotels=`. |
| The train text is honest: drive to Nanu Oya, then the train. | `STOPS[3].w`. |
| Ride the Waves has a winter and a summer route. | `TRIPS.surf-chill.alt`. |
| Easier choices exist for Hard things (Sigiriya water gardens). | `TALT`. |
| Prices are low against every private rival Agent 4 could read (samples). | `4-competitors.md` section 4. |
| Niche trips with few rivals: 28 nights, Ayurveda with a doctor, Perahera, Ramayana. | Agent 4 rows 13, 16, 17; my Ramayana search shows some rivals (finding 14). |

---

## 6. Open questions for Dulan (one at a time)

| # | Question | Recommended answer |
| --- | --- | --- |
| 1 | Should every trip end within about 4 h of the airport, with a last night near the airport when it cannot? | Yes. And let the engine check the departure day too. |
| 2 | Should the thing a trip is named for always be included (Perahera seat, surf lesson, Sinharaja, Bundala, Seetha Amman, Anuradhapura)? | Yes. |
| 3 | Do we price tickets per activity and hotels by season (at least 20 Dec – 5 Jan)? | Yes, before selling Christmas. |
| 4 | Max hotel changes on a trip marked "slow"? | One change every 2 nights at most. |
| 5 | Rebuild Leopards & Whales and Wings & Wild in the south only? | Yes; a real guide picks the order. |
| 6 | Which Oct–Nov trip goes live first? | The draft "Little Trackers" for families, after a guide checks it. |
| 7 | Merge or replace one of the 3 summer east-coast trips? | Rename A Week on the Sunrise Coast, or replace it with the Wilpattu summer draft. |
| 8 | Should A Month in the Sun and Temples, Tea & Calm show only to Ayurveda guests (#96)? | No: make the treatments an option on these two. |

## 7. What a real guide must confirm (an AI cannot)

- The best order for the rebuilt wildlife and birding trips, and where birders sleep near Sinharaja.
- Real drive times on Day 1 at night and on the long legs (Trincomalee–Kandy, Ella–Elpitiya).
- Whether a 1-night Yala stay should use the afternoon or the dawn drive.
- Which Ramayana places Indian guests expect, and food rules.
- The real cost of Christmas weeks at our hotel levels.

---

## 8. Sources

| Source | Link or file | Date / how read |
| --- | --- | --- |
| Trips, days, seasons, who for, legs | `app/src/db/seed/mockup-data.json` (`TRIPS`, `TDAYS`, `TROUTE`, `STOPS`, `CINC`, `CADDS`, `FT`, `TFT`, `TG`, `LEGS`, `EXD`, `HOLI`, `TALT`) | read 2026-12-10 |
| Things, months, kids | `app/src/db/seed/things-new.json`, `xsea.json`, `slots.json`, `ticket-prices.json` | read 2026-12-10 |
| Add-ons | `app/src/db/seed/trip-addons.json` | read 2026-12-10 |
| Side-trip times | `app/src/db/seed/roads.json` (`things`, measured 2026-12-06) | read 2026-12-10 |
| Day load rules | `app/src/lib/trips/day-load.ts`, `app/src/lib/trips/days.ts`, `app/src/lib/trips/plan.ts:100-140` | read 2026-12-10 |
| Seed rules | `app/src/db/seed/seed.ts:120-140` | read 2026-12-10 |
| Engine #96 | `/tmp/claude-0/s/744743385977/scratchpad/wt96/app/src/lib/match.ts:37-47`, `planner.ts:30-40, 189-191` | read 2026-12-10 |
| Prices | `app/src/db/price-keys.ts:7-9`, `app/src/lib/pricing/trip.ts:41-105`, `website/product-truth.md:114-125`, `decisions.md:144` | read 2026-12-10 |
| Our sample prices | `research/benchmark/ours-app.json` (via Agent 4) | run 2026-12-06 |
| Draft trips | `research/gaps/draft-trips.json` | read 2026-12-10 |
| Gaps and competitors | `research/final-review/1-gaps.md`, `research/final-review/4-competitors.md` | read 2026-12-10 |
| Ramayana sites | [Tripoto guide](https://www.tripoto.com/trip/sri-lankas-ramayana-trail-a-guide-to-key-sites-3e648fca6e16703e4), [Lakpura Ramayana trail](https://www.lakpura.com/pages/ramayana-trail), [Lakpura Ramayana 6 days](https://www.lakpura.com/products/ramayana-trail-6-days), [srilanka.travel 7-night PDF](https://www.srilanka.travel/ramayanaya/resources/itineraries/Ramayana-Tour-in-Sri-Lanka-7-Nights.pdf) | web search summary 2026-12-10, not opened |
| Sinharaja base | [BirdForum, Sinharaja Forest](https://birdforum.net/opus/Sinharaja_Forest), [Lakpura birding from Deniyaya](https://www.lakpura.com/products/birding-in-sinharaja-rainforest-from-deniyaya) | web search summary 2026-12-10, not opened |
| My script and output | `/tmp/claude-0/s/744743385977/scratchpad/a2/load.ts`, `/tmp/claude-0/s/744743385977/scratchpad/a2/out.txt` | run 2026-12-10 |

An AI wrote this report. Every route change needs a real guide's check before it goes on the site.
