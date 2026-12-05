# Things to do in Sri Lanka: research brief (MadeForSriLanka, 2026-12-05)

MadeForSriLanka sells private round trips in Sri Lanka with one driver-guide. We need a researched list of about 100 things to do,
so our trips can be matched to what travellers feel like ("what calls you"). This is research only: nothing goes on the website.

## Hard rules
- NEVER invent data. Every price, ticket, month or popularity number needs a source URL you actually opened, and the date you saw it.
  If you can't find it, write null and say why in "notes". A wrong number is worse than null.
- Prices: record the ORIGINAL amount and currency from the source (LKR, USD, EUR...). Do not convert; the supervisor converts all at one rate.
- Photos: REFERENCE LINKS ONLY (Dulan's decision): 1–3 links to pages showing a good photo of the thing (Wikimedia Commons, Unsplash, official sites, travel sites are all fine as references). Never download images. They will not be used on the site.
- Ethics: include popular things even if questionable (e.g. elephant rides, Pinnawala), but set "ethics_flag" with a short reason. The owner decides.
- No competitor bashing. Naming tour sellers as price sources is fine.
- Plain, simple English (the owner reads English as a second language).
- Today is 2026-12-05. Prefer 2025–2026 prices; note the year if older.

## Fields (one JSON object per thing to do)
{
  "id": "kebab-case-id",
  "existing_id": null,                     // if it is one of our 18 existing ones (list below), their id
  "name_feel": "Spot a leopard at sunrise",// a short feeling line, verb first, max 7 words
  "name_plain": "Yala National Park jeep safari",  // the words people search
  "place": "Yala National Park",
  "region": "south-east",                  // one of: cultural-triangle, kandy-hills, south-coast, south-east, east-coast, north, west-colombo, north-west, island-wide
  "nearest_stop": "yala",                  // one of: airport, colombo, negombo, sigiriya, polonnaruwa, anuradhapura, kandy, nuwara, ella, yala, udawalawe, galle, mirissa, hikkaduwa, bentota, elpitiya, trinco, arugam, jaffna, none
  "drive_from_stop": "20 min",             // rough drive from that stop, from a source or a map; null if unknown
  "tags": ["wild"],                        // any of: wild, beach, hist, calm (tea hills, slow, green), adv, loc (local life, food, village), rom (romantic), soc (nights out)
  "tile": "wild",                          // the ONE best of: wild, beach, hist, tea, adv, loc  (tea = hill country / calm)
  "what": "Two simple sentences on what you do and see.",
  "duration_hours": 4,
  "best_time_of_day": "early morning",
  "best_months": [1,2,3,4,5],              // 0 = Jan ... 11 = Dec; null if all year; from a source
  "months_source": "url",
  "closed_or_off": "Park closed Sep–Oct",  // or null
  "effort": "Easy",                        // Easy, Moderate, Hard
  "kids_ok": true,
  "min_age": null,
  "ticket": { "amount": 25, "currency": "USD", "per": "foreign adult", "child": 12.5, "source": "url", "seen": "2026-12-05", "notes": "plus service charge and VAT" },   // the official gate/entry ticket for a foreign adult; null if free or none
  "tour": { "low": 40, "high": 90, "typical": 60, "currency": "USD", "per": "adult", "what_it_includes": "jeep, tracker, ticket", "sources": ["url1","url2","url3"], "seen": "2026-12-05" },  // what a tourist usually pays for the whole activity; at least 3 public listings (GetYourGuide, Viator, Klook, TripAdvisor, local operators); null if not sold as an activity
  "popularity": { "signal": "TripAdvisor reviews", "value": 12000, "source": "url" },  // or rank, or null
  "why_attracts": "One line: why travellers want it.",
  "ethics_flag": null,
  "photo_refs": ["url"],
  "notes": "",
  "confidence": "high"                     // high, medium, low (how sure the prices and facts are)
}

## What to aim for
- Mix: the famous must-dos first, then things that attract our kind of guest (couples, families, friends, slow travellers): food, village life, nature, wellness, adventure, romance, nights out.
- Not just sights: experiences (cooking class, tea plucking, surf lesson, train ride, balloon, ayurveda, festivals).
- Avoid duplicates inside your region; another expert covers each other region.
- Our 18 existing things to do (include each one that is in your region, with existing_id):
yala = Spot a leopard at sunrise (Yala National Park) tags:wild
minneriya = Watch a hundred elephants gather (Minneriya) tags:wild
udawalawe = Elephant safari at Udawalawe (Udawalawe) tags:wild
whales = Meet a blue whale at dawn (Mirissa) tags:beach,wild
snorkel = Snorkel with turtles (South coast) tags:beach
tube = Float down a quiet river on a tube (Near Elpitiya) tags:adv,calm
sigiriya = Climb the palace on a rock (Sigiriya) tags:hist,adv
dambulla = Dambulla cave temple (Dambulla) tags:hist
tooth = Temple of the Tooth (Kandy) tags:hist,loc
polonnaruwa = Old city ruins by bike (Polonnaruwa) tags:hist,adv
galle = Galle Fort at sunset (Galle) tags:rom,hist
train = Ride the train through tea hills (Kandy to Ella) tags:calm
adams = Sunrise hike, Little Adam's Peak (Ella) tags:adv,calm
tea = Tea factory visit and tasting (Hill country) tags:calm,loc
cook = Cook rice and curry with a family (Elpitiya) tags:loc
homestay = A night in a village homestay (Elpitiya) tags:loc,calm
falls = Hidden waterfalls by 4×4 (Around Elpitiya) tags:adv
rafting = White-water rafting (Kitulgala) tags:adv


## Output
Write a JSON array (valid JSON, no comments) to the file path given in your task. Then reply with: how many items, how many with ticket and tour prices found, and any doubts.
