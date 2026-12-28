# MadeForSriLanka: product truth (current, 2026-12-08)

**Sources:**
- the owner interview of 2026-11-22 (`research/archive/source-of-truth-2026-11-22.md`)
- every later decision in `decisions.md` (up to 2026-12-07)

When the two differ, **`decisions.md` wins**. The "Conflicts" table below lists the known differences. This page is a summary: the full rule is always the dated line in `decisions.md`.

## What it is

Private Sri Lanka trips run by a small local crew from the south coast. Only the guest's own group, with one driver-guide for the whole trip. Every price is shown online before booking.

**The goal now (Dulan, 2026-12-06):** sell our ready trips, with the most important features working well.

## Audience

| Group | Detail |
| --- | --- |
| Main | Travellers aged **30–65** (Dulan, 2026-12-01). Couples, families and friends from the UK, Germany, Switzerland, the Netherlands and Australia. Usually on a first visit. They plan months ahead on a laptop and look again on a phone |
| Second | Tourists already on the south coast, booking a day trip for tomorrow on a phone |

## The live website

| What | Now |
| --- | --- |
| Address | https://www.madeforsrilanka.com, built from `app/` on branch `development` (Vercel) |
| Database | Neon, free plan, **neon-apricot-forest** (since 2026-12-06). Pages rebuild once a day; `npm run refresh` shows a data change at once. Book, payment and My booking always read fresh data |
| Language | English only. All page text is in `app/messages/en.json`, ready for German later |
| Emails | Resend: booking, card receipt, "Send me this plan". They start when `RESEND_API_KEY` is set and the domain is verified |
| Payment | Bank transfer + PayHere (card), **test mode until the company is registered**. PayPal later |
| Terms and Privacy | `/terms` (version 2026-12-02) and `/privacy` (version 2026-12-03), approved by the owner. A lawyer can check them later |

## What we build now, and what waits (Dulan, 2026-12-06)

| Build now | Not now (no work) |
| --- | --- |
| The trip list and trip pages | The cost + margin engine, admin pages |
| Small trip changes (nights, people, hotel level) | A competitor benchmark |
| Book → pay → email → My booking | German pages |
| Day trips (things to do) | Airport transfers |
| Car with driver-guide by the day | New trips or changes to the trips |
| The Kotiya planner as it is (real bugs only) | New things to do, photos for the 10 things with none |
| Terms, privacy, contact, a site that works on a phone | More planner tuning |

## What we sell now (on the website)

| Product | Status | Notes |
| --- | --- | --- |
| **Ready round trips** (29) | Live | A plain, search-friendly name first, then the feeling name + a plain line, e.g. "1-Week Sri Lanka Tour with Driver-Guide" / "First Love · 7 nights · 8 days" (Dulan, 2026-12-03). The whole card opens the trip; no "See this trip" button. 5 "Most loved" |
| **Change a ready trip** | Live | 3 levels (Dulan, 2026-12-06), see "How much a guest can change" below |
| **Basket** | Live | Trips and things in one basket, one checkout, one booking, one payment |
| **Things to do / day trips** (102) | Live | 18 first ones + 84 from research (2026-12-05). Prices of the 84 are samples. Example photos from Wikimedia Commons, credited; 10 things have no photo yet. Off-route things are day trips with pickup from their town. Many are also add-ons on trip days, with a lower "On your trip" price |
| **Car + driver-guide by the day** | Live | From 1 day (paid in full). Day rate with 150 km a day included, tolls included, own hotels, a route of night stops |
| **Place pages** (22) | Live | 12 main stops + 10 famous sights. Areas now include "Colombo and the west coast", "Jaffna and the north" and "The east coast" |
| **Kotiya planner** | Live | Asks what calls you, who is coming, when, nights, how you like to travel, and "Anything special?". Uses the trip match (see below) |
| **Your trip** (in-trip page) | Live | Opens from My booking: days to go, "Day X of N", today's plan, all days. Day plans are samples |
| Draft trips (8) | **Hidden**, status Proposed | In `research/gaps/draft-trips.json`. They go on the site only after the owner checks them |
| Airport transfers | **Later**, only as an extra on trips (Dulan, 2026-12-01) | The owner interview planned fixed prices by zone; on hold |
| Map pins with a price per km | **Not now** (Dulan, 2026-12-01) | |
| Night-out rides, village homestays | From the owner interview; **not on the site yet** | Homestay page skipped for now (2026-12-03) |
| Maldives packages, flights, small-group tours | **Never** | Island to Island (Sri Lanka + Maldives) is hidden |
| The north (Jaffna) as a trip | **Not now** | Jaffna things exist only as day trips |

