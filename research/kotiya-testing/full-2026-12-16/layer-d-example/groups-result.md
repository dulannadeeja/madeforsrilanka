# Layer D: real-life groups through the planner

3 groups. Made by `app/src/sweep/kotiya-groups.sweep.ts` (no AI).

| Group | Trip | Nights (asked) | Hotel changes | Long days | Price for the group (USD) | Kotiya = page = Book | Flags |
| --- | --- | --- | ---: | ---: | ---: | --- | --- |
| x1 Runner example (not an expert group): grandparents and two grandchildren aged 5-12, March, 10 nights | Little Explorers | 10 (10) set | 6 | 0 | 4645 | yes | manyOneNight, hardDay |
| x2 Runner example (not an expert group): honeymooners who surf, August, 12 nights | Honeymoon on the Sunrise Coast | 12 (12) set | 3 | 0 | 4665 | yes | mainNotTile |
| x3 Runner example (not an expert group): solo traveller, easy walking, November, 7 nights | In the Footsteps of Sita | 7 (7) set | 4 | 0 | 1315 | yes | okMonth:culture-temples |

## x1 Runner example (not an expert group): grandparents and two grandchildren aged 5-12, March, 10 nights

```json
{
 "id": "x1",
 "label": "Runner example (not an expert group): grandparents and two grandchildren aged 5-12, March, 10 nights",
 "answers": {
  "who": "family",
  "kids": "2,2",
  "ages": "5-12",
  "pace": [
   "fewer"
  ],
  "mon": 2,
  "len": 10,
  "feel": [
   "wild",
   "beach"
  ],
  "sp": [
   "stepfree"
  ],
  "level": "Boutique"
 },
 "trip": "family-island",
 "name": "Little Explorers",
 "route": "main",
 "how": "first",
 "why": {
  "tiles": [
   "wild",
   "beach"
  ],
  "month": "great"
 },
 "asked": 10,
 "nights": 10,
 "ownNights": 12,
 "nightsNote": "set",
 "keep": null,
 "addedAt": {},
 "beachNights": 0,
 "cut": {
  "5": 1,
  "7": 1
 },
 "stops": 7,
 "hotelChanges": 6,
 "oneNightStops": 5,
 "hardDays": [
  "Climb the palace on a rock"
 ],
 "longDays": [],
 "people": {
  "adults": 2,
  "kids": 2
 },
 "price": 4645,
 "perPerson": 1161,
 "pagePrice": 4645,
 "bookPrice": 4645,
 "sameEverywhere": true,
 "ticked": [],
 "also": [
  "Leopards & Whales (5 nights)",
  "First Love (7 nights)"
 ],
 "chips": {
  "has": [],
  "ask": [],
  "none": []
 },
 "notes": [
  "6 hotel changes in 10 nights. Most stops are one night. For fewer moves, ask us to skip a stop, or choose a trip with longer stays."
 ],
 "goodToKnow": [
  "You told us: stepfree. We send this with your plan.",
  "Longest drive on the trip: Kandy to Nuwara Eliya, about 3 h 10 min.",
  "Airport drives: about 3 h 50 min on arrival and about 2 h 50 min at the end.",
  "Vegan or vegetarian food is easy: rice and curry has many vegetable dishes. Tell us about any allergy.",
  "Boutique hotels: most have a pool. Need a pool? Tell us, and we check each hotel.",
  "**Step-free room: tell us, and we ask each hotel. The car carries a folding wheelchair or walker."
 ],
 "flags": [
  "manyOneNight",
  "hardDay"
 ],
 "link": "/trips/family-island?adults=2&level=Boutique&ages=8%2C8&cut=5%3A1%2C7%3A1&mon=2&needs=stepfree"
}
```

## x2 Runner example (not an expert group): honeymooners who surf, August, 12 nights

