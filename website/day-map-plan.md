# Plan: folding days, stops and a full-screen map (2026-12-01)

**Source:** Dulan's Tripadvisor screenshots of a 10-day Sri Lanka tour: the itinerary, the folding days and the full-screen map.

## Decisions (Dulan, 2026-12-01)

| # | Question | Answer |
| --- | --- | --- |
| 1 | Days | They fold. Day 1 starts open. The first 3 day rows show, then "See N more days" |
| 2 | Inside a day | Numbered stops + a meals line |
| 3 | Map | A small preview + "View map", which opens a full-screen map with day tabs, pins and swipe cards |
| 4 | "See details" on a stop | A pop-up sheet over the trip, with a link to the place page |

## 1. Folding days

- Each row reads "Day 1: Airport, Sigiriya" with ⌃ / ⌄, plus the effort tag and the drive time.
- Day 1 starts open. Tap a row to open or close it.
- Only the first 3 rows show at first. A **"See 8 more days"** button shows the rest.
- Beach nights, the last night by the airport and the fly-home day stay as rows at the end.
- **PDF:** every day is open.

## 2. Stops inside a day

The dots are numbered within the day:

1. **Start:**
   - Day 1: "Airport pickup when you land"
   - other days: "From your hotel in Kandy"
2. **One stop for each place or activity**, from our day data:
   - the name (links to the place page when there is one)
   - how long it takes (from our activity data; general)
   - "Ticket included", or "Add for USD 30" (with the + button)
   - "See details"
3. **Night in <place>**, with the hotel name, or "Fly home" on the last day.

Under the stops:
- a meals line: "Breakfast included" / "Dinner on your own tonight" / "Village lunch included"
- drive time and km, and "You pass by …"
- the easier choice, when "Easy walking" is ticked

## 3. Map

- **Trip page:** a small map preview, about 200 px high, with a **"View map"** button.
- **Full-screen map:**
  - Day 1 · Day 2 · … tabs at the top
  - pins labelled "DAY 1", "DAY 2" …
  - swipe cards at the bottom, one for each stop: photo, "Day 1 · Stop 2", name, how long, "See details"
- A tap on a day tab or a card moves the map to that stop. A swipe on the cards moves the map too.
- Close with ✕ or Escape. The same map works on phones and computers.
- The map uses our existing real map data (OpenStreetMap).

## 4. "See details" sheet

- A pop-up over the trip page with:
  - photo (sample)
  - name and area
  - what it is
  - the "Don't miss" tip
  - how long, how hard, best time of day
  - "Ticket included" or the add-on price
- A link **"More about <place>"** opens the place page.
- Close with ✕, Escape or a tap outside.

## Not copied

- "Admission excluded" for tickets we include. We say what is true for our trips.
- Price "per group". We keep the price per person + the group total (decided earlier).

## Checks

- Test at 320, 390, 768 and 1280 px: no sideways scrolling, no page errors.
- The old test sets must pass.
- Check the PDF printout, keyboard use (Tab, Enter, Escape) and the screen reader labels.