## Current trips (26 live)

Names as guests see them (feeling name, nights).

| Group | Trips |
| --- | --- |
| Most loved | First Love 7n · Two Weeks in Paradise 14n · Heart of the Island 11n · Little Explorers 12n (summer: Elephants & Sandcastles) · The Long Way Round 21n |
| Dec–Apr round trips | First Love 7n · Heart of the Island 11n · Two Weeks in Paradise 14n · The Long Way Round 21n · A Month in the Sun 28n |
| Jun–Sep, east coast | Sunrise Coast & Ancient Kings 12n · Elephants & Sandcastles 14n · Honeymoon on the Sunrise Coast 10n · A Week on the Sunrise Coast 8n |
| By interest | Honeymoon Bliss 9n · Temples, Tea & Calm 12n · Little Explorers 12n · Little Trackers 10n (Oct–Nov) · Heal & Restore 14n · Ride the Waves 10n · Wings & Wild 10n · Leopards & Whales 5n · Gentle Island 12n · Christmas by the Indian Ocean 12n |
| Short and special | 48 Hours in the Hill Capital 2n · Misty Hills & the Blue Train 4n · Misty Hills & Sea Breeze 6n · Culture & Temples 5n · Barefoot South Coast 4n · Night of a Thousand Drums 6n · In the Footsteps of Sita 7n |

Trip facts changed since 2026-12-01:

