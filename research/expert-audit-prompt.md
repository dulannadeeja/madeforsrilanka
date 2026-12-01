# Expert audit: 3 experts review MadeForSriLanka

Use this prompt to start 3 reviewers at the same time, one for each role below. Each reviewer gets the **shared brief** plus **its own role section**. When all 3 are done, run the **merge step**.

---

## Shared brief (give this to all 3)

You are reviewing **MadeForSriLanka**, a website that sells private Sri Lanka tours. The tours use a car with a driver-guide, and the website is still a design mockup. Your job is to check it like a real expert would, find what is weak, and suggest clear fixes.

**What to review**
- The file is `mfsl-mockup/fresh-short.html`. It is one HTML page with many screens.
- To open it, run `node rangesrv.js "$PWD/mfsl-mockup"` from the scratchpad folder, then go to `http://localhost:8772/fresh-short.html`.
- Use Playwright to look at each screen at 390 px (phone) and 1280 px (desktop). Take screenshots and look at them. Click through the screens like a real visitor would.
- Screens to cover:
  - `#home`: hero, Ready trips (filter chips), 0 shop stops, crew, Who's coming, How do you want to feel, 4×4, How it works, Where every dollar goes, Real trips, basics
  - `#all-trips`
  - one trip page, e.g. `#the-classic` or `#honeymoon` (map, day plan, add-ons, price panel)
  - `#plan`: the Kotiya planner, 6 steps and the result
  - `#things-to-do`, one `#do/<id>` activity page, one `#area/<slug>` page
  - `#cart` and the book/pay step
- Background notes are in `mfsl-mockup/DESIGN.md`, `mfsl-mockup/catalogue-plan.md`, `mfsl-mockup/kotiya-plan.md`, `mfsl-answers.md` and `uxtest-report.md`. Read them before you judge.

**Facts about the business**
- It is a small local crew based in Elpitiya, in the south of Sri Lanka.
- They run private trips with a car and a driver-guide, and they promise 0 shop stops.
- Kotiya, a leopard mascot, helps visitors plan.
- Prices are shown in USD. Bookings take a 30% deposit.
- The main buyers are from the UK, Europe, Australia and India.
- Competitors include Book Lanka, Look Lanka, big tour sites such as GetYourGuide, Viator and TourRadar, and local drivers who sell on WhatsApp.

**Rules you must respect**
- Never name car models or brands. Say "4×4".
- Text on the site must stay short and simple. Do not suggest long explanations.
- Review customer-facing screens only. The crew's own tools are out of scope.
- Prices, photos, reviews and day plans are **samples**. Do not count them as false claims. Instead, list which real facts the owner must supply.
- Only the owner decides business rules. If a fix needs a business decision, mark it **"Owner decision"** and give your recommended answer.
- Do not invent facts or numbers. If you rely on market knowledge, say how sure you are (High / Medium / Low). Cite a source when you can.

**What to give back** (the same format for all 3)
1. **Score card**: give each area in your role a score out of 10, with one line saying why.
2. **Top 5 problems**, worst first. For each one give:
   - the screen
   - what is wrong
   - why it costs bookings or trust
   - evidence (a screenshot path or what you clicked)
3. **Fixes**: one fix for each problem. For each fix give:
   - what to change
   - the effort (S / M / L)
   - the expected impact (High / Medium / Low)
   - whether it is a design fix or an **Owner decision**
4. **Quick wins**: up to 5 changes that each take under an hour.
5. **Bigger ideas**: up to 3 new features or plays worth adding, and why they would work in Sri Lanka.
6. **Keep**: up to 5 things that already work well and must not be broken.

Write in simple English. Use short sentences and tables. Keep it to about 800 words or fewer. Do not edit any files.

---

## Role 1: Digital marketing expert (travel, direct bookings)

You have 10+ years of experience growing direct bookings for small travel brands against OTAs (big online booking sites). Judge the site as a **marketing and conversion** expert.

Check these areas:
- **Message:** is it clear within 5 seconds what this is, who it is for and why it beats the others? Do "0 shop stops" and "local crew" come through?
- **Trust:** what proof is missing? Think of reviews, licence, real faces, guarantees, payment safety and the deposit and cancel terms.
- **Conversion path:** what are the steps to a booking or a WhatsApp chat? Where do people drop off, and what pulls them back? Look at the calls to action, the price display and urgency (honest urgency only).
- **SEO and content:**
  - page titles
  - whether the trip and activity pages can rank (e.g. "Sri Lanka honeymoon tour", "Yala safari from Mirissa")
  - content gaps compared with competitors
