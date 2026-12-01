> **Dated plan (2026-11-29/30).** Later decisions changed it; see `decisions.md` and `product-truth.md` for the current state. Trips now have feeling names (e.g. The Classic → First Love, Deep Dive → Heart of the Island, Two-Week Island → Two Weeks in Paradise, Three-Week Island → The Long Way Round). "Comfort" is now "Simple". Island to Island (Sri Lanka + Maldives) was removed: we sell no Maldives packages. Card options (nights, hotels) moved from the cards to the trip page.

# Ready packages + Things to do: plan (Dulan, 2026-11-29)

Approach A (decided): ready trips stay the main path; a priced "Things to do" library gives add-ons on every trip (only on the trip's route), day trips, and Kotiya suggestions, plus one Things to do page.

## Decisions
1. Packages at launch: 10. Quick Taste 5n, The Classic 7n, Deep Dive 10n, The Full Island 14n, Honeymoon 9n, Family Adventure 8n, Wildlife & Whales 5n, Culture & Temples 4n, South Coast Escape 3n, 4x4 Adventure 6n. Later, with owner partners: Ayurveda Wellness, Ramayana Trail.
2. Home page: "Ready trips" with one row of chips (All, Couples, Families, Slow and easy, Friends, Solo, Short trips), 4 cards in view, and "See all 10 trips" opening a full Trips page with length and price filters. Chips use the same groups as Who's coming.
3. Trip page (every trip): map, day-by-day plan with drive time and effort (Easy/Moderate/Hard), "Included" list, "Add to your trip" add-ons on the route with prices, a total that updates, and Book this trip / Change it / Talk to a person. Day plans are labelled samples until the owner confirms.
4. First experiences: 18. Wild: Yala jeep safari, Minneriya elephant gathering, Udawalawe safari. Sea: whale watching Mirissa, snorkelling, river tube float. Culture: Sigiriya rock, Dambulla cave temple, Temple of the Tooth Kandy, Polonnaruwa by bike, Galle Fort sunset walk. Hills: Kandy to Ella train, Little Adam's Peak hike, tea factory visit. Local: cook with a family, village homestay night. Adventure: hidden waterfalls by 4x4, Kitulgala rafting. Each has place, time, price (per person or per group), best months, effort, who it suits, photo. Prices are samples until the owner confirms.
5. Add-ons by day: each day shows what is included (ticked) and 1 to 2 optional add-ons on that day's route with "+" and a price; tapping "+" adds it to that day and the total updates. Easy-day and kids-OK marks show on each.
6. Things to do page (replaces the Day trips page): chips by feeling (All, Wild, Calm, Romantic, Adventure, Beach, History, Local) and Kids OK / Easy only switches; each card has photo, place, time, price, best months and two buttons: "Book as a day trip" (when hotel pickup is possible) and "Add to a trip".
7. Kotiya and experiences (Dulan chose both): (a) a new planner step "Pick things you'd love to do", showing about 8 experiences that fit the chosen feeling, group and month, pick any, with a Skip; (b) on the result, "I'd add these": up to 3 more matching experiences not yet picked, one tap each, total updates. Proposed: planner text changes from "Five quick taps" to "A few quick taps" (step 6 can be skipped).

Build step 1 done (2026-11-29): EXP list of 18 experiences (place, region, time, price for 1-2 people with each extra person half, best months, effort, kids OK, good for older travellers, feelings, photo, day-trip flag; all samples). "Things to do" page at #things-to-do replaces Day trips (old #day-trips and #coast links still open it): feeling chips, Kids OK and Easy only switches, count, cards with "Book a day trip" (7 experiences) and "Add to my trip"; saved extras show in a dark bar "N saved for your trip · Pick a trip". Day-trip booking prices now come from this list. Menu, nav and footer say "Things to do".

## Activity detail pages (research 2026-11-29: Book Lanka activity pages; Mobbin: Airbnb Experiences, GetYourGuide, Tripadvisor, Klook, Expedia, Eventbrite)
A1. Depth: complete but short. Photo gallery, title + 3 highlights, quick facts (time, pickup, effort, minimum age, best months), included / not included, how the day goes (3-5 steps with times), good to know (bring, accessibility, cancellation), pickup map, "On these trips", sticky Book / Add to my trip. Short lines only.
A2. Booking: a live booking box (sticky on the right on computers, a bottom bar on phones): date chips, people -/+, pickup area, the live total ("USD 190 for 2"), "Free cancellation until 24 h before", Book and Add to my trip. Activities that are not day trips show only Add to my trip.
A3. Trust without reviews: "Who takes you" (our driver-guide or partner; photo and name are placeholders until real) and "Ask us about this on WhatsApp" with the activity name. No reviews block until real reviews exist; then add them with source links.
A4. Kotiya: one honest tip per activity in a small bubble, wearing the matching prop (for example "Leopards are out early. We leave at 4 am to be first at the gate."). Tips are samples until the crew confirms them.
A5. Photos: the full gallery layout (1 big + 4 small, "+ more", tap to open full screen and swipe). The current photo is the big one; the rest are grey "Real photo here: ..." boxes that name the shot to take.
A6 (Claude, technical): each activity has its own link, for example #do/whales, so it can be shared. "On these trips" lists the ready trips whose route passes the activity's region (complete after build step 2).

Build: activity pages done (2026-11-29). Each of the 18 experiences has its own page at #do/<id> (for example #do/whales), opened from the card photo or title on Things to do. Page: back link; gallery (main photo + 4 "Real photo here: ..." spaces, "See all", full-screen swipe viewer); tags; title and place; 3 highlights; facts (time, pickup, effort, age, best months); Kotiya's tip with the matching prop; included / not included; "How the day goes" timeline; Good to know (bring, access, cancellation); "Where we meet" map space; "Who takes you" (placeholder) and "Ask us about this on WhatsApp"; "On these trips" (ready trips whose route passes the region); a live booking box (date, people, pickup, total, free cancellation, Book, Add to my trip), sticky on computers and a dark Book bar on phones. Non-day-trip activities show only "Add to my trip". All details are samples.

## Things to do page, redesign (research 2026-11-29: Book Lanka things-to-do desktop and phone; Mobbin: Klook, GetYourGuide web and app, Viator, Airbnb, Agoda, Tripadvisor, Expedia, Sweatpals, Care.com, TikTok, DICE)
T1. Page start: "Where are you staying?" with region chips (South coast, Kandy, Hill country, Cultural triangle, Not here yet), a small Sri Lanka map that lights up the chosen region, then themed rows (Near you, Wildlife, With kids, Easy and slow).
T2. Cards: photo cards, Airbnb style. Tall photo with a heart (save) and one badge (Kotiya's pick, Kids OK or Easy); under it the title, "place · time" and "USD X for 1-2". No buttons on the card; the whole card opens the activity page.
T3. Full list: "All 18 things to do" with [Filters] and [Map]. Filters opens one sheet (feeling, date, kids OK, easy only, price); chosen filters show as removable chips. Map shows pins on Sri Lanka; tapping a pin shows its card.
T4. Kotiya and saved: the first row is "Kotiya's picks near <region>" (3 activities from the chosen region, using planner answers when present) with Kotiya's face. Hearts save to a "Saved (N)" tray at the bottom with "Book day trips" and "Add to a trip".

Build: Things to do redesign done (2026-11-29). Lead "Day trips and extras, picked by locals." "Where are you staying?" card with region chips and a mini island map (region glow, activity pins). Rows: "Kotiya's picks near <region>" (3, scored by region, planner feelings, family/slow, day trip), Near you, Wildlife, With kids, Easy and slow; each with See all. Cards: tall photo, heart, one badge (Kotiya's pick / Easy / Kids OK), title, place · time, "USD X for 1-2"; the card opens #do/<id>. "All 18 things to do" with a Filters sheet (feeling, kids OK, easy only, day trips with pickup, price up to 50/100/160), removable chips, Clear all, and a Map view with 18 pins. Hearts fill a dark "Saved (N)" tray with "Book day trips" and "Add to a trip". Regions on the map are approximate.

Things to do, change (Dulan, 2026-11-29): the "Where are you staying?" area buttons were removed. The drawn island was replaced by the real map (the same map engine as the trip pages): "Everything on one map", a price pin for each of the 18 activities (dark, lime on hover, with the name), tapping a pin opens the activity page. On computers the map sits beside the heading with three counts (things to do, day trips with pickup, good with kids); on phones it is full width. The list's Map view uses the same real map with only the filtered activities. Kotiya's picks now come from the whole island; the "Near you" row was removed. Pin positions are approximate.

## Things to do: future-ready building blocks (planning, 2026-11-29)
F1. Supply: only our crew runs activities. Expected size 20 to 40 activities. No partner or supplier accounts, no payouts to others.
F2. Price block: each activity has 1 to 3 options, each with its own clear rule (price for 1-2 people, plus a price for each extra person). Cards show the lowest option as "From USD X for 1-2". The booking box lets the visitor pick an option.
F3. Dates block: a live calendar with spaces per date (for example "2 jeeps left", "Full"), instant confirmation, like Book Lanka. Needs the crew to keep capacity up to date each day (owner task: who updates it, and when). Seasons still grey out dates outside the season, with the reason.
F4. Crew tool: a private crew page made for a phone (log in). "Today" shows bookings per activity ("2 of 3 jeeps booked"); each activity has an on/off switch, a capacity per day, and blocked dates (holiday, rain); spaces left update by themselves as people book; a short form with photos adds a new activity.
F5. Pages: the main Things to do page plus one page per area that has 4 or more activities (South coast, Ella and hill country, Kandy, Cultural triangle, Yala). Area pages reuse the same blocks: map zoomed to the area, Kotiya's picks, cards, "Stay here on these trips".
F6. Reviews: later (after launch). No reviews block for now; keep space in the activity record and page so it can be added without redesign.
F7. "My trip" basket: one basket for a round trip (with activities placed on its days, only those on its route) and day trips (with dates). A "My trip (N)" button in the top bar; one checkout: 30% deposit for the round trip, full payment for day trips. Hearts stay as a simple saved list that can be moved into the basket.
F8. Build order (mockup): 1) price options and live date grid on activity pages; 2) "My trip" basket and checkout; 3) area pages; 4) crew phone page (mockup screens); 5) the 10 ready packages, plugged into the basket.