| Trip or thing | Now |
| --- | --- |
| Little Explorers (Dec–Apr families) | No Minneriya. Day 2 is Sigiriya Rock, included. Elephants come from Yala, Udawalawe as the add-on (2026-12-06) |
| Leopards & Whales | Also for couples. Whales at dawn on Day 6, then the airport |
| The Ella train | Starts at **Nanu Oya** since the 2025 cyclone. We drive guests there; same day, same price. Change back when Kandy reopens |
| A Month in the Sun | The planner does not pick it in May–Sep |
| Road times | Every road measured on OpenStreetMap (105 roads), with hill and coast factors and a +15% buffer. Each road uses the longer of the old and new time. 23 roads are a driver's estimate the owner may correct |
| Slower routes (2026-12-11) | Misty Hills & the Blue Train: Kandy 2, Ella 2 nights. Heart of the Island: 11 nights, 5 hotels. New: Misty Hills & Sea Breeze (Kandy 2, Ella 2, Galle 2) |
| Oct–Nov trips go live (2026-12-12) | **Little Trackers** (families, 10 nights): Sigiriya 3 with Kaudulla elephants included, Kandy 2, the hill train from Nanu Oya to Ella, Ella 2, Udawalawe 1 with the elephant safari, Galle 2 (no Elpitiya since 2026-12-12). Great Oct–Nov, OK Sep and Dec, not shown in other months. **Culture & Temples** (5 nights, 2 hotels): Anuradhapura 2 with the sacred city included, the Dambulla cave temple on the way, Kandy 3. All year. Photos and prices are SAMPLES. Prices (2 adults, Simple / Boutique / Luxury): Little Trackers USD 2,245 / 2,845 / 4,145; Culture & Temples USD 1,035 / 1,335 / 1,985 |
| No Elpitiya (2026-12-12) | No days, nights, things or "our home" in Elpitiya. Its nights moved to Galle, Hikkaduwa, Bentota (new), Tangalle (new) or Sinharaja (new). River tubing, cooking with a family, the village homestay and the hidden falls by 4×4 are hidden. New: Mulkirigala rock temple and the Ella jeep day (price SAMPLE). The free cooking lunch with a local family stays. Migration 0044 |
| Wildlife trips stay in the south (2026-12-13) | **Leopards & Whales** (5 nights): Sinharaja, Udawalawe, Yala 2, Mirissa (whales). **Wings & Wild** (10 nights): Sinharaja 3, Udawalawe, Yala 3 with Bundala, Mirissa 3 with the whales included. No north–south drive; the longest drive is 3 h 50 to or from the airport. Migration 0046 |
| Slow trips: no 1-night stops (2026-12-13) | Every trip for slow guests has stays of 2 nights or more. Drive limit 6 h a day (5 h for slow guests and families with children under 12), with stops on the way. New routes: Heart of the Island Sigiriya 3, Kandy 2, Ella 2, Yala 2, Galle 2 · Gentle Island Kandy 3, Ella 3, Mirissa 3, Galle 3 · Barefoot South Coast Galle 2, Mirissa 2 · The Long Way Round Sigiriya 3, Anuradhapura 2, Kandy 2, Ella 2, Yala 2, Tangalle 2, Mirissa 6, Galle 2 · A Month in the Sun Kandy 4, Ella 3, Tangalle 7, Mirissa 7, Galle 7 · Heal & Restore Bentota 11, Galle 3 · Elephants & Sandcastles Sigiriya 2, Trincomalee 4, Kandy 2, Ella 2, Udawalawe 2, Bentota 2 · Temples, Tea & Calm Sigiriya 2, Kandy 2, Ella 2, Tangalle 3, Mirissa 3. The train goes from Nanu Oya the same day as the drive from Kandy. Migration 0047, `slow-stays.test.ts` |
| A Month in the Sun all year (2026-12-13) | Two routes: Oct–Apr south coast (Kandy 4, Ella 3, Tangalle 7, Mirissa 7, Galle 7) and May–Sep "hills first" (Kandy 3, Ella 4 by the train, Arugam Bay 7, Polonnaruwa 2, Trincomalee 8 with the optional Ayurveda week, Sigiriya 4; migration 0050). Kotiya uses the route of the guest's month. With the Ayurveda tile in May–Sep, the Retreat keeps up to 28 nights; A Month in the Sun from 29 nights. Migration 0048, `month-summer.test.ts` |
| Local experts' review (2026-12-13) | Things to do get real seasons and names (migration 0049). Yala in Sep–Oct: Udawalawe becomes the day's safari, with a notice (`swap=yala`, `swap.ts`). October: guests without Beaches get inland trips first. Wildlife first in Nov–Apr: Leopards & Whales (5–8 nights), Wings & Wild (9–14). Tea first: the tea trip of the season. Famous sights in titles: later. Drafts of 3 new trips: `research/trip-drafts/`. `expert-rules.test.ts`, `yala-swap.test.ts` |
| Open answers (2026-12-13) | Extras are offered near the stop and along the way on every trip, only where the day stays under 10 h and 6 h driving (migration 0051). The elephant ride is hidden; Pinnawala is never a trip extra. A Month in the Sun: great Dec–Sep; without Ayurveda its treatment week can be shortened, with Ayurveda it keeps 7 nights. Bentota "Simple" sample hotel: Club Bentota. A Yala swap day is titled "Elephants at Udawalawe". |
| Three new trips (2026-12-13) | Live, with sample hotels and prices (Dulan: "Don't keep hidden"): Kings, Temples & Tea (12 nights, Dec–Apr: Sigiriya, Anuradhapura, Kandy, Ella, Mirissa), Slow Coast Healing (7 nights, Ayurveda in Bentota, then Galle; sample treatments USD 180 a person), Rapids, Peaks & Mist (10 nights: Kitulgala as a day trip from Kandy, Nuwara Eliya, Ella, Mirissa). No 1-night stops. Migration 0052. |
| Expert audit (2026-12-14) | Kotiya's link carries the month (`mon=`): south-west beach days in May–Oct say the sea can be rough; Minneriya in May–Jun reads "Elephants at the old lake"; Ella Rock, World's End and Kitulgala days in Oct–Nov get a rain note. Day titles follow the real nights. Wings & Wild in Sep–Oct: a second Udawalawe safari for Yala, the whale trip becomes an extra. "No hard climbs" removes every Hard thing (Mulkirigala is Hard). Slow Coast Healing is an Ayurveda taster. Rapids, Peaks & Mist is not offered in Oct–Nov. Migration 0053. |
| Summer wildlife trip (2026-12-15) | Live, with sample hotels and prices (Dulan: "Yes"): Giants at the Water (9 nights, great Jul–Sep, OK Jun and Oct: Sigiriya with the Minneriya elephant gathering, Kandy, Ella and the train, Yala; Udawalawe in September). 30 listed trips. |
| Soft Landing (2026-12-15) | Optional tick box on the trip page: a first rest night in Negombo, by the airport, before Day 1 (+1 night, priced like an added night; sample hotels). Not on The Classic, which already starts by the airport. |
| Teen family trip (2026-12-15) | Live, with sample hotels and prices: Big Kids' Island (12 nights, great Jun–Sep: Sigiriya, Kandy, Ella and the train, surf lessons at Arugam Bay, Udawalawe safari). For families; the page says best for ages 13 and over. 31 listed trips. |
| Home answers fixed (2026-12-15) | Home's season pills: a trip shows only when it is great or OK in half the pill's months; the Best fit is great in half (no whale trip first in Oct–Nov, no Christmas trip first in Dec–Mar). Family-named trips only for families (others only when nothing else fits). Shorter and longer cards match one of the guest's feelings. Every home answer is checked by `app/src/sweep/home.sweep.ts`. |
| Second expert audit (2026-12-14) | A long drive (over 6 h driving or 10 h in all) only on an airport day; the move to the extra beach nights may be long. No night near the airport before the flight. Day length counts a stop on the way as a detour, not a return trip. "Fewer hotel changes" -60%. A trip is stretched to at most double its nights. Perahera words only in Jul–Aug, with "we check the dates with you". Children under 5: no automatic change. |
| Real seasons (2026-12-11) | Kaudulla runs Aug–Dec; Kalpitiya kitesurfing not in April or November. A closed Minneriya suggests Kaudulla, else Hurulu |
| Six fact fixes | Trincomalee whales May–Sep; Kandy Perahera Jul–Aug; Ella Rock is Hard; Yala often closes about 4–6 weeks in Sep–Oct; First Love Day 3 is "Evening drums at the Temple of the Tooth" |

