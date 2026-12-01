# Visitor test, round 2: 12 visitors, version 61 (2026-11-30)

Each visitor is an AI tester acting as a real person, with a real behaviour: scanner, comparer, careful reader, planner user, WhatsApp-first, price hunter, organiser or niche seeker. Screenshots are in `scratchpad/uxtest/r2-*/`. Notes for each visitor are in `r2-notes.md`.

## 1. What each visitor did

| Visitor | Market | Behaviour | Trip | Outcome | Sure |
| --- | --- | --- | --- | --- | --- |
| James & Sophie, before the Maldives | UK | Fast decider | The Classic, Luxury | **Booked** | 7 |
| Chloe + 3 friends, July | UK | Impatient scanner | Surf & Adventure | Sent plan → WhatsApp group | 8 |
| Andreas & Petra, February, 3 weeks | DE | Comparison shopper | Three-Week Island + German guide | Sent plan (comparing 3 companies) | 8 |
| Hans & Ruth, January, 4 weeks | CH | Planner user | Winter Sun, Slowly | Sent plan | 8 |
| Sanne, family, August | NL | Careful reader | Summer Family + 4 beach nights | Sent plan | 7 |
| Kylie, family, Sep–Oct | **AU** | One-thumb scanner | Summer Family | Sent plan to her partner | 7 |
| Mia & Josh, Christmas, 3 weeks | **AU** | Price hunter | Christmas & New Year + 7 beach nights | Sent plan + basket | 6 |
| Tom & Leah, Easter, budget | **UK** | Price hunter, nervous | Surf & Adventure + 2 nights | Sent plan | 6 |
| Priya, 7 people, 3 generations | **UK** | Organiser | Family Island | Sent plan → WhatsApp | 6 |
| Graham & Lorraine, April, walking stick | **AU** | WhatsApp-first | Three-Week Island | WhatsApp | 7 |
| Camille, solo woman, March | FR | Safety first | No fit (Ayurveda Retreat via Kotiya) | Sent plan by email | 4 |
| Martin, birdwatcher, November | **UK** | Niche seeker | No fit | WhatsApp for a custom trip | 4 |

- **Nobody left.** 1 booked, 9 sent the plan to themselves, and 2 went to WhatsApp.
- "Send me this plan" did its job: it is how most careful buyers keep the trip.

## 2. Scores (out of 10)

**Same 6 Europeans, round 1 → round 2**

| | Round 1 | Round 2 |
| --- | --- | --- |
| Found my kind of trip | 5.2 | **8.2** |
| Clear difference between trips | 5.0 | **6.3** |
| Trust in the fit (season, pace, budget) | 4.7 | **6.8** |
| Good fits (found 8 or more) | 1 of 6 | **5 of 6** |

**All 12 visitors, round 2**

| Measure | Average |
| --- | --- |
| Found my kind of trip | 7.3 |
| Clear difference between trips | 6.0 |
| Trust in the fit | 6.5 |
| Trust in the company | 6.5 |
| Would book online | **4.0** |
| Would enquire / send the plan | **7.9** |

**What worked:**
- the month chips with Great / OK / Not ideal and a reason (praised by 11 of 12)
- "Pick this if…"
- the clear price breakdown and the Included / Not included boxes
- the honest German-guide note
- "Send me this plan"

## 3. Bugs to fix first (money and numbers)

| # | Bug | Found by |
| --- | --- | --- |
| 1 | **The "Book this trip" card button ignores the hotel level.** The card shows Luxury USD 2,820; the pay sheet charges Comfort USD 1,490. | James |
| 2 | **"Send me this plan" shows the wrong numbers:**<br>• nights always "+2", even when 4 or 7 beach nights were chosen<br>• the Ayurveda treatment line is left out (USD 2,650 instead of 3,250)<br>• the German guide and the month are left out | Mia, Sanne, Camille, Andreas, Hans |
| 3 | **Choices leak between trips.** Beach nights from one trip carry into the next (Deep Dive showed 17 nights). The basket silently replaces a trip. | Andreas, Mia |
| 4 | **Nights don't match the day plan.** The last day is the airport day, so trips look one night short. Summer Family's days add to 13, not 14. The summer surf route adds to 9, not 10. | Hans, Graham, Sanne, Chloe |
| 5 | **The line items don't add up to the total by USD 1–2** (rounding). Our decided rule: round inside a line, never a gap. | Tom, Chloe |
| 6 | **The beach nights card sits after the "then fly" day.** The beach note says "south" even on the summer route. | Sanne, Chloe |
| 7 | **Season labels contradict themselves:**<br>• Winter Sun says "Dec–Mar" next to "Great in April"<br>• Summer Family says "Jul–Aug" next to "Great in Sep", then "Not ideal" in Oct<br>• the Christmas trip is listed for August | Graham, Kylie, Sanne |
| 8 | **The trip count differs:** the menu says 27, the home page 21, the list 20. | 5 visitors |
| 9 | **Chips don't match what people mean:**<br>• "Slow & easy" shows trips with Hard days<br>• "Solo" hides the calm trips<br>• "Couples" hides Surf | Graham, Camille, Mia |
| 10 | **The group isn't carried through.** After choosing Families, Friends, Solo or 4 people, cards and trip pages still say "for 2". "Make it yours" starts on Couple. The button says "Share with my partner". Clicking USD resets people to 2. | 7 visitors |
| 11 | **Kotiya:**<br>• family size stops at 2 adults + 3 children<br>• a month looks already picked<br>• the Ayurveda tick turns the whole trip into the 14-night retreat<br>• its answers aren't used on All trips | Priya, Martin, Camille, Hans |
| 12 | **Small things:**<br>• picked chips scroll out of view<br>• the sticky header covers the sort<br>• the send-plan email box is unstyled<br>• the phone example is always +44<br>• "Leopards at gate opening" comes after a 6-hour drive<br>• "Lowest price" sort isn't by price<br>• missing hotels (Udawalawe, beach extension)<br>• the Hills & Train photo is a beach breakfast | many |

## 4. Gaps

**Already decided in the decisions file (only needs building):**
- **Children pay only hotel and tickets**, and children's ages are asked at booking.
- **Show EUR, USD and GBP.**
- Contact by **email** as well as WhatsApp.

**Product gaps:**

| Gap | Asked by |
| --- | --- |
| Adults + children with ages, a room set-up, and seats and luggage for the van | Priya, Sanne, Kylie |
| A mobility question, plus an "easier choice" on Hard days | Graham, Hans |
| AUD and CHF as well | Mia, Kylie, Graham, Hans |
| Say months, not "summer/winter" (Australians read them the other way) | Kylie, Mia, Graham |
| **A Wildlife & Birds trip, 10 nights** (Yala x2, Bundala, Sinharaja, Udawalawe), plus a Wildlife theme | Martin |
| **A Slow Solo trip, 12 nights:** 3–4 Ayurveda days, temples, the train and the beach | Camille |
| "Going on to the Maldives? We end at the airport" | James |
| Compare 2–3 trips side by side | Andreas |
| Change the nights on a ready trip (shorter or longer), not only add beach nights | Priya, Tom, Andreas |
| Holiday notes: Christmas peak, Easter, Sinhala and Tamil New Year (13–14 Apr) | Mia, Tom, Graham |
| Safety in the main menu; driver facts | Camille |
| Rename "Comfort" (older visitors read it as "good") | Hans |

**Needs the owner:**
- a female driver option
- who runs the Ayurveda week
- real luxury prices (the sample looks too cheap)
- pool and family-room facts
- crew faces
- the licence
- the hotel check: "The Elephant Stables" and "Heritance Ahungalla" locations
