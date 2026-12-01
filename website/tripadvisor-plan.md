# Plan: Tripadvisor-style improvements (2026-12-01)

**Sources:**
- Dulan's Tripadvisor screenshots: Ella and Sinharaja day trips, and the Nine Arches Bridge place page.
- Mobbin screens: Tripadvisor, Viator, Klook, GetYourGuide, Trip.com, Google Maps.

**Not copied:**
- Star ratings, "Travellers' Choice", "Lowest price guarantee" and "booked 54 days ahead". These need real data or the owner.

## Decisions (Dulan, 2026-12-01)

| # | Question | Answer |
| --- | --- | --- |
| 1 | What to build | All 4: place pages, phone details list, timeline plan, photo counter |
| 2 | Bottom bar price | Per person, large; the group total, small ("USD 2,710 per person · USD 5,420 for 2 · Luxury") |
| 3 | Which places | The 12 main stops + famous sights |
| 4 | Ticket prices and opening hours on place pages | No. Nothing that goes out of date |
| 5 | Day details in the timeline | A short line + "See details" |
| 6 | Details list | Phones only. Computers keep the open sections and the jump tabs |

## 1. Place pages (`#place/<id>`)

**Main stops (12):**
- Sigiriya, Polonnaruwa, Anuradhapura
- Kandy, Nuwara Eliya, Ella
- Yala, Udawalawe
- Galle, Mirissa, Trincomalee, Arugam Bay

**Famous sights (proposed, 10; Dulan to check):**

| Sight | Place |
| --- | --- |
| Sigiriya Rock | Sigiriya |
| Pidurangala Rock | Sigiriya |
| Dambulla cave temple | Dambulla |
| Minneriya elephants | Minneriya |
| Temple of the Tooth | Kandy |
| Kandy to Ella train | Kandy–Ella |
| Nine Arches Bridge | Ella |
| Little Adam's Peak | Ella |
| Galle Fort | Galle |
| Whale watching | Mirissa |

**Each page has:**
1. Photo with a counter ("1/3") and full-screen view. Sample photos, labelled.
2. Name, the area it is in, and a short "what it is" (2–3 lines + "Read more").
3. Key facts with icons:
   - best time of day
   - best months (from our season data)
   - how long
   - how hard
   - what to wear (temples)
4. **Our trips that visit it:** trip cards with the price per person.
5. **Things to do here:** our activities, with "Ticket included in our trips" where true.
6. **More to explore** chips with counts, e.g. "Trips (6)", "Things to do (3)", "Nearby places (2)".
7. **Nearby:** 2–3 place cards with the drive time (from our route data).
8. Search title: "<Place>, Sri Lanka: best time, how to visit, private tours". Google description from the seo-specialist agent.

**Links into place pages:**
- place names in the trip timeline and in "Where you stay"
- Highlights
- the Things to do pages

**Not on the pages:** ticket prices, opening hours, ratings, rankings.

## 2. Phone details list (phones only, under 640 px)

- Under the day plan, a tap-to-open list:
  - What's included
  - What to expect (the "Is this trip right for you?" box)
  - Pickup and drop-off (airport pickup, last day)
  - Accessibility (easy walking, the easier choice on hard days)
  - Languages (English; German on request)
  - Cancelling and changes
  - Help (WhatsApp, email, call me back, safety)
- **"See all details"** opens one sheet with tabs for the same sections.
- **Key facts with icons** under the trip title, on all screen sizes:
  - Private
  - N nights · N+1 days
  - Airport pickup
  - English (German on request)
  - Move your dates once, free
- Computers keep the open sections and the jump tabs.

## 3. Timeline plan (all screen sizes)

- Numbered dots on a dotted line. One dot for each stop on the map.
- Each day shows:
  - the place (links to its place page)
  - the title
  - the drive time
  - "Ticket included" tags
  - "You pass by …" (towns on the way, from our route data)
- **"See details"** opens:
  - the "Don't miss" tip and the photo
  - meals and effort
  - the easier choice
  - extras to add
- Start: "Airport pickup". End: "Back to the airport".

## 4. Photo counter

- "1/5" on the trip gallery and on place pages.
- Tap a photo to see it full screen. Swipe, or use the arrow keys. Escape closes it.

## 5. Bottom bar

- **Large:** "USD 2,710 per person"
- **Small:** "USD 5,420 for 2 · Luxury · sample"
- Button: "Book" (unchanged).

## Checks

- Test at 320, 390, 768 and 1280 px: no sideways scrolling and no page errors. The old test sets must still pass.
- Every place fact must be general and stable. The seo-specialist agent drafts the place-page titles and descriptions.