## How much a guest can change (Dulan, 2026-12-06)

| Level | What |
| --- | --- |
| 1. Alone, online, priced at once | Who is coming, children's ages, rooms; hotel level for the trip or one stop, or own hotels; a shorter trip; beach nights at the end (up to 14); **+ Add a night** at any stop (up to 3 each); the extras offered on that day; removing an included ticket (not parks and rocks); easy walking, no hard climbs; car upgrade, flying on, German guide, needs |
| 2. Through our crew | The order of stops; swap, remove or add a stop; a thing not on that day's list; a named hotel; special dates; any change after booking; **things we don't offer yet** (request box on Book) |
| 3. Never | Self-drive or no driver-guide; flights, the Maldives, group tours; the north (not now); driving after 8 pm except to the airport |

**Day checks on the trip page:**
- A day is too long when it is over 10 hours, or over 6 hours of driving. It warns only when the guest's changes make it so. Fixes are taps: "Add a night in …" or "Take out …".
- Each thing has a time slot (sunrise, morning, midday, afternoon, evening, or a fixed time). Days show rough slots, not clock times. Slots are samples.
- An extra out of its season shows a month warning ("Only Jul–Oct"). The guest can still add it.
- "Longest drive on the trip" and "Airport drives" are shown apart. The drive back to the airport is always counted. On a train day the longest drive is the road to the station (Kandy to Nanu Oya), not Kandy to Ella (2026-12-14).

## How Kotiya picks trips and things