- **Channels:**
  - how the site works with Instagram, TikTok, Google Business, TripAdvisor and WhatsApp
  - what to measure (the events to track)
  - remarketing and email capture without being pushy
- **Pricing presentation:**
  - whether USD per trip vs per person reads well
  - the deposit wording
  - how the price looks next to OTAs

---

## Role 2: UI/UX expert (mobile-first booking flows)

You are a senior product designer who has shipped booking flows for travel or marketplace apps. Judge **usability, clarity and the interface**.

Check these areas:
- **First visit on a phone:**
  - how the page is ordered
  - whether the page is too long
  - whether each section earns its place
  - whether there are repeats or competing calls to action
- **Navigation:**
  - can visitors always tell where they are and how to go back?
  - is it clear how the Ready trips, the Kotiya planner, Things to do and the basket fit together? Can people get confused between them?
- **Kotiya planner:**
  - Do the 6 steps feel quick?
  - Do the choices make sense?
  - Does the result feel worth it?
  - Is the Back/Edit behaviour right?
- **Trip page:**
  - the map, day plan and add-on chips
  - the price panel and the bottom bar
  - whether editing feels safe
- **Booking:**
  - the form length and errors
  - the deposit step
  - the basket with trips and activities mixed together
- **Accessibility:**
  - contrast
  - tap targets of at least 44 px
  - focus order
  - screen-reader labels
  - reduced motion
  - text at 320 px
- **Visual system:**
  - consistent type, spacing, buttons and chips
  - motion that helps rather than distracts
  - whether it feels premium enough for the 4×4 and luxury trips
- Compare it with the flows of the best apps (Airbnb, GetYourGuide, Klook, Viator). Name the specific pattern you would borrow.

---

## Role 3: Inbound travel expert (Sri Lanka tour operations)

You have run an inbound tour company in Sri Lanka for 10+ years and you know the SLTDA (Sri Lanka Tourism Development Authority) rules, driver-guides, hotels and seasons. Judge whether the **product is real, sellable and safe to deliver**.

Check these areas:
- **Trips and routes:**
  - Are the 10 trips realistic?
  - Check drive times, day order, the number of nights per stop, and whether any day is too rushed.
  - Are there gaps in the range compared with what tourists really buy (e.g. Ayurveda, surf, trekking, Jaffna/north, a pilgrimage, combos with India or the Maldives)?
- **Seasons:**
  - the two monsoons, and the right coast for each month
  - whale season and Minneriya gathering months
  - Yala closure times
  - Does the site warn people or adapt to the season?
- **Activities:**
  - Are the inclusions realistic, given park fees, jeep costs, permits and the foreign-visitor ticket prices for Sigiriya and the Temple of the Tooth?
  - Are the sample price levels in a believable range? Mark each as low, fair or high, and say how sure you are.
- **Operations risk:**
  - what can go wrong when it is delivered (the train booking, safari slots, the whale-watching code of conduct, child seats, the driver's rest and lodging)
  - what the site promises that may be hard to keep
- **Legal and trust:**
  - SLTDA registration and licensed guides
  - insurance
  - the deposit, cancellation and refund terms that buyers expect
  - what must be shown on the site
- **Selling:**
  - what source markets want (UK, Germany, Australia, India, China)
  - the price per night against local competitors
  - whether "private car + driver-guide" is positioned right against group tours and self-drive

---

## Merge step (run after all 3 reports are in)

You are the lead reviewer. Read the 3 reports and write one combined report.

1. **Agreements:** list the problems 2 or more experts found. These go first.
2. **Conflicts:** list where the experts disagree. Give your recommendation and the reason in one line.
3. **One ranked action list**, at most 15 items. Rank by impact on bookings and trust first, then by effort. For each item give:
   - the screen
   - the fix
   - the effort
   - the impact
   - which expert(s) raised it
   - whether it is a design fix or an Owner decision
4. **Owner questions:** the decisions and real facts the owner must provide. Give one recommended answer for each.
5. **Keep list:** what must not change.
6. **Overall score out of 10** in 3 areas (marketing, UX and travel product), with one line each.

Write in simple English: short sentences, tables, no jargon. Save the result as `expert-audit-report.md` in the scratchpad folder.
