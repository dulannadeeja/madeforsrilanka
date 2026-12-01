# Search words check (2026-12-01)

## Method

- I collected Google's search suggestions (the words Google offers as you type) for 5 countries:
  - UK (English)
  - Australia (English)
  - Germany (German)
  - Netherlands (Dutch)
  - Switzerland (German)
- I used 64 starting phrases. Raw data: `kw/ac.json`.

**Limits:**
- Suggestions show *what* people type, not *how many*.
- For monthly numbers we need a keyword tool. The Ahrefs connector exists, but it is not signed in.
- Suggestions also include Indian searches ("from Mumbai") and cricket ("tour of England"). I ignored these.

## 1. What people type, by country

| Need | UK / AU (English) | Germany / Switzerland | Netherlands |
| --- | --- | --- | --- |
| A plan | **sri lanka itinerary 7 / 10 / 14 days, 2 weeks, 3 weeks** | **sri lanka route 2 wochen / 3 wochen**, sri lanka rundreise 2 wochen | **sri lanka rondreis 2 / 3 / 4 weken**, sri lanka route 3 weken |
| A driver | **sri lanka private driver**, private tours with driver, driver hire, driver guide, **driver cost per day** | **sri lanka mit fahrer / privater fahrer**, rundreise mit fahrer, fahrer buchen kosten, **privater fahrer deutsch** | **sri lanka privé chauffeur**, rondreis met chauffeur, privéchauffeur kosten |
| Price | 2 weeks cost, 10 days trip cost, private tours with driver price | 2 wochen kosten, rundreise 3 wochen kosten | 3 weken kosten, privéchauffeur kosten |
| Round trip + beach | safari and beach holidays | **rundreise mit anschließendem badeurlaub** (round trip, then a beach stay), rundreise und baden | — |
| + Maldives | **sri lanka and maldives holiday / packages / honeymoon** | sri lanka und malediven **kombi**, 2 / 3 wochen | rondreis sri lanka malediven 3 weken |
| Families | 2 weeks with kids, family holiday july / august | rundreise 2 wochen mit kindern, familienrundreise | **rondreis met kinderen**, zomervakantie |
| Month / season | **sri lanka in december / january / november**, best time to visit (beaches, wildlife, with family, whales) | **beste reisezeit** (rundreise, november, süden, surfen) | **beste reistijd** (november, zuiden, oost) |
| Ayurveda | ayurveda retreat, resort | **ayurveda kur**, **kur und rundreise**, kur kosten | — |
| Not our customers | backpacking, budget, reddit | backpacking, **auf eigene faust** (on your own), **kleingruppe** (small group) | backpacking |

## 2. What this tells us

1. **People search in days and weeks, not nights.** "14 days", "2 weeks", "2 Wochen", "3 weken". Our site says only "14 nights".
2. **"Private driver" is the main way Europeans search for our kind of product.** It appears in all 5 countries, in 3 languages. Our site says "driver-guide" and "private". The words "private driver" appear only once. "Itinerary" does not appear at all.
3. **They want the cost.** "cost per day", "kosten", "price". We show real prices, so this is a strong match.
4. **The Germans have a fixed phrase for our best seller:** "Rundreise mit anschließendem Badeurlaub" (a round trip, then a beach stay). This is Two Weeks in Paradise.
5. **Sri Lanka + Maldives** is a named search in every market. ("Kombi" in German.)
6. **Month searches are big:** "sri lanka in December", "beste Reisezeit November". We already have the month fit, but no page for each month.
7. **German speakers ask for a German-speaking driver:** "privater Fahrer deutsch", "rundreise deutschsprachig".
8. **Our feeling names ("First Love", "Two Weeks in Paradise") are never searched.** That is normal. Feeling names sell on the page. Search words bring people to the page.

## 3. Our site today

| Check | Now |
| --- | --- |
| Page title of the site | "MFSL Short Flow" (a working title) |
| Page description for Google | None |
| Trip page title | "Two Weeks in Paradise: 14-night Sri Lanka tour" |
| "private driver" on the site | 1 time |
| "itinerary" on the site | 0 times |
| Days shown next to nights | No |

## 4. Recommendations (no owner decision needed)

| # | Change | Example |
| --- | --- | --- |
| 1 | **Search title on each trip page** = search words first, feeling name second | "Sri Lanka 2-week itinerary with a private driver · Two Weeks in Paradise" |
| 2 | **Show days next to nights** | "14 nights · 15 days" |
| 3 | **Plain line under each name uses search words** | "2-week round trip, then 5 beach days" |
| 4 | **Say "private driver-guide"** in the hero, the cards and the Included list | "Your own private driver-guide, the whole trip" |
| 5 | **A price-per-day line** on the trip page | "About USD 99 per person per day" |
| 6 | **Name the Sri Lanka + Maldives trip clearly** | "Sri Lanka & the Maldives" in the plain line |
| 7 | **Real site title and Google description** | "MadeForSriLanka · Private Sri Lanka tours with a driver-guide" |

**Later (needs more work or the owner):**
- Month pages ("Sri Lanka in December").
- German and Dutch pages using their own words ("Rundreise mit Fahrer", "rondreis met privéchauffeur").
- Real monthly numbers from a keyword tool.
