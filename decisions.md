# MadeForSriLanka: interview answers (working notes)

> **How to read this file.** It is the history of every decision, oldest first. **A later line replaces an earlier one** on the same topic. The owner interview of 2026-11-22 is saved in `research/archive/source-of-truth-2026-11-22.md`. Where it differs from this file, this file wins. The current state in one page: `website/product-truth.md`.

## Replaced decisions (quick list, updated 2026-12-01)

| Older decision | Replaced by |
| --- | --- |
| Hotel levels Comfort / Boutique / Luxury | Simple / Boutique / Luxury |
| Trip names (The Classic, Deep Dive, Two-Week Island, Three-Week Island…) | Feeling names + a plain line (First Love, Heart of the Island, Two Weeks in Paradise, The Long Way Round…) |
| "Most loved" with Sri Lanka + Maldives (Island to Island) | No Maldives packages. The 5th trip is The Long Way Round |
| "Our favourites to start with" | "Most loved" |
| A separate "Price for each hotel level" section | Merged into "Where you stay" ("All hotels" row) |
| One long timeline of days | Folding days with stops, a map preview + full-screen map |
| Options (nights, hotels) and "Book this trip" on every card | Cards have one button, "See this trip"; options on the trip page |
| "Plan my trip in 2 minutes" button | "Plan my trip with Kotiya" |
| Floating "WhatsApp us" button | "Talk to us" pill and sheet |
| "Our crew" scrolls to the home page | Opens the crew page (`#crew`) |
| No rule shown for cancelling under 30 days | The owner's rule from 2026-11-22 is now shown (15–29 days: half the deposit; under 15 days: the deposit is kept) |
| Driver per day: minimum 2 days (owner, 2026-11-22) | Car hire from 1 day, paid in full (Dulan, 2026-12-01). Confirmed by Dulan as owner |
| Airport transfers as a product (owner, 2026-11-22) | Later, only as an extra on trips (Dulan, 2026-12-01). Confirmed by Dulan as owner |

## Round 1: Foundation
- Brand: MadeForSriLanka (one brand everywhere; retire lankatourdriver.com / CeyRide in customer view)
- Not connected to SNS Rent Car (separate business)
- Main market year 1: couples & families from Europe (UK, DE, FR, NL)
- Price level: mid to upper-mid (~$1,500–3,500 pp, 8–14 nights)

## Round 2: Business today
- SLTDA licence: applying now -> remove "SLTDA licensed" claim until granted
- Team: owner + a few partner drivers
- Vehicles: business owns some cars
- Base: south coast (Galle/Elpitiya area); trips start with BIA airport pickup

## Round 3: Specialty & product
- Specialties (all 4): clear online prices; same guide + 24/7 WhatsApp; local south-coast insiders; fully custom plan in 24h
- Competitors to study: local Sri Lankan operators
- Languages: English first, German next
- Hotels: both, full package (guest picks level) OR driver-guide only

## Round 4: Customers & marketing
- Marketing budget: ~$200–500/month
- Existing channels: none (no TripAdvisor, Google profile, social, guest list)
- Experience: 1 completed tour (German couple) with photos/videos -> ask for review + photo permission
- Content: own phone content only
- => Remove all unproven claims (250+ adventures, 75% solo, 95% 5 stars, 65-day swap, 5* team, guide bios unless real)

## Round 5: Pricing & rules
- Tour structure: 4 layers: product type / theme / length / comfort level; packages = combos
- Day rate: not known -> calculate from costs together
- Payment: deposit online (20–30%), rest on arrival
- Cancellation: free until 30 days before (minus small fees); deposit kept after

## Round 6: Products
- Product types at launch: multi-day private tours, south-coast day tours, driver-guide per day, airport transfers
- Theme at launch: First-time classic only (others later)
- Hotel levels: 3 (Comfort / Boutique / Luxury)
## Round 7: Timeline & goals
- Website: full redesign in 1 month (old site stays until then; advised to remove SLTDA claim now)
- Year-1 goal: 15–30 multi-day tours (+ day tours & transfers)
- Builder: owner (developer) with Claude
- Support: owner, fast-reply hours (reply within 1h, 7am–10pm SL time) + 24/7 emergency line during trips

## Round 8: Boundaries & channels
- Won't do: group tours (private only); elephant rides/animal shows; flights/visas; outside Sri Lanka
- Booking: instant booking for day tours, transfers AND ready-made round tours; enquiry + quote for custom tours
  (risk: hotel availability on instant round tours -> needs a reconfirm-within-24h rule)
- Marketplaces: yes, everything (GetYourGuide, Viator, etc.)
- Hotel/guesthouse partners: later

- Vehicles (detail): Toyota Prius 30 (sedan, 1–3), Toyota KDH van (4–8), Ford Ranger 2025 double cab (4x4; luggage cover needed), safari jeeps via partners

## Round 9: Costs (one by one)
- Drivers: mix (owner drives some trips; freelancers others)
- Freelance driver-guide pay: LKR 6,000–8,000 per tour day
- Driver room + food: we pay, built into tour price (~LKR 2,000–3,000/day estimate; prefer hotels with driver rooms)
- Profit split: hotels 12% · car days 30% · day tours 35% · transfers 25%
- Marketplace pricing: same price everywhere; direct booking gets a free extra (e.g. airport pickup / cooking lunch)
- Deposit: 30% for multi-day tours
- Deposit payment: Sri Lankan card gateway (e.g. PayHere) + bank transfer + PayPal (check fees/payout)
- Registration: not registered yet -> start as Pvt Ltd company. Order: company -> SLTDA -> gateway/marketplaces
- PRICING MODEL (practical, from owner):
  - Vehicles: partner vehicles paid PER KM (rate per vehicle type); own cars priced at the SAME per-km rate
  - Driver: two levels: driver only LKR 4,000/day; driver-guide (English/German) LKR 6,000/day; meals + room NOT included -> we pay, built into price
  - Price = (km x vehicle rate) + (days x driver fee) + (nights x driver room+meals) + extras (jeep, tickets, hotels), margin per part
- OPEN: per-km rates per vehicle type (sedan / van / 4x4), incl. hill-country rate if different

## Round 10: Product design
- Main action (every page): "Plan my trip"; WhatsApp is second
- Persona 1: European couple 30–55, first visit, laptop, plans 3–6 months ahead, compares 3–5 companies
- Worries to answer: hidden costs; driver quality; what if something goes wrong
- Prices: live price calculator (people -> auto vehicle -> hotel level -> total + per person)
- Custom trip planner:
  - v1: gamified, interactive, Duolingo-style questions (NOT an old-style form) to collect interests + needed info
  - v1: "start from a template" (ready tour, then edit)
  - v2 (next round, not now): interactive route builder with AI
  - Owner: "we need to plan more" -> detail the planner
  - Quiz style: MIX: picture cards (interests), swipe yes/no (must-see places), sliders (pace, budget)
  - Game parts: progress bar + "almost done"; live trip preview (map + days + price range fill up); travel personality result; mascot character
  - Mascot: friendly Sri Lankan leopard (original character), reacts to answers
  - Draft quiz steps: who -> when -> how long -> loves (cards) -> must-see (swipe) -> pace (slider) -> hotel level -> result (personality + route + price range)
  - Contact ask: AFTER result, to "get the full plan"
  - Proposal: private trip web page (map, days, driver, hotels, price, change / confirm & pay 30%) + PDF download
  - Admin: owner wants a PROFESSIONAL trip plan builder (detail below)
  - Builder v1 features: map route + auto km; library of reusable blocks (places, activities, hotels w/ net cost, day templates); auto costing + margin view (warn low margin); versions + guest comments
- Operations (after confirm): vehicle & driver calendar; hotel & supplier checklist; payments tracker; driver trip sheet
- DRIVER/GUIDE DAILY REPORTING (owner's real process):
  - Trip meter (odometer) recorded every day at start AND end
  - Company pays an ADVANCE (cash float) to driver/guide during the trip
  - Driver/guide spends it on guest tickets, their own accommodation, other costs
  - They must report each expense + bill/receipt; settle against the advance
  - Driver app: simple phone web app (home-screen link, Sinhala + English, big buttons, works offline then syncs):
    Start day (trip meter photo) / Add expense (amount, category, bill photo) / End day (trip meter photo)
  - Settlement: live view; owner approves/questions each expense same day; auto settlement at trip end
    (advance - approved expenses = return/owed; + km x rate + driver days); one tap "settled"
  - Km: partners paid by REAL recorded km; alert if real km > planned km by >10%
  - Guest extra km/detours: ALWAYS included (no extra charge) -> risk: needs an internal "reasonable" limit in pricing buffer
- Guest in-trip: live trip page ("Today", offline); help button (call/WhatsApp + what-to-do guides); daily 1-tap feedback; shared photo album -> souvenir page
- Reviews: ask EVERY guest on last day (Google + TripAdvisor buttons on thank-you page with album); daily feedback catches problems early; personal call to guests with an issue. (No review gating: against Google/Tripadvisor rules.)
- Build approach: EVERYTHING AT ONCE, launch in ~4–6 months (risk: old site with false claims runs through Dec–Apr peak -> minimum 1-hour fixes advised)
- Tech: Next.js + PostgreSQL (same as SNS system skills)
- Brand feel: warm, natural, playful-premium (jungle green, tea-leaf, warm sand, sunset orange; real photos; rounded cards; leopard mascot in quiz)
- Day tours (classic, owner can deliver): Yala/Udawalawe safari; Galle Fort & south coast; whale watching Mirissa; rainforest & village life
- Day tours (insider, owner can deliver): village cooking with a local family; tea, cinnamon & spice day; lakes & mangroves by boat (Koggala / Madu Ganga)
- Owner idea: visits to waterfalls / water sources, e.g. "Adahalena Ella" (owner's local knowledge; not yet verified by research)
- NOT chosen (researched): Ambalangoda mask workshop, village cycling + toddy tapping, Kanneliya/Hiyare rainforest walk, batik workshop, moonstone village
- "Hidden Waterfalls" insider day tour (2–3 little-known falls near base + village lunch). Safety rule: swim only at driver-known safe spots; no swimming in rainy season
- Marketing channels (all): Meta ads; GetYourGuide/marketplaces; promotional leaflets in common tourist areas; Google profile + TripAdvisor; travel guides (SEO) on site; Instagram + TikTok phone videos
  -> need a weekly routine per channel (one person)
- Meta ads: 50/50 split: (a) day tours to tourists already on south coast + quiz retargeting; (b) multi-day tours to Europeans planning
- Leaflets: day tours + real photos + from-prices; QR -> landing page with instant booking + WhatsApp; unique QR per location to track
- Owner dashboard: sales funnel; guests by channel (incl. each leaflet QR); profit per trip (planned vs real); car & driver use;
  money held (deposits = held, not earned) & owed; open driver advances + bills awaiting approval; trip readiness alerts; service quality (reply time, feedback score per trip/driver, new reviews)
- Privacy: collect only what's needed + GDPR basics (privacy policy, cookie consent, no passport copies, delete on request, drivers see only their trip's guest name/flight/phone)
- Safety promises: proper insurance (own + partner cars, check each partner); rest & driving limits (~8h/day, no night mountain driving, proper room); backup car same day; child seats + first aid on request; well-maintained vehicles; change driver/guide on request
- Support promise: 24/7 for guests ON a trip; new enquiries 7am–10pm SL time, reply within 1h
- Drivers: NO formal driver rules (owner decision) -> website does NOT claim "best drivers"; show real driver profiles + guest feedback score instead
- Lead message: "Your trip, your way, honest price." (game-like planner + live price + no hidden costs); supporting: same driver + 24/7 on trip; south-coast insiders; personal plan in 24h
- Competitors: research 20–30 small, mid and big Sri Lankan players; especially the FAST-GROWING ones
- Contacts: all on madeforsrilanka.com (hello@ email, WhatsApp Business named MadeForSriLanka, same social handles; old email forwards)
- Extra pages: ad landing pages (focused, per campaign); destination pages; reviews page; price guide page; German pages
- Competitor research (PARTIAL, snippet-level; growth ranking NOT verified): see chat summary. Note: lankatourdriver.com is an existing family-run driver brand (self-reported since 2009) -> ask owner about relation
- lankatourdriver.com: copied by mistake (another company's domain) -> REMOVE NOW; also "Hi CeyRide!" WhatsApp text
- Seasons: 3 automatic (Peak mid-Dec–mid-Jan + Easter/Aug; High rest of Nov–Apr; Green May–Oct); hotel costs per season in library; car/driver rates same all year
- Currency: show EUR/USD/GBP; quote + charge in USD; costs in LKR internally; owner-set exchange rate with safety margin
- Roles: owner/admin (all); driver/driver-guide (own trips only, no prices/margins); guest (secret link + email code); staff/sales helper (no profit, can't change rates)
- Partner vehicle owners: simple partner view (their trips, km per day w/ trip meter photos, rate, owed, paid)
- Airport arrival: pickup with name board + help buying SIM + help changing money
- Shopping: NO commission stops (promise on website); shopping only when guest asks
- Tips: say nothing (no tip guidance on site)
- Round tours (First-time classic): 4–5 nights (short), 7, 10, 14 nights; + family & honeymoon versions; + beach-start / beach-end versions (2–3 nights near base). Not chosen: 18–21 night grand tour
- Hotels: direct deals with 2–3 hotels per overnight stop per comfort level; seasonal net rates + driver room terms in library
- Instant round-tour booking: pay deposit now, all hotels confirmed within 24h; if full -> same-level alternative or full refund
- Device: phone first; laptop layouts polished for planning pages (tour detail, proposal)
- Quality: first screen < 2.5s on mobile data; page < ~2 MB; WCAG 2.2 AA; video only on Wi-Fi/laptop
- Guest messages: email + WhatsApp BOTH automatic (official WhatsApp Business API: paid per message, approved templates) -> research cost/setup
- Cancellation terms: 30+ days full refund minus payment fees; 15–29 days 50% of deposit kept; <15 days/no-show deposit kept; day tours/transfers free until 24h; if WE cancel: full refund or free date change
- AI in v1 admin: NO (AI only in v2 route builder)
- Launch test: 2–3 real pilot trips through the full flow before public launch
- Vehicle service tracking: NOT needed in system

## Extra roles round
### Finance & tax
- Guest deposits: one business account; held guest money tracked in the system (dashboard "money held")
- Bookkeeping: system records + monthly export; part-time accountant for tax filings + yearly accounts (Pvt Ltd)
- Start-up budget: about LKR 300,000–600,000 (excluding owned cars; owner builds system)
- OWNERS: 3 partners (owner + 2 partners) -> earlier "me + partner drivers" now: 3 owners + partner drivers
  - Shares: by money + work put in (agree a value per contribution)
  - Cars (Prius, KDH, Ranger): stay in partners' names; company pays the car owner the same per-km rate as any partner vehicle
  - Roles: clear area per partner (e.g. A tech/website/marketing; B sales/WhatsApp/guest care; C operations: drivers, cars, hotels, safety); big decisions need all 3 (prices, spending over a limit, new partners)
  - Profit: 1) work pay for real work days at set rates; 2) 30% of yearly profit kept as buffer; 3) rest shared by ownership %, quarterly
  - Shareholders' agreement: YES, by a lawyer, signed BEFORE company registration (shares, roles, profit rule, decisions, partner exit/sale, cars, software)
  - Software ownership: company owns it; its value counts as owner's (developer partner's) contribution
- Tax (VAT, income tax, tourism levy): OPEN -> questions for accountant (no guessing)
### Legal & compliance
- Business insurance: public liability insurance; terms also require guests to have travel insurance
- Activity partners (jeeps, whale boats, lake boats): trusted partners, NO paperwork (owner decision) -> risk noted
- Terms & conditions: use a template (must be edited to match our rules: deposit, cancellation, 24h hotel rule, extra km, insurance, privacy); guest ticks agree before paying; risk noted: insurer may require licensed activity operators
### Operations & safety
- 24/7 on-trip support: operations partner always; if no answer -> guest calls their driver (help page lists driver as 2nd contact)
- Written emergency plans (driver app + guest help page): car breakdown/accident; guest sick/injured; weather/road closure; lost passport/theft
- New partner cars: in-person check by a partner, no uploads (check list must include looking at insurance paper to back "proper insurance" promise)
### Growth & marketing
- Marketing hours: not fixed (owner: "no need")
- Launch offer: FREE DRIVER for the first 20 bookings (driver days free; ~LKR 40,000 cost on a 10-day tour) -> must be budgeted in start-up money
- Free-driver offer limits: FIRST 10 BOOKINGS, no day limit (max ~LKR 400,000 lost profit)
- Referrals: personal link after trip; friend gets a free extra (e.g. airport pickup); referrer gets thank-you (e.g. $50 voucher or gift); tracked by link
### SEO & content
- First guides: money & planning (driver cost 2027, 7/10/14-day itineraries, best time for south coast)
- Content writing: owner writes, Claude helps (English polish + German)
### Customer experience
- Pre-trip countdown (auto email + WhatsApp): after booking (thanks + next steps) -> 60d (ETA visa reminder + packing) -> 30d (hotels confirmed + reminder balance paid ON ARRIVAL) -> 7d (meet your driver + weather) -> 1d (pickup details)
- Wow moment every trip: farewell village lunch OR gift (Ceylon tea + spices + handwritten driver card), built into price
- Complaints: sad daily score or complaint -> alert operations partner -> call guest within 2h -> fix (hotel/driver/extra) -> log; monthly root-cause review
### Data & security
- Hosting: managed platform (e.g. Vercel / DigitalOcean App Platform) + managed PostgreSQL with daily backups (30 days) + cloud storage for photos; EU or Singapore region
- Access: simple passwords, NO change history (owner decision) -> risk: no proof of who changed prices/payments between 3 partners; easy to add later
### QA
- Automatic tests: ALL money rules (price calculator incl. km, driver days/nights, margins, seasons, currency; deposits/refunds; free-driver offer; advance settlement; partner km payments) on every change
- Go-live checklist after pilots: all money tests pass; each pilot trip through every step with no wrong amounts; final profit within 5% of plan; every pilot guest scored the trip good; terms + privacy policy + insurance in place

