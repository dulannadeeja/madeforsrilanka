# N10: the east coast in short trips (design, read-only analysis)

Copied into the repository at the WP1 acceptance gate (2026-12-29). **Built 2027-01-01 (WP3, migrations 0080–0081; Dulan's answers in decisions.md).** First a design for after WP1 (WP3). The questions in section 6 are also on `08-owner-confirm.md`.

Base: HEAD 9380440 (feat/kotiya-2-wp1). Evidence: probes run in a scratch copy (today's data, and with data rows added); the probe outputs were temporary files and are not kept in the repository.
All road minutes below come from the loaded knowledge (`road_legs`, seeded from `roads.json` and `kotiya2/roads-new.json`).

## 1. Facts from the repo

**East-coast stops** (region `east-coast`, all beach, all open every month):

| Stop | Nights min/ideal/max | Best months (score ≥ 70) | Things near it (live) |
|---|---|---|---|
| Trincomalee | 2 / 3 / 6 | Apr–Sep | Koneswaram, hot springs, Nilaveli, Pigeon Island, whales |
| Pasikudah | 2 / 3 / 4 | Apr–Sep | water sports, Batticaloa lagoon |
| Arugam Bay | 2 / 3 / 5 | Apr–Sep | surf, Muhudu rock, Lahugala elephants, Gal Oya boat |

**Road legs (minutes)** — only legs within today's limits are shown; every other leg is over 360.

| From | Airport | ≤ 180 from airport? | Legs ≤ 360 |
|---|---|---|---|
| Trincomalee | 420 | no | Sigiriya 150, Polonnaruwa 160, Anuradhapura 160, Pasikudah 210, Wilpattu 210, Kandy 290, Kalpitiya 330 |
| Pasikudah | 380 | no | Polonnaruwa 150, Sigiriya 190, Trinco 210, Arugam 230, Anuradhapura 260, Ella 270, Kandy 290, Haputale 300, Wilpattu 310 |
| Arugam Bay | 470 | no | Ella 190, Haputale 210, Pasikudah 230, Yala 260, Udawalawe 280, Tangalle 290, Hiriketiya 300, Polonnaruwa 310, Kandy 320, Mirissa 330, Galle/Ahangama 340, Nuwara Eliya 360 |

Only Bentota (140), Kitulgala (160) and Hikkaduwa (170) are within 180 of the airport; none of them is within 360 of an east-coast stop.

**Stopovers on the way** (rule: 1 night, straight leg over the limit, detour ≤ 90):
- Trinco side: Sigiriya, Polonnaruwa, Anuradhapura and Kandy all qualify.
  - For example, airport → Sigiriya → Trinco is 380 against 420 straight.
  - Airport → Kandy → Trinco is 500, which is 80 more than straight.
- Arugam side:
  - Kandy qualifies: 530 against 470, so 60 more.
  - Galle qualifies on the way home: 540, so 70 more.
  - Polonnaruwa does **not** qualify: 590, which is 120 more than straight.
  - The probe still picked Polonnaruwa 1 N for beach guests. This is allowed only as the last choice ("Skip such stops"), and a test should watch it.

**Route types**:
- Only one of the 10 route types goes to the east: "Summer on the Other Shore".
  - It is 10–14 N, Mar–Sep, linear.
  - Its order is culture 3–4 → east 2–5 → hills 2–3 → wildlife 1–2 (the wildlife stage is optional).
- Leg stops (`leg_stops`) are empty.
- Trains: the data has only the hill train (Nuwara Eliya ↔ Ella) and the coast train (Colombo ↔ Galle).
- There are no east-coast trains, no flights and no transfers in the data.

## 2. The true minimum under today's hard rules

- The airport ↔ east coast legs (420, 380 and 470) are over the daily limit of 360. So the trip needs a night before the coast and a night after it.
- Every stop next to the coast is over 180 from the airport. So the arrival day needs an airport night first (or Kitulgala), and so does the departure day.
- The minimum is therefore 2 + 2 nights + 2 at the coast = **6 nights** for Trinco, Pasikudah and Arugam Bay.

The probe confirmed it. I added two route-type rows **in data only**, with no code changed (§4, B). planTrips then returned all three stops at 6 N. Every option passed the checker (`validate`): 0 failures out of 60 answers.

| Asked stop | Today (Jan / Jul) | Possible (hard rules) | Example at the minimum (probe) |
|---|---|---|---|
| Trincomalee | 16 N / 17–20 N (longer option) | **6 N** | airport 1 › Anuradhapura 1 › Trinco 2 › Sigiriya 1 › airport 1; drives 280, 160, –, 150, 230 |
| Arugam Bay | 10 N | **6 N** | airport 1 › Kandy 1 › Arugam 2 › Udawalawe 1 › airport 1; drives 210, 320, –, 280, 340 |
| Pasikudah | 11 N | **6 N** | airport 1 › Polonnaruwa 1 › Pasikudah 2 › Sigiriya 1 › airport 1 |

## 3. Why 16 and 10 (exact cause)

| Nights | Cause |
|---|---|
| 3–6 N | The 2-stop cap on short trips (`routes.ts` `variants`). An east stop needs a bridge stop on **both** sides, so the trip needs 3 stops. |
| 7–9 N | No route type exists, so it is a **catalogue gap**. Short routes stop at `shortTripMax` 6, and the only east route type starts at a culture stage of at least 3 N. |
| Arugam 10 | Summer route at its smallest: airport 1, Kandy 3, Arugam 3, Nuwara Eliya 2, airport 1. |
| Pasikudah 11 | The same, plus the wildlife stage, because the road from Ella to the airport (420) is not allowed. |
| Trinco 16 | **The route type's stage order is a data fault.** The east stage is followed by the hills, but Trinco → every hill stop is 420–500 (no allowed road). Trinco works only when the east stage takes a second base (Pasikudah). That happens only in "stretch" mode, when the nights exceed the sum of the stage maxima (1+4+5+3+2 = 15), so 16 is the first such night count. |

So the cause is not the hard rules. It is (a) the missing short east-coast route types plus the 2-stop cap, and (b) the Summer route type's order.

## 4. Options (all knowledge-driven; none for WP1)

| | A. Stopover corridor (code reads data) | **B. New route-type rows (data only)** | C. Train / flight legs |
|---|---|---|---|
| What | A short trip may add 1-night stopovers when a leg is over the limit. The candidates come from the existing stopover rule, or from a `corridor` table in the data. | 1–2 rows in `skeletons`, e.g. "East coast north": gateway › culture 1–2 › east 2–4 › culture 1–2; "East coast south": gateway › culture 1–2 › hills 0–2 › east 2–4 › wildlife 1–2. Also fix Summer's order (add a culture/east-coast end). | The east coast is reached by rail or air as a leg. |
| Guest sees | Trinco and Arugam at 6 N. **7–9 N is still a hole** (short trips end at 6), unless `shortTripMax` is raised. | Trinco 6 N via Anuradhapura/Sigiriya; Arugam 6 N via Kandy; 7 N options such as airport › Kandy › Nuwara Eliya › Arugam 2 › Udawalawe. Driving days: 5 of 7 days at 6 N (about 1,000–1,150 min in all). | Not possible now: **no data** (fact to confirm with Dulan). |
| Owner decisions touched | "Always, few stops": is a stopover a "stop"? Stopover definition used as is. | "Always, few stops" is not touched (these are route types, not short trips). The stopover, airport-day, "Skip such stops" and "Only for beach guests" rules all apply unchanged; the checker passed. | Airport/arrival drive limits; trains are "travel, not driving" (WP1-08). |
| Dulan must confirm | Whether a 3-stop short trip is allowed; the corridor list. | Names, plain lines and months for each route (probe used Mar–Sep, like Summer); nights range (5–9); who it is for; the Summer order fix. | Real timetables, prices and whether we sell it. |
| Code | ~80–150 lines in `routes.ts` (variants/expand) plus tests; new soft-rule entry | 0 engine lines. Seed rows + migration + tests (≈ 1 data file, 1 test). | Large: a new leg kind, timetables and checker rules. |
| WP | WP3 (construct) | WP3 first task, after WP2-01 (snapshot), so the new rows get a knowledge version | WP3 (multimodal, Q07.x) or later |
| Risks | Hidden long days; a 6 N / 7 N cliff; more search work | **Crowding** (seen in the probe): July beach and history guests with no asked stop now get Trinco as Best match. Some lose options (July beach 7 N: 2 → 1 option). Out of season (Jan) the rows are still used for an asked stop; 4 of 6 days are road days. | Invented data if done without facts |

## 5. Recommendation

**Option B.**
- It is pure knowledge: rows the owner can read and change, the same kind as the other 10 route types.
- The probe shows the engine and checker already handle it with no code change.
- It fixes Trinco's 16 at its root, in the data's stage order, and covers 6–9 N with no 6/7 N hole.
- Code work is limited to tests: a regression test that pins "Trinco ≤ 6 N, Arugam ≤ 6 N with all hard rules". A grid re-run is also needed to measure the crowding.
- If the crowding is not wanted, limit the new rows to guests who ask for an east stop or pick Beaches in season. That is a data field (months) plus the existing season pass, not a hardcoded exception.

## 6. Questions for Dulan (one at a time)

1. **May Kotiya offer a short east-coast trip, Trincomalee or Arugam Bay in 6–9 nights?** It would have a 1-night stop on the way there and back, for example Sigiriya or Kandy. Recommended: **yes**.
2. **Which months?** Recommended: **April–September**, the east-coast season in our data. In other months it is used only when the guest asks for the place.
3. **Is it OK that a 6-night trip has 5 driving days of 3–5½ hours?** Recommended: **yes, but only when the guest asked for the place.** Do not offer it on its own for Relaxed guests.
4. **The Summer route goes from Trincomalee to the hills, but that road is too long for one day.** May we change the route so Trincomalee returns via the old cities? Recommended: **yes**.
5. **Names and plain lines for the new trips.** Recommended: Kotiya drafts them and Dulan approves them.
6. **Fact to confirm:** is there a train or a flight to the east coast that we want to sell? Recommended: **not now**.