```json
{
 "id": "x2",
 "label": "Runner example (not an expert group): honeymooners who surf, August, 12 nights",
 "answers": {
  "who": "honeymoon",
  "pace": [],
  "mon": 7,
  "len": 12,
  "feel": [
   "beach",
   "adv"
  ],
  "sp": [
   "surf"
  ],
  "level": "Luxury"
 },
 "trip": "summer-honeymoon",
 "name": "Honeymoon on the Sunrise Coast",
 "route": "main",
 "how": "first",
 "why": {
  "tiles": [
   "beach",
   "adv"
  ],
  "month": "great"
 },
 "asked": 12,
 "nights": 12,
 "ownNights": 10,
 "nightsNote": "set",
 "keep": null,
 "addedAt": {},
 "beachNights": 2,
 "cut": {},
 "stops": 4,
 "hotelChanges": 3,
 "oneNightStops": 0,
 "hardDays": [
  "Sunrise on the rock"
 ],
 "longDays": [],
 "people": {
  "adults": 2,
  "kids": 0
 },
 "price": 4665,
 "perPerson": 2333,
 "pagePrice": 4665,
 "bookPrice": 4665,
 "sameEverywhere": true,
 "ticked": [
  "nilaveli-marble-beach"
 ],
 "also": [
  "Sunrise Coast & Ancient Kings (12 nights)",
  "Two Weeks in Paradise (14 nights)"
 ],
 "chips": {
  "has": [],
  "ask": [
   "surf"
  ],
  "none": []
 },
 "notes": [
  "3 hotel changes in 12 nights"
 ],
 "goodToKnow": [
  "Longest drive on the trip: Kandy to Sigiriya, about 2 h 30 min.",
  "Airport drives: about 3 h 30 min on arrival and about 7 h at the end.",
  "Vegan or vegetarian food is easy: rice and curry has many vegetable dishes. Tell us about any allergy.",
  "Luxury hotels: the best hotel at each stop. Need a pool? Tell us, and we check each hotel.",
  "Step-free room: tell us, and we ask each hotel. The car carries a folding wheelchair or walker."
 ],
 "flags": [
  "mainNotTile"
 ],
 "link": "/trips/summer-honeymoon?adults=2&level=Luxury&nd=2&hm=1&mon=7&adds=nilaveli-marble-beach"
}
```

## x3 Runner example (not an expert group): solo traveller, easy walking, November, 7 nights

```json
{
 "id": "x3",
 "label": "Runner example (not an expert group): solo traveller, easy walking, November, 7 nights",
 "answers": {
  "who": "solo",
  "pace": [
   "easy"
  ],
  "mon": 10,
  "len": 7,
  "feel": [
   "hist"
  ],
  "sp": [],
  "level": "Simple"
 },
 "trip": "ramayana-trail",
 "name": "In the Footsteps of Sita",
 "route": "main",
 "how": "first",
 "why": {
  "tiles": [
   "hist"
  ],
  "month": "ok"
 },
 "asked": 7,
 "nights": 7,
 "ownNights": 7,
 "nightsNote": "set",
 "keep": null,
 "addedAt": {},
 "beachNights": 0,
 "cut": {},
 "stops": 5,
 "hotelChanges": 4,
 "oneNightStops": 3,
 "hardDays": [],
 "longDays": [],
 "people": {
  "adults": 1,
  "kids": 0
 },
 "price": 1315,
 "perPerson": 1315,
 "pagePrice": 1315,
 "bookPrice": 1315,
 "sameEverywhere": true,
 "ticked": [],
 "also": [
  "Culture & Temples (5 nights)",
  "First Love (7 nights)"
 ],
 "chips": {
  "has": [],
  "ask": [],
  "none": []
 },
 "notes": [
  "Nov: Some rain in the hills this month.",
  "4 hotel changes in 7 nights. Most stops are one night. For fewer moves, ask us to skip a stop, or choose a trip with longer stays."
 ],
 "goodToKnow": [
  "Longest drive on the trip: Ella to Mirissa, about 4 h 40 min.",
  "Airport drives: about 3 h 30 min on arrival and about 3 h 20 min at the end.",
  "Vegan or vegetarian food is easy: rice and curry has many vegetable dishes. Tell us about any allergy.",
  "Simple hotels: a pool where possible. Need a pool? Tell us, and we check each hotel.",
  "Step-free room: tell us, and we ask each hotel. The car carries a folding wheelchair or walker."
 ],
 "flags": [
  "okMonth:culture-temples"
 ],
 "link": "/trips/ramayana-trail?adults=1&level=Simple&mon=10"
}
```