## More questions round (all roles)
- Car by group size: 1–2 guests Prius; 3–8 guests KDH van
- Ford Ranger: optional premium 4x4 upgrade for 1–2 guests, extra price shown; luggage in covered, locked back
- Marketplace sync: GetYourGuide/Viator bookings come in automatically (APIs or connector) and block car + driver in our calendar; research needed on API access/connector
- Driver assignment: operations partner picks freely (no system suggestions)
- Exchange rate: LIVE rate, no safety margin (risk: rupee strengthening between booking and trip reduces LKR received)
- Quiz: auto-save on device (browser storage); "Welcome back! Continue your trip?" from leopard; no login
- Year-1 money target: PROFIT target calculated from real rates (needs per-km rates); dashboard monthly target vs actual
- Influencers: 2–3 small European creators (5k–50k) per year, trip swap, clearly marked sponsored
- Quiz/booking asks: food needs; children's ages & child seats; mobility/health; special occasions; rooms & beds; guide language (English/German). NOT asked: flights, "how did you hear" (owner skipped)
- Areas: tap regions on an illustrated map (South coast, Hill country, Cultural triangle, Wildlife south-east, East coast, North); region lights up, leopard reacts, live preview updates
- Travel types: 8 cards (Wildlife & nature, Temples & history, Tea hills & trains, Beaches & relaxing, Food & village life, Adventure & hiking, Wellness & ayurveda, Hidden places & waterfalls); pick up to 3, rank 1-2-3
- Flights: collected AFTER booking (needed for airport pickup), not in quiz
- Personality results: 6 leopard personalities (Wild Tracker, Temple Seeker, Tea Trail Wanderer, Beach Dreamer, Village Foodie, Hidden-Path Explorer), each with drawing, sample route, Instagram share card
- Airport transfers: fixed price per destination zone (Colombo, Negombo, Bentota/Hikkaduwa, Galle/Unawatuna, Mirissa/Weligama, Tangalle, Kandy, Ella, Sigiriya), per car type; from km x rate + driver + 25%
- Day tours: private, price per group (1–2 / 3–8) by pickup zone (Hikkaduwa, Galle/Unawatuna, Mirissa/Weligama, Tangalle); car + driver + entries/jeep/boat + 35%; per-person tickets shown inside total
- Old website until launch: LEAVE AS IT IS (owner decision; risk recorded: false claims, another company's email, CeyRide text, SLTDA claim)
- Driver/partner pay: bank transfer within 3 days after trip settlement; marked paid in system
- Balance on arrival: card link (auto on trip page) OR cash (USD/EUR/LKR) to driver; driver records cash in app with receipt photo; counts as company money held by driver until handed over
- Booking notice: transfers 12h; day tours 24h; round tours 14 days (later requests via WhatsApp, not instant)
- Guest languages at launch: English + German together (quiz, trip page, emails, WhatsApp); language remembered from quiz; driver app Sinhala + English
- German-speaking driver-guide: YES, available (offer always at driver-guide level LKR 6,000/day; only one -> calendar limit)
- Illustration: one Sri Lankan freelance illustrator package (leopard 6 personalities + reactions, region map, icons); company owns all rights by contract; paid from start-up budget

## Round: more questions (all roles) 2
- Entrance tickets / jeeps / boats in round tours: INCLUDED by default, listed by name; guest can untick to remove (price drops)
- Meals: breakfast included; half board optional per comfort level (price shown); lunches paid by guest, driver suggests clean local places
- Guest photo permission: ask by WhatsApp after the trip, per photo; keep chat as proof (note: GDPR needs clear, withdrawable consent)
- No driver room at hotel: nearby guesthouse from a fixed nightly allowance (e.g. LKR 3,000–5,000, owner to confirm) built into price; driver uploads bill; prefer hotels with driver rooms
- Plan revisions: unlimited before payment; each version shows changes + new price; quote valid 7 days
- Unbooked plans: 3 automatic follow-ups (day 2 questions + driver; day 6 quote ends tomorrow/hold it?; day 14 helpful guide); then stop; easy "not interested" link
- Partner alerts: by area, phone notifications + WhatsApp (sales: enquiries/bookings; operations: expenses, sad feedback, emergencies, readiness; tech: site down, payment errors); daily summary email to all 3
- Low season (May–Oct): "Green season" round tours via east coast (Trincomalee, Arugam Bay) + cultural triangle; market lower hotel prices ("without the crowds", Jul–Aug Europe holidays); use quiet months for content, hotel deals, driver prep
- Growth: STAY SMALL on purpose (3 partners + a few drivers); grow profit per trip, not size
- Fully booked: calendar hides full dates; offer other dates; else refer to 1–2 trusted operators for a referral fee (e.g. 10%)
- Data retention: money records ~7 yrs (accountant to confirm legal period); guest personal details (phone, email, food/health notes) removed 2 yrs after trip unless rebooking/consent; unbooked quiz leads deleted after 12 months
- Partner review rhythm: only when something goes wrong (no fixed meeting); quarterly profit share still happens
- Tagline: "Your Sri Lanka. Your way. Honest price." (replaces "Sri Lanka, without limits.")
- Children pricing: car/driver per group; children add only hotel (extra bed/meal) + child tickets; under 2 free; 2–11 hotel child rate + child tickets; 12+ adult; calculator uses children's ages

## Round: more questions (all roles) 3
- Live location: only for pickups (airport, day-tour start); driver taps "Share my location" for 1 hour; guest sees car on trip page; no other tracking
- Calculator display: big = group total; small = per person; tap-to-open breakdown (car & km, driver, hotels, tickets, extras)
- Refunds: same method as paid (card -> card via gateway, PayPal -> PayPal, bank -> bank), within 14 days, minus gateway fees only; recorded in system
- Day effort: badge Easy / Moderate / Hard + start time per day; hard items swappable for easy option in builder
- Past guests: only with "Keep me updated" tick: 1-year trip anniversary message with album photo + max 4 emails/year; referral link included; easy unsubscribe
- Google Ads: not at launch; after ~10 good reviews a 4-week test (~USD 100) on high-intent searches -> matching landing page; continue only if cost per booking < profit
- Licence/company on site: footer + About page, shown ONLY when real (company reg no. after registration; SLTDA no. after licence issued)
- Hotel library record: BASIC (name, town, level, one price per season, driver room yes/no) + dinner supplement per person per season + child/extra-bed price per season
- Driver advance: trip builder estimates cash need (tickets paid on site, driver rooms, driver meals); operations partner sends by bank transfer or cash, records it; driver confirms receipt in app; top-ups recorded same way
- Per-km rate INCLUDES FUEL (partner pays own fuel); advance never covers fuel; own cars same rate -> car owner partner pays fuel
- Day-tour instant booking: 3 steps on one screen (date + pickup zone + hotel; adults/children with live price; name + WhatsApp + pay); confirmation + driver details by WhatsApp
- Day tours & transfers payment: 100% online at booking (card/PayPal); free cancellation until 24h refunded automatically
- Driver change: private "Request a different driver" button on trip page (driver never sees); operations partner calls guest; new driver (+car if needed) within 24h, free; logged in complaints log
- Admin on phone: daily tasks (dashboard, alerts, approve expenses, mark payments, assign drivers, reply to enquiries, today's trips); laptop for trip builder, hotel library, prices/rates
- Site guides: licensed local site guide booked + included at key sites (Sigiriya, Dambulla, Temple of the Tooth, Polonnaruwa, Galle Fort); guest can untick
- Work tools (Google Workspace etc.): NO (owner declined); still need hello@madeforsrilanka.com mailbox somehow -> open
- Guides pace: 4 at launch, then 1 per month
- Child seats: buy or borrow when needed per family booking (risk: last-minute; add to trip readiness alerts)
- Home page order: 1 tagline + Plan my trip + See tours; 2 leopard quiz teaser; 3 round tours with live from-totals; 4 day tours & transfers strip (Already in Sri Lanka?); 5 how honest pricing works; 6 drivers & cars; 7 reviews; 8 safety & what-if; 9 guides; 10 footer company/licence
- Margin alarm in trip builder: orange warning if whole-trip margin < 20%; under 10% blocked unless a partner overrides with a reason
- Free-driver offer scope: DIRECT bookings only (madeforsrilanka.com), not marketplaces
- First hour: 5-min welcome in car (trip page on guest phone, help button + 24/7 number, today's plan + drive time, cold water + local snack); balance mentioned politely, paid later that day at hotel (card link or cash)
- Guest trip page offline: full plan, hotel names/addresses, driver photo + number, emergency steps saved on phone; feedback + photos queue and send later; live location + payments need signal
- NEW (owner): guest can view COMPLETED tour locations during the tour (progress on trip page/map)
  - Mark done: driver taps 'Visited' when leaving a place (works offline); guest trip page: stop turns green with tick, route line fills in on map, counter 'Day X · N of M places visited'; guest can add photos per visited place

## Itinerary change control ("no silent changes")
- Owner rules: drivers/guides may change itinerary SLIGHTLY only with company + guest confirmation; GUEST can always change itinerary as they want during trip
- Plan: place statuses; driver change = propose -> guest confirms -> company approves; guest changes anytime w/ price effect shown; safety exception; detect silent changes (driver taps vs guest evening check vs km + ticket bills); money follows changes; consequences
- Q1: driver MUST give every planned place a status (Visited/Skipped/Replaced) before 'End day' works; Skipped needs reason from list (guest wish, time, weather, closed, other + note)
- Q2 driver change: driver proposes in app (what + why + effect on time/km/tickets) -> guest taps Agree / No keep plan -> operations partner approves within 15 min; if no company answer in 15 min, change goes ahead ONLY if guest agreed AND change is small; big changes wait
- Q3 small change = same day; reorder / swap for similar nearby stop / add short free stop; < 20 km extra total; no ticket or hotel change; no extra cost to guest. Everything else = big (needs company approval)
- Q4 guest change: "Change my plan" button on trip page (skip/add/swap/rest day/extend/shorten) with instant preview (time, km, refund/extra); small changes immediate; hotel/date changes -> operations partner confirms within 2h; driver sees all changes
- Q5 "Skipped - guest's wish" by driver: TRUST the driver (no guest confirmation)
- Q6 evening check: daily feedback card shows today's places as driver marked them + optional "Something here isn't right" -> alert to operations partner
- Q7 automatic flags (alert operations partner): visited but no ticket bill; daily km >20% off planned (above or below); ticket bought but place skipped; unusual timing ('Visited' taps for far-apart places within minutes); day starts late / ends early vs plan (trip meter photo times); expense not fitting plan (fuel bill for partner car, ticket for place not in plan, driver room in other town); driver patterns across trips on dashboard (skip rate, guest-wish skips, km gaps, low scores). NOT: photo proof at paid places
- Q8 safety change: driver changes at once, tells guest, marks 'Safety change' + reason (+photo if possible) within 1 hour; operations partner alerted immediately; not counted against driver
- Q9 skipped included paid items (unpaid ticket/jeep/boat/site guide): owner decides CASE BY CASE (system shows the unused amount as a pending decision: refund / swap / keep)
- Q10 extra cost from guest changes: shown before confirm; added to open balance, or card/PayPal link if balance paid, or cash to driver (recorded with receipt); extra km stays free; only tickets, hotels, extra days, activities cost extra
- Q11 consequences for silent changes: partners decide case by case (no fixed rule); system keeps each flag + outcome in the driver's record for pattern view

## Round: more questions (all roles) 4
- Partner disagreement: ALL 3 must always agree on big decisions (no majority rule) -> risk: one 'no' blocks
- Partner exit: OPEN (owner chose "something else", no details) -> for partners + lawyer (shareholders' agreement)
- Follow-our-trip link: view-only, guest creates/turns off; shows visited-places map, guest-chosen photos, today's town; hides prices, hotels, driver phone, exact times
- Rain plan: 1–2 Plan B alternatives per day template in library; one-tap switch by driver or guest; counts as small change if same cost
- Guest code of conduct: NONE (handled case by case)
- Chargebacks: system keeps proof automatically (accepted terms version, agreed plan, receipts, visited records, evening feedback, photos); one-button "proof pack" PDF for payment provider
- Competitor price watch: quarterly, 5–6 named competitors, admin table (their price, ours, difference)
- Place record (library): name, region, map point, photos, short text EN+DE, usual visit time, opening hours, closed days, ticket price adult/child (foreigner rate), site guide yes/no + cost, effort level, best time of day, rain-plan alternative, safety notes
- Ticket prices: each driver ticket bill compared to library price; difference -> alert operations partner to update (one tap); full check every October; library shows "price last confirmed: date"
- Price rise after booking: we absorb rises up to 5% of trip total; bigger official rises -> guest told before trip with official notice, may accept or remove item for refund; in terms

## Round: more questions (all roles) 5
- Hill-country train: included in classic tours; we book reserved seats when sales open (readiness alert); driver drives luggage ahead, meets at arrival station; no seats -> shorter section or scenic drive, shown clearly
- Book-by rules per item type (feed readiness alerts): hotels within 24h of booking; train seats on sales-open day; safari jeep 7 days before; whale boat + site guides 3 days before; child seat 3 days before
- Driver profile (personal 'Meet your driver'): photo + first name + languages
- Public 'Our drivers' page: photo, name, languages + average guest score (shown after 5+ trips)
- Long tours (>10 days): 1–2 built-in easy days (beach/pool, little or no driving); same driver all trip; replacement within 24h if driver must stop
- Short video mix: real trip moments (with permission) + 'what it really costs' + hidden south-coast places + behind the scenes, AND beautiful places/scenery; each ends with "Plan your trip in 2 minutes"
- Marketplace pricing calc: one public price (same everywhere) = cost + margin + commission buffer so marketplace bookings still earn >= 10% minimum; direct earns more + free extra; dashboard shows profit per channel
- Driver app access: guest details visible from 2 days before trip until settled, then hidden (own pay + km history stay); partner can switch off a driver's access instantly

## Round: more questions (all roles) 6
- NEW (owner): MARKET OUR FLEXIBILITY (change plan anytime during trip, extra km free, unlimited plan changes before booking, rain plan, rest days)
- Flexibility in message: part of main promise with proof. 3 big promises under headline: (1) Honest price (2) Change your plan anytime, even mid-trip (3) Same driver, 24/7 on the road. Proof points: extra km free, rain plan every day, change in 1 tap, unlimited changes before booking. Used on home, tour pages, ads, leaflets
- Show flexibility: "Try it: swap a day" demo on each round tour page (swap/add rest day, plan + price change live) + 30-sec real guest video of mid-trip change (with permission)
- Flexibility fair-use (in terms): free = order, places, rest days, extra km up to ~15% above planned whole-trip km (UPDATES earlier 'extra km always included'); paid at cost = new hotels, extra days, new tickets/activities; non-refundable paid hotel nights stay charged if dropped; driving limits (~8h/day, no night mountain roads) always apply
- Date change after booking: 1 free move to new dates (within 12 months) until 30 days before; hotel/season price differences apply; later = cancellation rules. Marketing line: 'Plans change? Move your trip once, free.'
- Meta ad lead line (Europe): 'Your Sri Lanka trip can change. Ours does too.' + proof (change mid-trip in 1 tap · extra km free · honest price); A/B test vs a 2nd version on quiz starts
- Flight delay: driver checks real landing time; waits free up to 3h after real landing; night arrivals -> first hotel near airport
- Paper option: tick "I'd like a printed copy" -> driver hands printed booklet on day 1 (same as PDF); mid-trip changes explained by driver
- Bank: LKR account only (no USD account) -> risk: double conversion + rupee movement (combined with live rate, no margin)
- Listings: one Google Business profile (MadeForSriLanka, real south-coast address or service-area, category Tour operator, real photos, 7am–10pm, WhatsApp link) + one TripAdvisor tour operator listing; SLTDA no. only when issued; no fake/copied reviews
- Releases: straight to live (no staging); automatic money tests still run before every release (QA decision) -> risk: bugs can reach drivers on the road
- Last day: departure time from flight (arrive airport 3h early + traffic buffer); farewell lunch/gift before airport; thank-you card at drop-off; that evening souvenir page (visited map + photos) + review + referral links
- Analytics: privacy-friendly cookie-free tool (visits, quiz steps, bookings) + Meta pixel only after cookie consent; own database tracks bookings by channel (owner changed from Google Analytics)
- Price rounding: round UP to nearest $5; breakdown still adds up exactly (rounding inside service line, never a separate fee)
- Quiz email: used for plan + 3 follow-ups; marketing emails only with separate unticked box 'Send me Sri Lanka tips and offers'
- Early arrival (before 10am): calculator offers 'Guaranteed early check-in' (night before, at cost) as tickable extra; else gentle first day (breakfast stop, short sight, then hotel)
- Driver phone: data allowance per trip day (e.g. LKR 200, owner to confirm) in settlement; company keeps 1 cheap spare Android phone with app; app built light (small photos, offline)
- Groups 9+: hire a partner's larger bus/coaster (per-km partner rate for bus type needed -> open); quote by enquiry
- Invoices: automatic invoice at booking (company name + reg no, trip, breakdown, payment terms) + automatic receipt for each payment/refund; on trip page + email
- Visitors who don't want the quiz: WhatsApp link (message us directly); 'Start from a tour' still on tour pages
- About page: all 3 partners with real photos (together + with cars), first names, each partner's area in one line, short true founding story

## Round: more questions (all roles) 7
- Fines & damage: traffic fines = driver's own cost; accident damage -> car owner's insurance; excess shared by agreement owner/driver; guests never pay car problems; in partner/driver terms
- Backup car cost: company pays (cost of the promise); broken car stops earning km
- No-deal hotel: operations partner books online at real price + small fixed handling fee shown to guest (e.g. USD 10/booking, owner to confirm); check driver room nearby; good hotels added to library
- UPDATE no-deal hotel: CALL the hotel directly first (hotel saves Booking.com commission ~15–18%, estimate) and ask for a lower rate/commission; Booking.com only as backup. Guest pays the public online price (never more than booking themselves); handling fee dropped when booked by phone; saving = our hotel margin. Online-backup bookings keep the small handling fee.
- Marketing calendar question: skipped by owner (open)
- Marketing calendar: 4 waves: Jan–Feb 'Plan your winter escape'; May–Jun 'Green season, no crowds' (Jul–Aug holidays); Sep–Oct high-season round tours + German push; Dec–Apr south-coast day tours (leaflets + local Meta ads); ad budget follows waves
- Paying hotels: negotiate 'pay on checkout' or credit terms (within 14 days of checkout); deposits only where hotel insists, from guest's 30% deposit
- Hotel booking record: status (requested -> confirmed -> paid), how booked (phone/email/online), confirmation no. or screenshot proof, agreed price, driver room yes/no, partner who booked; feeds readiness alerts + hotel payment list
- Special occasions: reminder to operations partner 3 days before; small cake or room decoration via hotel; driver's personal wish in the morning; honeymooners get upgraded farewell gift; small cost built into price

## Landing pages (customer-facing)
- Types: ad pages Europe; ad pages on coast; leaflet QR pages; search (SEO) pages; audience pages; season pages
- Rules for all: message match (headline repeats ad/leaflet words); one main button; proof near button; fast on phone; tracked by source
- Launch set: coast day-tour pages (Yala, whale watching, hidden waterfalls, village cooking, Galle Fort); leaflet QR pages per area (Hikkaduwa, Unawatuna/Galle, Mirissa/Weligama, Tangalle); Europe flexibility page (EN + DE, leads to quiz); audience pages (honeymoon, family, German-speaking guide)
- Landing menu: no menu; top bar = logo (to home) + WhatsApp; footer keeps legal links
- Coast day-tour landing layout (book-first): 1 real photo/short video + ad-matching headline + 'Pickup from your hotel'; 2 group price + sticky 'Book for tomorrow'; 3 icons (duration, pickup time, included, free cancel 24h); 4 day timeline; 5 driver/guide photo; 6 three reviews; 7 'What if it rains?'; 8 short FAQ; booking sheet opens on page
- Leaflet QR page: 'Hello from <area>' + leopard; pickup zone preset (exact prices); 3–4 day tours sorted 'popular from <area>'; airport transfer price from area; 'Book in 60 seconds'; same photos/words as leaflet; exact spot (café/hostel) recorded
- Europe flexibility page: ad-matching headline + 3 promises; first quiz question embedded ('Who's coming?' with leopard), tapping continues quiz; below: 'Try it: swap a day' demo, sample route with total price, reviews, About photo of 3 partners
- Message match: one template per landing type; ad link carries short code selecting headline, photo, language; partners create 'variants' in admin (no code, ~2 min)
- A/B testing: only inside Meta ads (no landing page split tests)
- Audience pages: answer their worries + lead to their tour version; honeymoon (romantic hotels, occasion surprise, privacy, photo spots); family (van, child seats, easy days, kid-safe activities, kids pay only hotel & tickets); German guide (all German, guide photo + languages); quiz pre-filled (e.g. couple/honeymoon)
- Early proof near button: 'Free cancellation' + 'No hidden costs' line; real faces (driver/partners photo, name, languages); German couple's story (quote + photo, with their permission). Not: company/licence numbers near button (footer/About only)
- Leaving visitors: no pop-ups; retarget via Meta ads (consented visitors only), e.g. leopard 'Still dreaming of Sri Lanka? Your trip is saved'
- SEO landing pages first: 'Private driver Sri Lanka: price' (live mini-calculator); 'Sri Lanka itinerary 7/10/14 days' (one per length, swap demo + live price); 'Yala safari from Galle/Mirissa' (per pickup area, 60-sec booking); 'Sri Lanka airport transfer to [town]' (one per zone, fixed price, instant booking)

## Round: more questions (all roles) 8
- Content editing: simple editor in our admin (EN + DE texts, photos, preview before publish); prices/km/dates always from system data, never typed into text
- Driver last-minute cancel: handle when it happens (no process)
- WhatsApp Business: catalog of tours (photo, price, booking link); quick replies (prices, pickup, included, cancellation); greeting with quiz link + away message outside 7am–10pm (reply in morning; 24/7 number for on-trip guests); Status updates with daily trip moments
- Driver language display: just list languages (no level labels)
- Season pages: variants of the Europe flexibility template per wave (headline, photos, featured tour, prices for those months); e.g. winter escape -> high-season tours; green season -> east-coast routes + green prices; made in admin
- Cookie banner: small bottom bar, 'Accept' and 'Only necessary' equally visible, privacy policy link; privacy analytics runs without it; Meta pixel only after Accept; choice remembered, changeable in footer
- OWNER ASSETS: drone shots + friend-edited Sri Lanka travel videos + 2 videos of travelling with Raptor jeeps
  - Conditions: written permission from friends (editors + people shown); drone footage only if flown legally (CAASL registration/permission; restricted places) -> owner to check; Raptor videos must not imply guests get Raptors unless offered
  - Use: home hero 6–10s silent loop (Wi-Fi/laptop; phones on data get still frame) replacing savanna-looking video; 3–5s clips in quiz (regions, travel-type cards); one short clip per tour/landing page; 15–30s Reels/TikToks/Meta ads
- RAPTORS as a product (partner vehicles, per km): (1) new insider day tour 'Raptor 4x4 adventure' (hidden waterfalls, rough village roads, tea hills) for 1–4 guests, drone/Raptor videos as hero; (2) top vehicle upgrade on round tours for couples 'Premium Raptor 4x4' above the Ranger. OPEN: Raptor owner(s), per-km rate, insurance, availability
- Video prep: short silent clips (6–10s hero, 3–5s quiz/tour) + poster still each; hosted on a video delivery service (e.g. Cloudflare Stream / Mux / Bunny, to research) with adaptive size; long edits on YouTube/Instagram, linked
- Friends' video credit: no credit (permission from friends still required)

## Round: more questions (all roles) 9
- Raptor drivers: any of our drivers (risk: off-road skill not checked; no driver rules)
- Raptor adventure safety: only known routes saved in library; seat belts always; no standing in back / riding on roof; no off-road after heavy rain (switch to rain plan); max 4 guests; shown as 'Adventure, done safely'
- Calculator vehicle choice: auto pick by group size (Prius 1–2, KDH 3–8) + 'Upgrade your ride' cards (Ranger 4x4, Raptor 4x4 for 1–2 guests on round tours) with photo/clip and exact extra price; one tap upgrade
- Raptor in marketing: 'signature experience' (own landing page, Reels with drone/Raptor footage, home page card); main brand message unchanged
- Raptor pricing: own (higher) per-km rate to owner + premium margin on Raptor car days (e.g. 40% vs 30%, owner to confirm); shown in breakdown
- Media library: every photo/video stored once with tags (place, region, source drone/friends/guest/driver, people visible y/n, permission granted/asked/no + proof screenshot); only 'granted' media usable on public pages/ads

## Round: more questions (all roles) 10
- Wellness & ayurveda: 2–3 trusted partner ayurveda centres/spa hotels (south coast + hill country) in library with treatment prices + driver room; half-day treatments as add-ons; 1–2 'wellness nights' in boutique/luxury levels; no medical claims
- Lost items: handle when it happens (no process)
- Backup restore test: every 3 months by tech partner into a test copy; check bookings, payments, driver advances, photos
- System access: only the tech partner has access to accounts (domain, hosting, DB, gateway, WhatsApp, marketplaces) -> risk: single point of failure; company owns software (shareholders' agreement) but practical access is one person
- Lost trip link: 'My trip' button on every page; email or WhatsApp number -> 6-digit code -> back in; no passwords

## Home page, packages & brand identity (owner input)
- NEW identity: team of YOUNG ENTREPRENEURS with LOCAL EXPERTISE; NOT an ordinary tour company with commission traps; show REAL Sri Lanka in an ENERGETIC way
- Brand feel UPDATED: 'warm, natural, ENERGETIC-premium' (fun voice, serious quality): warm natural colours + bolder headlines, candid photos/videos of the 3 partners on the road, short punchy copy (e.g. 'No gem-shop detours. Ever.'), leopard with more attitude; still clean/trustworthy for 30–55 Europeans
- Promise #1 becomes 'Honest price, no commission traps' (no hidden costs AND no gem-shop/spice-garden detours); home section 'What we don't do' (no shop stops, no cousin's restaurant, no surprise fees) vs 'What we do'
- Home order UPDATED: 1 hero (drone loop + tagline + Plan my trip / See trips); 2 three promises strip; 3 'Meet the crew' (3 partners, 1 line each + 15s video); 4 leopard quiz teaser; 5 packages 'Pick your Sri Lanka'; 6 'Already here? Day tours & transfers' + Raptor signature card; 7 'What we don't do' vs 'What we do'; 8 honest price mini-breakdown + 'Try: swap a day'; 9 real moments (videos/photos + reviews); 10 safety & what-if; 11 guides; 12 footer
- Package grouping: by trip length first -> 4 cards 'Quick taste' (4–5n), 'Classic' (7n), 'Deep dive' (10n), 'The full island' (14n), each with route mini-map, highlights, from-price for 2; inside 'make it yours': style (couple/family/honeymoon), hotel level, beach start/end, vehicle, live price
- Package names: 'Quick Taste · 5 nights', 'The Classic · 7 nights', 'Deep Dive · 10 nights', 'The Full Island · 14 nights' (German versions translated)
- Package card: 3-sec silent clip (photo on mobile data); name + nights; mini route line; 3 highlight chips; 'From USD X total for 2 · Comfort level · everything included'; button 'Make it yours'; 'Most chosen' badge only once true
- Package page: hero clip + name + 3 promises; interactive map where route draws as you scroll day cards (photo, places, drive time, effort badge, Plan B); sticky 'Make it yours' panel (side on laptop, bottom on phone): people, style, hotel level, beach start/end, vehicle upgrade -> live total + per person + breakdown -> 'Book now' / 'Ask a question'; below: included/not included, 'What we don't do', crew, reviews, FAQ
- Hero: drone loop (still on mobile data); headline 'Your Sri Lanka. Your way. Honest price.'; line 'Private trips by a young local crew. No commission traps.'; buttons 'Plan my trip' (main) + 'See trips'; trust line 'Free cancellation · Change your plan anytime · Same driver all trip'
- Meet the crew: headline 'Three locals. One promise: the real Sri Lanka.'; 3 candid on-the-road photos, first name + one fun role line each; 15-sec phone video of the 3 with a car on a south-coast road; button 'Our story'

## Website & content plan
- Main menu: Trips (4 packages + Design your own) · Day tours (day tours, Raptor adventure, transfers, driver per day) · How it works (honest price, flexibility, safety, FAQ) · Crew (About + drivers & cars) · Guides (travel guides + destinations); right: EN/DE switch, 'My trip', 'Plan my trip' button; phone: simple menu + sticky 'Plan my trip'
- Languages/URLs: /en and /de twins with German words in German URLs (e.g. /en/trips/the-classic <-> /de/reisen/der-klassiker); EN/DE switch jumps to twin; hreflang for Google
- Day-tour page content (12 parts, EN+DE): 1 name + 1-line promise; 2 hero clip/photo; 3 price per group by pickup zone; 4 duration + pickup time per zone; 5 timeline 4–6 steps with times; 6 included/not included by name; 7 effort + what to bring; 8 rain plan; 9 driver/guide; 10 'real Sri Lanka' local insider tip; 11 reviews; 12 FAQ 3–5 + free cancellation 24h
- Destination page: 1 drone clip; 2 'why go' in 3 lines; 3 best time month bar (dry/rain); 4 top 5 things each with honest insider tip (incl. what to skip / traps); 5 drive times from airport + nearby towns; 6 our packages + day tours there (live from-prices); 7 map; 8 three FAQs; energetic local voice
- Destination pages at launch (8): Galle, Mirissa (+Weligama), Yala, Ella, Kandy, Sigiriya (+Dambulla), Unawatuna/Hikkaduwa coast, home area (Elpitiya & hidden waterfalls); then 1 per month
- UPDATE destination pages: ALL places (not just 8 at launch) -> priority order still: 8 core first in writing queue
- NEW products to promote: homestay in Elpitiya; parties on the south coast
- Voice rules question: skipped (ask again)
- Homestay: small network of 2–3 village homestays around Elpitiya (in hotel library with own price/rules)
- Homestay selling: own page 'Stay in a Sri Lankan village' linked from Elpitiya destination page + quiz cards (Food & village life, Hidden places); ALSO listed on Airbnb/Booking.com (owners or us manage; availability sync needed). Not chosen: package 'village nights' swap, 2-day mini-trip
- Parties: we don't run parties; 'South coast night out' safe rides: hotel pickup -> well-known beach party (Unawatuna, Mirissa, Hikkaduwa weekly parties) -> fixed return time or on-call return; sober driver; + 'Where to party this week' guide page
- Night-out rides: no rules (owner decision) -> risk: drivers unprotected (unsafe/aggressive guests, cleaning, late hours); earlier safety promise 'no night driving on mountain roads' still applies
- Voice rules: like a local friend ('we'/'you'); short sentences; every claim real + checkable (no 'best'/'world-class'/'award-winning' until true); one insider tip per section; prices + limits plain; energy from verbs/real details; max 1 emoji per section; avoid 'bespoke', 'curated', 'paradise', 'exclusive access', overused 'hidden gem'
- German address: 'du' (friendly); legal pages neutral
- Visual style: only real Sri Lanka (no stock, no AI images, no other countries); candid people in action (with permission/consent); golden light; natural colours, no heavy filters; per page: 1 wide drone + 2 close details + 1 people moment; vertical versions for phones/Reels
- FAQ: 5 groups ~25 answers: Money (included, deposit, balance, refunds, tips, price rises); Flexibility (mid-trip changes, date change, fair-use km, rain plan); Drivers & cars (who drives, languages, car types, upgrades, changing driver); Safety & what-if (breakdown, sickness, weather, 24/7, insurance); Practical (ETA visa, SIM, money, temple dress, best time, kids); max 3 sentences + link; reused on tour/landing pages. Note: tips answer must follow 'say nothing' decision -> answer only 'tips not included'
- Content production schedule: owner decides (no fixed calendar); admin page-status checklist still useful (draft -> photos -> EN -> DE -> published)

## Experience-first website (owner direction)
- Differentiate from ordinary tour companies: market the EXPERIENCE, not "go there and there"; answer why go, real experiences there, the vibe
- Do NOT overwhelm with information-heavy pages like old tour companies
- Guide a visitor who knows nothing all the way to an order
- Understandable by anyone from any country
- Titles: MOMENT first (big: 'Spot a leopard at sunrise'), place second (small: 'Yala National Park · Day 4') on every day card, day tour, destination
- Vibes (site-wide): 6 tags Wild 🐆 · Calm 🌿 · Romantic ❤️ · Social 🎉 · Adventurous ⛰️ · Real local 🏡; every experience 1–2 tags; home section 'What's your vibe?' -> 3–4 moment cards + matching trips; vibes feed quiz personality
- Light pages: 1 phone screen = 1 idea (picture/clip, one moment headline, max 2 short lines, one button); practical details (times, included, rules, FAQ) behind 'See details' taps/bottom sheets; no walls of text; no long day lists by default. NOTE: this re-shapes the 12-part day-tour list + destination page lists -> those parts move behind taps
- Guided path (every page): 1 Find your vibe -> 2 See your trip + price -> 3 Book with free cancellation; one main button always to next step; leopard tiny hints ('Not sure? Tap a vibe'); no knowledge of places/seasons/routes needed
- Global clarity: plain easy English (short sentences, common words, no idioms/slang) so non-native readers + browser translate work; icons + numbers for key facts (⏱ 4 h · 🚗 pickup 6 am · 💵 USD 180 for 2); prices in chosen currency; German now; more languages later by analytics demand (e.g. French, Dutch)
- Experience card (first view): 1 real clip/photo; 2 moment headline; 3 'Why go' one line; 4 'The real moment' one line from crew; 5 vibe icons; 6 tiny facts row (⏱ 💵); 7 one button. Answers why go / what it's really like / vibe in 5 seconds
- Menu UPDATED: Vibes (explore by feeling) · Trips (4 packages) · Already here? (day tours, night out, transfers) · How it works · Crew; Guides move to footer + inside vibe/destination pages
- Vibe proof: 10-sec vertical 'Vibe check · filmed by our crew' clip per experience (sound on tap), filmed on real trips; doubles as Reels (needs media-library permission for any people shown)

## Gap-filling round
- Driver per day pricing: day price per vehicle incl. pooled daily km allowance (e.g. 150 km/day, owner to confirm) + driver + driver room & meals; extra km beyond pooled allowance at per-km rate, shown live
- Driver per day rules: min 2 days; driving limits (~8h/day, no night mountain driving); guest books own hotels with driver room OR pays driver-room allowance; same flexibility + no-commission-stops promises; daily 'visited' + evening feedback (plan = guest's daily choice); driver may suggest routes
- Night-out pricing: fixed return price per pickup zone -> party spot, per car, up to set return time (e.g. 1 am); fixed late fee per extra hour; paid in full online; driver late hours paid extra
- Homestay deal: net price per night from owner (breakfast incl., dinner option); our site sells at net + 15–20%; we manage their Airbnb/Booking.com listings for commission (e.g. 15%) with calendar sync (no double booking); simple written agreement (cleanliness, guest privacy, separate room/bathroom, what's included)
- German support: automatic messages/pages fully German; personal replies by partners in simple English or translation tool, stated honestly; German guide joins for bigger bookings
- Lead pipeline (7 stages, board view, sales partner owns): New -> Plan sent -> Talking -> Deposit paid (booked) -> On trip -> Completed (settled, review asked) -> Lost (reason: price, dates, other company, no reply); lost reasons on dashboard monthly
- Returning guests: recognised by email/WhatsApp ('Welcome back, <name>!'); past trip, food needs, favourite driver pre-filled; can request same driver; welcome-back gift (e.g. free airport transfer); quiz suggests unseen places (requires keeping data -> only with consent / within 2-yr retention)
- Brand protection: nothing extra (domain + company registration only); no trademark; social handles not pre-secured -> risk
- Launch: quiet launch (go live without promotion; grow slowly via channels already decided; free-driver offer still runs for first 10 direct bookings)
- Vibes = master system. 8 quiz cards map to vibes (e.g. Wildlife & nature -> Wild; Food & village life -> Real local; Wellness & ayurveda -> Calm; Beaches & relaxing -> Calm; Temples & history -> Real local/Calm; Tea hills & trains -> Calm/Adventurous; Adventure & hiking -> Adventurous; Hidden places & waterfalls -> Adventurous) [exact mapping to finalise in doc]
- Leopard personalities UPDATED to one per vibe: Wild Tracker (Wild), Beach Dreamer (Calm), Sunset Sweetheart (Romantic), Party Leopard (Social), Hidden-Path Explorer (Adventurous), Village Foodie (Real local) (replaces Temple Seeker + Tea Trail Wanderer)

## Amounts round
- Per-km (fuel incl.): car/Prius LKR 90–120 (range; exact TBC); van/KDH LKR 140–180 (range; exact TBC)
- Per-km: Ranger LKR 250–350; Raptor same as Ranger (LKR 250–350) (Raptor premium margin still applies)
- Driver guesthouse allowance: LKR 3,000/night; driver meals: LKR 1,500/day (built into price)
- Driver-per-day km allowance: 150 km/day pooled; driver data allowance: LKR 500/trip day
- CORRECTION: driver data allowance = LKR 500 PER TRIP (not per day)
- Online backup hotel handling fee: NONE (absorbed as part of flexibility promise)
- UPDATE Raptor pricing: Raptor and Ranger SAME price (same per-km LKR 250–350, same 30% car-day margin); no Raptor premium margin
- Night out: return by 1 am included; late fee LKR 1,500 per extra hour (mostly to driver)
- Bus (groups 9+): quote each time from bus partner (no fixed per-km rate)
- Calculator starting rates (top of ranges, editable in admin): car LKR 120/km, van LKR 180/km, Ranger/Raptor LKR 350/km

## Final areas round
- Sustainability: don't mention (no messaging)

## Design system (with Mobbin references)
- Crisis plan question: unanswered (open)
- Mobbin refs: quiz = Duolingo (mascot bubble + progress), Uber Eats (select-3 grid), Tinder (6-tile icon grid); booking sheet = Grab (number chips + date strip), Airbnb (sticky price + Next); trip map = Polarsteps (numbered route, ticked stops, sheet over map), Trip.com (day tabs over map); hero = Rivian (golden-light landscape + 4x4s); sticky price = Airbnb Experiences, GetYourGuide
- Palette 'Jungle & Sunset': jungle green #1F4D3A (brand/headers), sunset orange #F26B3A (main buttons), leopard gold #E3A72F (badges/mascot/highlights), warm sand #F7F1E7 (background), ink #16211C (text)
  - Contrast note (WCAG AA): white text on #F26B3A ≈ 3.0:1 (fails normal text) -> buttons use INK text on sunset orange (≈5.3:1) or a darker orange (e.g. #C4471A ≈ 4.9:1 with white); verify in build
- Fonts: bold rounded geometric headings (e.g. Bricolage Grotesque or Plus Jakarta Sans ExtraBold) + readable body (e.g. Inter), body 17px on phones; Google Fonts; German characters; drop current script + serif
- Shape & motion: cards 20px radius, pill buttons, round chips, soft warm shadows, 2px outline on selected; motion 150–250ms: card lift on tap, leopard reacts, route line draws, small confetti on booking; respects reduce-motion
- Dark mode: main website light (warm sand); guest trip page + driver app follow phone dark setting; 'Night out' page dark jungle-green theme
- C: Vibe picker: phone 2-col grid of 6 tall real-photo tiles (dark gradient, icon + one word); tap -> 2px orange outline + bounce, 3–4 moment cards slide in below; laptop: 6 tiles in one row (ref Tinder grid)
- C: Experience card: vertical 4:5; clip/photo top 60%; vibe icon top-left; 'Vibe check ▶' top-right; moment headline (bold, max 2 lines); 'Why go' line; 'Real moment' italic line + small crew avatar; facts row (⏱ 💵); one button; phone = horizontal swipe row (1.2 cards visible), laptop = grid of 3
- C: Package card: full-width phone / 2x2 laptop; top 3-sec clip/photo with name + nights in white bold; middle hand-drawn-style route line on mini Sri Lanka outline with stop dots + 3 highlight chips; warm-sand footer 'From USD X total for 2 · everything included' + orange 'Make it yours'
- C: Price panel: phone slim sticky bottom bar 'USD X for 2 · Make it yours ▲' -> full bottom sheet (people steppers; segmented Couple/Family/Honeymoon + Comfort/Boutique/Luxury; beach start/end toggles; Ranger/Raptor upgrade cards; 'See breakdown'; 'Book now'); laptop sticky side card; price animates on change (refs Airbnb Experiences, GetYourGuide)
- C: Quick booking sheet: 3 blocks: 1 When & where (horizontal date strip, Tomorrow highlighted; pickup-zone chips; hotel name) 2 Who (round number chips adults 1–8, children) 3 You (name + WhatsApp with country code); price at top; sticky 'Pay USD X'; 'Free cancellation until 24 h before'; no dropdowns, no account (ref Grab)
- C: Quiz screen: thick rounded orange progress bar + back; leopard with speech bubble (plain question); answer component (photo tiles / map regions / swipe cards / sliders / number chips); big sticky 'Continue' (disabled -> orange); 'Your trip so far' pill above button grows (🗺 regions · 📅 days · 💵 price range), tap for mini map (ref Duolingo)
- C: Path stepper: slim ~28px line under top bar '① Vibe — ② Trip & price — ③ Book'; current orange bold; done steps ✓ (tap to go back); hidden inside booking sheet + trip page
- C: Guest trip page (on trip): full-screen map; visited route solid green with ✓ numbered stops, future dotted; bottom sheet starts at 'Today' (today's moment cards + times, driver card with call/WhatsApp, hotel tonight); swipe up for all days; tabs Today · Plan · Photos · Help; always-visible round 'Change my plan' + red-outlined 'Help'; top counter 'Day 4 · 9 of 23 places' (ref Polarsteps)
- C: Driver app main: Sinhala/English; top 'Company money with you: LKR X'; today's trip card (guest first names, route, hotel tonight, guest phone); today's places checklist (Visited / Skipped + reason / Replaced); 3 giant buttons: 📸 Start day (trip meter camera), 🧾 Add bill (straight to camera, then amount + category chips), 🏁 End day; Start/End slide-to-confirm (refs DoorDash Dasher, Jobber, Lugg, Expensify)
- C: Admin dashboard: top action inbox by urgency, filtered by partner's area (expenses to approve, change requests, silent-change flags, sad feedback, unbooked items by book-by date, new enquiries); then 4 tiles (bookings this month, profit vs target, money held, open advances); then lead board + calendar; phone = inbox + tiles; laptop = all + trip builder

## Final design direction (2026-11-22)
- Final: "Fresh" mockup (fresh.html), base look perk.com + parts from ceylonshentours.com, looklanka.com, booklanka.com, thepekoetrail.org. Spice, Luxe and Collage not chosen.
- Supersedes the earlier 'Jungle & Sunset' palette, fonts and shape notes above. New: stone #F5F5EB, white cards, ink #14140F, lime #BEFF50, forest #2F4A2A, clay #A4472A; Onest; 26–28px cards; pill buttons. Full spec in mfsl-mockup/DESIGN.md.
- Hero: Dulan's video Home-Banner (converted to MP4). Open: confirm we have the rights to this footage before the live site; otherwise use our own drone and Raptor clips.
- Mascot style: Shape (flat, rounded) chosen 2026-11-22; Sticker variant for social only. Added to the quiz in fresh.html (bubble + reacting faces + personality result). Name still open (ideas: Kotiya, Kotti, Ayu).
- Mascot name: Kotiya (කොටියා), chosen by Dulan 2026-11-22. Quiz greets: 'Ayubowan! I'm Kotiya, your leopard guide.' Trademark check on the name still to do.
- Font: Onest kept (option A), chosen by Dulan 2026-11-23 after comparing Instrument Serif, Bricolage Grotesque and Plus Jakarta Sans in real mockups.
- Route maps (Proposed, 2026-11-23, waiting for Dulan): stop hand-drawing maps. Places saved once with lat/long in a places library; routes are ordered lists of places; one RouteMap part draws any route on one Sri Lanka outline (Natural Earth, public domain). Brand map (option B) for trip pages, cards, quiz result, PDFs, share cards; real map engine (MapLibre + OpenStreetMap tiles) only later on the guest trip page; drivers use an Open in Google Maps link. Demo: maps/maps.html.
- Maps: real maps chosen; live site will use Google Maps in future (Dulan, 2026-11-23). Mockup uses OpenStreetMap via MapLibre with road legs from OSRM (claude.ai blocks Google map images). Places list + route lists, never hand-drawn maps. Open: drive-time safety margin; check Google terms on saving route results.
- Hero headline UPDATED (Dulan, 2026-11-23): 'Sri Lanka without the tourist traps.' + line 'Private trips with your own driver, planned by young locals. Every price shown upfront, and you can change the plan as you go.' Replaces 'Your Sri Lanka, your way. Honest price.' (too close to BookLanka's 'Your Way'). Old line may stay as a small secondary line. Keep 'private tours Sri Lanka' in page title for search. Promise must hold on every trip (no shop stops). Suggested: A/B test in Meta ads.
- Positioning vs big tour companies (Dulan, 2026-11-23): big companies run the same fixed round tours with scripted guides, no stops off the itinerary, commission stops. We: young local crew, energy, stops when worth it, no commission traps, real Sri Lankan experiences planned by Sri Lankans. Home section 'Not another big-coach round tour' compares 'a typical big tour' vs 'with us'. Never name or attack a specific company (fair comparative advertising). 'Without limits' softened to 'extra stops are part of the trip' because of fair-use km (~15%) and driving limits.

## Navigation locked (2026-11-25)
- Confirmed by Dulan: navigation bar and phone menu are final. Full spec: mfsl-mockup/DESIGN.md › "Navigation — LOCKED".
- Phones: top = full logo + menu button; after the hero button scrolls away = smaller full logo + smaller Plan my trip + menu button; menu open = Plan my trip moves into the dropdown. Computers unchanged.
- Tried and rejected: extra spacing inside the dropdown (too much space); Plan my trip in the bar only (Dulan wants it in the dropdown); Kotiya icon only after scrolling (bar felt empty).

## Hero ideas (Proposed, 2026-11-25, waiting for Dulan)
- Page: https://claude.ai/artifact/MEBNgRiT6mWrPYgHEdEiDh (mfsl-mockup/heroes.html). 4 ideas: 1 The swap (commission stops crossed out, real moments ticked), 2 Where your money goes (sample receipt, "Shop commissions $0"), 3 Real faces (crew photos), 4 Full video + three proof chips.
- Recommended: 1 + 4 (video hero, swap card replaces the "Day 4" phone card); idea 2 as the next section once the owner gives real price splits; idea 3 when real crew photos exist.
- Safety: no "big companies cost more" claim without proof; never name a company; every swapped stop and moment must match a real trip.

## Hero chosen (2026-11-25)
- Dulan chose the proposed hero (ideas 1 + 4): video kept, headline kept, new grey line with "No commission stops", 3 ticks (0 shop stops, same driver all trip, change the plan as you go), and the swap card replaces the "Day 4" phone card. Now in fresh.html; spec in DESIGN.md › Sections › Hero.
- Open: the swap card day is a sample; the owner must confirm a real trip day before launch. Idea 2 (where your money goes) waits for real price splits; idea 3 (real faces) waits for crew photos.

## Hero line and the word "driver-guide" (2026-11-25)
- Dulan chose option A: "Private trips with your own driver-guide, planned by our local crew, not a call centre. No commission stops, every price shown before you book."
- "Driver" sounded like only a chauffeur; use "driver-guide" with guests. Hero tick "Same driver-guide all trip"; How it works step 4 "Your driver-guide waits at arrivals".
- Open (owner): drivers must really guide; check if any hold the official chauffeur guide licence (then "licensed" can be added).

- 2026-11-25: "No commission stops" removed from the hero line (it is the first tick instead). Hero line: "Private trips with your own driver-guide, planned by our local crew, not a call centre. Every price shown before you book." First tick: "No commission stops" (was "0 shop stops").
- 2026-11-26: hero path line is now "See every price · book only when you love it"; "2 minutes to your plan" removed because the button says "Plan my trip in 2 minutes".
- 2026-11-26: hero path line shortened to "Book only when you love it" (option A).
- 2026-11-26: "Where we drive" removed from the hero (option A). The places marquee now says "Elpitiya · our home".
- 2026-11-26: hero audit fixes (Dulan: "fix them all"): lighter phone/computer videos without black bands, still picture on data saver/mobile data/reduced motion, swap card readable by screen readers, 44 px menu button, lazy-loaded photos, no lonely last words, surface brief updated.
- 2026-11-27: home page review fixes (Dulan: "Do all"): removed "0 shop stops" section, comparison + How it works moved up after the hero, basics shortened to a "Before you fly" band, crew placeholders in one row on phones, photos matched to captions, pause button on the moving places, page language English, 44 px footer links.
- 2026-11-27: comparison headline is now "0 shop stops. Not one, ever."; "Not another big-coach round tour" kept for ads and social.

## Hero directions (Proposed, 2026-11-27, waiting for Dulan)
- Page: https://claude.ai/artifact/CcgGtjgWxdqKV78RmZR7vp (mfsl-mockup/hero-directions.html). 1 Film first (full-screen video, text on the film, stone pill menu). 2 Two plans (same sample day: a typical big tour vs with us; phone toggle, laptop side by side; video as a strip). 3 Start here (who is coming + how long chips in the hero, starts the quiz).
- Recommended: 2. The days in all three are samples; the owner must confirm a real day.
- 2026-11-27: Dulan chose direction 2's comparison for the current hero, placed after the video. "Same day, two ways" replaces the swap card. Sample day; owner must confirm a real day.
- 2026-11-27: "Big tour" wording replaced by "Typical tour" / "A typical tour" in the hero comparison and the comparison table.
- 2026-11-27: comparison moved out of the hero (hero ends with the video). "0 shop stops" section now: headline + lead, "One day, two ways" cards, "And on every other day" table, "What we stop for instead" photos, note, button. Nothing from the old section was removed.
- 2026-11-27: "0 shop stops" section improved with Mobbin patterns: compact table with one lime "With us" column, short lines plus small details, lime With us day card, swipeable photo cards on phones. Section on phones about 810 px shorter.
- 2026-11-27: "Pick your length" improved with Mobbin plan-picker patterns: shared facts said once, "Best for" line, per-night sample price, lime "Our pick for a first visit" on The Classic, phone length picker with one card. Phone section about 1,050 px instead of about 2,100 px.
- 2026-11-27: "Already on the coast?" improved with Mobbin patterns: pickup-area and day chips that pre-fill the Book sheet, free-cancellation line on each card, compact rows on phones.
- 2026-11-27: "Real guests. Real clips." improved with Mobbin patterns: type tag and place caption on each video, "Seen on" link to the matching trip, 4 in a row on computers. Guest names, countries and trip lengths stay placeholders until real clips and permission exist.
- 2026-11-27: "Six ways to feel it" improved with Mobbin patterns: 6 photo tiles instead of grey accordion rows, one moments panel below, lime ring on the chosen mood, Adventurous photo fixed.
- 2026-11-27: "Where every dollar goes" improved with Mobbin patterns: live people and hotel chips, share bar with %, "Shop commissions USD 0" line. Open (owner): the breakdown has no separate line for our own fee or margin; confirm where it sits before launch, because the section promises "no hidden lines".
- 2026-11-27: "Every corner of the island" moving strip replaced by a still photo grid of 7 places with one line each; Elpitiya is the big "Our home" tile. No pause button needed any more. Elpitiya photo is a placeholder (tea estate), needs a real home photo.
- 2026-11-27: "Our crew" improved with Mobbin patterns: text and three promises on the left, three portrait cards with role and one line each; dark photo band removed. Needs real names, photos and the owner's OK on each role line.
- 2026-11-27: "Before you fly" improved with Mobbin FAQ patterns: 4 questions with short answers that open in place, link to each full guide, WhatsApp line. Answers are the earlier approved basics text.
- 2026-11-27: Kotiya quiz card improved with Mobbin patterns: first question answered in the card, then the quiz opens at question 2; progress bar; three extra leopards removed (one Kotiya per screen); fixed "eight questions" to the real 5.
- 2026-11-27: Short-flow version built as a separate page for comparison (Proposed, waiting for Dulan): https://claude.ai/artifact/RzetN5orLGRTT1vDfiThbY (mfsl-mockup/fresh-short.html). Order: hero (with "Already in Sri Lanka? Day trips" link) > 0 shop stops (table folds away) > crew + clips + reviews spot > pick your length > how it works > where every dollar goes > six ways > Kotiya quiz > before you fly. Day trips moved to their own #day-trips page; "Every corner of the island" removed from home. Phone page about 10,400 px (main version about 14,200 px). Fixed "eight questions" to five in How it works (both versions).
- 2026-11-27: Short-flow version: Kotiya quiz card moved inside "Six ways to feel it" (under the moments panel); lead line adds "Not sure? Kotiya can help below." Page length almost the same (the card keeps its size).
- 2026-11-27: "Young locals" replaced by "island insiders" (Dulan chose A + E): crew headline "Three island insiders. We plan, we drive, we answer." with "We never run the same trip twice." Updated in both website versions and the voice page.
- 2026-11-27: "0 shop stops" section: "Plan a real trip with us" button removed; the 15% fair-use rule moved into the table row "On the road"; photo placeholder note kept (both versions).
- 2026-11-27: "What we stop for instead" renamed "The kind of stops we make instead"; line under the photos: "Just three examples. Every trip gets its own stops, picked around what you love." (option A); placeholder note moved onto the photos as a small label (both versions).
- 2026-11-27: example stops changed to: Rice and curry at a local family's table (no town named), A waterfall swim off the main road, The temple at opening before the buses. Open (owner): confirm the crew can offer all three on most trips (host family, safe swimming waterfall).
- 2026-11-27: example stops reworked from Dulan's ideas (secret places, gathering with real locals): "Places most tourists never find, and time with the people who live there." Cards: local family's table, a waterfall most tourists never find, an evening in the village. Temple card removed. Open (owner): confirm village evenings can be arranged on most trips.
- 2026-11-27: example stops: family lunch and village evening combined into "Lunch and stories with a local family"; new relaxing card "Sunset on a quiet beach, king coconut in hand"; line under heading adds "and time to just breathe".
- 2026-11-28: card 3 is now "Floating down a quiet river on a tube" (life jacket on); line under heading ends "and simple fun along the way". Open (owner): confirm a safe river and a provider; life jackets on every float.
- 2026-11-28: crew section made smaller on phones (both versions): short version 1,630 to 1,210 px, current version 970 to 650 px.
- 2026-11-28: new dark "Raptor" section (both versions), after Pick your length: adventure and comfort, Raptor day trip and whole-trip upgrade (sample prices). Open (owner): confirm we run Ford Raptors (model, how many), what the comfort points can promise, real Raptor photos, and real upgrade price.
- 2026-11-28: Raptor section photo replaced by Dulan's Raptor road-trip video (Arugam Bay; title card cut, silent, plays only when on screen, pause button, still frame on data-saver/reduced motion). Open (owner): who filmed it and may we use it on the website.
- 2026-11-28: Raptor section redesigned as "a short film": chapter list synced to the video, story bars, Adventure and Comfort side by side on desktop, bigger price cards. Lead now says "a private Ford Raptor 4×4 for your group". Open (owner): confirm Raptors are private per group, and video rights.
- 2026-11-28: no vehicle model or brand names on the website (Dulan). Raptor/Ranger/Ford wording replaced with "4×4"; the trip page now has one upgrade, "Luxury 4×4" (+USD 520, sample), instead of two model options.
- 2026-11-28: "explore as locals, reveal outstanding experiences" goes in the crew section, not the hero (Dulan). New lead and a new first promise. Open (owner): confirm "We try new places ourselves before we take you there" is true.
- 2026-11-28: fixed the 10 bugs from the real-visitor test (Dulan asked). Sample prices changed so every price uses one rule: per-night car. Open (owner): child price; solo day-trip price (now same as 2); real day plans for Quick Taste, Deep Dive, Full Island; weather by month; email, Safety, Terms and Privacy pages.
- 2026-11-28: fixed the 11 bugs from the retest (Dulan asked). Removed car model words "Prius" and "KDH" from price lines (rule: no model names).
- 2026-11-28: added "Real trips" section (grid with filters, opens as reels) after the Kotiya quiz in both versions (Dulan). Open (owner): real guest photos and videos with written permission; whether to keep the older "From the road" clips in the crew section.
- 2026-11-28: "Plan with Kotiya" decided (Dulan): Kotiya leads under the hero; WhatsApp-style tap chat; 5 questions; Six ways merged in; trip and price with no sign-up; Kotiya remembers progress, appears in Real trips and on trip pages. Full list: mfsl-mockup/kotiya-plan.md.
- 2026-11-28: Kotiya "Help me choose" asks the whole holiday length with flights: 1 week = 5 nights, 10 days = 7, 2 weeks = 10, 3 weeks or more = 14 (Dulan).
- 2026-11-28: long version dropped (Dulan). Work continues on the short version only.
- 2026-11-28: "Plan with Kotiya" built as a temporary copy (fresh-kotiya.html) of the short version, for review. Open (owner): confirm "A real person checks every plan".
- 2026-11-28: Kotiya plan rebuilt in the lime card, one question at a time; Six ways kept; page order unchanged (Dulan).
- 2026-11-28: Kotiya planner page built in the short version: design B with Kotiya speaking like A (Dulan). Old 4-question quiz replaced.
- 2026-11-29: Kotiya animated: idle movement plus a reaction to every planner answer (Dulan).
- 2026-11-29: home Kotiya card reduced to Kotiya, a message and one "Plan with Kotiya" button to the planner page (Dulan).
- 2026-11-29: "Six ways to feel it" replaced by "Who's coming?" (friends, couples, families, slow and easy), Kotiya guiding each to a trip (Dulan's idea, planned by Claude). Open (owner): check the family line "days planned around your kids" and the slow line "slower days".
- 2026-11-29: "Who's coming?" moved after "Pick your length" (Dulan).
- 2026-11-29: crew section: one WhatsApp button with headset Kotiya and a typing bubble, instead of two buttons (Dulan).
- 2026-11-29: crew section wording tightened (Dulan allowed): lead "We're locals who still explore our own island. The best places we find go straight into your trip, so no two of our trips are the same."; ticks shortened; Kotiya "Rather plan with a real person? Tap below and I'll pass you to our crew. They answer on WhatsApp, day and night. No bots." Button "WhatsApp our crew". Heading kept.
- 2026-11-29: crew ticks removed ("We try every new place ourselves first", "The same people from your first message to the airport goodbye", "Based in Elpitiya, between the coast and the tea hills") (Dulan). The owner question about trying new places first no longer applies to the page.
- 2026-11-29: trips section explained by Kotiya as starting points, not fixed plans; heading "Pick a starting trip" (Dulan).
- 2026-11-29: rule: short, simple text, no over-explaining (Dulan). Kotiya lines shortened across the home page.
- 2026-11-29: removed "Shape one with me" link from the trips section (Dulan).
- 2026-11-29: planner first step uses the home page groups; new Slow and easy path for older travellers; Who's coming panel text trimmed (Dulan).
- 2026-11-29: Solo made an equal fifth group; group cards use Kotiya with props instead of photos (Dulan).
- 2026-11-29: new "How do you want to feel?" dream board after Who's coming (Dulan asked; designed by Claude).
- 2026-11-29: "Not sure where to start?" Kotiya card moved below the dream board (Dulan).
- 2026-11-29: Kotiya group scenes made for the five Who's coming groups (Dulan).
- 2026-11-29: ready-trip path made the main path: Ready trips right after the hero, "Book this trip" and "See or change it" on every card (Dulan agreed with Claude's recommendation). Still needed (owner): full day plans for Quick Taste, Deep Dive and The Full Island.
- 2026-11-29: 10 ready packages at launch (Dulan). Plan file: mfsl-mockup/catalogue-plan.md.
- 2026-11-29: catalogue plan decisions 2-7 recorded in mfsl-mockup/catalogue-plan.md (Dulan).
- 2026-11-29: build step 1: Things to do page with 18 sample experiences (replaces Day trips).
- 2026-11-29: activity detail pages planned after research (Book Lanka, Airbnb, GetYourGuide, Tripadvisor, Klook, Expedia): A1-A5 in catalogue-plan.md (Dulan).
- 2026-11-29: activity detail pages built (#do/<id>) for all 18 experiences, sample content.
- 2026-11-29: Things to do page redesign planned after research (T1-T4 in catalogue-plan.md) (Dulan).
- 2026-11-29: Things to do page redesigned (T1-T4).
- 2026-11-29: Things to do: area filter removed, real map with price pins added (Dulan).
- 2026-11-29: future-ready Things to do planned as building blocks (F1-F8 in catalogue-plan.md): crew only, price options, live calendar, crew phone page, area pages, reviews later, My trip basket, visitor blocks first (Dulan).
- 2026-11-29: build step 1: price options and live date grid on activity pages (sample data).
- 2026-11-29: build step 2: My trip basket and one checkout.
- 2026-11-29: build step 3: area pages (South coast, Cultural triangle, Kandy & the hill country).
- 2026-11-29: crew page postponed; customer-facing screens only for now (Dulan).

- 2026-11-29 · Dulan chose "10 ready packages" as the next customer screen. Built: 6 new themed trips, day plans with add-ons for every trip, who-chips on home, an All ready trips page. All plans and prices are samples.
- 2026-11-29 · Built decision 7: Kotiya asks "Anything you'd love to do?" as an optional step 5 of 6, and suggests up to 2 more on the result. Picks go into the trip price. Sample prices.
- 2026-11-29 · Expert audit fixes, no owner input needed (report: expert-audit-report.md, items 3, 8, 11, 14, 15):
  - No "1 left" or "Last one left" on dates; only Open, Full, Not running.
  - "Instant confirmation" became "We confirm within 24 h".
  - WhatsApp hours: 7am–10pm, and 24/7 during the trip (from the support decision already recorded).
  - Train: no promise of reserved seats. "If the train is off, we drive you."
  - Yala closed September to mid-October. The breakfast wording is fixed.
  - The bottom bar shows "Book" on phones under 375 px.
  - The planner counts every screen it shows (e.g. 7 for a couple). "A few quick taps".
  - The Classic day cards show the map stop number.
  - Beach nights are offered once, in the price panel.
  - Tap targets are at least 44 px, and the smallest text is 12.5 px.
  - The footer has no preview links. The menu says "10 ready trips".
- 2026-11-29 · Owner Q1 (answered by Dulan): no SLTDA number yet. Hide the licence line. Show it when it is issued.
- 2026-11-29 · Owner Q2 and Q3 were already decided (reply 7am–10pm, 24/7 on a trip; refund rule). Refund wording is now one sentence on every screen: "Full refund if you cancel 30+ days before, minus payment fees."
- 2026-11-29 · Owner Q4 (answered by Dulan): wrong-season items are only warned, not swapped. The trip page marks them "Not in Jul" (month from the planner); the planner result lists them in one line.
- 2026-11-29 · Owner Q5 (answered by Dulan): rushed days stay as samples. The owner writes the real day plans later. Open risk: the travel expert found sunrise activities on long drive days (Classic, Wildlife & Whales, 4×4, Culture & Temples).
- 2026-11-29 · Owner Q7 (answered by Dulan): "Basket" for things picked before paying (bag icon, "Add to basket"); "My booking" for the booked trip page.
- 2026-11-29 · Owner Q8 (answered by Dulan): the direct-booking extra is a free village cooking lunch in Elpitiya. Shown in the Ready trips facts and in the trip price panel. Same price as other sites.
- 2026-11-29 · Map stop numbers on the day cards of all 9 other trips (stop where the day ends; first day at a stop only). 4×4 day 1 renamed "Kitulgala to Kandy" to match the map.
- 2026-11-29 · Built "Send me this plan" (Dulan; after the Look Lanka comparison and round-3 tests). No sign-up. WhatsApp or email, an optional tick for a crew follow-up (off by default), "Share with my partner" and "Copy link". The link (#p/…) opens the exact plan: trip, people, hotels, beach nights, upgrade, extras. On the trip panel (dark button under Book), the planner result and the basket. Mockup: nothing is really sent.
- 2026-11-29 · Round-3 test fixes (Dulan: "Fix"):
  - The planner picks the trip by who is coming and the feeling, when the length is within 3 nights: honeymoon → Honeymoon; family → Family Adventure; slow and up to 7 nights → Culture & Temples; friends + adventurous → 4×4 Adventure; wild and up to 6 nights → Wildlife & Whales.
  - Otherwise it picks the closest length. The result says "closest match to your N nights".
  - For slow travellers, the result warns about any hard day: "Tell us and we swap it for an easy morning."
  - Kotiya's picks: nothing out of season. Slow travellers see only Easy activities. At most 2 "Kotiya's pick" labels. If nothing fits, a short message replaces the empty step.
  - "Children count as people" shows only when there are children.
  - Who's coming: Families now points to Family Adventure, and Slow and easy to Culture & Temples.
  - My booking: shows the booking just paid (code, items, amount paid). With no booking, it asks for the booking code and the WhatsApp number or email. The sample trip page below is labelled "Example".
  - Checkout says "Day trips: we confirm within 24 h".
- 2026-11-29 · Dulan chose "All 8 + best months": 18 ready trips (see catalogue-plan.md). Samples. Ayurveda and surf need real partners (owner).
- 2026-11-30 · Gaps, decided one by one (answered by Dulan):
  1. Day details: every day card shows drive time and km (from the map's road data; straight-line estimate where no road data) and meals ("Breakfast included", "Dinner on your own tonight", "village lunch"). Every trip has an Included / Not included block. Samples.
  2. Card prices: "From USD X per person" big, "USD Y for 2 · Comfort hotels" small. Trip pages now open with Comfort hotels, so they match the cards.
  3. Hotels: "Where you stay" lists real, well-known hotels as examples ("or similar") for the chosen level. RISK: we have no deals with these hotels. The owner must confirm or replace every name before launch.
  4. Safety: a real #safety page built only from rules already decided (insurance, ~8 h driving, no night mountain driving, backup car, child seats and first aid on request, licensed site guides, safe swimming, written emergency plans, 24/7 help during the trip, travel insurance needed). Linked from the footer and every trip panel.
  5. 3 new trips: Kandy Perahera Festival 6 (Jul–Aug), Stopover: Kandy 2, Grand Island 21. "3 weeks or more" in the planner is now 21 nights → Grand Island.
- 2026-11-30 · Ready trips for European travellers (Dulan, after research + 6 simulated visitors; plan in package-plan.md):
  1. One trip per real travel pattern; "When do you travel?" first. Groups: Winter (Dec–Apr), Summer (May–Sep), By interest, Short.
  2. Merges:
     - Quick Taste + Culture & Temples + Tea Hills → Hills & Train 4
     - South Coast Escape + Beach & Romance → South Coast Beach 4
     - Family Adventure + Family Island → Family Island 12
     - 4×4 Adventure + Surf & Chill → Surf & Adventure 10, with a winter route and a summer route
  3. New or rebuilt trips:
     - Summer Island 12, Summer Family 14, Summer Honeymoon 10
     - Two-Week Island 14 and Three-Week Island 21, as winter routes with the beach in the south or west at the end
     - Winter Sun, Slowly 28
     - Ayurveda Retreat 14 (the treatment partner is for the owner to confirm)
     - Christmas & New Year 12
  4. Month fit on every card: Great / OK / Not ideal, with one reason. Not-ideal trips go last, never hidden.
  5. Site extras:
     - "Pick this if…" on every card; Comfort / Boutique / Luxury switch on the list
     - Solo and Friends in "Make it yours"; solo price
     - 2, 4 or 7 extra beach nights; English or German driver-guide
     - Planner fixes; data fixes
- 2026-11-30 · Gaps after the 12-visitor test (visitor-test-round2.md), answered by Dulan, one by one:
  1. New "Wildlife & Birds" 10 nights, Nov–Apr: Sinharaja, Udawalawe, Yala x2, Bundala, Minneriya/Kaudulla; early starts, photo time. Add a "Wildlife" theme chip. Wildlife & Whales 5 stays as the short one.
  2. New "Culture & Calm" 12 nights: Kandy, Dambulla, the train, 3 Ayurveda days near our village, a calm south beach. Kotiya's Ayurveda tick = add 3 Ayurveda days (not the whole retreat).
  3. "Flying on to the Maldives or India?" switch in Make it yours on every trip: the last coast night becomes a night near the airport, ending "drive to the airport for your flight".
  4. Compare up to 3 trips side by side (tick on cards; table works on phones).
  5. Nights − / + on every ready trip: shorter removes rest or beach days first (never key sights) and shows which day goes; longer adds beach nights (east coast Jun–Sep).
  6. Who's coming = adults + children with ages, carried everywhere. Child price = hotel share + tickets only (existing rule). Rooms shown and changeable. Van shown with seats and luggage.
  7. Mobility question (Kotiya + Make it yours). If yes: Hard days offer an easier choice; the "Slow & easy" chip shows only trips with no Hard days.
  8. Currency switch: USD, EUR, GBP, AUD (sample rates); "Charged in USD" at payment.
  9. Months instead of summer/winter in names:
     - groups: "Dec–Apr round trips", "Jun–Sep trips (east coast)"
     - Summer Family → Family, Jun–Sep
     - Summer Island → East Coast & Culture
     - Summer Honeymoon → Honeymoon, Jun–Sep
     - Winter Sun, Slowly → Four Slow Weeks
     - Holiday notes on month labels: Christmas peak, mid-April New Year
  10. Safety in the main menu and on Solo/Family trip pages; email + "call me back" next to WhatsApp, with "Sri Lanka time"; a "Your driver-guide" box with decided facts only. Female driver option = owner question.
  11. Hotel levels renamed: Simple / Boutique / Luxury.
- 2026-11-30 · Round-2 bug fixes (Dulan: "start with the bugs"):
  - The card's "Book this trip" uses the card's hotel level, people and treatment price.
  - Line items add up exactly: rounding goes into the car line (existing rule).
  - "Send me this plan" shows the true nights (incl. 2/4/7 beach nights), the treatment line, the German guide and the month; "Share this plan"; no UK-only phone example.
  - Choices reset when you open a different trip (beach nights, extras, upgrade).
  - The basket asks before replacing a trip.
  - Every trip: N stay nights + a "Fly home" day with the real drive to the airport. 9 day plans were one night short and are fixed.
  - Beach nights come before the fly-home day, follow the season (east coast Jun–Sep), and have a hotel.
  - Udawalawe hotel added.
  - "Best months" are worked out from the same data as Great / OK / Not ideal.
  - The trip count is the same everywhere.
  - "Slow & easy" shows only trips with no Hard days. "Solo" and "Friends" show all suitable trips.
  - The trip page opens with the chosen group (Solo / Friends / Family).
  - Kotiya: families up to 6 adults + 2 children; no "picked" look on touch; its answers carry to the lists.
  - "Lowest price" sorts by price. Picked chips scroll into view.
  - The leopard photo is only on wildlife trips.
  - Wildlife & Whales day 3 is now an afternoon safari.
- 2026-11-30 · Built the 11 gap decisions (step 2):
  - Hotel levels are Simple / Boutique / Luxury, each with a one-line description.
  - Names use months:
    - East Coast & Culture; Family, Jun–Sep; Honeymoon, Jun–Sep
    - Four Slow Weeks; East Coast Short
    - groups "Dec–Apr round trips" and "Jun–Sep trips · east coast"
    - Surf routes "Nov–Apr · south coast" and "May–Oct · Arugam Bay"
  - Holiday notes on the month labels (Christmas peak, 13–14 April New Year, August Perahera).
  - Currency switch: USD / EUR / GBP / AUD at sample rates, remembered on the device. Payment says "Charged in US dollars".
  - Safety is in the menu. "Call me back" (name, phone, best time) and "Email us" next to WhatsApp. Hours say "Sri Lanka time". A "Your driver-guide" box on every trip, with a safety link for Solo and Family.
  - Who's coming:
    - adults + children with ages, rooms −/+, and the vehicle shown (car / 6-seat van / 10-seat van)
    - children pay hotel share + half-price tickets
    - free child seats for ages 7 and under
    - carried to cards, the plan link, booking and Kotiya
  - Booking asks for email (receipt).
  - Nights −/+ on every trip: shorter removes rest and beach nights first, never treatment days or single-night sights, and says which nights go. Longer adds beach nights. Kotiya sets the trip to the nights asked for when it can.
  - "Flying on to the Maldives or India?" moves the last night to Negombo, same price.
  - "Add 3 Ayurveda days" on any trip (+USD 60 per person per day, sample). Kotiya's Ayurveda tick = this add-on, or Culture & Calm.
  - Mobility:
    - Kotiya asks "Any trouble with walking or stairs?"
    - Make it yours has "Easy walking only"
    - Hard days then show an easier choice (Sigiriya: water gardens and museum, no climb)
  - Compare up to 3 trips: nights, best months, month fit, pick-this-if, route, beach days, hard days, prices.
  - New trips: Wildlife & Birds 10 (Nov–Apr; Sinharaja, Udawalawe, Yala x2, Bundala, elephants) and Culture & Calm 12 (Dambulla, Kandy, train, 3 Ayurveda days, calm beach). New "Wildlife" theme.
  - Owner to confirm: rates, hotel names, Ayurveda partner, bird guide, child ticket price, van sizes.
- 2026-11-30 · Names and options (Dulan, after comparing with Look Lanka and 10 Sri Lankan brands; report srilanka-brands.md):
  - Every trip has a feeling name + a plain line, e.g. "First Love · 7 nights · Sigiriya, Kandy, the Ella train, Yala, Galle". The page title for Google is "First Love: 7-night Sri Lanka tour".
  - All names: First Love, Heart of the Island, Two Weeks in Paradise, The Long Way Round, A Month in the Sun, Sunrise Coast & Ancient Kings, Elephants & Sandcastles, Honeymoon on the Sunrise Coast, A Week on the Sunrise Coast, Honeymoon Bliss, Little Explorers, Heal & Restore, Ride the Waves, Leopards & Whales, Wings & Wild, Gentle Island, Temples Tea & Calm, Christmas by the Indian Ocean, 48 Hours in the Hill Capital, Misty Hills & the Blue Train, Barefoot South Coast, Night of a Thousand Drums, In the Footsteps of Sita, Island to Island.
  - Options on each card: nights (shorter / as planned / longer) and hotels (Simple / Boutique / Luxury). The price changes at once, and the trip page and card booking use the choice.
  - New trip: Island to Island, 7 nights (Sri Lanka highlights, last night by the airport, then the Maldives).
- 2026-11-30 · Favourites row + 14-night lead (Dulan):
  - Home and All trips open with "Our favourites to start with", 5 trips: Two Weeks in Paradise, First Love, Heart of the Island, Little Explorers (Elephants & Sandcastles when Jun–Sep is chosen), Island to Island.
  - The label is "favourites", not "most loved", because we have no booking data yet. Rename it when real bookings show it.
  - UK, German and Dutch visitors (from the browser language: en-GB, de, nl; or ?mkt= for testing) see the 14-night trip first, in the hero price card and the favourites. Others see First Love (7 nights) first. Nothing is stored or tracked.
  - Also fixed: 5 trips kept their old names (an older rule ran after the new one).
- 2026-11-30 · Dulan: the row is named "Most loved" (was "Our favourites to start with"). Note: we have no bookings or reviews yet. The owner should check this claim once real bookings come in.
- 2026-12-01 · Dulan: hotels can be changed directly on the trip page. "Where you stay" shows each stop with its nights and 3 levels (Simple / Boutique / Luxury) and the price difference for that stop. Changes go into the Hotels price line, "Send me this plan" and the plan link. Beach nights and "Flying on" (last night by the airport) are shown as their own stops.
- 2026-12-01 · Dulan: hotels are shown with photos and a Google link. Each hotel card has "Photos & reviews on Google Maps" (opens that hotel on Google Maps). The card photo is a photo of the area, marked "hotel photos coming". The owner must provide real hotel photos (partner media packs); we cannot copy photos from Google or hotel sites (copyright). The partner guesthouse has no Google link.

## 2026-12-01: Trip page, 9 new parts (Dulan: "Yes, build all 9")

Based on `trip-page-research.md`. All built on every trip page.

| # | Part | Notes |
| --- | --- | --- |
| 1 | Photo gallery at the top | Trip photo + up to 4 stop photos. "Most loved" badge on the 5 most loved trips. Labelled "Sample photos". Swipe on phones |
| 2 | Jump tabs | Overview · Days · Hotels · Price · Good to know. Stay under the header while scrolling |
| 3 | Highlights | Up to 5 included moments, from the day plan |
| 4 | "Don't miss" on each day | Tip from the activity data + a small area photo (sample) |
| 5 | Is this trip right for you? | Hard days, longest drive, total km (worked out from the route), who it suits, hard days named, "pick another trip if…" link |
| 6 | Price for each hotel level | Simple / Boutique / Luxury side by side, per person + total; tap to choose |
| 7 | Good to know + 8 questions | Only decided rules: 30% deposit, rest on arrival; full refund 30+ days before minus payment fees; one free date change. General facts: ETA visa, insurance, temples, rain plan, tips, vegetarian food, 0 shop stops |
| 8 | Similar trips | 3 cards: same group, then same theme, then most loved |
| 9 | Download as PDF | Button under "Send me this plan". Print layout hides menus, buttons and the map, opens all details |

**Not decided (owner):** the refund rule for cancelling less than 30 days before is not shown, because it is not set. Real day and hotel photos still needed.

## 2026-12-01: No Maldives packages + search words

- **Dulan: "We don't offer Maldives packages."**
  - "Island to Island" (Sri Lanka + Maldives) is removed from the site. Old links open First Love.
  - "Most loved" now has 4 trips: First Love, Two Weeks in Paradise, Heart of the Island and the family trip (by season). **Open:** add a 5th trip or keep 4? Ask Dulan.
  - Other Maldives words removed: "Flying on to another country?", plus the First Love "Pick this if" line and two short-trip lines.
- **Dulan: "Yes do all"** (from `search-words.md`):
  - Site title: "MadeForSriLanka · Private Sri Lanka tours with a driver-guide", plus a Google description.
  - Trip page title starts with the search words, e.g. "Sri Lanka 2-week itinerary with a private driver · Two Weeks in Paradise".
  - Days are shown next to nights on cards and trip pages ("14 nights · 15 days"). Days = nights + 1.
  - "Your own private driver-guide" in the trip lead, the Included list and the guide box.
  - The price table shows "about USD X per person per day" (the price per person divided by days).
- 2026-12-01 · Dulan: add a 5th "Most loved" trip. Added The Long Way Round (21 nights, Dec–Apr), because Dutch and German visitors search "3 weeks" often. The row: First Love, Two Weeks in Paradise, Heart of the Island, the family trip (by season), The Long Way Round.

## 2026-12-01: Tripadvisor-style improvements (plan: `website/tripadvisor-plan.md`)

- Dulan: build all 4: place pages, a phone details list, a timeline day plan, a photo counter.
- Dulan: the bottom bar shows the price per person (large) and the group total (small).
- Dulan: place pages for the 12 main stops + famous sights. The list of sights is proposed and Dulan will check it.
- Dulan: no ticket prices or opening hours on place pages.
- Dulan: the timeline shows a short line for each day + "See details".
- Dulan: the details list is for phones only. Computers keep the open sections and the jump tabs.
- 2026-12-01 · Dulan: "Start". The 10 famous sights are used as proposed. Built:
  - 22 place pages (`#place/<id>`) and a "Places to visit" list (`#places`), linked from the timeline, hotels, highlights and things to do
  - a timeline day plan, with "See details" for each day
  - a details list with "See all details" on phones
  - key facts under the trip title
  - a photo counter and a full-screen photo viewer
  - a bottom bar showing the price per person + the group total
- Place facts are general and stable: no prices, hours or ratings. The "You pass by" towns come from general road knowledge. All photos are samples.
- 2026-12-01 · Dulan (plan: `website/day-map-plan.md`):
  - Days fold. Day 1 starts open, and the first 3 rows show, then "See N more days".
  - Each day shows numbered stops (start → each place or activity → night) and a meals line.
  - The map is a small preview + "View map", which opens a full-screen map with day tabs, "DAY n" pins and swipe cards.
  - "See details" on a stop opens a pop-up sheet, with a link to the place page.
- 2026-12-01 · Dulan: "Yes" to the plan. Built:
  - folding days (Day 1 open, 3 rows, then "See N more days")
  - numbered stops in each day (start → activities, with ticket included or add-on price → night with the hotel), plus a meals line
  - a map preview + "View map", which opens a full-screen map with day tabs, "DAY n · place" pins and swipe cards
  - a "See details" sheet with a link to the place page
  - Stop times are general (from the place and activity data).
- 2026-12-01 · Dulan: "Price for each hotel level" is merged into "Where you stay". At the top: "All hotels", with Simple / Boutique / Luxury, the price per person and about USD X a day. Single stops can still be changed below, and those changes keep their choice. The jump tabs are now Overview · Days · Hotels & prices · Good to know.

## 2026-12-01: "I'll book my own hotels" (plan: `website/own-hotels-plan.md`)

- Dulan: offer it as a choice on every trip (Hotels: We book them / I'll book my own).
- Dulan: we arrange the driver-guide's room and meals, for a fixed amount per night added to the price. Sample: USD 25 a night; the owner sets the real amount.
- Dulan: we check each visitor hotel. Within about 15 km of the stop there is no change. Further away, we show the extra drive time and cost before payment. Sample: USD 0.50 per km; the owner sets the real rate.
- Dulan: tickets stay included.
- Dulan: visitors give their hotel names in "My booking" up to 14 days before arrival. The deposit can be paid first.
- 2026-12-01 · Dulan: "Yes": built "I'll book my own hotels" as planned. Sample amounts: USD 25 a night for the driver-guide's stay, 15 km free, USD 0.50 a km beyond that; the owner sets the real ones. Distances in My booking are rough, worked out from the town, and the crew confirms each hotel.

## 2026-12-01: Car + driver-guide by the day; our cars and driver-guides (plan: `website/hire-fleet-plan.md`)

- Dulan: build only the parts worth it now: car + driver-guide by the day, and showing our cars and driver-guides. Not now: a map with pins and price per km. Airport transfers later, only as an extra.
- Dulan: price = a day rate per vehicle with km included, plus extra km, plus the driver-guide's stay per night. Sample amounts until the owner sets them.
- Dulan: a 10-hour day, at most about 6 h of driving, no driving after 8 pm except to the airport. An extra-hour fee if it is safe. The planner warns about long days.
- Dulan: expressway tolls are included, as their own line.
- Dulan: the route = a stop for each night from our place list, with day-out days. Drive times and warnings are shown.
- Dulan: visitors book their own hotels (the own-hotels rules). Tickets are optional, added with + on each day.
- Dulan: 1 day is paid in full, with free cancellation until 24 h. 2+ days: 30% deposit and the trip rules. A 30-day maximum is proposed and still open.
- Dulan: a car hire page with no menu change. "Our crew" grows to show driver-guides and cars, with its own section lower on the home page. Menu rows may be added if needed.
- Dulan: cards show real photos and facts, and never a car model name. Driver-guides only with their written OK. Visitors can ask for a driver-guide; it is not guaranteed.
- 2026-12-01 · Dulan: "Yes": built car + driver-guide by the day (`#car-hire`) and the Our crew page (`#crew`: driver-guides + cars) with a home section. The "Our crew" menu links now open the crew page, and the phone menu row reads "Our crew · Driver-guides and cars". The Trips menu list has "Car + driver-guide by the day".
  - Prices on the hire page are not rounded, so the day line is exactly rate × days. Km rates are shown per 100 km (e.g. USD 50 per 100 km).
  - Drive times and km are estimates from our route data. Hill-country legs may take longer; the owner should check the main legs.

## 2026-12-01: Easier for travellers aged 30–65 (plan: `website/easy-plan.md`)

- Dulan: our target is travellers aged 30–65.
- Dulan: text at least 16 px (small notes at least 14 px), and buttons and links at least 44 px tall.
- Dulan: keep Kotiya as it is, but make its button the main one at the top of the home page and All trips.
- Dulan: All trips shows the most loved trips first, then folded groups (3 + "See all"), with simpler cards that have one button. Card options move to the trip page.
- Dulan: keep all 12 home sections, but the most important ones fit in the first 8 screens.
- Dulan: a "Talk to us" pill (WhatsApp, call me back, email, phone) + a "Prefer to talk?" strip on every page. The phone number comes from the owner.
- 2026-12-01 · Dulan: "Yes": built the easier site (`website/easy-plan.md`). Measured on a phone afterwards:
  - text under 14 px: 0 (only the map's © OpenStreetMap credit is smaller)
  - small tap targets: 0 (checkboxes sit in 44 px label rows)
  - All trips: 26 → 13 screens
  - home: the 7 key sections all start within 8 screens (the last ends at 8.3)
  - Also done: the hero button is now "Plan my trip with Kotiya"; Kotiya's box is at the top of All trips, with the other filters folded under "More filters"; trip cards have one button, "See this trip"; the home trips section shows the 5 most loved + "See all"; the "From the road" clips and reviews box moved into "Real trips"; the chat button is now "Talk to us" (WhatsApp, call back, email, phone placeholder), with a "Prefer to talk?" strip above every footer.
  - The phone number is still needed from the owner.

## 2026-12-01: Check of all docs and artifacts (Dulan: "Check all docs and artifacts. Update missing and conflicts info. Move important docs and files to repo")

- Saved the claude.ai Doc "MadeForSriLanka Source of Truth" (2026-11-22) as `research/archive/source-of-truth-2026-11-22.md`.
- Brought the site in line with the owner's rules from that Doc:
  - the cancelling rule under 30 days, and the date-change details
  - book 14 days ahead; quotes hold 7 days
  - "if we cancel: full refund or free date change"
  - we follow the flight and wait free up to 3 hours
  - children: under 2 free, 2–11 half-price tickets, 12+ adult
  - car hire totals rounded up to USD 5 inside the car line
- The phone menu's trip list now uses the current names (it still showed Quick Taste / The Classic / Deep Dive / The Full Island).
- Updated `product-truth.md` (current), `DESIGN.md` (Latest changes) and the notes on the dated plans, and added the "Replaced decisions" list above.
- Open (ask Dulan): one driving limit for all trips (Safety page: about 8 h of driving) or the stricter car-hire rule (about 6 h)? The driver-guide's stay sample (USD 25) is above the owner's cost (about LKR 4,500 a night); the owner sets the price.
- 2026-12-01 · Dulan: one driving rule for **all trips and car hire**: a day is up to 10 hours, with about 6 hours of driving at most; no driving after 8 pm except to the airport. This replaces "about 8 hours of driving a day" from the owner interview (the owner to confirm). The Safety page is updated. Check: every trip day is within about 6 h, except Honeymoon on the Sunrise Coast's last day (Trincomalee → airport, about 6 h 30); how to fix it is the next question.
- 2026-12-01 · Dulan: Honeymoon on the Sunrise Coast keeps its last day (Trincomalee → airport, about 6 h 30) as an **airport exception** to the 6-hour rule. The day now says "Leave early: a long drive to your flight (about 6 h 30)".

## 2026-12-01: Owner confirmation

- **Dulan (owner partner of MadeForSriLanka) confirms every decision recorded in this file.** Each "owner to confirm" or "owner should check" on a *rule* is now confirmed. That includes:
  - car hire from 1 day
  - airport transfers later, only as an extra
  - one driving rule (about 6 h in a 10-hour day)
  - the cancelling and date-change rules
  - the "Most loved" wording
  - Simple / Boutique / Luxury
  - the own-hotels and car hire rules
  - the 15 km hotel distance
- **Still needed: real facts, not decisions.** The site keeps labelled samples until these arrive:
  - the "Talk to us" phone number
  - real prices: car and van day rates, km rates, the driver-guide's stay per night (sample USD 25), hotel rates by season, tickets, activities, the expressway toll table, the extra-hour fee
  - real hotel names and photos; place and day photos; car photos and details; driver-guide profiles with each one's written OK
  - reviews, the SLTDA licence number, the company registration
  - the Ayurveda partner, a bird guide, German-speaking driver-guides
  - the hero video rights, the Kotiya name check, Google Maps terms for the live site
- Note: the owner interview of 2026-11-22 says big decisions (such as prices) need all 3 partners. Dulan records the decisions here as an owner partner.

## 2026-12-01: Start the real website (plan: `app/PLAN.md`)

- Dulan (owner): build the public website first (with booking and a simple admin); the trip builder, driver app and full admin come later.
- Dulan: payment by PayHere + bank transfer, in test mode until the company is registered. PayPal later.
- Dulan: hosting on Vercel + a managed PostgreSQL.
- Dulan: English first, with every page ready for German (`/en`, `/de`).
- Dulan: simple admin pages; every price comes from the database.
- 2026-12-01 · Dulan: "PR + Vercel project". Pull request #1 (step 1) is open into `development`. A Vercel project `madeforsrilanka` (team "dulannadeeja's projects", root folder `app/`, production branch `development`) is linked to the repository. Every push gets a preview link.
- 2026-12-01 · Dulan: "Yes, start step 2". The data model is built on branch `feat/data-model`: 20 tables (`app/src/db/schema.ts`), with all mockup data loaded as labelled samples (30 trips, 7 of them hidden; 22 place pages; 18 things to do; hotels; prices; vehicles; driver-guides). The tests build the database in memory. A hosted database (Neon on Vercel) needs Dulan's OK before it is created.
- 2026-12-01 · Dulan created the Neon database (Vercel Marketplace, free plan). The first build with it logged "setup: tables ready, samples loaded". Note: previews and the live site use the same database for now; give previews their own copy (Neon branches) before real bookings start.
- 2026-12-01 · Dulan: "Yes, start step 3". The price engine (`app/src/lib/pricing/`) matches the mockup on 211 trip cases, 8 car hire cases, distances and things to do (277 tests). One data fix: a road has one length both ways (the mockup had Yala → Mirissa 141 km but Mirissa → Yala 139 km); 141 km is used, and no price changes.
- 2026-12-01 · Dulan: "Yes" to step 4. Building blocks are built (`app/src/components/`, shown at `/components`). The map library is upgraded to maplibre-gl 6.20: 5.x, which the mockup still uses, has a critical security advisory. The phone menu follows the locked rule: "Plan my trip" leaves the bar while the menu is open.
- 2026-12-02 · Dulan: emails by **Resend**, "build the emails now" (step 6 part 3). Three emails: the booking (code, price, how to pay, the My booking link), the card receipt (once per payment), and "Send me this plan" by email. They start when Dulan adds `RESEND_API_KEY` in Vercel and verifies madeforsrilanka.com in Resend. Sending a plan by WhatsApp waits for the WhatsApp Business API (still to research); for now "Share this plan" opens the phone's share menu, which includes WhatsApp. Claude's choice, can change: at most 3 plans to one email address a day, and 10 an hour from one place, so the form can't flood an inbox.
- 2026-12-02 · Dulan (for the owner): "Sell at the sample prices". Every price now on the site (price settings, cars by the day, things to do) is the real price. The word "sample" is gone from prices on the site and in emails. Hotel names, photos, driver-guide names, day plans, bank details and the booking terms stay samples until the real ones come. This was step 1 of 6 to start taking payments (Dulan: "I need to launch payment now. Go one by one").
- 2026-12-02 · Dulan: booking terms, "I draft, owner reads" (step 3 of 6). Claude wrote `/terms` from the rules already decided in this file (deposit, cancelling, refunds, date change, hotels, changes during the trip, price rises, insurance, your details). Nothing new was added. Version 2026-12-02 is saved with each booking. The owner reads it and says OK before booking opens; a lawyer can check it later. The company name and number are added after registration.
- 2026-12-02 · Dulan (owner): "Confirmed". The booking terms at `/terms` (version 2026-12-02) are approved. Step 3 of 6 is done. A lawyer can still check them later.
- 2026-12-02 · Dulan: "Make real website exactly same as our design artifact." Claude compares each page of the live site with the mockup (`website/fresh-short.html`) at phone and computer widths and fixes every difference, one page per pull request, home page first. Where the mockup breaks a rule, the rule wins: buttons stay at least 44 px tall (the mockup has a few at 38–40 px), and prices are not labelled "sample" (the owner made them real today).
- 2026-12-03 · Dulan: "Continue" (Privacy page first, Claude's recommendation). Claude drafted `/privacy` from the rules already decided here (collect only what's needed, no passport copies, delete on request, drivers see only name/flight/phone, 2-year deletion, 12 months for unbooked plans, marketing only with a separate yes) and what the site does today (card numbers only at PayHere; Vercel, Neon, PayHere and Resend run the site; saved hearts, Kotiya answers and a driver-guide wish stay in the browser; no advertising or tracking cookies). The owner reads it before launch. When analytics or the Meta pixel are added, the cookie banner and this page change together.
- 2026-12-03 · Dulan (owner): "Ok". The Privacy page at `/privacy` (version 2026-12-03) is approved. A lawyer can still check it later.
- 2026-12-03 · Dulan: next build after the Privacy page is the dates row and phone price bar on thing pages (Claude's recommendation). Days outside the months an activity runs are greyed out. No "seats left" or "Full" labels: the mockup's numbers are samples and there is no real availability yet; the crew confirms each booking within 24 h.
- 2026-12-03 · Dulan: homestay page skipped for now (the mockup has no design for it, only a footer placeholder).
- 2026-12-03 · Dulan: in-trip page, first version "Today + all days" (Claude's recommendation). A "Your trip" page opens from My booking (round trips): before the trip, the days to go; during it, "Day X of N", today's place and plan, then all days; after it, a thank-you. "Change my plan" opens WhatsApp; "Help and what if" opens the Safety page. No Visited ticks, place counter, map or driver name until the driver app exists. Day plans stay samples.
- 2026-12-03 · Dulan: build "Add to basket" in 3 steps (Claude's plan). Step 1: the basket (bag in the header, "Add to basket" on thing and trip pages, a basket page with a summary). Prices are worked out again on the server. Step 2: one checkout, one booking, one payment: pay now = 30% deposit on the round trip and the extras on its days, plus day trips in full; the rest on arrival. Step 3: "Replace this trip?", "Make it a day trip", the phone checkout bar.
- 2026-12-03 · Dulan: "Keep languages to later, but ready all strings to conversion". German pages wait until after launch (this replaces "English + German together" at launch). All page text moves into one text file, `app/messages/en.json` (next-intl), so German is a copy of that file later. Moved in parts, one PR each. Trip names and day text in the database are translated later, in the database.
- 2026-12-03 · Dulan: "Keep seo friendly and easy to understand names". Each trip now shows a plain, search-friendly name first and the feeling name on the line under it (this replaces "feeling name first"). Plain names count days and weeks, not nights, because people search "10 days" and "2 weeks"; cards still say "7 nights · 8 days". The 23 names were drafted by the seo-specialist from Google suggestions (no measured search numbers yet, Ahrefs not connected) and approved as they are, with one change: "1-Week Sri Lanka Tour with Driver-Guide" (First Love), so its Google title fits in 60 characters. Google page title = plain name + " | MadeForSriLanka". The list is in `app/src/db/seed/plain-names.json`. German and Dutch names come later.
- 2026-12-04 · Dulan: a saved booking's words "change with the viewer" (not Claude's recommendation, which was to keep the guest's language). A booking saves codes and numbers, not sentences: the title, summary and price lines are built from them each time My booking, an email or the pay page shows them, in the viewer's language. Amounts stay as saved; they are never priced again. Bookings saved before this change keep their English words. Trip and thing names stay as saved until names are translated in the database.
- 2026-12-04 · Dulan: hero ticks say "you decide your trip", in an attractive tone (Set B, chosen from three sets Claude proposed): "Your pace, your places, your hotels" · "Watch the price as you plan" · "Change your mind on the road". They replace "No commission stops" · "Same driver-guide all trip" · "Change the plan as you go". The promises themselves stay (product-truth.md); the no-commission promise is still shown in the "0 shop stops" section ("0 shop stops. Not one, ever."), and "Same driver-guide all trip" in the Ready trips perks.
- 2026-12-04 · Dulan: new hero lead line (option A of three Claude proposed): "Just your group and your own driver-guide, planned with our small local crew from the south coast. You shape the trip. We take care of the rest.". It replaces "Private trips with your own driver-guide, planned by our local crew, not a call centre. Every price shown before you book." The price promise now sits in the hero tick "Watch the price as you plan". This also drops "not a call centre" from the hero (it replaces the 2026-11-27 rule to keep it there).
- 2026-12-04 · Dulan: "too much text in hero section". Short lead + ticks (Claude's recommendation): the lead becomes "Your group, your own driver-guide, our local crew." (replaces the longer line of earlier today), the 3 ticks stay, and "Book only when you love it" is removed from the hero.
- 2026-12-04 · Dulan: hero ideas 1 (small chips) and 2 (video first) not wanted; keep the current hero. Small fixes only: the day-trips line is shorter, "In Sri Lanka now? Day trips", underlined, with no arrow.
- 2026-12-04 · Dulan: Ready trips section on the home page, chosen on a preview. Trip cards are shorter: both names stay (plain name, then "feeling name · plain line"; Dulan: "I need both names"), "Pick this if" and the best season stay; the repeated "N nights · N days", "Starts with" and the "without hotels" price are removed from the card (all stay on the trip page). The points under the title become "Car, hotels and tickets included" · "Same driver-guide all trip" · "Pay 30% now, the rest on arrival" (Claude's recommendation), each with a lime tick (style A of three); "Book here: free village cooking lunch", "Airport pickup" and "Move dates once, free" leave this line (the lunch stays in the trip price panel). More space between the parts of the section. Swipe rows on phones keep the same 16 px left gap as other sections.
- 2026-12-04 · Dulan: "Fix compare overflow" (phone screenshots). Compare trips fits a phone: each row shows its label on its own line, then one column per trip, so 2 or 3 trips fit without sideways scrolling ("Swipe sideways on a phone" is removed). The compare bar's lime button can wrap to two lines, so it and "Clear" stay inside the dark bar.
- 2026-12-04 · Dulan: trip cards open the trip page on a tap anywhere on the card (Claude's recommendation; the mockup already did this). "+ Compare" stays a separate tap, and "See this trip" stays. Home page, All trips and Similar trips.
- 2026-12-04 · Dulan: no "See this trip" button on trip cards ("TripAdvisor and GetYourGuide no button"; it replaces the earlier line today that kept it). The whole card opens the trip; the price is the last line of the card.
- 2026-12-04 · Dulan: the line under "Most loved" no longer names first-time visitors and says the trip can be changed: "Five ready trips to start from. Change any stop, day or hotel as you wish." (option A of three Claude proposed). It replaces "Five trips most first-time visitors look for. Change any of them."
- 2026-12-04 · Dulan: "Who's coming?" and "How do you want to feel?" become one section, "Plan your kind of trip" (all four choices were Claude's recommendations): 2 steps + Kotiya's pick; after Ready trips (the old feelings section near the end is removed); 6 feelings on screen, the same as the planner; title "Plan your kind of trip", line "Two quick taps. Kotiya shows a trip that fits." Claude chose, to keep moving, for Dulan to check on the preview: Kotiya's pick comes from the group only; feelings are optional (the button works after step 1). Dropped: the three moments, the saved hearts and the "Not sure where to start?" card. This replaces the 2026-11-29 lines for these two sections.
- 2026-12-04 · Dulan: the 6 feelings become 6 "what calls you" tiles, from what visitors search for (Claude's recommendation; Dulan asked whether the feelings fit most travellers): Wildlife, Beaches, Temples and kings, Tea hills, Adventure, Local life, each with a short line. They replace Wild, Calm, Romantic, Social, Adventurous, Real local (the owner interview's "6 vibes", 2026-11-22) on the home page and in the planner; the step is now "What calls you?". Planner rules: a couple who picks Beaches, 5 nights or less, gets Beach Romance (was Romantic); friends who pick Adventure or Beaches get Surf & Chill (was Adventurous only). Ayurveda stays a tick box (not a 7th tile). Old saved answers move over: Calm → Tea hills, Romantic and Social → Beaches. Later, as its own step: the Things to do filter.
- 2026-12-04 · Dulan: "Do now that": the Things to do filter uses the same 6 "what calls you" tiles (Wildlife, Beaches, Temples and kings, Tea hills, Adventure, Local life), titled "What calls you". It replaces Wild, Calm, Romantic, Adventure, Beach, History, Local. Each tile finds things by their tags (Tea hills = the calm things; Galle Fort shows under Temples and kings).
- 2026-12-04 · Dulan: on the home page, Kotiya's pick changes with the first "what calls you" tile too, not only with the group (Dulan noticed it did not; Claude's table, chosen by Dulan). This replaces "the pick comes from the group only" from earlier today. Friends, Couples, Solo: Wildlife → Leopards & Whales; Beaches → Ride the Waves (couples: Barefoot South Coast); Temples and kings → Temples, Tea & Calm; Tea hills → Misty Hills & the Blue Train; Adventure → Ride the Waves. Slow and easy: Wildlife → Wings & Wild; Beaches → Heal & Restore; Temples and kings, Tea hills → Temples, Tea & Calm; Adventure → Gentle Island. Families always keep Little Explorers. Local life keeps the group's trip. Four trips in Claude's first table were hidden (retired) trips; Dulan chose the live replacements above.
- 2026-12-04 · Dulan: in the planner's "Anything you'd love to do?" list, each price says who it is for: "+USD 135 for 4 · 3 h" (Claude's recommendation; Dulan asked whether it was per person). The price was always for the whole group (2 people included, then a set amount per extra person, up to 8).
- 2026-12-04 · Dulan: "use these prices and build the remove tick". On the trip page, each included activity with a ticket price has a "Remove" button; the trip price drops by its cost for this group, and "Put back" undoes it (trip page only, not the planner; Dulan). The tickets line keeps today's flat amount (USD 110 per adult, ages 2–11 half) and takes off the removed activities' cost, never below 0. One activity's cost = adult price × adults and guests 12+, child price × ages 6–11, under 6 free, plus its per-group cost (jeep, boat or site guide). Prices are SAMPLES, Claude's researched estimates (USD, our cost, LKR 300 = USD 1), until Dulan checks them: Temple of the Tooth 10/5 + guide 10 · train 6/3 · Galle Fort 0/0 + guide 15 · tea factory 3/0 · Yala 42/20 + jeep 55 · Sigiriya 35/20 + guide 15 · Dambulla 10/5 + guide 10 · Minneriya 35/18 + jeep 55 · cooking 25/12 · Polonnaruwa 27/14 + guide 15 · Udawalawe 45/18 + jeep 65 · whales 60/30 · snorkel 25/15 · Homestay 25/12. The waterfalls 4×4 and Little Adam's Peak cost nothing extra, so they have no Remove button. Open for the owner: (1) take off the full cost, or keep a small part (full for now); (2) can a guest remove only the site guide (not offered for now); (3) the waterfalls 4×4 day and the homestay: what do they cost us.
- 2026-12-04 · Dulan: a guest could remove every activity at a stop and still sleep there for no reason ("then why we go to that area?"). No "Skip this stop" button: Dulan first chose it, then dropped it, because guests don't know how to plan a route; our crew changes routes. Instead the main reason for a stop is locked (Claude's recommendation, chosen by Dulan): Yala, Udawalawe and Minneriya safaris, Sigiriya rock and Polonnaruwa have no Remove button. The Temple of the Tooth, the train, the Galle Fort guide, the tea factory, Dambulla, cooking, whales, snorkel and the homestay can be removed: Kandy, Ella, Galle, Nuwara Eliya, Elpitiya and Mirissa are still worth the night without them. This replaces "each included activity with a ticket price has a Remove button" from earlier today.
- 2026-12-04 · Dulan, on the Remove button's open items: (1) a removed activity takes off its full ticket cost for the group (Claude's recommendation). (2) The site guide can't be removed on its own: ticket and guide go together (Claude's recommendation). (3) The waterfalls 4×4 day and the homestay: "ask the owner later". Until then the waterfalls have no Remove button and the homestay keeps the sample price; still Open for the owner: what each costs us, and whether the homestay replaces that night's hotel or is extra. (4) Tickets stay one fixed amount per trip (USD 110 per adult, ages 2–11 half) for now. Dulan first chose to add up each trip's own tickets, then, after seeing the change per trip (e.g. Beach Romance 220 → 15, Family Island 220 → 442 for 2, on sample prices at our cost with no margin), chose to wait (Claude's recommendation). Open for the owner: confirm the real ticket prices, then decide fixed amount or added up, and any margin on tickets.
- 2026-12-04 · Dulan: "Trips, tickets prices, things to do, itineraries days, pay rates for guides, pay rate for vehicles all should be connected. Admins should be able to change these building blocks while business runs. All calculations and pricing should be accurate after any change." Dulan's answers (all Claude's recommendations): (1) **Cost + margin**: admins enter what we pay (guide pay per day, the guide's room and meals per night, vehicle rates, hotels, tickets, things to do); the selling price = cost + margin, so a changed pay rate updates every price. (2) **One margin per kind of cost**: guide and vehicle, hotels, tickets, things to do, extras. (3) **Vehicles: a day rate + a rate per km** per vehicle type (car, van, large van, 4×4), using each trip's road km. (4) **Quotes hold 7 days**: a plan sent by "Send me this plan" or quoted by our crew keeps its price for 7 days; a guest whose price changed while booking sees "The price changed from X to Y". (5) **Owner + staff**: the owner changes everything; staff change trips, days, places, things to do, hotels, photos and bookings, but not margins, pay rates or costs; every change is logged (who, when, old → new). (6) **Preview, then publish**: the admin shows how a change moves every trip price before it goes live. (7) **Switch on the owner's numbers**: built with labelled sample costs and margins; the live site keeps today's prices until the owner gives the real pay rates and margins and checks the preview. Saved bookings always keep their agreed price. Open for the owner: guide pay per day, vehicle day and km rates, hotel costs per level, real ticket prices, the margin for each kind.
- 2026-12-04 · Dulan: "We don't need to build admin dashboards for now, ready users facing website to do so in future." No admin pages now (steps 7.2, 7.4 and 7.5's preview are later). Now: every building block and the cost + margin price engine live in the database, ready for an admin later; pages refresh as soon as data changes; sent plans keep their price for 7 days; each booking saves its cost. Test sites get their own database copy (a Vercel setting Dulan turns on). First step: 7.3, the price engine (Claude's recommendation).
- 2026-12-04 · Dulan, details of the cost + margin engine: (1) the driver-guide and the vehicle are paid for nights + 1 days (airport pickup day to drop-off day; Claude's recommendation). (2) Local driving is counted per activity: km from the stop's hotel to each activity and back (Dulan chose this over a fixed km per day). (3) Distances come from Google Maps (Dulan chose it over OpenStreetMap): road km between stops and from each stop to its activities, saved and looked up again within 30 days (Google's terms); until a distance is saved, the site's own estimate from map points is used. Needs a Google key with billing. (4) A safety margin of extra km per trip, as a % of the trip's km (sample 10%; Claude's recommendation). (5) Car hire uses the same engine and rates (Claude's recommendation).
- 2026-12-05 · Dulan, quotes hold 7 days (step 7.6): a guest whose sent plan is still within its 7 days pays **the held price, even if today's price is lower** (Dulan chose this over Claude's recommendation "the lower price"). How it works (Claude's design): (1) "Send me this plan" saves the plan with its price lines and total; the email's Book link carries the saved quote's code and says until when the price holds. (2) Booking that exact plan within 7 days uses the saved price; a changed plan is a new plan at today's price. (3) After 7 days Book uses today's price and, when it differs, shows "The price changed from X to Y". (4) If the price changes between opening Book and pressing Book, the booking stops and shows "The price changed from X to Y"; pressing Book again books at the new price. (5) The 7 days is a setting (`quote.hold_days`), ready for an admin later; quotes made by our crew will use the same saved quotes. Saved bookings always keep their agreed price.
- 2026-12-05 · Dulan: on Things to do the map moves lower, under "Kotiya's picks" (option B of three Claude proposed; Claude recommended a map picture with an "Open the map" button). Reason: building the live map at the top froze a slow phone for about 2 seconds. The map now loads only when the visitor scrolls near it, so visitors see the first cards first. The heading, note and counts ("Everything on one map") move with it.
- 2026-12-05 · Dulan: home "Plan your kind of trip" goes **feel first**, to catch dreamers by the feeling they want (Claude's recommendation, from Mobbin research: photo tiles with feeling words lead, the group comes second). Step 1 "What calls you?" (Pick 1 or 2): the same 6 tiles, now bigger (2 across on phones, 3 across on computers), each with a dream line from the 2026-11-29 dream board over the plain name: Wildlife "Spot a leopard at sunrise", Beaches "Meet a blue whale at dawn", Temples and kings "Climb the palace on a rock", Tea hills "Wake up above the clouds", Adventure "Find hidden waterfalls", Local life "Cook rice and curry with a family". Step 2 "Who's coming?" (Optional): 5 small chips with Kotiya's group pictures; tap again to clear. Line "Tap what calls you. Kotiya shows a trip that fits." Claude chose, to keep moving, for Dulan to check on the preview: Kotiya's pick shows as soon as one tile is tapped; with no group yet it uses the Couples picks (Local life → The Classic). This replaces the step order, sizes and line of the 2026-12-04 line.
- 2026-12-05 · Dulan: home "Plan your kind of trip" gets a **trip match engine** and shows **3 trips** (Claude's recommendation; the fixed pick table of 2026-12-04 picked from the first tile only, ignored the season and gave 11 of 23 trips). Reason: real value for dreamers, and later the same answer as the planner. Added a third optional step **"When?"** with 5 season chips: Dec–Mar, Apr–May, Jun–Sep, Oct–Nov, Not sure yet (Claude's recommendation); the planner opens on the chip's first month. How it works (Claude's design, for Dulan to check on the preview): every listed trip gets a score from its own days. Feeling fit: each thing to do on the trip with a matching tag scores 2 (included) or 1 (add-on); for Beaches, each night at a beach stop scores 1 more; up to 6 points is a full fit; the first tile counts 1, the second 0.6. Group: a trip not for that group scores half, and Families see only family trips. Season: a great month 1, an OK month 0.7, a bad month is left out; with no season, trips that run only in 1–2 months (Perahera, Christmas) score 0.6. Shorter than 5 nights 0.8, longer than 16 nights 0.85; Kotiya's favourite 1.05. Shown: the best fit, a shorter and a longer trip (each at least half as good a fit), each with 2 "why it fits" lines from its days (one per tile) and the season note when the month is only OK. The planner uses the same engine next (step 2 of this change).
- 2026-12-05 · Dulan: research about 100 things to do in Sri Lanka, so trips match the "what calls you" feelings better. His choices (all four were Claude's recommendations except photos): photos are **links for reference only**, not for the website; prices are **the foreigner entry ticket + the usual tour price** (low, typical, high), from pages opened, in USD at one dated rate; **the whole island, our route stops first**; the result is **a research file the owner checks** (`research/things-to-do/`, 102 things to do). Nothing on the website changes; adding the chosen ones to the site and trips is a later step.
- 2026-12-05 · Dulan: **all 84 new things to do from the research go on the website** (102 in the research; 18 were already on the site). This includes the 21 with an ethics flag and the 3 that differ from older lines (elephant ride, Pinnawala, gem mining); Dulan asked not to change the older rules. His other choices (Claude's recommendations unless noted): (1) **Prices are samples** (`is_sample`) for the owner to replace: price for 2 = the research's typical per-person tour price × 2, each extra person = that price, rounded up to USD 5; an unclear unit counts as per person. The 30 with no tour price get, by Dulan's choice "a reasonable price": the middle typical price of the other things in the same tile, plus the entry ticket when known, also sample and noted "estimated". Entry tickets come from the research (samples). (2) **Photos are downloaded** (Dulan's choice, replacing "links for reference only" of the line above): 4 per thing, photo 1 is the main photo; only free-licence Wikimedia Commons photos (CC0, public domain, CC BY, CC BY-SA), each with its author and licence shown as a credit; our own photos replace them later. (3) **Off-route things are day trips** with pickup from their town, and 2 new areas: "Colombo and the west coast" and "Jaffna and the north". They are not added to any round trip. (4) **Page text** = research facts + our standard day-trip parts (private driver-guide, hotel pickup, the ticket when priced in); no made-up timelines ("Your driver-guide plans the times with you"); sample. (5) **Full safety set, so a later dashboard can't break trips**: a live/hidden switch; "delete" hides a thing that any trip, place, booking or held quote uses and deletes only an unused one; a thing's id (its web address) never changes, only its name; the database refuses a trip day or place that points to a missing thing; a hidden thing still shows on the trips and bookings that use it, and a held quote keeps its price.
- 2026-12-05 · Dulan: a third new area, **"The east coast"** (Trincomalee to Arugam Bay), for the 12 new east coast things (Claude's recommendation).
- 2026-12-05 · Dulan ("done the work quick"): the 84 things go on the site **without photos for now**; the Commons photo download is a later step. The thing page already shows real photos with credits once they are added.
- 2026-12-05 · Dulan: **Kotiya's picks on Things to do** use the match engine's rules and show **5** (they were the first 3 day trips, the same for everyone). Rules (Claude's design): a thing that doesn't run in the month is left out; families get no Hard or not-for-kids things, slow travellers Easy only; the first feeling counts 1, the second 0.6; a thing with a photo and a day trip come first; at most 2 from one region, and with no feeling one per kind first. Inputs: what the visitor told Kotiya (feeling, month, group), kept only in this browser; else this month. **Visible memory** (Dulan's choice, Claude's recommendation, after Dulan said visitors must know what is remembered): a line under the picks always says what they are based on ("Picked for you: Wildlife · December · Family."), with "Change" (feeling, month and group chips right there) and "Forget" (clears the saved answers). Nothing leaves the browser.
- 2026-12-05 · Dulan: the 84 new things get **example photos** from Wikimedia Commons (free licence, each credited; credits in `research/things-to-do/photo-credits.json`). Up to 4 each, shrunk to 900 px. Photos that showed the wrong thing were left out, so 10 things have no photo yet and 13 have fewer than 4. Our own photos replace them later.
- 2026-12-05 · Dulan: Kotiya's picks get a new look, from research of real sites (Vrbo, Tripadvisor, Amazon; Dulan chose Claude's recommendation "chip bar + sheet"; he disliked the line under the cards and the inline panel). Above the cards, one bar: "For you:" + the saved choices as chips + "Change" ("For December:" + "Choose" with nothing saved); "Clear" next to it. The bar opens a sheet with 3 questions ("What do you like? Pick up to 2", "When are you coming?", "Who is coming?"), "Clear all" and "Show my 5 picks", and the note "Saved only on this device". This replaces the line and panel of the line above.
- 2026-12-05 · Dulan: the first 18 things to do lose their AI-made placeholder photos and get **example photos** from Wikimedia Commons the same way as the 84 new ones (free licence, credited; `research/things-to-do/photo-credits-first-18.json`). Wrong photos were left out after a check. Cooking class, village homestay and river tubing found no matching photo, so they keep their placeholder for now. Only the things-to-do photos change; trip, area and place photos stay as they are.
- 2026-12-05 · Dulan: **Kotiya's picks show the most popular things that match** (both Claude's recommendations). Popularity = 3 researched signals, each 0–100: how many of 9 travel-guide top lists name it (Rough Guides, Time Out, Wanderlust, Kuoni, Hostelworld, Yahoo Life UK, The Planet D, Trip.com, Wikivoyage; Lonely Planet and Culture Trip blocked us), 12-month English Wikipedia views of its own article (log scale; town or wrong articles not used), and the review count on Tripadvisor or Google (via Wanderlog; log scale). Score = the average of the signals found, with sources in `research/things-to-do/popularity.json`. Ranking: leave out things not fitting the month or group; then the first-feeling matches, most popular first; then the second feeling; then the most popular of the rest; at most 2 from one region. This replaces the scoring rules (0.6, photo, day trip, one per kind) of the picks line above. The score is never shown to visitors (no ratings claims).
- 2026-12-05 · Dulan: Kotiya's picks with **2 interests show both** (Claude's recommendation "both first, then mix"): first the things matching both interests, most popular first; then turns between the first and second interest, most popular each time; then the most popular of the rest. Month, group and the 2-per-region rule stay. This replaces "then the second feeling" in the line above.
- 2026-12-05 · Dulan: **months of the 84 researched things**: a thing is left out of a month only when it really can't run then (both Claude's recommendation). 11 have a closed season from the research: hot-air balloon, Adam's Peak (pilgrim season), Delft boat, Esala Perahera (Jul–Aug), Vesak, Arugam Bay and Weligama surf, Pigeon Island, Nilaveli beach, Kalpitiya dolphins (rough sea), Vankalai flamingos. The other 47 with best months run all year (before, their best months left them out of Kotiya's picks and blocked booking dates, e.g. Ella Rock in December); in their best months Kotiya's picks move them up a little (+10 popularity). Kept in `experiences.peak_months`.
- 2026-12-05 · Dulan: Kotiya's picks put **the main interest first** (Claude's recommendation): a thing's first tag is its main interest; things whose main interest was picked come before things that only have it as an extra tag (e.g. Polonnaruwa ruins are tagged Adventure only as an extra). Also fixed (Claude, a bug): the 2-per-region limit no longer lets a non-matching thing in before a match.
- 2026-12-05 · Dulan: Kotiya's picks have **no region limit** (Dulan chose this over Claude's "variety only on a tie"): the most popular matches, even all 5 from one region (Beach in December = the south coast). This replaces "at most 2 from one region" above. Main tags fixed (Claude, from "fix issues"): whale watching is Wildlife first, Galle Fort History first (mockup, seed and migration 0020).
- 2026-12-05 · Dulan: recommendations tested hard against the real market (`research/things-to-do/market-benchmark.json`: ~30 guide and tour-seller pages; stress test of every interest, month and group). Dulan decided each change one by one (Claude recommended):
  - **Monsoon** (Kotiya's picks): beach and sea things on the south and west coast are not picked May–Sep, on the east coast Nov–Mar, unless those are their best months (e.g. Kalpitiya kitesurfing). Their pages and booking still work.
  - **2 "only now" slots**: with a month, up to 2 of the 5 picks are the most popular matching things that run only 6 months or less and run then (whales Nov–Apr, the elephant gathering Jul–Oct, Arugam surf, the Perahera).
  - **Families**: whale watching (3–6 h on open sea) is picked for families only after other matches (Dulan chose "lower down", not "never").
  - **Popularity 4th signal**: how many of 21 market lists (best by month, interest and group) name a thing. The Kandy–Ella train, Trincomalee whales and Horton Plains move up. Bug fix (Claude): Little Adam's Peak ("adams") had no score.
  - **Trip match**: with a season, coast nights count as beach only in that coast's season (east Apr–Sep, south and west Oct–Apr). Surf & Chill is now great Nov–Apr and OK May–Oct ("From May to September we surf at Arugam Bay instead"), no longer great all year.
  - Not changed (Dulan): things without a real photo are still picked; Pinnawala and the elephant ride stay as they are.
  - Results: agreement with the market by interest 25 → 27 of 30, by month 30 → 43 of 60 (part of this is because the market lists are now a popularity signal); beach picks on a monsoon coast 961 → 0 (76 left are kitesurfing in its windy season); beach + Jun–Sep trips on the south coast 20 → 1.
- 2026-12-05 · Dulan: **researched things go onto trip days as add-ons** (both Claude's recommendations; gap research in `research/gaps/`). Rules: stay days only (no arrival or travel days); up to 3 add-ons a day counting the day's own (2 a night on a multi-night stop, at most 6); each thing once per trip; most popular first; only things that run in the trip's great months and not on a monsoon coast then. 320 add-ons on 117 days, 49 things (`seed/trip-addons.json`, migration 0022). Things in towns no trip stays in (Colombo, Jaffna, Bentota, Negombo, Kalpitiya, Kitulgala, Arugam Bay) are not placed.
- 2026-12-05 · Dulan: **"On your trip" price** for these add-ons, because our driver-guide is already with the guest: a thing that needs an outside operator (boat, jeep, lesson, spa, class) = the researched per-person tour price (+ the park ticket where the listing leaves it out); otherwise the entry ticket; free walks and views = 0, shown "Free with your guide". Price for 2 = 2 × per person, extra person = per person, rounded up to USD 5, samples. Kept as a second option (`experience_options.on_trip`); day trips never show or sell it. 3 operator things with no researched price (Wilpattu, Lahugala, Esala Perahera) keep their day-trip price. Found: the day-trip prices of Bundala, Kaudulla and Wasgamuwa leave out the park ticket, so they are lower than their trip price (to check).
- 2026-12-05 · Claude (from Dulan's coast-season rule): in the trip match a beach thing on a day also counts only in that coast's season, like coast nights.
- 2026-12-05 · Dulan: **trip match rewards focus** (Claude's recommendation). New measure: the share of a trip's days that have something fitting a tapped tile (beach: a coast day in season). Score × (0.6 + 0.4 × focus); with no tile tapped, focus does not count. Why: interest points stop at 6, and with add-ons many trips reached 6, so The Classic (Kotiya's pick) won the ties. Test over 1,110 asks: The Classic best 303 → 206; what is left is mostly mixed asks (history + tea, wildlife + local life), where a mixed trip fits.
- 2026-12-05 · Dulan: **park day-trip prices include the jeep** (Claude's recommendation). Kaudulla, Bundala and Wasgamuwa were priced from a jeep-only listing, below the park tickets. Price for 2 = jeep + 2 park tickets + USD 10 service charge, with 18% VAT, rounded up to USD 5: Kaudulla 40 → 95, Bundala 30 → 85, Wasgamuwa 55 → 125 (same price on a trip). Jeep numbers: Kaudulla LKR 6,000–10,000 (middle), Bundala USD 40–45 (2022), Wasgamuwa USD 26 per person; sources in `research/things-to-do/things-to-do.json`. Samples until the owner confirms. Migration 0023.
- 2026-12-05 · Dulan: **things in towns where no trip stays**: keep them as day trips, and also allow a thing of 2 hours or less on a travel day whose drive starts, ends or passes through its town (at most 1 per travel day).
- 2026-12-05 · Dulan: **draft 3 new trips, hidden until the owner checks them**: Wilpattu and the ancient north-west; east coast family summer (Pasikudah, Gal Oya); a family trip that is great in October–November. Jaffna: not now.
- 2026-12-05 · Dulan: the travel-day rule placed 0 things (only arrival and departure drives pass Colombo, Bentota or Hikkaduwa), so **make new trips that use those routes**. Drafted: The Slow Coast Road (Colombo 3, Bentota 3, Hikkaduwa 2, Negombo 2), which puts all 15 west and south coast things on a trip. All 4 drafts (`research/gaps/draft-trips.json`) are Proposed; they go on the site only after the owner checks them.
- 2026-12-06 · Dulan, fixes to the draft trips (`research/gaps/draft-trips.json`):
  - The Oct–Nov family trip stays **"great"** in October–November, although weather sources disagree (Kandy and the hills often get afternoon showers).
  - Its name is **Little Trackers** ("Oct–Nov · families, easy days"), not "Puddles & Elephants".
  - The Slow Coast Road: **Colombo 2 nights, Bentota 4**, Hikkaduwa 2, Negombo 2. Cycling and the coast train stay day trips.
  - Drive times: where sources disagree, **plan with the longer time**, and mark each new leg "check with our driver". Airport–Wilpattu 5 h 17, Ella–Udawalawe 3 h 29, Gal Oya–Ella 3 h 37.
- 2026-12-06 · Dulan: the Kosgoda turtle stop on The Slow Coast Road stays in the draft **only if the owner names a hatchery he trusts**; otherwise it is removed before the trip goes live.
- 2026-12-06 · Dulan: **the planner uses the trip match** (all three Claude's recommendations), so the planner and home "Plan your kind of trip" agree.
  - **Nights:** only trips that can be set to the guest's nights count (shorter as far as the trip allows, or up to 14 beach nights longer). Among them the best match wins, with 5% off its score for each night added or taken off (at most half). The home page's length factor does not count, because the guest chose the nights.
  - **Fixed rules kept:** honeymoon (Honeymoon, Beach Romance, Summer Honeymoon) and ayurveda (Culture & Calm, Winter Sun), when the nights are within 5. Dropped: the rules for slow travellers, Christmas, friends + adventure and wildlife; the match handles them by "who for" and season.
  - **"Also good for you":** the next 2 trips of the same list (each at least half as good a fit), as small links under the ready trip. A tap makes it the ready trip with the same answers; any changed answer goes back to Kotiya's pick.
  - Test over 2,592 answer sets: 19 trips used (19 before); the trip is set 3 or more nights away from its own length a little more often than before (the nights change by 3.1 on average, was 2.0), because the match now weighs feelings and season, not only the nights.
- 2026-12-06 · Dulan: **prove our recommendations against competitor packages** (all Claude's recommendations): test all 4 engines (Kotiya's picks, home 3 trips, the planner's trip, trip add-ons) and our trips themselves; compare **prices like for like** (private trips with a driver-guide and similar hotels; ours labelled sample where they are); measure with **30 guest scenarios + a fixed checklist**, scored by a separate agent that did not build the engine; then a report, and fixes **one by one** (clear code bugs fixed at once and reported). Working files: `research/benchmark/`.
- 2026-12-06 · Dulan, fixes from the benchmark (`research/benchmark/findings.md`; all Claude's recommendations):
  1. **Closed things:** in the match, a trip loses 15% of its score for each included thing that does not run in the guest's month (planner: that month; home chip: when no month of the chip has it). If the trip still wins, the planner says so with a swap when there is one nearby that runs then: Yala → Udawalawe, Minneriya → Kaudulla, rafting → Kitulgala canyoning.
  2. **Ayurveda:** 10–16 nights → **Ayurveda Retreat** (10 treatment days); 21+ nights → Winter Sun; 8–9 nights → Culture & Calm. Replaces the ayurveda part of the 2026-12-06 planner line (Claude's question had named Ayurveda Retreat; the code had Culture & Calm).
  3. **Wildlife & Whales is also for couples.**
  4. **Pace:** for families with a child under 12 and for slow travellers, a trip loses 15% when more than half its stops at the guest's nights are one night long. The planner shows the number of hotel changes ("5 hotel changes in 10 nights") and how to get fewer.
  5. **Short-season trips under a wide chip** (trips great in only 1–2 months: Christmas, Kandy Perahera): on the home page they score 0.6 when the chip has other months too, and their card says "Only in December" / "Only in July–August". The planner, which knows the month, is unchanged.
  6. **Kotiya's picks: famous first, then special.** The 2 most popular matching things always come first; "both interests" and "only now" things can take the other 3 places only with popularity 30 or more.
  7. **Draft 3 more trips** for the owner (research only, like the 4 drafts): a short 4–6 night culture trip, a local-life trip, a teen adventure trip.
- 2026-12-06 · Dulan: **Family Island (Dec–Apr) drops Minneriya** (its elephants gather only Jul–Oct). Elephants come from Yala, with Udawalawe as the add-on. Day 2 becomes **Sigiriya Rock, included** (ticket in the price; Claude's recommendation). The trip's stops and lead now say the palace on a rock instead of elephants.
- 2026-12-06 · Dulan: **AI guest evaluation** of whether guests find a trip that matches them: **AI personas only** (no real people yet), on **the app run locally** (not the mockup), **80 guests: 50 typical + 30 hard**. Pass bar (Claude's recommendation): **at least 80% of typical and 60% of hard guests get a trip that fits their must-haves, and no guest is ever shown a deal-breaker**. Plan and results: `research/user-eval/`.
- 2026-12-06 · Dulan, fixes from the AI guest evaluation (`research/user-eval/report.md`), problems 1–2 (all Claude's recommendations except the day text):
  - The planner's walking question becomes **"How do you like to travel?"**, tick any: **"Fewer hotel changes" · "No hard climbs" · "Easy walking only"** (replaces "Any trouble with walking or stairs?"; old "Yes, keep walking easy" answers count as "Easy walking only").
  - **Fewer hotel changes:** a trip whose stops at the guest's nights are mostly one night **loses 40%** (was 15%). Ticked, or automatic for slow travellers and families with a child under 12.
  - **No hard climbs** (ticked, or "Easy walking only"): a trip with a Hard day **loses 40%**. If it still wins, the climb is taken out: **the Sigiriya ticket comes off the price and the day says "A slow day by the pool, with a view of Sigiriya Rock"** (Dulan chose this over keeping the water gardens). Kotiya's picks never show Hard things to these guests.
  - **Home page:** the "Slow and easy" group gets both rules on its 3 cards (other groups unchanged there).
- 2026-12-06 · Dulan, fix 3 from the AI guest evaluation (all Claude's recommendations): **"Anything special?"**, one optional planner step after the feelings, tick any or skip: **Surf · Birds · Train rides · Snorkelling · Ramayana places · Scuba diving · The north (Jaffna) · Been here before**.
  - **Specialist first, else add it:** the first ticked chip (in that order) with a specialist trip gets it when its nights are within 5 of the guest's (Surf → Ride the Waves, Birds → Wings & Wild, Train rides → Misty Hills & the Blue Train, Ramayana → In the Footsteps of Sita). Otherwise the best trip that includes the thing or can add it wins, and Kotiya adds the thing (ticked in "Anything you'd love to do?", so it is in the price).
  - **Two or more chips:** the first decides the trip; the others are added when the trip can add them, else the result says "Not on this trip: …. Ask us to add a day."
  - **No trip has it** (today scuba diving and the north): "No ready trip yet for …. We plan it with you." with WhatsApp.
  - **Been here before:** trips built on the classic loop (First Love, Heart of the Island, Two Weeks in Paradise, Honeymoon Bliss, Little Explorers) lose 40%; the result says "Been here before? This trip goes beyond the classic loop."
- 2026-12-06 · Dulan, fix 4 from the AI guest evaluation (Claude's recommendation): **any number of nights, 3–35.** The nights question keeps quick choices 5, 7, 10, 14 nights, 3 weeks, 4 weeks (12 nights is removed: it is rare) and adds **"Another number"** (3 to 35 nights), which opens a − / + stepper; "Help me choose" stays last. The trip is set to the exact nights as before (beach nights added, rest nights taken off).
- 2026-12-06 · Dulan, fix 5 from the AI guest evaluation (Claude's recommendation): **solo prices, said early; no price change.** When a guest picks Solo, Kotiya's next message says: "Travelling alone: the car, driver-guide and room cost the same for 1 or 2, so solo trips cost about USD X a night with Simple hotels (sample price)." (X from First Love, Simple, 1 person). The solo result adds "Travelling alone: about USD X a night. With a friend: USD Y each."
- 2026-12-06 · Dulan, fix 6 from the AI guest evaluation (Claude's recommendation): **the month note in "OK" months.** When the guest's month is only "OK" for the trip, the planner result shows the trip's own note, e.g. "May: some rain is possible this month." For a trip on the south-west coast season (W) in April–October it adds "For a drier beach in May, ask us to end on the east coast." No ranking or season data change.
- 2026-12-06 · Dulan: **no rule change for problem 7** (the second feeling gets lost). Checked: every pair of feelings already has trips that include both, in every month, so new trips alone do not fix it. **Draft 3 new trips instead** (research only, hidden, status Proposed, no invented prices or hotels, until the owner checks them): **a two-base slow trip** (few hotel changes), **a short summer wildlife + tea hills trip** (6–8 nights, June–September), **a scuba diving trip** (with culture days). The north (Jaffna) stays "not now".
- 2026-12-06 · Dulan, fix 8 from the AI guest evaluation (Claude's recommendation, after a look at competitors: Airbnb, Expedia, Klook, TourRadar and Sri Lanka tour sites all use − / + counters; Tripadvisor's AI planner asks "who" with tiles first): **keep the quick group choices and add "Another size"**, which opens − / + counters (families: adults 1–8 and children 1–6; friends and slow: 2–8 people). Fixes guests who could not enter their group, such as 3 adults with a toddler or 2 friends. Bigger groups are asked to message us. The 3 new draft trips for problem 7 are in `research/gaps/draft-trips.json` (hidden, Proposed).
- 2026-12-06 · Dulan, fix 9 from the AI guest evaluation (Claude's recommendation): **Ayurveda by nights: 8–9 Culture & Calm, 10–20 the Ayurveda Retreat (extra beach nights from 17), 21+ Winter Sun (shortened, beach nights first; the 7 cure days, Kandy and the tea hills stay).** The "within 5 nights" check no longer applies to the Ayurveda trips. Before, 17–22 nights fell through to a busy trip with only 3 Ayurveda days (H30: 21 nights, 9 hotel changes, a hard climb). Replaces the Ayurveda ranges in the earlier 2026-12-06 line.
- 2026-12-06 · Dulan, fix 10 from the AI guest evaluation: **a "Good to know" box on the planner result, plus 3 need chips** in "Anything special?": "Step-free room", "Vegan or vegetarian food", "Need a pool". The chips never change the trip or the price. The box uses only facts we have: the longest drive of the trip, vegetarian food (as in the FAQ), the pool line for the hotel level (Simple: where possible; Boutique: most; Luxury: no pool claim), "Step-free room: tell us, and we ask each hotel" (no promise), and links to Safety and the FAQ. Ticked needs are in bold, go with the plan to the trip page (tick boxes there too: "No extra cost. We ask each hotel and tell you what they say.") and appear in the booking summary.
- 2026-12-06 · Dulan: **an Ayurveda trip that cannot be as short as asked keeps the trip and says why.** The result adds "This trip needs at least 13 nights (Ayurveda treatments, 10 days)." and, when another Ayurveda trip fits the nights asked, "For 10 nights, see Temples, Tea & Calm (Ayurveda, 3 days)." with the trip name as a button. 8 nights: "This trip needs at least 9 nights (Ayurveda, 3 days)."
- 2026-12-06 · Dulan: **show the longest drive between stops and the airport drives apart.** "Longest drive on the trip: Kandy to Ella, about 2 h 40." and "Airport drives: about 3 h on arrival and about 4 h at the end." on the trip page ("Is this trip right for you?") and in "Good to know". Before, on 14 of 23 trips the airport drive was shown as the longest drive. The drive back to the airport is always counted (in the km too), also for trips whose days stop before the airport, such as First Love (Galle). The cost model's km are unchanged.
- 2026-12-06 · Dulan: **what we build now, and what waits** ("Our final target is to sell our packages… provide most important features right"). NEED NOW: the trip list and trip pages, small trip changes (nights, people, hotel level), booking → paying → email → My booking, day trips (things to do), car with driver-guide by the day, the Kotiya planner as it is, terms, privacy, contact, and a site that works on a phone. NOT NOW (no work): the cost engine, a competitor benchmark, admin pages, German, airport transfers, new trips or changes to the trips, new things to do, photos for the 10 things with none, and more planner tuning (real bugs only). A full customer check (a buyer walk-through on phone and laptop, and a crawl of 167 pages) found no errors, no dead links, no sideways scrolling and matching prices on every page. What stops a sale is content only the owner can give: real bank details, card payment (PayHere, after the company is registered), the company registration and licence lines, crew names and photos, and real hotel names.
- 2026-12-06 · Claude, small fixes from that check (clear bugs, no change to any trip): "Before you go" went to an empty "being built" page, so it now goes to the four answers on the home page (as the mockup does), and "Read the full guide" and "Travel guides" are gone until guides are written; Heart of the Island said "All of The Classic", an old name, now "All of First Love" (migration 0026); the car-hire price sheet on a phone said "Your price" twice.
- 2026-12-06 · Dulan, from a local-expert check of the trips, things to do and planner (three reviewers with sources; Claude checked the main claims):
  - **The Ella train starts at Nanu Oya.** Since Cyclone Ditwah (Nov 2025) no train runs from Kandy; Nanu Oya–Ella runs again since 20 June 2026 and Kandy may reopen in early 2027. The driver-guide drives the guests from Kandy to Nanu Oya, they ride Nanu Oya–Ella (the best part), and the car meets them in Ella. Same day, same price. The page says "Since the 2025 cyclone, the train starts at Nanu Oya. We drive you there." Change it back when Kandy reopens.
  - **The planner does not pick A Month in the Sun in May–Sep** (Ayurveda, 21+ nights), like the shorter Ayurveda rules. Dec–Apr is unchanged. In May the normal match can still choose it, because its season counts May as an "OK" month (with the rain note); in Jun–Sep it never comes up.
  - **Extras out of season show a month warning** on the trip page ("Not included · add it for USD 110 · Only Jul–Oct"). The guest can still add it. Built as: the extra's months miss at least one of the trip's best months (its season type's great months), so a trip sold Jan–Apr and Jul–Sep warns a July guest about Sri Pada (Dec–May). Today 18 of the 23 trips show 1–2 such warnings.
  - **Six fact fixes:** Trincomalee whales May–Sep (not all year); the Kandy Perahera thing says Jul–Aug; Ella Rock is Hard; Yala says it often closes about 4–6 weeks in Sep–Oct; Leopards & Whales sees the whales at dawn on Day 6, then drives to the airport (an afternoon or evening flight); First Love Day 3 is "Evening drums at the Temple of the Tooth".
  - **Road times with a buffer** ("Keep reasonable buffer to all times"). The rule: every road a ready trip uses (33) gets the researched km and the researched time plus 15%, rounded up to 10 minutes. 10 roads have 2–3 web sources; 23 are a driver's estimate (no source), so the owner may correct any of them. Before, only 13 roads had numbers and 20 were guessed from a straight line (Ella to the airport showed 4 h; now 7 h).
- 2026-12-06 · Dulan: **plan for real drive times, a day-length check and the order of activities** (Claude's recommendations unless noted). Work in this order, one commit each, shown to Dulan after each step. "Add a new stop" (insert a place that is not on the route) stays for later.
  1. **Real locations and measured roads.** Free OpenStreetMap routing, measured once by a script and saved in the road list (pages never ask a map service live; credit line for the map data). Places: every trip stop and the airport, each thing to do (the side trip from its stop), and the example hotels (Dulan; measured again when the owner gives the real hotels). Map times are too fast in Sri Lanka, so a correction: one factor for hill roads and one for the coast and expressways, set from the 10 roads with web sources, then +15% (the buffer rule of 2026-12-06). The owner can later give 5–10 real drive times and the factors are adjusted. Each road keeps its source and the date it was measured.
  2. **Day-length check.** A day = the drive between stops + each activity's time + its side trips. Limit: 10 hours, about 6 hours of driving, no driving after 8 pm except to the airport. When a guest's changes make a day too long, the day says so ("This day becomes about 11 h") with a fix (move an extra to a free day, or add a night); the guest can still book, and our crew sees the warning with the booking. **Our own planned days are trusted (Dulan):** the warning shows only when the guest's changes push a day over the limit; a planned day that is already long warns only when the guest adds to it.
  3. **Order of activities in a day.** Each thing to do gets a time slot (sunrise, morning, midday, afternoon, evening, or a fixed time such as the Yala gate at 6 am). Claude sets the slots from the things' own hints and timelines, with sources for fixed times; they stay samples until the owner checks them. A day sorts by fixed times first, then slots, then the nearest to the hotel; never two hard things or two things in the same slot on one day. A clash suggests a move ("Move Ella Rock to Day 5", the next day at the same stop, or "Add a night in Ella"); the guest taps to accept. Each day shows rough slots, not clock times ("Sunrise: Little Adam's Peak · Morning: Nine Arches · Afternoon: drive to Yala, about 2 h 20").
- 2026-12-06 · Dulan, step 1 results: **no drive gets shorter; km come from the map.** The roads were measured on OpenStreetMap (OSRM public router, 2026-12-06) for every pair of the 15 stops (105 roads). Correction factors from the 10 roads with web sources: ×1.7 for hill roads (between Kandy, Nuwara Eliya and Ella), ×1.45 for a road up to Nuwara Eliya or from the airport to Ella, ×1.1 for all other roads; then +15%, rounded up to 10 minutes. Dulan: each road uses **the longer of the old time and the new one** (safer for the guest), and **map km everywhere** (car-hire prices may move a little). Each road keeps where its time came from ("map" or "research") and the date. Things to do: the road from the nearest stop, there and back, in `km_from_stay`, and the one-way time with the same factors. Example hotels: 29 of 45 found on the map; the 13 not found and 3 wrong matches keep their stop's location until the owner gives the real hotels; the found ones are kept in `research/roads/measured.json`, not used on the site yet (Claude).
- 2026-12-06 · Dulan, step 2 (day-length check): **the fix is a tap, and guests can add a night at any stop.** Each night line on the trip page gets "+ Add a night in Ella" with its price (up to 3 extra nights per stop; priced like any other night: car, driver-guide and the hotel at that stop's level). A day made too long by the guest's changes says "This day becomes about 11 h" and offers taps: "Add a night in Ella" and, for each extra the guest added that day, "Take out Ella Rock". Booking, "Send me this plan", My booking and the crew's booking summary list the extra nights and any long day. How a day is counted (Claude; samples until the owner checks): the drive between stops + each thing's time from its label + its side trip there and back from the stop; a label of 6 h or more already includes the road; the Ella train replaces that day's drive; no time label = 2 h. A stay of several nights spreads its things over its days (the drive on the first). Too long = over 10 h, or over 6 h of driving. The 8 pm rule is met by the 10-hour limit for a day that starts by 10 am; the exact check comes with the time slots of step 3. A planned day is compared with the same day as we planned it: it warns only when the guest's changes make it longer and it is over the limit.
- 2026-12-06 · Dulan: **how much a guest can change a ready trip: 3 levels.** (1) **Alone, online, priced at once:** who is coming, children's ages and rooms; hotel level for the trip or one stop, or own hotels; a shorter trip (down to the trip's shortest), beach nights at the end (up to 14), added nights at a stop (up to 3 each); the extras offered on that day (a long day warns); removing an included ticket (not parks and rocks); easier trip (easy walking, no hard climbs); car upgrade, flying on, German guide, needs. (2) **Through our crew** ("Talk to us" or a note with the booking): the order of the stops, swapping, removing or adding a stop; a thing not on that day's list; a named hotel; special dates; any change after booking. **Also (Dulan): a guest can ask for something we don't offer yet** (a thing to do, a place, a hotel); our crew checks it and, if we can do it, adds it to the plan with a price. (3) **Never:** self-drive or a trip without our driver-guide; things we don't sell (flights, the Maldives, group tours) or the north (not now); driving after 8 pm except to the airport. The route of a ready trip stays ours; a guest who wants another route gets the planner's best ready trip or our crew. Step 3 follows this: moving an extra to another day only between days at the same stop.
- 2026-12-06 · Dulan: **a request box on Book** (and the basket checkout), for things we don't offer: "Anything else you'd like?" with "A thing to do, a place or a hotel we don't show? We check and send you a price within 24 hours. Your price now does not change." Up to 1,000 characters, optional. Saved in its own list (`guest_requests`: booking, text, status new → priced → done, the price our crew offered), so **the crew dashboard can show requests later** (Dulan); shown on My booking and in the booking email, and emailed to our crew (the "Call me back" address) with the booking code and the guest's contacts. The price is never changed online by a request (Claude: no money risk).
- 2026-12-06 · Claude, step 3 as built (within Dulan's plan and the 3 change levels): each thing to do has a slot from its own hint (`seed/slots.json`, made by `research/roads/slots.py`; 34 sunrise, 47 morning, 2 midday, 11 afternoon, 8 evening; 11 fixed times such as the Yala gate, the whale boat, the train and the Tooth drums; Yala and Udawalawe also run afternoon safaris). Samples until the owner checks. Slots are about 3 hours (the evening 4); short things share a slot; "Best time: morning" is a wish, so a thing without a fixed time may move later in the day (not to sunrise or evening). On a travel day we leave at 8 am and the slots before arrival are taken; a short sunrise thing (up to about 3 h) can happen the next morning before the next drive. A stay of several nights spreads its things over its days ("Day 5 · Sunrise"), so "move it to the next day at the same stop" happens by itself. An extra that still does not fit says why ("you arrive after the drive", "the day already has a hard climb", "Ella Rock is at that time") with "Add a night in …" (fixes 76 of 86 single-extra clashes on our trips) or "Take out …"; moving an extra to a separate day row is not built (rarely possible, level 2: ask our crew). Our planned days never clash. The booking summary lists an extra that does not fit, for our crew.
- 2026-12-06 · Dulan: the old Neon database (neon-beige-drawer) used its free 5 GB of data for the month and was switched off. The live site now uses a **new free Neon database, neon-apricot-forest** (it gives `DATABASE_URL`, so no code change), with **no Neon branch for each preview build**. To stay under 5 GB, **pages rebuild once a day instead of every 5 minutes**. After a change to prices, trips or things to do, `npm run refresh` still shows it at once. Book, payment and My booking always read fresh data. Bookings in the old database stay there until it switches on again.
- 2026-12-06 · Dulan (design 3 of 3, "Kotiya's stage", with Claude's 4 changes): **"Plan your kind of trip" becomes Kotiya's stage.** A white stage card: a big Kotiya (300 px on computers, about 170 px on phones) on a round stone tile, with a large speech bubble that changes with every pick, and 3 small step pills. Her face, head tilt and prop change with each pick, and she hops; she has a calm idle life (head bob, blink, tail). Below, the 3 questions in one white card (photo tiles 6 across on computers, 3 across on phones). Then **"Trips that fit": 3 trip cards with photos on a podium**: Best fit in the middle, biggest, with an ink border (on phones full width, the other two side by side below). The lime "Plan my trip with Kotiya" button shows once there are trips. **On phones, when the big Kotiya scrolls away, a small Kotiya with her line sticks to the top** while you pick (still one Kotiya on screen). **Props only from DESIGN.md section 5, 5 at most:** binoculars, sunglasses, flower, bucket hat, food plate (a waving or thinking paw is not a prop). **The 3 cards show different "why it fits" lines:** a thing or coast already shown on a card above is used again only when the trip has nothing else that fits (lib/match.ts and the mockup's kMatch). **Kotiya's new lines are draft** until Dulan checks them, above all the season lines.
- 2026-12-07 · Dulan (from a phone screenshot of the live site): **"Plan your kind of trip" takes design 2's Kotiya, picks and group rows**, without design 2's road and milestones (on any screen). (1) **Kotiya's card:** a white card with a full-body Kotiya (no round tile) and her line in a bubble, with a small step label ("Step 1 of 3 · What calls you?" … "Your trips are ready"). Her poses, props and hop stay as on 2026-12-06. It **sticks to the top while you pick, and the site's menu bar hides while it sticks** (phones and computers). (2) **One Kotiya on screen:** while this section is on screen, the "Talk to us" pill shows a chat icon in its lime circle instead of Kotiya's head. (3) **Who's coming?** large rows: the Kotiya group picture, the name and its short line (5 across on computers). (4) **Kotiya's picks** (the 3 trips) as tickets: photo, a notched dashed line, name, nights, 2 "why it fits" lines, the price. Phones: Best fit first, swipe sideways, dots below; computers: 3 across, Best fit in the middle and raised. (5) **The price is for the group picked:** Solo and Slow and easy for 1, Couples and Friends for 2 adults, Families for 2 adults + 1 child (sample age 8), no group for 2. (6) The button says **"Continue with Kotiya"** (the guest has planned half already). The big stage, its round tile, the step pills and the small sticky bar of 2026-12-06 go.
- 2026-12-07 · Dulan: **Kotiya's card loses its white background.** In "Plan your kind of trip", Kotiya and her speech bubble sit right on the stone page; the bubble turns white so her line stays easy to read. While the card sticks to the top, a full-width stone strip sits behind it (like the menu bar), so photos never slide under Kotiya. Replaces the "white card" in item (1) of the line above.
- 2026-12-07 · Dulan (phone screenshots): **the menu bar never covers Kotiya.** It slides away as Kotiya's card reaches it, and slides back only once her card has left the screen. While the card is on screen and the bar is away, the stone strip stays behind her, so nothing shows through. Both moves are smooth.
- 2026-12-07 · Dulan (phone screenshot): **once Kotiya's picks are on screen, Kotiya explains why the trip card in view is a good pick.** Her bubble shows "Trip 1 of 3 · Best fit" and a **hand-written line for that trip and that card type** (Best fit, Shorter, Longer, Also good: 4 lines per trip, written as drafts for Dulan to check). On phones she explains the card in the middle and changes as you swipe; **on computers she explains the Best fit first, then the card the mouse is over** (or the keyboard reaches). Scrolling back up to the questions brings back her line for the last pick. A trip with no line yet gets a plain one: "<name>: <n> nights that fit what you picked."
- 2026-12-07 · Dulan (phone screenshot): **once Kotiya's picks come, Kotiya scrolls with the page.** She sticks to the top only while the 3 questions pass under her; then she moves on with her picks as one page (no more trip cards and button sliding under her). She still explains the card in view. The menu bar comes back once she has left the screen.
- 2026-12-08 · Dulan: **research new looks for "Plan your kind of trip"** (home page). Goal: **look more special** (a more beautiful, memorable look; same steps). Output: a short report of ideas from real sites, then **3 clickable design directions** for phone and computer (`website/plan-kind-directions.html`); Dulan picks one, and building it in `app/` is a later step. **Kept:** Kotiya leads, the same 3 questions and 3 trip picks, and the colours and fonts of `website/DESIGN.md` (all Claude's recommendations except the goal). Research files: `research/plan-kind/`.
- 2026-12-08 · Dulan: **mock up a combination** before any build (Claude's recommendation): keep today's live "Plan your kind of trip" (Kotiya leads, sticky, explains the picks; group rows; ticket picks; DESIGN.md "Kotiya leads", 2026-12-07) and add 4 parts of direction A: **photo tiles as tilted prints** with a lime tick sticker, **When? as round postmark stamps**, **ticket notches and a tilted lime "Best fit" stamp**, and a **"Your answers so far" row** with × to clear. Left out: A's notebook layout and luggage tags, directions B and C. Mockup: `website/plan-kind/d-combined.html`. Proposed until Dulan approves it.
- 2026-12-09 · Dulan: **"Plan your kind of trip" by screen size** (replaces the combination of 2026-12-08, which is not taken): **phones and tablets (iPads) keep today's live section** as it is (DESIGN.md "Kotiya leads", 2026-12-07), with no journal touches. **Laptops and bigger screens** use direction B's (Editorial calm) **layout** (2 columns 5 : 7, Kotiya and her line on the left), its **scroll behaviour** (the left column stays in place while the 3 questions scroll on the right) and its **month ribbon** for "When?" (12 months; a season lights its months in lime). **Who's coming? shows a Kotiya picture for each option** on every screen (the live Kotiya group scenes, not photos). Mockup: `website/plan-kind/e-by-screen.html`. Proposed until Dulan approves it.
- 2026-12-09 · Dulan (Claude's recommendation): **the button under Kotiya's picks says "Plan my trip with Kotiya"** (was "Continue with Kotiya"; same text as the hero's main button) in the normal site style: lime pill, small chevron (›), no hard ink shadow (DESIGN.md: pills with a small chevron, soft shadows only on floating things). Max 440 px, 52 px tall. Applied in mockup E.
- 2026-12-09 · Dulan (Claude's recommendation): **Kotiya's picks on phones:** no ‹ › buttons, only the 3 dots under the swipe row (as the live site and DESIGN.md); the cards no longer repeat "sample price", so the price stays on one line as the last line, and one note under the cards says "Sample trips and sample prices". Applied in mockup E.
- 2026-12-09 · Dulan: **approve mockup E and build it** ("Plan your kind of trip" by screen size, with the "Plan my trip with Kotiya" button and dots only on phones). Order: DESIGN.md, then `website/fresh-short.html`, then `app/`, in one pull request into `development`.
- 2026-12-09 · Dulan: **on phones and tablets the sticky site menu (header) hides for the whole "Plan your kind of trip" section**: it slides up when the top of the section reaches it and comes back only once the section's end has passed (scrolling down or up). Replaces "hides as Kotiya's card reaches it, returns once the card has left" (2026-12-07). Laptops (the 2-column layout) keep the menu showing.
- 2026-12-09 · Dulan (Claude's recommendation, from measuring 15 screen sizes): **"Plan your kind of trip" follows the width, not the device.** Under 600 px: one column, Kotiya's card sticks, feeling cards 2 across. 600–899 px: one column, Kotiya's card sticks, feeling cards 3 across, square, name only, at most 220 px wide (no big cards on big phones and upright iPads). 900 px and up, touch or mouse (iPads sideways, laptops): the 2-column layout (replaces "1024 px+ with a mouse or trackpad"). Touch or mouse changes only hover effects. On a screen shorter than 600 px Kotiya's card does not stick. The site menu hides for the whole section in the one-column layout and stays in the 2-column layout.
- 2026-12-09 · Dulan: **from now on we keep only the design system and the real website.** The design system is `website/DESIGN.md` alone; the real website is `app/`. All mockups are removed: every HTML page in `website/` (the `fresh-short.html` mockup, design pages such as palette and typography, hero, planner and "Plan your kind of trip" directions, `archive/`), their photos, video and map files (`website/img`, `vid`, `map`) and the mockup checks (`tests/`). New order of truth: `decisions.md`, then `website/DESIGN.md`, then `app/`. A design change goes into DESIGN.md first, then straight into `app/`. Removed files stay in git history.
- 2026-12-09 · Dulan: **Kotiya in "Plan your kind of trip" becomes lively** (Claude's recommended level): (1) she talks: her line appears word by word at speaking speed while her mouth moves (screen readers get the whole line once); (2) when her prop changes it pops in with a small lime sparkle; (3) her head and eyes turn toward the card just picked; (4) a hello wave once when the section first comes on screen; (5) when the 3 trips are ready, a small jump with a burst of lime confetti and a sparkle on "Kotiya's picks"; (6) group reactions: Couples floating hearts, Friends a little dance, Families a jump, Slow and easy a sway, Solo a wave. Transform and opacity only; with "reduce motion" nothing moves and the line shows at once.
- 2026-12-09 · Dulan (Claude's recommendation): **keep the old mockup pages on claude.ai.** They are private (only Dulan can open them) and are records of earlier design ideas only, not a source of truth.
- 2026-12-09 · Dulan: **new photos on 5 feeling cards** (Wildlife keeps its photo): Beaches = a surfer at Hiriketiya, Temples and kings = Sigiriya at sunset from Pidurangala, Tea hills = Gregory Lake, Adventure = the zipline in Ella, Local life = cooking with a chef over clay pots. Dulan collected them (`research/photos/reference/`, 23 photos kept for later). Claude warned that the owners and permission are not recorded; Dulan chose to use them directly. Photos with another company's logo or text stay off the site.
- 2026-12-09 · Dulan (Claude's wording): **3 feeling-card lines match the new photos:** Beaches "Catch your first wave", Tea hills "Walk by a lake in the tea hills", Adventure "Fly over the hills on a zipline".
- 2026-12-09 · Dulan: **Kotiya's hand stays after her wave** (it no longer disappears; it rests, still), and **the black spots on her tail move with the tail**.
- 2026-12-09 · Dulan (Claude's recommendations, asked one by one): **Kotiya's planner and data that changes.** (1) A saved answer that no longer exists today (a hidden or removed thing to do, a removed hotel level, group, travel style or "Anything special?" choice, a number out of range, a trip no longer listed) is removed when the guest comes back; Kotiya asks only that question again, all other answers stay. (2) Trips and things to do named in the planner's code (ayurveda, honeymoon and core trips, the classic loop, "Anything special?" trips and things, the "Open nearby instead" swaps) are checked against the data by a test, so a renamed or hidden one stops the release. (3) Pages keep rebuilding once a day; after a data change run the refresh (`REFRESH_SECRET` is set in Vercel); later the admin's "Publish" refreshes by itself.
- 2026-12-09 · Dulan: **no guests yet, so no code for answers saved by older versions.** The converters for answers saved before 4–6 December (old feeling names, the walking question, "Anything special?") are removed; old feeling names in links are ignored. The clean-up against today's planner stays, for future guests.
- 2026-12-10 · Dulan (Claude's recommendation): **in Kotiya's planner, tapping a row in "Your trip so far" changes only that answer.** Only that question is asked, with the old answer marked; then straight back to the trip. Back keeps the old answer. Answers that depend on it are asked again: a group's follow-up questions (honeymoon, children, group size) when "Who" changes, the holiday length with the nights, and the extras ("Anything you'd love to do?") only when the new trip does not offer one of them. Ayurveda belongs to the Feeling question and shows ticked there. Replaces: a tap removed that answer and every answer after it.
- 2026-12-10 · Dulan: **tapping a row in "Your trip so far" only opens that question; it removes nothing.** The card keeps showing every answer; the current one is marked on the question. Only a new pick changes the answer (a new group then asks its follow-up questions; "Help me choose" asks the holiday length; extras the new trip does not offer are asked again). Back returns to the trip with nothing changed. Replaces the 2026-12-10 line above where a tap removed the answer first. While a question is open from the card, the progress bar shows the real progress (full once every answer is in) and the label says "Changing" (Dulan, 2026-12-10).
- 2026-12-10 · Dulan (Claude's recommendation): **a link into Kotiya's planner never replaces a saved plan.** A link from the home page ("Plan my trip with Kotiya": group, feelings, month) or a trip page (nights) only fills answers that are still empty; every saved answer stays. (Before, opening such a link with a page load deleted the saved plan.)
- 2026-12-10 · Dulan (Claude's recommendation): **phone guests can change one answer on the finished trip.** On phones the trip card shows the "Your trip so far" rows (light, above the price); a tap opens that question at the top of the screen, like the side panel on computers. (Before, phones had only Back and "Start again".)
- 2026-12-10 · Dulan (Claude's recommendation): **"Help me choose" again asks the holiday length again.** When a guest changes the nights from "Your trip so far" and taps "Help me choose" again, Kotiya asks "How long is your whole holiday?" with the old answer marked, instead of jumping straight back to the trip.
- 2026-12-10 · Dulan (Claude's recommendation): **a third feeling in Kotiya's planner says what it took off.** Tapping a third feeling card still takes off the first one, and a short line says so ("Two at most, so I took off Beaches.").
- 2026-12-10 · Dulan (Claude's recommendation): **Kotiya's planner page has a main area** (`<main>`), so screen readers can jump straight to the questions. Nothing changes on screen.
- 2026-12-10 · Dulan (Claude's recommendation): **the planner's step label is always true.** The last missing answer shows "Last question". When answers were given out of order (a changed group asks its follow-up question), it shows "n left" instead of a step number. In normal order it stays "Step n of m".
- 2026-12-10 · Dulan (Claude's recommendation): **Ayurveda and honeymoon trips only when chosen.** Kotiya picks or suggests ("Also good for you") a trip with Ayurveda treatments (Heal & Restore, A Month in the Sun, Temples, Tea & Calm) only when Ayurveda is ticked, and a honeymoon trip (Honeymoon Bliss, Honeymoon on the Sunrise Coast) only when the couple said Yes to a honeymoon. Barefoot South Coast suits anyone. Before, a solo beach guest could get Heal & Restore and a couple with no honeymoon Honeymoon Bliss.
- 2026-12-10 · Dulan (Claude's recommendation): **Back undoes a change that asks new questions.** When a change from "Your trip so far" asks follow-up questions (a new group's "How many of you?", extras the new trip does not offer), Back on any of them puts the whole plan back as it was before the change and returns to the trip. (Before, Back deleted the last answer in order, often the hotels.)
- 2026-12-10 · Dulan (Claude's recommendation): **after each answer, focus goes to the new question** in Kotiya's planner (also after Back, a "Your trip so far" row and "Start again"), so keyboard users go on from there and screen readers read the question. Not on page load. Nothing changes for mouse and touch.
- 2026-12-10 · Dulan (Claude's recommendation): **the Ayurveda button is saved with Continue.** On "What calls you?" it only ticks or unticks; it is saved together with the feelings when the guest presses Continue, so Back undoes it and the usual checks run (extras the new trip does not offer are asked again).
- 2026-12-10 · Dulan: **no floating "Talk to us" pill on the planner page on phones** (under 1024 px). It covered answers ("None of these"), the Ayurveda button, "Talk to a real person" and the price. The finished trip keeps "Talk to a real person", and the footer keeps its "Talk to us" strip. Computers and other pages are unchanged.
- 2026-12-10 · Dulan (Claude's recommendation): **"Your trip so far" adds "Travel style" and "Special" rows** (in question order: Who, Travel style, When, Nights, Feeling, Special, To do, Hotels). One pick shows its name, more show "2 picked", none shows "None". A tap opens that question with the current ticks; Continue without a change keeps the extras.
- 2026-12-10 · Dulan (Claude's recommendation): **a tapped "Also good for you" trip keeps the extras it also offers.** Extras the new trip does not offer are dropped; "Anything special?" extras are added as before. (Before, all picked extras were removed.)
- 2026-12-10 · Dulan (Claude's recommendation): **on phones, the finished trip shows "Your total now: USD …" right under the extras**, updated on every tap, because the big total is far up the page. Computers keep the total in the side panel.
- 2026-12-10 · Dulan (Claude's recommendation): **planner wording fixes:** "1 extra night by the sea" and "1 fewer rest night" (singular for 1), "Already included: …" (was "Already in <trip name>:", which read "Already in In the Footsteps of Sita"), "This trip has: …" (was "Has your: …").
- 2026-12-10 · Dulan (Claude's recommendation): **"Which hotels?" shows the same line for all three levels**: the trip page's line ("Clean 3-star hotels, a pool where possible", "Small hotels with character, most with a pool", "The best hotel at each stop") and "about USD X a room a night" (prices from the database).
- 2026-12-10 · Dulan (Claude's recommendation): **planner accessibility fixes:** (a) the keyboard focus ring is white on the dark "Your trip so far" panel (a dark area sets `--focus`); (b) the rows are read by what they show ("When February, change"), so voice control can say "click When"; (c) the feeling photos have a slightly stronger dark shade under the white text.
- 2026-12-10 · Dulan (Claude's recommendation): **no wrong question flashes on a reload.** The planner stays empty until this browser's saved answers are read (a fraction of a second), then shows the right step. The question text stays in the page for search engines.
- 2026-12-10 · Dulan (Claude's recommendation): **"Ask us on WhatsApp" (no ready trip for a special wish) and "Message us" (a group bigger than the counters) open the "Talk to us" sheet** (WhatsApp, Call me back, Email), like "Talk to a real person".
- 2026-12-10 · Dulan (review fixes, "fix all 8"): **Back after several changes puts back the plan from before the first change**, also after a reload in the same tab (kept in `sessionStorage`, `mfsl-kotiya-undo`).
- 2026-12-10 · Dulan: **home "Plan your kind of trip" and the planner use one engine and give the same trip for the same answers.** Both use the same trip rule (Ayurveda trips only when Ayurveda is ticked, honeymoon-only trips only for a honeymoon; home asks neither, so it never shows them) and the same pace by group ("Slow and easy": fewer hotel changes, and no hard climbs until the guest answers "How do you like to travel?"; "Families": fewer hotel changes, as the home price assumes a child of 8). Checked on 2,652 answer sets (group × feelings × month): 641 differed before, 52 now.
- 2026-12-10 · Dulan: **the planner still judges a short trip stretched to the guest's nights** (extra beach nights mean fewer hotel changes). So in those 52 answer sets the planner may pick a shorter, stretched trip instead of home's best fit. Not chosen: judge every trip at its own length (0 differences).
- 2026-12-10 · Dulan (Claude's recommendation): **home's "Plan my trip with Kotiya" button no longer sends a month.** A season (e.g. Dec–Mar) is not one arrival month; sending its first month made Kotiya pick another trip in 87 of 884 answer sets (e.g. Christmas for Dec–Mar). Kotiya asks "When?" instead.
- 2026-12-10 · Dulan (Claude's recommendation): **Ayurveda is a feeling tile ("What calls you?", 7th tile), not a tick box.** Home and the planner show it. It scores trips by their treatment days. Its photo is a SAMPLE until we have a real one.
- 2026-12-10 · Dulan (Claude's recommendation): **Honeymooners is a 6th group in "Who's coming?"**, priced for 2. It replaces the planner's "Is this your honeymoon?" question. Honeymoon trips and a small romance bonus count only for this group. Its Kotiya picture (Couples with a ring) is a SAMPLE.
- 2026-12-10 · Dulan (Claude's recommendation): **guests pick up to 3 feelings** (was 2). Weights 100 / 60 / 40%. A 4th tap takes off the oldest. Measured: a 3rd feeling changes the best trip in 21% of cases; more than 3 blurs into "see it all" trips.
- 2026-12-10 · Dulan (plan approved): **with Ayurveda (not May–Sep) home's Best fit is the Ayurveda Retreat, and with Honeymooners the Honeymoon trip**, the same fixed trip the planner gives. Fixed trips apply only when the group fits the trip, so **families no longer get the Ayurveda Retreat**. Checked on 7,128 answer sets (7 tiles, up to 3, every group and month): the planner differs from home only in 100 sets where it stretches a shorter trip to the guest's nights (decided above).
- 2026-12-10 · Dulan (Claude's recommendation): **no new feeling tile and no romance bonus for Couples.** All 102 things to do already fit a tile. Measured on 1,008 Couples answer sets: a romance bonus (10%, 25% or 50%) never makes Barefoot South Coast the Best fit; it only moves other trips. That trip is a 4-night add-on, and it already shows as the "Shorter" card for couples who pick Beaches (Oct–Mar).
- 2026-12-10 · Dulan (Claude's recommendation): **the site header keeps the same height when it floats** (74 px on computers, 92 px on phones; only the space around it changes). Its height change at 24 px of scrolling moved the page, which made every page jump up and down by itself near the top. Change to the locked navigation, asked by Dulan.
- 2026-12-11 · Dulan (final review, "Correct these packages now with local experts agents"): **Misty Hills & the Blue Train gets a slower route**: 4 nights, 2 hotels (2 in Kandy, 2 in Ella). Day 3 drives to Nanu Oya, a tea factory on the way, then the train to Ella. Was a hotel change almost every night.
- 2026-12-11 · Dulan (Claude's recommendation "B: 11 nights, 5 hotels"): **Heart of the Island becomes 11 nights with 5 hotels** (Sigiriya 2, Kandy 2, Ella 2, Yala 1, Elpitiya 3). Polonnaruwa by bike, the hidden falls and Galle Fort walls are new days. Was 10 nights with more one-night stops.
- 2026-12-11 · Dulan (Claude's recommendation "B as its own trip", "Misty Hills & Sea Breeze"): **a new 6-night trip, Misty Hills & Sea Breeze**: Kandy 2, Ella 2, Galle 2. For couples, solo and slow travellers, Dec–Apr, in "Short and special". Its photo reuses the tea estate photo (SAMPLE until its own photo), and Kotiya's lines for it are drafts.
- 2026-12-11 · Dulan (Claude's recommendation "Real seasons only", then "Kaudulla + Kalpitiya only"): **the 15 things with only best months keep the 2026-12-05 rule** (left out of a month only when they really can't run). A local-expert agent checked them: **Kaudulla runs Aug–Dec** (the herds spread out in other months) and **Kalpitiya kitesurfing is closed in April and November** (too little wind). The other 13 stay all year. Gal Oya waits for a guide to confirm.
- 2026-12-11 · Dulan (Claude's recommendation "Hurulu in June"): **when Minneriya is closed, the planner offers Kaudulla if it is open, else Hurulu** (elephants all year). So a June guest gets Hurulu, not a closed Kaudulla.
- 2026-12-11 · Dulan ("A trip is not limited to one type of group", then "Yes, check all 24" and "Yes, all 8"): **a trip lists every group it really suits**; there is no new block, and a wrong group still halves the score. A local-expert agent checked all 24 trips; 8 change: Elephants & Sandcastles + Couples, Slow and easy; Two Weeks in Paradise + Friends; In the Footsteps of Sita + Couples, Friends, Solo and − Slow and easy (5 hotels in 7 nights); Barefoot South Coast + Slow and easy; Ride the Waves + Couples; Night of a Thousand Drums + Slow and easy, Solo; 48 Hours in the Hill Capital + Slow and easy, Friends; Christmas by the Indian Ocean + Friends. Honeymooners already count as Couples, so no "honeymoon" tag is added; honeymoon trips stay honeymoon-only.
- 2026-12-11 · Dulan (Claude's recommendations, line by line): **Elephants & Sandcastles speaks to families first, and others too**, as it now also suits Couples and Slow and easy. Good for you if "you travel with children in the school holidays, or simply want easy days, elephants and calm beaches in summer"; best for "families in the school holidays, and anyone who wants easy summer days"; short line "Jun–Sep · easy days, short drives"; the intro starts "For the school holidays, and anyone who likes easy days: …"; Kotiya: "With kids, or want easy days? …" ("just" dropped to fit her 120-character bubble). The name stays.
- 2026-12-11 · Dulan (review answer 1, then Claude's recommendation "Sum per activity, at cost"): **the tickets line adds up each included activity the guest keeps, at our ticket cost** (no markup, like the 0% ticket margin of 2026-12-04). It replaces the flat USD 110 per adult and USD 55 per child. Children: under 6 free, 6–11 child price, 12+ adult price. Waterfalls and Adam's Peak have no entry fee: USD 0 (sample). Ticket prices stay samples until Dulan checks them. Effect for 2 adults: Barefoot South Coast USD 220 → 15, First Love 220 → 281, The Long Way Round 220 → 436.
- 2026-12-11 · Dulan (review answer 1, then "One % for all levels" and "At Book, with a note before"): **hotel nights from 20 December to 5 January cost a % more**, one setting for all levels (`hotel.peak_percent`, SAMPLE +50% until Dulan gives the real one). Only Book knows the arrival date, so Book adds it (picking a date shows the new price; the basket checkout says "The price changed"). The trip page (trips great in Dec or Jan) and Kotiya (arriving in Dec or Jan) say "Hotel nights from 20 Dec to 5 Jan cost more. You see the exact price when you pick your date." A price held without those nights does not cover a Christmas date. Not with own hotels.
- 2026-12-11 · Dulan (review answer 3, then "we don't need to limit user freedom" and "Second beach stop"): **beach nights.** (1) When the guest picked **Beaches** or **Surf** in Kotiya, a shorter trip takes nights off the other stops first and keeps the beach nights (the link carries `kb=1`). (2) **At most 6 nights in one beach hotel:** extra beach nights fill the first beach up to 6 nights (the trip's own nights there count), then go to a second beach (south: Mirissa → Galle → Hikkaduwa; east: Trincomalee → Arugam Bay), one the trip has not stayed at first, so it never goes back to a beach it left. A new beach gets at least 2 nights. (3) The trip page stays free: the guest can still set up to 14 extra nights and change everything.
- 2026-12-11 · Dulan (Claude's recommendation "Spread on the trip"): **in Kotiya, a guest who did not pick Beaches or Surf gets extra nights at the trip's own stops first** (the shortest stays first, up to 3 a stop, never the airport or a beach), the rest by the sea. Kotiya says "N extra nights at stops on the way". This makes a stretched shorter trip calmer, so Kotiya now picks it more often for families: 241 of 7,128 answer sets differ from home's best fit when the guest takes its nights (was 88), always a shorter trip stretched.
- 2026-12-11 · Dulan ("nights by what the guest likes"; design in `docs/superpowers/specs/2026-12-11-nights-by-liking-design.md`): **Kotiya sets extra and cut nights by what the guest likes.** Liking = the "what calls you" tiles (first tile counts most) + the things the guest ticked + how popular a thing is. A longer trip puts nights at the liked stops (up to 3 each) and suggests a liked thing for each extra day, with its price. A shorter trip takes nights from the least-liked stops, only where the stop's things still fit, and never removes a stop. The trip page stays free and opens with Kotiya's plan. It replaces PR #103's spread and "keep beach" rules (`kb=1` is still read from old links).
- 2026-12-11 · Dulan: **a ticked thing that blocks a shorter trip keeps the trip.** Kotiya makes the trip as short as the ticked things allow and says "To keep {thing}, this trip needs at least {n} nights." A tick never changes the trip.
- 2026-12-11 · builder (to confirm with Dulan; **confirmed by Dulan on 2026-12-12**, see the 2026-12-12 line below): **tuning of the liking rule.** (1) Popularity counts only for things the guest likes, so a famous thing alone never gives a stop a night. (2) Suggestions are liked add-ons only. (3) A beach stop gets no extra night past 6. (4) A beach guest keeps beach nights when nights are cut. Also builder's calls in the design: Kotiya's ranking uses tiles and popularity only (ticks never flip the trip); when a stop is the only one that can lose a night, a liked stop can still lose it (6 of 83 local-expert cases).
- 2026-12-11 · Dulan (fixes, no new rule): **a hand-made link can no longer take off more nights than the trip allows** (the night count and the price follow the nights really cut). **Kotiya's extra-thing price now uses the whole group** (it was capped at 8 people), the same as the trip page.
- 2026-12-11 · Dulan (final strict review, `research/final-review/report.md`; Claude's recommendation): **tickets are priced per activity** (from each trip's own included things, not a flat USD 110 per adult), and **hotels get a Christmas–New Year rate** (about 20 Dec – 5 Jan). Dulan gives the real peak rates; until then they are samples.
- 2026-12-11 · Dulan (final review): **the flight day has no drive limit and the engine does not check it** ("simply ignore airport day"). Trips that end with a long drive to the airport stay as they are.
- 2026-12-11 · Dulan (final review; Claude's recommendation): **beach nights are kept when the guest picks Beaches (or surf)**: when a trip is shortened, other stops lose nights first. **At most 6 nights in one hotel** when a trip is stretched; above that, Kotiya offers a longer trip that already fits.
- 2026-12-11 · Dulan (final review; Claude's recommendation): **the thing a trip is named for is always in its price**: Wings & Wild (Sinharaja, Bundala), Night of a Thousand Drums (the Perahera seat), Ride the Waves (a surf lesson), In the Footsteps of Sita (Seetha Amman, Ravana Falls), The Long Way Round (Anuradhapura).
- 2026-12-11 · Dulan (final review): **two trips that are great in October–November go live**: the family draft "Little Trackers" (`research/gaps/draft-trips.json`) and the hidden `culture-temples` trip, after a real guide checks the routes; photos and prices stay labelled samples.
- 2026-12-11 · Dulan (final review; Claude's recommendation): **A Month in the Sun shows to every guest; its Ayurveda treatments become an option** (on with the Ayurveda tile, off otherwise, the price follows). Heal & Restore stays Ayurveda-only. Replaces the 2026-12-10 rule for this trip only.
- 2026-12-11 · Dulan (final review): **long trip days stay as they are** (Leopards & Whales Day 3, Wings & Wild Day 8, Heart of the Island Day 8). The Heart of the Island redesign below may still remove its long day.
- 2026-12-11 · Dulan (final review): **Misty Hills & the Blue Train and Heart of the Island are redesigned now** for slow guests (they average about 1 night per hotel), drafted by a local-expert agent; Dulan approves the new routes before they go on the site.
- 2026-12-11 · Dulan (final review): **the train wording stays as it is** ("drive to Nanu Oya, then the train"), with no monthly check.
- 2026-12-11 · Dulan (final review): **no trust changes for now** (no driver-guide photo, reviews or "land only" line until there are real reviews).
- 2026-12-12 · Dulan (answers on nights by liking, PR #104): (a) **Beaches first gets at least 1 extra night by the sea.** When Beaches is the guest's first tile and Kotiya adds nights, at least 1 of them is by the sea: a night at a beach stop of the trip (up to 6 nights there), else a beach night after the trip (one beach up to 6, then a second). The other nights go by liking. Only the first tile counts: Surf is an "Anything special?" choice, not a tile, so ticking it alone does not. Example: First Love, Beaches + Wildlife, 2 nights longer: 1 night in Galle, 1 in Yala (was 2 in Yala). (b) **The builder's calls of 2026-12-11 are confirmed:** popularity counts only for things the guest likes; suggestions are liked things only; a beach stop gets no night past 6; a beach guest keeps beach nights when the trip is shorter; ranking uses the tiles (and popularity) only, never the ticks. (c) **When the only stop that can lose a night is a liked one, Kotiya cuts it and says so** (the "1 fewer night in …" line). (d) **The Ayurveda Retreat stays at its shortest (13 nights) when the guest asks for 10–12.** Kotiya says "{trip} needs at least 13 nights." with the trip's own name (e.g. "Heal & Restore needs at least 13 nights.") instead of "The closest we can make it is …".
- 2026-12-12 · Dulan (PR #104 review): **no 1-night new beach for the sea night.** When Beaches is the first tile but the trip's only beach stop is already at 6 nights (e.g. Summer Honeymoon: Trincomalee), the night by the sea of (a) above would be just 1 night at a new beach (e.g. Arugam Bay), against "a new beach gets at least 2 nights" (2026-12-11). Then Kotiya does not force the night by the sea: all extra nights go by liking (Summer Honeymoon, Beaches + History, 2 nights longer: 2 in Sigiriya). When liking alone already gives the beach after the trip 2 or more nights, they stay there as before.
- 2026-12-12 · builder; **confirmed by Dulan on 2026-12-12**: **the Retreat card says the shortest length once.** When the Ayurveda Retreat is at its shortest (13 nights) because the guest asked for 10–12, the card's line under it drops its repeated "This trip needs at least {n} nights ({cure})." sentence (`cureMin`), since "{trip} needs at least {n} nights." already says it; it keeps "For {n} nights, see …".
- 2026-12-12 · Dulan (PR #104 review): **a new beach never gets just 1 night.** This replaces the "trip's beach is full" condition of the line "no 1-night new beach for the sea night" above. A beach the trip has not slept at never gets a single extra night, also from the old rule "nights nobody can use go to the beach" (e.g. Summer Honeymoon, Beaches + History, 4 nights longer: Sigiriya fills its 3, and the 4th night went to Arugam Bay for 1 night). Such a single night goes: (1) to another liked stop that still has room (at most 3 added nights per stop, a beach stop at most 6 nights, never the drive to the airport); (2) else to the last stop on the route that still has room; (3) only if no stop has room, to the beach. Now: Sigiriya 3 + Kandy 1. 2 or more nights at a new beach stay as before. A beach the trip already slept at may still get 1 more night. Shorter trips (cuts) do not change. What follows from it (builder, to confirm with Dulan): the forced night by the sea for Beaches first is skipped whenever it would be 1 night at a new beach, also on trips with no beach stop (Mirissa or Trincomalee would be new), so those guests get no night by the sea (replaced by Dulan's line "2 nights at a new beach" below: now only with 1 extra night); the no-tiles part is confirmed by Dulan's line "no tiles, 1 night" below. Step (3) is replaced by Dulan's line "a trip that can't hold the nights" below.
- 2026-12-12 · Dulan (PR #104 review): **a beach-first guest gets 2 nights at a new beach.** Beaches is the first tile, Kotiya adds 2 or more nights, and the only night by the sea would be at a beach the trip has not slept at (no beach stop, or the trip's beach is full): 2 of the extra nights go to the beach after the trip (2 nights at that new beach), the rest by liking. With 1 extra night there is no night by the sea (it goes by liking). This replaces "then all extra nights go by liking" in the line "no 1-night new beach for the sea night" above for 2+ nights. E.g. `tea-hills-trains`, Beaches + Tea, 2 nights longer: 2 nights in Mirissa; Summer Honeymoon, Beaches + History, 2 nights longer: 2 nights at Arugam Bay.
- 2026-12-12 · Dulan (PR #104 review): **a trip that can't hold the nights is not offered.** When every stop is full (3 added nights each, a beach at 6 nights) and 1 night would be left, Kotiya does not give a new beach 1 night (step 3 of "a new beach never gets just 1 night" above). The trip cannot reach the guest's nights: Kotiya does not offer it at that length and picks a trip that fits, as when nights cannot be cut. E.g. `kandy-stopover`, Tea + History, 4 nights longer. On the trip page the guest may still add nights freely.
- 2026-12-12 · Dulan (PR #104 review): **no tiles, 1 night.** A guest with no tiles who adds 1 night gets it at the last stop on the route with room when the beach for it would be new (a new beach never gets just 1 night). This confirms the builder's note in the line "a new beach never gets just 1 night" above.
- 2026-12-12 · builder; **confirmed by Dulan on 2026-12-12**: **a tick never stops Kotiya short of the nights.** A ticked thing can make Kotiya fill the stops so that 1 night is left with nowhere to go, although the trip can hold the nights with the tiles alone (which is how the planner chooses trips). Then Kotiya places the nights as with the tiles alone. The ticked things stay in the trip; a longer trip never removes anything.
- 2026-12-12 · Dulan (PR #104 review): **say a fixed trip's longest length.** When a fixed Ayurveda trip cannot reach the guest's nights because it is at its longest (e.g. `winter-sun`, Ayurveda + Tea + History, January, 38 nights: it can hold 37), Kotiya says "{trip} can be at most {n} nights." (the card's trip name, the real nights) instead of "The closest we can make it is {n} nights."
- 2026-12-12 · Dulan (answer 4, final review finding 3): **the thing a trip is named for is included in its price.** Wings & Wild: Sinharaja (Elpitiya days) and Bundala (the Yala Bundala day). Night of a Thousand Drums: the Perahera night. Ride the Waves: 1 surf lesson per route (Weligama on the Nov–Apr route, Arugam Bay on the May–Oct route). In the Footsteps of Sita: Seetha Amman Temple (Day 3, a new thing to do, all values samples) and Ravana Falls (Day 4). The Long Way Round: Anuradhapura (Day 2). Each costs its sample "On your trip" price, as a ticket of an included activity: adult = child 6–11 = the extra-person price; per group = price for 2 − 2 × extra-person price (at least 0). They are not locked: guests can Remove them. Each leaves that day's add-ons (a thing is only once on a trip, so more surf lessons are not offered as add-ons on that day). Arugam Bay surf had no "On your trip" price: it gets its day-trip price (USD 70 for 2, 35 each more, sample; builder's call).
- 2026-12-12 · Dulan (answer 4 review): **a trip with a route per season uses the route of the guest's month.** Ride the Waves surfs in the south Nov–Apr and at Arugam Bay May–Oct (`trip_routes.months`). Home and Kotiya score and price the route that runs in most of the guest's months (a tie: the first route); Kotiya's "See my full trip" opens the trip page on that route (`route=`). With no month, or no route for it, the first route, as before. E.g. a surfer in July gets the Arugam Bay route with its lesson included, and no "not running" line.
- 2026-12-12 · Dulan (answer 4 review): **surf lesson months match the routes (SAMPLE, a guide checks).** Weligama surf lesson: Oct–Apr (April added, for the Nov–Apr route). Arugam Bay surf lesson: May–Oct (October added, for the May–Oct route). Best months stay as researched.
- 2026-12-12 · builder; **to confirm with Dulan**: Arugam Bay surf "On your trip" price = its day-trip price, USD 70 for 2 and 35 each more (SAMPLE): it had no "On your trip" price. Seetha Amman Temple is marked good for older travellers (an easy temple visit).
