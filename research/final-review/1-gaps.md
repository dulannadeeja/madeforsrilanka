# Final review, Agent 1: Local expert guide, the gaps (2026-12-10)

**Read this first.** I am an AI, not a real Sri Lankan guide. A real guide or Dulan must confirm every "best" call here. This file is advice. It changes nothing in the repository.

**Engine judged:** pull request #96 (7 feeling tiles with Ayurveda, up to 3 feelings, Honeymooners as a group). The trip and thing data files are the same as in the main checkout. I read `/tmp/claude-0/s/744743385977/scratchpad/wt96` (planner.ts, match.ts, mockup-data.json, things-new.json, trip-addons.json, roads.json, popularity.json).

**How I checked.** I used web search. The tool that opens pages could not reach `www.sltda.gov.lk` or `www.ft.lk` (network block: "host fails to resolve"). So every SLTDA and Daily FT number below comes from **search summaries of those pages, not from the opened page**. Each such number is marked "(search summary)". Dulan: allow `www.sltda.gov.lk` and `www.ft.lk` in the session network settings if you want the supervisor to re-check them.

---

## Sources for tourist types (for the tourist-panel agent)

Use these first. Facts are numbers from the source, with the year.

| What | Best source | Key numbers (year) | Status |
| --- | --- | --- | --- |
| Arrivals by country, whole year | [SLTDA Weekly Report 1–31 Dec 2025](https://www.sltda.gov.lk/storage/common_media/Weekly_Report_1st_to_31st_December_2025.pdf) and [Year in Review 2025](https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf) | 2025 total 2,362,521 (+15.1%). India 531,511. UK 212,277. Russia 186,580. Germany 147,966. Australia 109,487. | search summary; not opened |
| Netherlands 2025 | [Daily FT, 2025 record year](https://www.ft.lk/top-story/Tourism-arrivals-grow-by-15-to-2-36-m-record-high-in-2025/26-786582) | 64,164 | search summary; one source only, unchecked against SLTDA |
| Latest month by country | [Newswire.lk, Nov 2026](https://www.newswire.lk/kytx), [TravelersToday, 3 Dec 2026](https://www.travelerstoday.com/articles/61586/20261203/sri-lanka-records-its-best-november-tourists-task-force-weighs-visa-exemptions-tourist-police.htm) | Nov 2026: 220,539 total. India 68,096. UK 14,910. China 12,545. Germany 12,480. Jan–Nov 2026: 2,082,843. | search summary; Russia's November number not found |
| Months, 2026 | SLTDA monthly PDFs: [Jan](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-January-2026-Final.pdf), [Mar](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-March-2026-Final.pdf), [Jul](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-July-2026.pdf) | Jan 277,327. Feb 279,328. Mar 183,979 (down 19.8%, Middle East air disruption). Jul 196,845. | search summary |
| Months, 2025 | [Oct 2025 record](https://www.newswire.lk/6uo4), [Nov 2025 report](https://www.sltda.gov.lk/storage/common_media/Weekly_Report_1st_to_30th_November_2025.pdf) | Jan 252,761. Oct over 168,000 (best October ever). Nov 212,906. | search summary |
| Share by country in one month | SLTDA monthly PDFs, e.g. [Jan 2024](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportJanuaryNewEdited2024.02.29.pdf), [Feb 2024](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportFebruary2024.03.13Final.pdf), [Jul 2024](https://sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportjuly-Final-Update.pdf), [Jan 2026](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-January-2026-Final.pdf) | UK about 8% (Jan 2024), 9.4% (Feb 2024). Germany about 6% (Jan 2024). Netherlands about 6.1% (Jul 2024) but 2.6% (Jan 2026). Europe 55.1% of Dec 2022 arrivals. | search summary; mixed years, so the Dutch summer peak is a hint, not proof |
| Who they are, what they do | [Daily FT on the SLTDA and MDF airport exit survey, Jul 2024–Jun 2025](https://www.ft.lk/front-page/MDF-SLTDA-unveils-tourism-survey/44-784964) | 11,731 inbound travellers. 46% aged 20–35. 58% women. Over 18% repeat visitors; 45% plan to return. 62% plan their trip alone. Over-60s travel mostly for spirituality and want convenience and safety. Women lean to culture, food, nature. Men lean to adventure. | search summary; no share for wildlife, beach or culture found |
| Length of stay and spend | [Year in Review 2025 (updated)](https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf), [Echelon on the survey](https://echelon.lk/the-high-value-travellers-who-dont-call-themselves-tourists/), [Daily Mirror on India spend](https://www.dailymirror.lk/business-news/Indian-tourists-outspend-some-European-visitors-as-Sri-Lanka-targets-75-000-100-000-monthly-arrivals/273-345458) | Average stay 8.29 nights (2025), 8.42 (2024). Spend per day revised from USD 171.74 to 148.26. India about USD 154–157 a day. | search summary |
| Germany | [AHK Sri Lanka conference page](https://srilanka.ahk.de/en/events/ahk-sri-lanka-hosts-sri-lankan-german-tourism-conference-to-unlock-new-avenues-for-growth-and-partnership), [Daily FT, German dialogue](https://www.ft.lk/front-page/German-Sri-Lanka-tourism-dialogue-calls-for-urgent-action-to-unlock-growth/44-781470) | About 136,000 in 2024. 74,576 in Jan–Jun 2025 (6.4%). Repeat visitors, stay longer. | search summary |
| India | [Daily FT on Indian travellers](https://www.ft.lk/top-story/Sri-Lanka-targets-high-value-Indian-travellers/26-787081), [Knocksense on Uttar Pradesh and the Ramayana trail](https://www.knocksense.com/lucknow/driven-by-ramayana-trail-buddha-circuit-10000-uttar-pradesh-tourists-visit-sri-lanka-yearly) | Ramayana Trail launched by SriLankan Airlines in late 2024. Uttar Pradesh about 25% of Indian visitors (media claim). | search summary; sources disagree on trail size (20 or 50 places) |
| Australia | [Daily Mirror, third fastest growing](https://www.dailymirror.lk/breaking-news/Sri-Lanka-emerges-as-third-fastest-growing-destination-for-Australian-tourists/108-329978) | Up 19% in 2025. **Conflict:** 109,487 (SLTDA table) vs 132,390 (this article). H1 2026: 57,436, sixth place. | search summary; do not use until checked |
| UK and Dutch buying habits | UK: [Audley](https://www.audleytravel.com/sri-lanka), [Scott Dunn](https://www.scottdunn.com/sri-lanka), [Responsible Travel](https://www.responsibletravel.com/holidays/sri-lanka/tailor-made). Dutch: [ANWB](https://www.anwb.nl/vakantie/sri-lanka/rondreis), [TUI NL](https://www.tui.nl/rondreis/sri-lanka/17-daagse-rondreis-sri-lanka-klassiek/) | UK: wildlife + beach + culture bundle, train as a highlight, 2–3 weeks, Maldives add-on, from about GBP 1,649 for 15 days. NL: 15–21 day tours, Dutch colonial past (Galle, Colombo) is sold. | Sales pages, not surveys. Not guest data. |

**Warnings for the panel agent**
- No source I found gives "top interest by home country". I looked for UK, Germany, Netherlands, India, Australia. All I have is the survey by age and sex, and sales pages. Do not invent interest shares per country. Mark them "not checked".
- India's share of 2025 arrivals: one source says 27%, but 531,511 / 2,362,521 = **22.5%**. Use 22.5%. (One search result also says 22.5%.)
- 2026 is not normal: March 2026 fell 19.8% because of Middle East air disruption. Do not read 2026 months as a normal curve.

---

## What is new since the earlier research

| Earlier file | What it said | What is new here |
| --- | --- | --- |
| `research/expert-audit-report.md` (2026-11-29) | Seasons ignored, promises we can't keep, train and Yala closure risks, north (Jaffna) as a "later" idea | Seasons are now in the engine. Still open: **Jaffna and the north have no trip** and the planner's "north" chip has no trip (planner.ts:32–37). New: the **upcountry train is still not fully back** (December 2026 sources). |
| `research/gaps/` (2026-12-05) | 25 new things, 7 draft trips, thin months (Oct–Nov empty for families and slow travellers) | **Market proof for the Oct–Nov hole:** Oct 2025 and Nov 2025 and Nov 2026 were all record months. Draft trips are still not live. New: 35 of the 102 things are on no live trip day (my count, below). |
| `research/things-to-do/` | 102 things with prices, ethics flags | New: which of the 102 sit on a live trip, and which are not reachable from any trip. |
| `research/benchmark/` (2026-12-06) | Wildlife May–Oct, short culture trip, local-life trip, teen adventure missing | I agree. I add: **diving**, **north**, **Colombo half-day**, **Buddhist pilgrim trip** (Anuradhapura only on a 21-night trip), **free 30-day ETA** limit. |

---

## What we offer (my count, from the files)

| Item | Count | Proof |
| --- | --- | --- |
| Trips in the data | 30 | `mockup-data.json` TRIPS |
| Trips without `hide` | **23** (the brief says 24: please check) | `hide: 1` on quick-taste, family-adventure, culture-temples, south-coast-escape, adventure-4x4, ayurveda-beach, island-to-island |
| Things to do | 102 (18 in EXP + 84 in things-new.json) | `mockup-data.json` EXP, `things-new.json` experiences |
| Things on a live trip day or add-on (any trip without `hide`) | 67 | counted from TDAYS, `alt` routes and `trip-addons.json` |
| Things on **no** live trip day or add-on | **35** | Colombo 7, north 5, Kalpitiya 3, plus balloon, canyoning, diving, Hikkaduwa snorkel, Madu River, Arugam Bay surf, Hurulu, Ella zipline, Lipton's Seat and others. They may still be pickable as add-ons in the planner. I did not test that. |
| Trips of 10 nights or more | 14 of 23 | TRIPS `n`: 10, 14, 12, 12, 10, 21, 28, 14, 12, 14, 10, 12, 10, 12 |
| Trips of 7 nights or less | 7 of 23 (2, 4, 4, 5, 6, 7, 7). The other 2 are 8 and 9 nights. | TRIPS `n` |

---

## Findings

| # | Finding | Proof | How bad | What to do |
| --- | --- | --- | --- | --- |
| 1 | **October and November are our thinnest months, but they are real peak months now.** Our own count: 0 "great" trips for families and slow travellers in Oct–Nov; 1 for couples; 2 for friends and solo. October 2025 was the best October ever (over 168,000). November 2025 was 212,906. November 2026 was 220,539, a record. India alone was 68,096 (31%) in Nov 2026. | Ours: `research/gaps/thin.txt` ("Oct-Nov families 0 ... slow 0"). Market: [Newswire Oct 2025](https://www.newswire.lk/6uo4), [SLTDA Nov 2025](https://www.sltda.gov.lk/storage/common_media/Weekly_Report_1st_to_30th_November_2025.pdf), [Newswire Nov 2026](https://www.newswire.lk/kytx) (all search summaries). Weather: Oct–Nov is the inter-monsoon, showers anywhere, east coast poor ([Rough Guides](https://www.roughguides.com/sri-lanka/when-to-go/november/), [Intrepid](https://intrepidtravel.com/sri-lanka/best-time-to-visit-sri-lanka)). | **Must fix** | Add or mark one trip for Oct–Nov: culture, hills, Kaudulla (our data: Oct–Dec), Bundala (Oct–May), and south-west beach only from late November. No east coast, no Yala in Sep–Oct (closes). Owner picks the shape. |
| 2 | **The Kandy to Ella train is a main selling point, but the line was not fully open in December 2026.** Nanu Oya to Badulla has run since 20 June 2026. Rambukkana to Nanu Oya was still shut in September. The first Colombo to Peradeniya train ran on 2 October 2026. A Parliament report date of 15 January 2027 for "normal" Badulla service was seen only as a headline. The `train` thing is on 13 live trips. | [Newsfirst 20 Jun 2026](https://newsfirst.lk/2026/06/20/badullananu-oya-train-services-resume-today), [Newswire 8 Sep 2026](https://www.newswire.lk/2026/09/08/nanu-oya-great-western-railway-repairs-to-be-completed-by-december/), [Sunday Times 11 Oct 2026](https://www.sundaytimes.lk/261011/plus/back-on-track-to-pera-a-testament-to-local-expertise-and-resilience-660096.html), [FT headline](https://www.ft.lk/news/Badulla-rail-services-to-resume-by-15-January/56-801075). Ours: `mockup-data.json` STOPS says "Drive to Nanu Oya, then the train to Ella". | **Must fix** (check) | Keep the Nanu Oya to Ella wording on every trip. Add a rule: "train starts at Nanu Oya until Kandy to Nanu Oya is open". A real guide or the railway must confirm the status before each sale. **Not checked:** whether Kandy to Nanu Oya runs today. |
| 3 | **No short Buddhist pilgrim trip.** Anuradhapura (the most sacred ancient city), Mihintale and Kelaniya-type stops sit on one live trip only: The Long Way Round, 21 nights. The 4-night `culture-temples` trip is hidden and points to `tea-hills-trains`. The survey says over-60s travel mostly for spirituality. | Ours: `things-new.json` anuradhapura (1 live trip), mihintale (1), TRIPS `culture-temples` `hide:1, to:tea-hills-trains`. Market: [Daily FT survey](https://www.ft.lk/front-page/MDF-SLTDA-unveils-tourism-survey/44-784964) (search summary). | **Should fix** | Bring back a 4–6 night culture trip with Anuradhapura, Mihintale, Dambulla, Sigiriya, Kandy. The benchmark already asked for a short culture trip. Dulan decides. |
| 4 | **The north has no trip.** The planner chip "north" maps to no trip (`null`). Its five things (Jaffna temples, Jaffna food, Delft, Mannar, Vankalai flamingos) are on no live trip day. Nallur festival drew over 200,000 in 2024. India is our biggest market (22.5%). **Not checked:** how many guests go to Jaffna. | `planner.ts:32–37` (`north: [null, [...]]`). Ours: 5 north things, 0 live trips. Market: [Hinduism Today 2024](https://www.hinduismtoday.com/hpi/2024/09/30/jaffna-bustles-as-over-200000-attend-nallur-kovil-festival/). Same idea was listed "for later" in `research/expert-audit-report.md` section 6. | **Should fix** | Write one north trip (Anuradhapura, Mannar, Jaffna, Trincomalee). Check road and hotel facts with a driver first. Nallur festival runs about 25–27 days in Aug–Sep (sources differ). |
| 5 | **The diving chip has no trip.** `diving: [null, ["south-diving"]]`, and `south-diving`, `hikkaduwa-snorkel` are on no live trip day. Sources agree: south and west dive about Nov–Apr, east about May–Sep. **Not checked:** diver numbers. | `planner.ts:32–37`. Seasons: [PADI](https://blog.padi.com/why-sri-lanka-is-good-for-diving-all-year-round/), [DivePlanIt](https://www.diveplanit.com/destination/sri-lanka), [Lakpura](https://www.lakpura.com/pages/dive-sites). | **Nice** | Add `south-diving` and `hikkaduwa-snorkel` as add-ons on the south-coast stops. A trip for divers only if Dulan sees demand. |
| 6 | **Day 1 and the last day have no things on them.** The first and last day of every trip sit empty ("Land, then drive..."). Colombo (7 things) and Negombo (1) are on no trip. UK sales pages pair Sri Lanka with the Maldives, so many guests have a few hours in Colombo. | Ours: all TDAYS day 1 rows have empty thing lists; `things-new.json` colombo-* (0 live trips). Market: [Audley](https://www.audleytravel.com/sri-lanka), [Travelnation](https://travelnation.co.uk/node/14121). | **Should fix** | Offer 2 add-ons for arrival and last days: a Colombo half-day (tuk-tuk or Gangaramaya) and the Negombo lagoon at sunrise. |
| 7 | **A night arrival is not planned in.** Many flights land after midnight. Reports of immigration waits at night range from 20 to 90 minutes (unofficial). A new e-gate started 28 Jan 2026. Several trips start with a long Day 1 drive (`Airport to Sigiriya`, `Airport to Kandy`). Our stop list says "first night near the airport" only on The Classic. | [Airport Traveler Club](https://www.airtraveler.club/intel/colombo-airport-immigration-wait-times-peak-midnight-arrival-bank/), [World Travel Family](https://worldtravelfamily.com/arrival-sri-lanka-bandaranaike-airport-colombo) (blogs, unofficial). Ours: `mockup-data.json` STOPS[0].w. | **Should fix** | Ask the flight time in the planner. If it lands 22:00–06:00, put a night near the airport and move the first drive. Agent 2 checks drive times. |
| 8 | **Summer wildlife is thin.** Whales are far out May–Oct, Yala closes about mid-Sep to mid-Oct, and leopard days in Jun–Sep depend on one park. Wilpattu is on 1 trip, and the Wilpattu draft trip is not live. Netherlands share peaks in July (about 6.1% in Jul 2024). | Ours: `xsea.json` (yala, whales), `research/gaps/draft-trips.json` (wilpattu draft), `research/benchmark/findings.md` item 6. Market: [SLTDA Jul 2024](https://sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportjuly-Final-Update.pdf) (search summary). Yala 2026 closure: [Newswire](https://www.newswire.lk/2026/09/07/yala-national-park-zones-1-and-2-to-close-from-sept-14/). | **Should fix** | Put the Wilpattu draft live (owner OK first). Add Kumana and Gal Oya (both May–Jul in our data) as summer add-ons. |
| 9 | **India is #1 but we have one India-shaped trip.** India was 22.5% of 2025 arrivals and 31% in Nov 2026. We sell one Ramayana trip (7 nights: Kandy, Seetha Amman, Ravana Falls, Rumassala). Indian guests spend about USD 154–157 a day (above the 148 average). The official Ramayana Trail has 20 or 50 places (sources disagree). **Not checked:** which places we miss, food rules for Indian guests, group size. | Ours: `mockup-data.json` TRIPS `ramayana-trail`; TDAYS rows. Market: [Daily Mirror](https://www.dailymirror.lk/business-news/Indian-tourists-outspend-some-European-visitors-as-Sri-Lanka-targets-75-000-100-000-monthly-arrivals/273-345458), [Knocksense](https://www.knocksense.com/lucknow/driven-by-ramayana-trail-buddha-circuit-10000-uttar-pradesh-tourists-visit-sri-lanka-yearly), [Khaleej Times](https://khaleejtimes.com/business/aviation/srilankan-airlines-attracts-indians-with-spiritual-tourism-through-ramayana-trail?amp=1) (all search summaries). | **Should fix** | Compare our trip with SriLankan Airlines' official trail list (could not open). Add a 4–5 night version. Add a vegetarian rule, since the planner only has "vegan" (`planner.ts:27`). |
| 10 | **Most trips are long. The average guest stays 8.3 nights.** 14 of 23 live trips are 10 nights or more. 2025 average stay: 8.29 nights. The benchmark says a night slider (5–28) exists, so this may be fine. | Ours: TRIPS `n`. Market: [Year in Review 2025](https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf) (search summary). Slider: `research/benchmark/findings.md` ("any trip 5–28 nights"). | **Should fix** (check) | Check whether the home result shows a 7–8 night version first for guests who ask 6–9 nights. Agent 2 judges the set. |
| 11 | **Free 30-day visa (ETA) limit.** Since 25 May 2026, 40 countries get a free ETA for 30 days. UK and India are confirmed. Netherlands, Germany and Australia were **not found** in my results (a Dutch site says yes from 2026). "A Month in the Sun" is 28 nights, so 29 days. Any extra day, or a Maldives return, may need a paid extension. | [Daily Mirror](https://www.dailymirror.lk/breaking-news/Tourists-from-40-countries-can-now-obtain-free-Sri-Lanka-ETA/108-341128), [Newsfirst 25 May 2026](https://www.newsfirst.lk/2026/05/25/sri-lanka-grants-free-30-day-visa-to-40-nations), [Immigration list (PDF)](https://www.immigration.gov.lk/content/files/visa/Free%20Tourist%20Visas%20for%20Nationals%20of%2040%20Selected%20Countries.pdf) (not opened). Ours: TRIPS winter-sun `n: 28`. | **Nice** | Add one line on the 28-night page: "Free ETA is 30 days. Longer needs an extension." Check the country list yourself. |
| 12 | **Boring needs are mostly missing from the planner.** "Anything special" has 3 chips only: step-free, vegan, pool. No chip for vegetarian or halal, no toilet-stop promise on long drives, no rest-day button in the answers. Our decisions already promise rest days, child seats, first aid, 8 h driving (decisions.md:135, 307–310). **Not checked:** toilet facts on the roads. | Ours: `planner.ts:26–27`. | **Should fix** | Add chips: vegetarian, halal, "toilet stops". Show "rest day" in the answers, as decided. |
| 13 | **Perahera is only one trip.** Kandy Perahera is on 3 live trips. The 2027 dates are not out. Full moon (Esala Poya) is 18 July 2027. In 2026 the start was 18 August, other sources said 13 August (kap planting). | [National Today](https://nationaltoday.com/esala-full-moon-poya/), [Newsfirst Jul 2026](https://newsfirst.lk/2026/07/25/kandy-esala-perahara-to-begin-on-the-18th-of-august), [Daily Mirror Jul 2026](https://www.dailymirror.lk/print/breaking-news/Kandy-Esala-Perahera-to-begin-with-Kap-planting-ceremony-on-August-13/108-345092). Ours: HOLI month 8 note. | **Nice** | Keep "dates change". Tell guests the 2027 dates when the temple posts them. |
| 14 | **Adam's Peak is on 9 trips, but its season is Dec–May.** Sources differ on the end: April or May. Out of season the tea shops close and lights are off. Our data marks it Dec–May. The climb is a night climb. It is "Hard" in our data. | [Rough Guides](https://roughguides.com/sri-lanka/kandy/adams-peak), [Sunday Observer](https://www.sundayobserver.lk/2024/12/15/news-features/40102/sri-pada-amidst-its-beauty-and-faith) (search summary). Ours: `things-new.json` adams-peak, Hard, kids no. | **Nice** | Keep. Make sure the engine does not offer it to guests over 60 in a "Slow and easy" group. Agent 3 tests that. |
| 15 | **Elephant ethics.** Pinnawala is on 14 live trips. Elephant rides are not on any live trip day (good). Dutch and UK buyers: TUI Nederland stopped selling venues with elephant rides, and "226 companies" did (undated). **Not checked:** whether Pinnawala still offers rides or bathing only. The 2021 law caps riders at 4 and requires saddles. | [Travelpulse](https://www.travelpulse.com/news/features/elephant-dies-of-exhaustion-carrying-tourists), [SCMP 2021](https://www.scmp.com/news/asia/south-asia/article/3145909/sri-lankas-new-animal-protection-law-bans-drunk-driving), [PETA UK](https://www.peta.org.uk/?p=44662). Ours: `research/things-to-do/README.md` (23 ethics flags). | **Should fix** | Owner rule: keep Pinnawala only with a one-line note, or swap in the Elephant Transit Home (Udawalawe). Keep rides off. |
| 16 | **Weather rule is clear for beaches but not for rain plans on trips.** Product truth has "rain plan" lines on stops (e.g. "rain plan: Pidurangala view"). Most things have none in the data. **Not checked:** how many trip days have a rain plan. | Ours: `mockup-data.json` STOPS `w` field. | **Nice** | Count days with a rain plan. Add one for each beach and park day. |
| 17 | **Australia numbers disagree** (109,487 vs 132,390). Australia is high-value and fast growing (+19%). **Not checked:** what they want. We have no Australian-shaped trip. | [Daily Mirror](https://www.dailymirror.lk/breaking-news/Sri-Lanka-emerges-as-third-fastest-growing-destination-for-Australian-tourists/108-329978) (search summary). | **Nice** | Do not build for this market until the number is checked. |
| 18 | **No market data on interest by home country.** I could not find a source for "UK guests want X". The earlier research did not have it either. | Searches listed in Sources. | **Should fix** (research) | Ask SLTDA for the full MDF survey ("From Data to Decisions"). Until then, use only age, sex and stay length. |

---

## Must-have gaps (what a guest expects and cannot get from us)

| Gap | How many guests it matters to (source) | Fills it |
| --- | --- | --- |
| October–November trip | Oct and Nov are now record months: 168,000+ (Oct 2025), 212,906 (Nov 2025), 220,539 (Nov 2026) ([Newswire](https://www.newswire.lk/kytx)) | New: a culture-and-hills trip marked Oct–Nov. Existing but not made for these months: `wildlife-birds` (Nov–Apr), `tea-hills-trains`. |
| Upcountry train with an honest status | 13 live trips sell the train. Over 2 million guests a year; share who ride it: not checked | Keep "drive to Nanu Oya, then train" and a start-point rule on all train trips. |
| Short Buddhist pilgrim and culture trip | Over-60s travel mostly for spirituality (survey, Jul 2024–Jun 2025, [Daily FT](https://www.ft.lk/front-page/MDF-SLTDA-unveils-tourism-survey/44-784964)); share of guests: not found | Re-open `culture-temples` (4 nights) or the `old-kings-temple-drums` draft (6 nights, `research/gaps/draft-trips.json`). |
| Arrival-day and last-day things in Colombo and Negombo | Guests who pair with the Maldives (UK sales pages; share: not found) | `colombo-tuk-tuk-tour`, `gangaramaya-temple`, `negombo-lagoon-catamaran` as arrival and last-day add-ons. |
| Night-arrival rule | Night flights are common; share not found | Planner question on flight time; night near the airport. |
| Summer leopards and elephants beyond Yala | Jun–Sep is the Dutch and UK school-holiday season; Netherlands about 6.1% in Jul 2024 (search summary) | Wilpattu draft (`research/gaps/draft-trips.json`), `kumana-safari`, `gal-oya-boat-safari`. |
| A north trip | India is 22.5% of 2025 arrivals; Jaffna-only numbers not found | New north trip; things `jaffna-city-temples`, `jaffna-food`, `mannar-baobab-adams-bridge`. |
| Vegetarian, halal and toilet needs | India and Muslim-majority markets are in the top 10 (UAE, Saudi Arabia in the free-ETA list); share of guests: not checked | Planner chips (`planner.ts:27`). |
| Diving | Not found | `south-diving`, `hikkaduwa-snorkel` as add-ons. |

---

## Things we sell that guests rarely want (or may reject)

"Rarely wanted" is shown by our own popularity score (`popularity.json`, built from guide lists, Wikipedia views and reviews, seen 2026-12-05). It is a proxy, not a guest survey.

| Thing | Where we sell it | Why it is weak | Proof |
| --- | --- | --- | --- |
| Koggala lake kayak | 10 live trips | Popularity 8 of 100. | `popularity.json` |
| Tea plucking with pickers | 10 live trips | Popularity 14. Ethics: owner to decide the pickers' pay (`research/gaps/README.md`). | `popularity.json` |
| Gregory Lake swan boat | 2 live trips | Popularity 7. | `popularity.json` |
| Spice garden at Matale | 1 live trip | Popularity 8. Shop-style stops go against our "no tourist trap" promise. | `popularity.json`, audit "Keep" list |
| Beach nights out at Unawatuna | 1 live trip | Popularity 6. | `popularity.json` |
| Namal Uyana and Udawattakele | 1 trip each | Popularity 20. | `popularity.json` |
| Pinnawala | 14 live trips | Popularity 42 (not low), but an ethics risk for Dutch and UK guests (finding 15). | `popularity.json`; sources in finding 15 |
| Trips of 21 and 28 nights | 2 trips | Average stay is 8.29 nights. Niche. Keep for retired and Ayurveda guests, but they are not the main sale. | [Year in Review 2025](https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf) (search summary) |
| Seven hidden trips | `hide: 1` | Already off the list. Fine. | TRIPS |

Note: the benchmark found "weak picks" before (baobab, flamingos, balloon, ritigala). They are gone from the 30 test guests (`research/benchmark/findings.md`). I did not re-run that.

---

## What we offer, mapped to what tourists expect

| Interest | What Sri Lanka has (source) | Our trips and things | Verdict |
| --- | --- | --- | --- |
| Wildlife: Yala leopards | Yala closes mid-Sep to mid-Oct 2026 ([Newswire](https://www.newswire.lk/2026/09/07/yala-national-park-zones-1-and-2-to-close-from-sept-14/)) | yala on 7 live trips; `xsea.json` months | Strong. Summer needs Wilpattu (finding 8). |
| Wildlife: elephants | Minneriya Jul–Oct, Kaudulla Oct–Dec, Udawalawe all year (our `xsea.json`, things-new.json) | minneriya on 6, kaudulla on 14, udawalawe on 7 | Strong. |
| Whales | Mirissa Nov–Apr, Trincomalee May–Oct, sources vary ([Rough Guides](https://www.roughguides.com/articles/where-to-go-whale-watching-in-sri-lanka/), [Lakpura](https://www.lakpura.com/pages/whale-watching)) | whales on 14, trinco-whales on 4 | Strong. Season is in the engine. |
| Birds | Bundala Oct–May, Sinharaja Dec–Apr (things-new.json) | `wildlife-birds`, bundala on 9, sinharaja on 9 | Strong in winter. Thin in summer. |
| Beaches by coast | South and west Nov–Apr. East May–Sep ([Rough Guides](https://www.roughguides.com/sri-lanka/when-to-go/november/)) | 5 east-coast trips for Jun–Sep; south trips for Dec–Apr | Strong. Oct–Nov is the hole (finding 1). |
| Culture and temples | Cultural triangle all year | sigiriya 13, dambulla 14, tooth 17, polonnaruwa 5, anuradhapura 1 | Strong, except Anuradhapura (finding 3). |
| Tea hills and trains | Train status in flux (finding 2) | train on 13, tea on 16, nine-arches 15 | Strong but at risk. |
| Adventure | Rafting is low-water Jan–Apr (`xsea.json`) | surf-chill (with `alt` routes), adams-peak 9, ella-rock 15 | Good. Ella zipline, canyoning, balloon on no trip. |
| Food and village | Village and cooking things all year | cook on 10, homestay on 1, village 0 | Medium. Few live trips have a "village lunch" day. |
| Ayurveda | Wellness is "an add-on, not a core offer" (SLTDA and MDF, [Daily FT search summary](https://www.ft.lk/front-page/MDF-SLTDA-unveils-tourism-survey/44-784964)) | `ayurveda-retreat`, `winter-sun`, `culture-calm`; AYUR_TRIPS in planner.ts | Strong and rare. Few competitors have it (`research/benchmark/findings.md`). |
| Festivals | Perahera Jul–Aug; New Year 13–14 Apr; Vesak (May); Nallur Aug–Sep | Perahera trip; HOLI notes; vesak and Nallur on no trip | Medium. |
| Pilgrimage: Hindu and Ramayana | Official trail launched late 2024 ([Khaleej Times](https://khaleejtimes.com/business/aviation/srilankan-airlines-attracts-indians-with-spiritual-tourism-through-ramayana-trail?amp=1)) | `ramayana-trail` | One trip only (finding 9). |
| Pilgrimage: Buddhist | Anuradhapura, Mihintale, Kandy, Adam's Peak | Kandy strong. Others on long trips only | Gap (finding 3). |
| Surf | South Nov–Apr, Arugam Bay May–Oct ([Lakpura](https://www.lakpura.com/pages/surfing), [Hostelworld](https://www.hostelworld.com/blog/?p=1328623)) | `surf-chill` has a winter and a summer route | Strong. |
| Diving | South Nov–Apr, east May–Sep | None | Gap (finding 5, low priority). |
| North and east | East has trips. North has none | 12 east things, 5 north things | North is a gap (finding 4). |
| Basic needs | FCDO: erratic driving, accidents common, tourist police 011 2421052, hotline 1912 ([FCDO](https://www.gov.uk/foreign-travel-advice/sri-lanka/safety-and-security)) | Insurance, 8 h limit, no night mountain driving, backup car: `decisions.md:135` | Strong on promise. Planner chips missing (finding 12). |

---

## What is already strong (do not break)

| Strength | Proof |
| --- | --- |
| Seasons are in the engine, with honest "bad month" lines per trip family. | `mockup-data.json` FT (W, S, A, P, X, V, U, Y, B) and TFT; `xsea.json` reasons ("The park closes from September to mid-October"). |
| Two-coast logic: south/west Nov–Apr, east May–Sep, as the sources say. | FT table; [Rough Guides](https://www.roughguides.com/sri-lanka/when-to-go/november/). |
| A surf trip with two routes by season. | TRIPS `surf-chill` `alt.w` and `alt.s`. |
| Ayurveda as a real feeling tile and 3 lengths (3, 10, 21+ days). | `planner.ts` AYUR_TRIPS. |
| Train wording is honest: "drive to Nanu Oya, then the train". | STOPS (Ella). |
| Holiday notes by month (Christmas, 13–14 April, Perahera). | `mockup-data.json` HOLI. |
| Safety promises already decided (insurance, 8 h driving, backup car, child seats). | `decisions.md:135`, `:260`, `:298`. |
| Elephant rides are not sold on any live trip day. | TDAYS and trip-addons (no `elephant-ride`). |
| A 4-night short trip, a 2-night stopover and a 28-night trip already exist, which competitors lack at 28 nights. | TRIPS; `research/benchmark/findings.md`. |

---

## Open questions for Dulan (one at a time, with my recommended answer)

| # | Question | Recommended answer |
| --- | --- | --- |
| 1 | Do we build an Oct–Nov trip? | Yes. Culture and hills first, south-west beach only from late November, no east coast, no Yala before 16 October. |
| 2 | What does a guest see if the Kandy to Nanu Oya train is still shut? | "We drive you to Nanu Oya and you ride from there." Check the railway before each sale. |
| 3 | Do we bring back a 4–6 night Buddhist and culture trip? | Yes, re-open `culture-temples` or use the `old-kings-temple-drums` draft. |
| 4 | Do we build a north trip? | Yes, later, after a real guide checks roads and hotels. Not for the first launch. |
| 5 | Add a flight-time question and a night near the airport? | Yes. |
| 6 | Pinnawala: keep, keep with a note, or swap for the Udawalawe Transit Home? | Keep with a one-line note about no rides, or swap. |
| 7 | Add planner chips for vegetarian, halal and toilet stops? | Yes. They are cheap and common. |
| 8 | Show the free 30-day ETA note on long trips? | Yes, one line on the 21- and 28-night trips. |
| 9 | Ask SLTDA for the full MDF survey for interests by home country? | Yes. Until then, do not claim interests by country. |

## What a real guide should confirm (an AI cannot)

- Today's status of the train from Kandy to Nanu Oya and Ella.
- Which Ramayana places a guest really visits, and food rules at each.
- Toilet stops and the real rest-day pattern on long drives.
- Whether Pinnawala still offers rides, and what the Udawalawe Transit Home allows today.
- The real Oct–Nov weather by place and the best swap-in trip.
- Whether the free ETA covers the Netherlands, Germany and Australia.

---

## Sources (opened by search only; the page tool was blocked for sltda.gov.lk and ft.lk)

1. [SLTDA Weekly Report, 1–31 Dec 2025](https://www.sltda.gov.lk/storage/common_media/Weekly_Report_1st_to_31st_December_2025.pdf), 2025.
2. [SLTDA Year in Review 2025, updated 2026-04-02](https://www.sltda.gov.lk/storage/common_media/Year_in_Review_2025_Final_updated_Report_2026_04_02.pdf), 2026.
3. [Daily FT, 2.36 m record in 2025](https://www.ft.lk/top-story/Tourism-arrivals-grow-by-15-to-2-36-m-record-high-in-2025/26-786582), 2026.
4. [Newswire, Nov 2026 arrivals](https://www.newswire.lk/kytx), 2026.
5. [TravelersToday, 3 Dec 2026](https://www.travelerstoday.com/articles/61586/20261203/sri-lanka-records-its-best-november-tourists-task-force-weighs-visa-exemptions-tourist-police.htm), 2026.
6. [Newswire, record October 2025](https://www.newswire.lk/6uo4), 2025.
7. [SLTDA Weekly Report, 1–30 Nov 2025](https://www.sltda.gov.lk/storage/common_media/Weekly_Report_1st_to_30th_November_2025.pdf), 2025.
8. [SLTDA monthly report Jan 2026](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-January-2026-Final.pdf), [Mar 2026](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-March-2026-Final.pdf), [Jul 2026](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReport-July-2026.pdf).
9. [SLTDA Jan 2024](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportJanuaryNewEdited2024.02.29.pdf), [Feb 2024](https://www.sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportFebruary2024.03.13Final.pdf), [Jul 2024](https://sltda.gov.lk/storage/common_media/MonthlyTouritsArrivalsReportjuly-Final-Update.pdf), [Dec 2022](https://www.sltda.gov.lk/storage/common_media/MonthlyTouristArrivalsReportDec2022208998801.pdf).
10. [Daily FT, MDF-SLTDA tourism survey](https://www.ft.lk/front-page/MDF-SLTDA-unveils-tourism-survey/44-784964), 2025.
11. [Echelon, high-value travellers](https://echelon.lk/the-high-value-travellers-who-dont-call-themselves-tourists/), 2025.
12. [Daily Mirror, Indian tourists outspend](https://www.dailymirror.lk/business-news/Indian-tourists-outspend-some-European-visitors-as-Sri-Lanka-targets-75-000-100-000-monthly-arrivals/273-345458), 2026.
13. [Daily FT, high-value Indian travellers](https://www.ft.lk/top-story/Sri-Lanka-targets-high-value-Indian-travellers/26-787081), 2026.
14. [Knocksense, Ramayana trail and Uttar Pradesh](https://www.knocksense.com/lucknow/driven-by-ramayana-trail-buddha-circuit-10000-uttar-pradesh-tourists-visit-sri-lanka-yearly).
15. [Khaleej Times, SriLankan Airlines Ramayana trail](https://khaleejtimes.com/business/aviation/srilankan-airlines-attracts-indians-with-spiritual-tourism-through-ramayana-trail?amp=1).
16. [AHK Sri Lanka, German tourism conference](https://srilanka.ahk.de/en/events/ahk-sri-lanka-hosts-sri-lankan-german-tourism-conference-to-unlock-new-avenues-for-growth-and-partnership), 2025.
17. [Daily FT, German dialogue](https://www.ft.lk/front-page/German-Sri-Lanka-tourism-dialogue-calls-for-urgent-action-to-unlock-growth/44-781470), 2025.
18. [Daily Mirror, Australia third fastest growing](https://www.dailymirror.lk/breaking-news/Sri-Lanka-emerges-as-third-fastest-growing-destination-for-Australian-tourists/108-329978), 2025.
19. UK sales pages: [Audley](https://www.audleytravel.com/sri-lanka), [Scott Dunn](https://www.scottdunn.com/sri-lanka), [Responsible Travel](https://www.responsibletravel.com/holidays/sri-lanka/tailor-made), [Travelnation](https://travelnation.co.uk/node/14121).
20. Dutch sales pages: [ANWB](https://www.anwb.nl/vakantie/sri-lanka/rondreis), [TUI NL](https://www.tui.nl/rondreis/sri-lanka/17-daagse-rondreis-sri-lanka-klassiek/).
21. Train: [Newsfirst 20 Jun 2026](https://newsfirst.lk/2026/06/20/badullananu-oya-train-services-resume-today), [Newswire 8 Sep 2026](https://www.newswire.lk/2026/09/08/nanu-oya-great-western-railway-repairs-to-be-completed-by-december/), [Sunday Times 11 Oct 2026](https://www.sundaytimes.lk/261011/plus/back-on-track-to-pera-a-testament-to-local-expertise-and-resilience-660096.html), [Daily FT headline 5 Dec 2026](https://www.ft.lk/news/Badulla-rail-services-to-resume-by-15-January/56-801075).
22. [Newswire, Yala zones 1 and 2 closed from 14 Sep 2026](https://www.newswire.lk/2026/09/07/yala-national-park-zones-1-and-2-to-close-from-sept-14/), 2026 (also in the 2026-11-29 audit).
23. Whales: [Rough Guides](https://www.roughguides.com/articles/where-to-go-whale-watching-in-sri-lanka/), [Lakpura](https://www.lakpura.com/pages/whale-watching).
24. Diving: [PADI](https://blog.padi.com/why-sri-lanka-is-good-for-diving-all-year-round/), [DivePlanIt](https://www.diveplanit.com/destination/sri-lanka), [Lakpura](https://www.lakpura.com/pages/dive-sites).
25. Surf: [Lakpura](https://www.lakpura.com/pages/surfing), [Hostelworld](https://www.hostelworld.com/blog/?p=1328623), [Resplendent Ceylon](https://www.resplendentceylon.com/our-journal/seasonal-surf-guide-to-sri-lankas-south-coast/).
26. Weather Oct–Nov: [Rough Guides](https://www.roughguides.com/sri-lanka/when-to-go/november/), [Intrepid](https://intrepidtravel.com/sri-lanka/best-time-to-visit-sri-lanka).
27. [Rough Guides, Adam's Peak](https://roughguides.com/sri-lanka/kandy/adams-peak), [Sunday Observer, Sri Pada](https://www.sundayobserver.lk/2024/12/15/news-features/40102/sri-pada-amidst-its-beauty-and-faith), 2024.
28. Perahera: [National Today](https://nationaltoday.com/esala-full-moon-poya/), [Newsfirst Jul 2026](https://newsfirst.lk/2026/07/25/kandy-esala-perahara-to-begin-on-the-18th-of-august), [Daily Mirror Jul 2026](https://www.dailymirror.lk/print/breaking-news/Kandy-Esala-Perahera-to-begin-with-Kap-planting-ceremony-on-August-13/108-345092).
29. [Hinduism Today, Nallur festival 2024](https://www.hinduismtoday.com/hpi/2024/09/30/jaffna-bustles-as-over-200000-attend-nallur-kovil-festival/).
30. Free ETA: [Daily Mirror](https://www.dailymirror.lk/breaking-news/Tourists-from-40-countries-can-now-obtain-free-Sri-Lanka-ETA/108-341128), [Newsfirst 25 May 2026](https://www.newsfirst.lk/2026/05/25/sri-lanka-grants-free-30-day-visa-to-40-nations), [Immigration Dept list](https://www.immigration.gov.lk/content/files/visa/Free%20Tourist%20Visas%20for%20Nationals%20of%2040%20Selected%20Countries.pdf) (not opened).
31. [FCDO Sri Lanka safety and security](https://www.gov.uk/foreign-travel-advice/sri-lanka/safety-and-security), current page.
32. Airport: [Airport Traveler Club](https://www.airtraveler.club/intel/colombo-airport-immigration-wait-times-peak-midnight-arrival-bank/), [World Travel Family](https://worldtravelfamily.com/arrival-sri-lanka-bandaranaike-airport-colombo) (blogs).
33. Elephants: [Travelpulse](https://www.travelpulse.com/news/features/elephant-dies-of-exhaustion-carrying-tourists), [SCMP 2021](https://www.scmp.com/news/asia/south-asia/article/3145909/sri-lankas-new-animal-protection-law-bans-drunk-driving), [PETA UK](https://www.peta.org.uk/?p=44662).
34. Our files: `app/src/db/seed/mockup-data.json`, `things-new.json`, `trip-addons.json`, `xsea.json`, `roads.json`, `popularity.json`, `app/src/lib/planner.ts`, `match.ts`, `decisions.md`, `research/gaps/thin.txt`, `research/benchmark/findings.md`, `research/expert-audit-report.md`.

**Source count:** 33 outside sources in the list above (many with several links), plus our own files.