| Where | How it works now |
| --- | --- |
| Home "Plan your kind of trip" | 3 questions: **What calls you?** (6 tiles: Wildlife, Beaches, Temples and kings, Tea hills, Adventure, Local life), **Who's coming?**, **When?**. Then 3 trips as tickets (Best fit, Shorter, Longer). The price is for the group picked. Who's coming? shows a Kotiya picture for each group. **Phones and tablets:** Kotiya's card sticks to the top only while the questions pass, then scrolls with her picks, and she explains the trip card in view; the picks swipe with dots. **Laptops (1024 px+, mouse or trackpad):** 2 columns: Kotiya and her big line stay on the left while the questions scroll on the right; When? is a 12-month ribbon; the picks sit full width below. The button says "Plan my trip with Kotiya" (Dulan, 2026-12-09) |
| Planner | Uses the same trip match, plus nights, "How do you like to travel?" (Fewer hotel changes · No hard climbs · Easy walking only) and "Anything special?" (Surf, Birds, Train rides, Snorkelling, Ramayana places, Scuba diving, The north, Been here before, and 3 need chips). A chip never changes the trip: its thing is added when the trip can add it, else Kotiya says it is not on this trip (2026-12-14). Honeymooners keep the honeymoon trip, with its best extra for their first tile ticked (2026-12-14). Ayurveda first, under 6 nights: the shortest Ayurveda trip (6 nights), and Kotiya says so (2026-12-14). Any nights 3–35, any group size ("Another size"). A "Good to know" box. Solo prices said early |
| Ayurveda by nights | 8–9 Temples, Tea & Calm · 10–20 Heal & Restore · 21+ A Month in the Sun (Dec–Apr only) · only when Ayurveda is the first tile; as the 2nd or 3rd tile the first tile's trip wins and Ayurveda is an extra (2026-12-14) |
| Rough south-west sea (2026-12-14) | In May–Sep a trip with 4 or more beach nights on the south-west coast scores half, so the east-coast summer trips win. October keeps its own rule (inland trips first). |
| Tea Hills first (2026-12-14) | Only a trip that sleeps in the hills (Nuwara Eliya or Ella), at any length. |
| Things to do "Kotiya's picks" | 5 picks: the most popular matches, famous first; up to 2 "only now" things; no monsoon-coast beach things. A chip bar shows what is remembered (saved only on this device), with "Clear" |

## Money rules shown on the site

