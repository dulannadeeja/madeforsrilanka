# Expert audit: combined report (2026-11-29)

Three AI reviewers checked `fresh-short.html` (version 53), each in one role: digital marketing, UI/UX, and Sri Lanka inbound travel. They are not real people. Facts about prices and seasons come from web sources and must be checked with the owner.

Screenshots: `scratchpad/audit/mkt-*.png`, `ux-*.png`, `trv-*.png`.

## Overall score

| Area | Score | One line |
| --- | --- | --- |
| Marketing | 5/10 | Clear message, but Google can't find the pages and there is no proof yet. |
| UX | 6/10 | Calm and premium, but the home page asks too many times and the booking form is weak. |
| Travel product | 5/10 | The right offer. Some days are impossible and the seasons are ignored. |

## 1. What 2 or more experts agree on (fix these first)

| Problem | Who found it |
| --- | --- |
| **No proof of trust.** No reviews, blank crew cards, a licence line that says "once issued", no payment facts at checkout. | Marketing, Travel, UX |
| **Promises the crew can't keep.** Examples: "1 left", "Instant confirmation", "24/7", the train with reserved seats, Yala open in Sep–Oct. | Marketing, Travel, UX |
| **Seasons are ignored.** The planner asks the month but doesn't use it. Some trips include things that never happen in the same month, like whales and the elephant gathering. | Travel, UX |
| **Price lines don't add up.** Honeymoon shows 2,393 vs 2,395. The tickets line is flat and too low on wildlife trips. Refund wording differs between screens. | Marketing, Travel |
| **Booking form is weak.** No field labels, unclear errors, add-ons missing from the summary, US date format, no email. | UX, Marketing |
| **No way to save or share a plan.** People who compare companies leave and never come back. | Marketing, UX |
| **The step count is wrong.** Different screens say 5 or 6, the family path takes 9 taps, and "Step 2 of 6" shows 3 times. | UX, (Marketing saw 6 steps) |

## 2. Where they disagree

| Topic | Views | My recommendation |
| --- | --- | --- |
| Price shown per person or for 2 | Marketing: per person first, like OTAs (big booking sites). UX and Travel: total for 2 is fine. | Show both: **"USD 955 each · USD 1,910 for 2"**. Drop "a night". |
| Home page length | UX: cut "Who's coming" and "From the road". Marketing: keep the hero and "One day, two ways". | Cut "From the road" (it repeats Real trips). Fold "Who's coming" into the Ready trips chips. Keep the rest. |
| Car + driver price | Travel: USD 111 a day is "fair to high". | Keep it for now. It's a sample, and the owner sets the real price. |

## 3. Ranked action list

| # | Screen | Fix | Effort | Impact | From | Type |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Trip pages | Fix impossible days: no sunrise activity on a travel day, arrival nights added, drive time on each day, nights match the days. | M | High | Travel | Design (trip lengths: **Owner**) |
| 2 | Trips, planner | Best months on each trip card. The planner uses the month. Off-season swaps, e.g. Mirissa whales → Trinco in July. | M | High | Travel, UX | Design + **Owner** (swaps) |
| 3 | Everywhere | Remove promises we can't keep: "1 left", "Instant confirmation" (→ "Confirmed within 24 h"), the train wording, and Yala closed 1 Sep–15 Oct. | S | High | All 3 | Design |
| 4 | Pay step | Labels on fields, errors in words under each field, every line in the summary, a "12 Feb 2027" date, an email field. | M | High | UX, Marketing | Design (email: **Owner**) |
| 5 | Near the price, checkout | Trust strip: company name, how payment works, "30% now, rest on arrival", one refund sentence, real crew faces. | M | High | All 3 | **Owner** (real facts) |
| 6 | All pages | Real page addresses and a title for each trip, activity and area, so Google can find them. Needed when the real app is built. | M | High | Marketing | Build |
| 7 | Price panel | The tickets line adds up the included activities, instead of a flat USD 110 each. Fix rounding. | S | High | Travel, Marketing | **Owner** (real costs) |
| 8 | Trip bar, 320 px | "Make it yours and book" is cut off. Shorten it to "Book" on small phones. | S | High | UX | Design |
| 9 | WhatsApp, crew | Match the reply promise to the owner's hours: "Replies in 1 hour, 7am–10pm. 24/7 during your trip." | S | High | Marketing | **Owner** |
| 10 | Planner result | "Email me this plan" and "Share this plan" links. "Change my answers". A map and photo in the result. "Kotiya's pick" on at most 2 items, only if they fit the month. | M | High | UX, Marketing | Design |
| 11 | Planner | One true step count. Sub-questions on the same screen. | S | Medium | UX | Design |
| 12 | Home | Fewer "choose" sections. Cut "From the road". One mood list (6 or 8, the same everywhere). At most 1 Kotiya per screen. | M | Medium | UX | Design |
| 13 | Navigation | "Basket" vs "My booking" names. "‹ All trips" on trip pages. Menu says 10 trips, not 4. | S | Medium | UX | **Owner** (names) |
| 14 | Trip page | Map numbers match the days. Beach nights offered once only. | S | Medium | UX | Design |
| 15 | Small text, buttons | Tap targets at least 44 px. Text at least 12.5 px. Remove "(preview)" links from the footer. | S | Medium | UX | Design |