Building blocks:
- Data: activity record (id, name, place, region, coordinates, photos, options [name, time, price for 1-2, extra person], season months, days it runs, capacity per day, effort, kids, older-friendly, feelings, included, not included, steps, bring, access, tip, guide, day-trip flag, status on/off; reviews later).
- Small: card, price pin, badges (effort, kids, season), option picker, date grid with spaces, heart.
- Sections: real map, Kotiya's picks, card row, filter panel, booking box, "On these trips".
- Pages: Things to do, area page, activity page, My trip basket, checkout.
- Crew: Today, activity list, activity editor, calendar.
Owner questions: real options and prices; capacity per activity per day; who updates the calendar daily; which areas get pages; photos.

Build step 1 done (2026-11-29; F2, F3): each activity has 1 to 3 options (name, time, price for 1-2, price per extra person; for example Yala "Morning safari USD 190" and "Full day with lunch USD 280"; whales "Private boat USD 420", same price for the group). Cards say "From USD X" when there is more than one option. Activity booking box: option cards, people, a 14-day date grid with spaces ("Open", "1 left", "Full", "Not running" out of season with the reason, for example whales May to November), capacity per day with units and people per unit (jeeps of 6, boat trips of 10), "Not enough space for N people" when the group needs more units than are left, the live total, "Instant confirmation · free cancellation until 24 h before". Book passes option, date, people and pickup to the booking form, which shows them as a summary with "Change"; payment and confirmation use the option price. Activities that are not day trips show the options and "Add to my trip". All options, seasons and spaces are samples (spaces are generated, not real).