| Rule | |
| --- | --- |
| Prices | The prices on the site are **real** (Dulan for the owner, 2026-12-02). Still samples: the 84 new things to do, ticket prices, hotel names and photos, driver-guide names, day plans, bank details |
| Trips | 30% deposit, rest on arrival. Book at least 14 days ahead |
| Basket checkout | Pay now = 30% of the round trip and the extras on its days, plus day trips in full |
| Quotes | A sent plan holds its price for 7 days. Booking that exact plan in 7 days pays **the held price, even if today's price is lower** (Dulan, 2026-12-05). A changed plan or a late booking uses today's price and says "The price changed from X to Y" |
| Cancelling a trip | 30+ days before: full refund minus payment fees. 15–29 days: half the deposit is kept. Under 15 days or no-show: the deposit is kept |
| Date change | One free move, until 30 days before, to a date within 12 months (price differences apply) |
| If we cancel | Full refund or a free date change |
| Day trips and 1-day car hire | Paid in full; free cancellation until 24 hours before |
| Driving | A day is up to 10 hours, with about 6 hours of driving at most. No driving after 8 pm, except to the airport |
| Extra nights | Priced like any other night: car, driver-guide and the hotel at that stop's level |
| Nights in Kotiya (2026-12-11, 2026-12-12) | Kotiya puts extra nights at the stops the guest likes most (tiles, ticked things, how popular a thing is) and suggests one liked thing for each extra day, with its price. A shorter trip takes nights from the stops the guest likes least, only where the stop's things still fit; it never removes a stop. A ticked thing that blocks a shorter trip keeps the trip: it is as short as it can be, and Kotiya says "To keep {thing}, this trip needs at least {n} nights." Ticking never changes the trip. At most 6 nights in one beach hotel, then a second and a third beach the trip has not stayed at (south: Mirissa, Galle, Hikkaduwa; east: Trincomalee, Arugam Bay); never more than 6 in one, also on long trips: what the beaches cannot take goes to other stops with room (2026-12-14). Extra nights are spread: the second liked stop gets a night before the top stop gets its third (2026-12-14). A beach guest keeps beach nights when nights are cut. When Beaches is the first tile (Surf, a chip, does not count), at least 1 extra night is by the sea (a beach stop of the trip, else a beach after it; 2026-12-12), and when the only beach for it is a new one, 2 nights there (2 or more extra nights; with 1 extra night, none by the sea; 2026-12-12). A new beach (one the trip has not slept at) never gets just 1 night, also when nothing liked can take the night: it goes to another liked stop with room, else the last stop with room; when no stop has room, Kotiya does not offer the trip at that length and picks one that fits (the trip page still lets the guest add nights; 2026-12-12). A guest with no tiles who adds 1 night gets it at the last stop with room when the beach would be new (2026-12-12). A ticked thing never makes Kotiya stop short of the nights: then the nights are placed as with the tiles alone, and the ticked things stay (Dulan, 2026-12-12). A beach the trip slept at may get 1 more night. When the only stop that can lose a night is a liked one, Kotiya cuts it and says so ("1 fewer night in …"). Ayurveda Retreat asked for 10–12 nights: it stays at its shortest, 13 nights, and Kotiya says "Heal & Restore needs at least 13 nights." (the trip's own name). A fixed Ayurveda trip at its longest says "{trip} can be at most {n} nights." (2026-12-12). Popularity counts only for liked things, suggestions are liked things only, and the ranking uses the tiles only (all confirmed by Dulan, 2026-12-12). The trip page opens with Kotiya's plan and stays free |
| Children | Tickets: under 6 free; ages 6–11 child price; 12+ adult price (2026-12-11). Children pay only their hotel share and tickets |
| Tickets (2026-12-11) | Added up per included activity the guest keeps, at our cost (no markup). Ticket prices are samples. No ticket price yet: waterfalls, Adam's Peak (USD 0, no entry fee, sample) |
| Route by month (2026-12-12) | A trip with a route per season (Ride the Waves: south Nov–Apr, Arugam Bay May–Oct) is matched, priced and linked by Kotiya on the route of the guest's month. Surf lessons: Weligama Oct–Apr, Arugam Bay May–Oct (SAMPLE months) |
| What a trip is named for (2026-12-12) | Included in the price, as a ticket at its sample "On your trip" price: Wings & Wild Sinharaja + Bundala, Night of a Thousand Drums the Perahera night, Ride the Waves 1 surf lesson (Weligama Nov–Apr, Arugam Bay May–Oct), In the Footsteps of Sita Seetha Amman Temple + Ravana Falls (both free), The Long Way Round and Culture & Temples Anuradhapura; Little Trackers Kaudulla (USD 95 for 2, builder's call). Guests can Remove the priced ones. Prices (Boutique, 2 adults): Wings & Wild USD 2,855, Drums 1,805, Ride the Waves 2,600 (May–Oct route 2,485), Sita 1,750, Long Way Round 5,570 |
| Christmas–New Year (2026-12-11) | Hotel nights from 20 Dec to 5 Jan cost +50% (SAMPLE %, one for all levels). Added at Book from the arrival date; the trip page and Kotiya show a note |
| Removing an included activity | "Remove" takes its full ticket cost for the group off the tickets line (ticket and site guide together; never below 0). Parks and rocks (Yala, Udawalawe, Minneriya, Sigiriya, Polonnaruwa) can't be removed. |
| Request box on Book | "Anything else you'd like?" Our crew sends a price within 24 hours. **A request never changes the price online** |
| Rounding | Totals are rounded up to the nearest USD 5, inside the car line (never a separate fee) |
| Currency | USD, EUR, GBP, AUD shown; charged in USD |
| Saved bookings | Always keep their agreed price. Their words are built in the viewer's language |

## Brand

- **Name:** MadeForSriLanka. **Headline:** "Sri Lanka without the tourist traps."
- **Hero lead:** "Your group, your own driver-guide, our local crew." **Ticks:** "Your pace, your places, your hotels" · "Watch the price as you plan" · "Change your mind on the road" (2026-12-04).
- **Words:** "driver-guide" (not "driver") with guests. Never name car models.
- **Mascot:** Kotiya, a friendly leopard. The planner button is "Plan my trip with Kotiya". Only one Kotiya on screen at a time. Her new lines are **drafts** until Dulan checks them. Redesign research E02 (2026-12-28): Soft Oval eye style approved by the requesting project collaborator; E03 Signature seven-spot facial pattern also approved; E04 Soft feline ears, nose and cream muzzle without whiskers also approved; E05 Little Guide body with oval paws also approved; E06.1 Signature Leaf lime scarf also approved; E06.2 modular phased accessories and contrasting cream/white surfaces on lime also approved; E07 advanced professional character framework also approved; E08 final advanced native SVG/CSS + WAAPI + TypeScript architecture approved after deeper research; E09 recognition-led brand identity initially approved, then reopened for deeper research pending renewed confirmation; testing, IP clearance and E10 final specification remain open. The live mascot is unchanged.
- **Not said:** "best", awards, a licence until it is issued, sustainability, fake reviews, ratings or popularity scores.
- **Promises:** no commission stops ("0 shop stops. Not one, ever."); the same driver-guide for the whole trip; change the plan as you go; 24/7 help during the trip.

## What still stops a real sale

Only the owner can give these:

1. Real bank details
2. Card payment (PayHere, after the company is registered)
3. The company registration and licence lines
4. Crew names and photos
5. Real hotel names

## Open for the owner

| Topic | What is needed |
| --- | --- |
| Real costs | Guide pay per day, the driver-guide's stay per night (sample USD 25), vehicle day and km rates, hotel costs per level, the margin for each kind |
| Tickets | Real ticket prices per activity (added up per trip since 2026-12-11) |
| Christmas–New Year | The real % on hotel nights from 20 Dec to 5 Jan (sample +50%) |
| Waterfalls 4×4 day, homestay | What each costs us; does the homestay replace that night's hotel |
| Things to do | Prices of the 84 new things (samples); which ones we can run; the 23 with an ethics flag |
| Draft trips (10) | Check each one before it goes live. Kosgoda turtle stop (The Slow Coast Road) only if the owner names a hatchery he trusts |
| Road times and slots | Correct any of the 23 estimated roads; check the time slots of things to do |
| Hotels | Real hotels (example hotel locations are measured again when they come) |
| Words | Kotiya's new lines, above all the season lines |
| Other facts | The "Talk to us" phone number, reviews, the SLTDA licence number, the Ayurveda partner, a bird guide, German-speaking driver-guides, hero video rights, the Kotiya name check |

## Conflicts between the owner interview (2026-11-22) and later decisions

| Topic | Owner interview | Later decision (wins) | Action |
| --- | --- | --- | --- |
| Driver per day | Minimum 2 days | 1 day allowed, paid in full (Dulan, 2026-12-01) | Confirmed by Dulan (owner), 2026-12-01 |
| Airport transfers | A product with zone prices | Later, only as an extra | Confirmed by Dulan (owner), 2026-12-01 |
| Driving limit | About 8 hours of driving a day | **All trips and car hire:** 10-hour day, about 6 h of driving, no driving after 8 pm except to the airport (Dulan, 2026-12-01) | Confirmed by Dulan (owner), 2026-12-01 |
| Driver-guide's stay (own hotels, car hire) | Room LKR 3,000 + meals LKR 1,500 a night (cost) | Sample USD 25 a night shown | Rule confirmed; the real amount is still needed |
| Round tours | 4 packages | 26 ready trips (+ 8 hidden drafts) | Done by Dulan's catalogue decisions |
| Vibes | 6 vibes lead everything | 6 "What calls you" tiles (Wildlife, Beaches, Temples and kings, Tea hills, Adventure, Local life), from what visitors search for (Dulan, 2026-12-04) | Done by Dulan's later decisions |
| Hotel levels | (not named) | Simple / Boutique / Luxury | — |
| Big decisions | Need all 3 partners | Dulan records decisions as an owner partner | Noted in `decisions.md` 2026-12-01 |