## 4. Questions for the owner (one at a time, with my recommended answer)

| # | Question | Recommended answer |
| --- | --- | --- |
| 1 | What is the SLTDA number and the company name? | Show only what is true today. No online deposits until SLTDA is live. |
| 2 | What are the real reply hours? | 1 hour, 7am–10pm. 24/7 during a trip. |
| 3 | What is the refund rule? | "Free cancel 30+ days before, minus card fees." Use the same sentence on every screen. |
| 4 | When a season is wrong, swap automatically? | Yes, and say so in one line. |
| 5 | Should trip lengths change to remove rushed days? | Yes. For example, Wildlife & Whales becomes 6 nights. |
| 6 | Ask for an email at booking? | Yes, for the receipt only. |
| 7 | What do we call the basket and a booked trip? | "Basket" and "My booking". |
| 8 | Which free extra for booking direct? | A free airport SIM. |
| 9 | What are the real ticket, jeep and train costs, and who books the train? | The owner provides them. |

**Real facts still needed:**
- reviews and their links
- crew photos and names
- licences
- insurance
- payment methods
- real day plans and drive times
- the whale-boat operator
- child seats
- the driver's room and meals policy
- real photos for each activity

## 5. Keep (don't break)

- The hero "Sri Lanka without the tourist traps" and its 3 ticks.
- "One day, two ways" with the crossed-out shop stops. UX tip: on phones, show "Typical tour" first.
- "Where every dollar goes", with shop commissions at USD 0.
- The planner: "No sign-up", Back keeps your answers, and the answers carry over to the trip page.
- The activity page details: start times, what to bring, a rain plan.
- The calm visual style, the live price that follows every add-on, and no sideways scroll.
- South Coast Escape as a short trip after India or the Maldives.

## 6. Bigger ideas for later

1. A season switch on every trip, e.g. "Going in July? We swap Mirissa for Trinco."
2. A shareable plan link for family WhatsApp chats.
3. New trips: Jaffna (the north), an Ayurveda week, a surf week near home.
4. A calendar check in the basket, so day trips only offer dates inside your trip.
5. A tracking plan:
   - planner steps
   - add-ons
   - basket
   - checkout
   - WhatsApp taps
   - QR source

## Sources (travel facts, from the travel reviewer)

- Yala Blocks 1–2 closed 14 Sep–15 Oct 2026: [Newswire](https://www.newswire.lk/2026/09/07/yala-national-park-zones-1-and-2-to-close-from-sept-14/)
- Temple of the Tooth ticket: [official FAQ](https://sridaladamaligawa.lk/faq/)
- Train repairs after Cyclone Ditwah: [Sunday Times](https://www.sundaytimes.lk/260801/news/main-line-railway-repairs-heading-for-year-end-finish-651004.html)
- Whale and elephant seasons: [Rough Guides](https://www.roughguides.com/articles/where-to-go-whale-watching-in-sri-lanka/)
- SLTDA rules: [SLTDA 2026 requirements](https://www.sltda.gov.lk/storage/common_media/TRAVEL%20AGENCY%20(NEW)%20REGISTRATION%20REQUIREMENTS_2026.pdf)