Build step 2 done (2026-11-29; F7): "My trip" basket. A bag button with a count appears in the top bar once something is added (hidden when empty). Activity pages: "Add to my trip" puts a day trip (with option, date, people, pickup) or a trip extra (with option) in the basket, then shows "In my trip ✓ · View". Trip pages: "Add to my trip" puts the round trip (people, hotels, style, beach nights) in the basket. My trip page (#cart): Round trip card (Change, Remove) with "Added to your days" extras placed on The Classic days by region (Day 2 cultural, Day 3 Kandy, Day 4-5 hills, Day 6 Yala, Day 7 south) or "On your route" for other trips; extras not on the route are shown greyed and not charged, with "Make it a day trip" when possible; Day trips with date, pickup and people -/+; Saved ideas from hearts; Summary (trip, extras, day trips, total), Pay now = 30% of trip + extras, plus day trips in full; rest on arrival. Empty state with Kotiya and three ways in. One checkout sheet (arrival date if a trip, hotel if day trips, name, WhatsApp) and one confirmation; the basket empties after Done. Things to do tray "Add to a trip" opens My trip. Sample prices.

Build step 3 done (2026-11-29; F5): area pages at #area/<slug>, shown only when an area has 4 or more activities (rule in code). Live now: South coast (7), Cultural triangle (4), Kandy & the hill country (4, Kandy and hill country together). Yala & the south-east (2) appears automatically at 4. Page: back link; big photo with "Things to do in <area>", one line, counts (zero counts hidden); Kotiya's tip for the area; the real map with only that area's pins (closer zoom); Kotiya's picks here; All N in <area>; "Stay here on these trips"; "Other areas" links. The page title changes to "Things to do in <area>" (for Google). Things to do page: "Explore by area" cards. Activity pages: the place links to its area. Sample text.
F9 (Dulan, 2026-11-29): customer-facing screens only for now. The crew phone page (step 4) is postponed.

## Built: 10 ready packages (2026-11-29)

- 6 new trips: Honeymoon 9, Family Adventure 8, Wildlife & Whales 5, Culture & Temples 4, South Coast Escape 3, 4×4 Adventure 6 nights.
- Every trip page now has a real route map and a day-by-day plan. Each day shows what is included (✓) and add-ons (+ price). Add-ons go into the price as "Things to do on your days".
- Home "Ready trips": who-chips (All, Couples, Families, Slow & easy, Friends, Solo, Short trips), 4 cards (swipe on phones), "See all 10 ready trips".
- New page `#all-trips`: who-chips, length chips, sort (our picks, lowest price, shortest).
- Sample: all day plans, routes, add-on choices, prices and photos. Owner must give the real day plans.
- Built: Kotiya step 5 of 6 "Anything you'd love to do?" (optional, Skip). It shows the add-ons of the matching trip, with "Kotiya's pick" on the ones that fit the chosen feeling. Kids trips hide activities not good for kids. The result shows "Things you picked" plus up to 2 ideas, and the picks carry to the trip page and price.

## Built: 18 ready trips (2026-11-29)

- Dulan chose "All 8 + best months".
- 8 new trips:
  - Slow & Gentle 9
  - Green Season East Coast 8
  - Ramayana Trail 7
  - Tea Hills & Trains 4
  - Beach & Romance 5
  - Family Island 12
  - Surf & Chill 6
  - Ayurveda & Beach 7
- Each has a real map route, a day plan with add-ons, and map stop numbers.
- "Best: Dec–Apr" (etc.) shows on every card and every trip page.
- The All trips page has theme chips: Any theme, Green season (May–Sep), Culture & faith, Wellness.
- The planner picks the new trips:
  - slow, 6+ nights → Slow & Gentle
  - family, 11+ nights → Family Island
  - honeymoon or romantic couple, up to 6 nights → Beach & Romance
  - May–Sep, 6–11 nights, not a family → Green Season East Coast
- Owner to confirm:
  - the Ayurveda partner
  - the surf school
  - the Ramayana site list
  - all best months
  - real day plans and prices
- Known sample limit: the trip price depends only on nights, people, hotels and extras, so two trips of the same length cost the same.

## Built: European catalogue (2026-11-30)

- 20 trips shown (21 with Ramayana Trail, which shows only under "Culture & faith"), in 4 groups: Winter round trips, Summer trips, By interest, Short and special.
- Merged trips redirect: quick-taste and culture-temples → Hills & Train; south-coast-escape → South Coast Beach; family-adventure → Family Island; adventure-4x4 → Surf & Adventure; ayurveda-beach → Ayurveda Retreat.
- New trips:
  - Winter Sun, Slowly 28
  - Ayurveda Retreat 14 (with a treatment line in the price)
  - Summer Island 12, Summer Family 14, Summer Honeymoon 10
  - Christmas & New Year 12
- Rebuilt as winter routes with the beach in the south at the end: Two-Week Island 14 (was The Full Island) and Three-Week Island 21 (was Grand Island).
- Surf & Adventure has two routes: south Nov–Apr, Arugam Bay May–Oct. It switches by month, and the trip page has a switch.
- "When do you travel?" sits on the home page, All trips and every trip page. Labels are Great / OK / Not ideal, each with a reason; not-ideal trips go last.
- "Pick this if…" on every card. Comfort / Boutique / Luxury switch on All trips. Solo price when the Solo chip is on.
- Make it yours:
  - Solo and Friends added
  - 2, 4 or 7 beach nights (south in winter, east coast in summer)
  - driver-guide speaks English or German (German confirmed before paying)
- Planner:
  - matches by month, then who is coming, then feeling
  - an "Ayurveda treatment days" choice
  - 12, 21 and 28 nights
  - the summary shows the nights you chose
  - "Step 1" with no total until "who" is answered
  - no jump to the top when picking extras
- Data fixes:
  - whales Nov–Apr
  - the price line says "Tickets and site guides"
  - the Elpitiya luxury hotel is now Heritance Ahungalla
  - the All trips top band is removed
  - "Travelling alone" added to the Safety page
- Owner to confirm: the Ayurveda partner and treatment price (sample USD 60 per person per day), the German guides, all summer routes, the Christmas dates and prices, and all example hotels.
