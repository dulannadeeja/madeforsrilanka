# Real-visitor test, round 3 (2026-11-29, version 56)

The same 4 AI visitors and the same goals as round 2. Screenshots are in `scratchpad/uxtest/r3-*/`.

## Scores (average of 4, out of 10)

| | Round 2 | Round 3 | Change |
| --- | --- | --- | --- |
| First impression | 7.5 | 7.5 | 0 |
| Clarity of offer | 7.3 | 7.5 | +0.2 |
| Keeping attention | 5.8 | 6.8 | **+1.0** |
| Finishing the goal | 6.0 | 6.0 | 0 |
| Trust | 4.5 | 5.3 | **+0.8** |
| Would enquire | 6.0 | 6.8 | **+0.8** |

By visitor (first / clarity / attention / goal / trust / enquire):
- Jake 7/6/7/7/5/6
- Emma 8/8/7/5/6/6
- Markus 8/8/7/6/5/7
- Linda 7/8/6/6/5/8

Markus and Linda would **book online now: 3/10**. They would **WhatsApp first**.

## Goal results

| Visitor | Goal | Result |
| --- | --- | --- |
| Jake, solo, phone | Book 1–2 day trips and pay | **Done**, in 13 taps, USD 190 |
| Emma, honeymoon, iPhone | Make it hers, then pay or save it for her partner | **Done with trouble**: price yes, save/share no |
| Markus, family of 4, laptop | Price for 4, what's included, payment, safety | **Done with trouble**: price yes, safety no |
| Linda, retired, iPad | Slow temple trip, walking effort, talk to a person | **Done with trouble**: found it in 3 taps, but no effort details and no safety |

## What works (keep)

- **The new Ready trips chips:** Families found Family Adventure, Slow & easy found Culture & Temples, and Couples found Honeymoon.
- Prices are clear everywhere. The add-on chips update the price at once. The price list shows every line.
- "Included" vs "+USD" on every day.
- "Talk it over with a real person" and "WhatsApp 7am–10pm" were the most trusted parts.
- "0 shop stops" and "Full refund if you cancel 30+ days before".
- Day trips are fast to book: Jake did it in 13 taps.

## Bugs and problems (no owner input needed)

Ranked by how many visitors were hurt.

| # | Problem | Who | Fix |
| --- | --- | --- | --- |
| 1 | **The planner picks the wrong trip.** It matches only the number of nights. Honeymoon got Deep Dive. Family with kids got Deep Dive. "Slow and easy" got Deep Dive, which has a Hard day. | Emma, Markus, Linda | Match the trip by who is coming and the mood: honeymoon → Honeymoon, family → Family Adventure, slow → Culture & Temples or a gentle trip. Allow 9 nights. |
| 2 | **"My booking" shows a stranger's sample trip** (Day 4, tea train), with no "example" label. After paying, Jake panicked. | All 4 | Show the booking just paid. If there is none, say "No booking yet" and ask for the booking code. |
| 3 | **Kotiya suggests the wrong things:** a rock climb and a bike ride for "slow", and whales in August. | Linda, Markus | Hide Hard activities for slow travellers. Hide out-of-season activities. |
| 4 | **No way to save or share a plan** for a partner. | Emma (and Markus, Linda) | "Send me this plan" (WhatsApp or email), as recommended in the Look Lanka answer. |
| 5 | **The basket was empty after coming back** (Markus, Linda). Emma's basket survived a reload. | Markus, Linda | Check and fix saving the basket. |
| 6 | **The home price card was wrong after planning:** "The Classic · for 2 · USD 3,600". | Markus | The card must always use 2 people and the default settings. |
| 7 | **Tapping an add-on chip adds it with no details first.** Linda wanted to read about the climb and got +USD 70. | Linda | The chip name opens the details. A separate "+" adds it. |
| 8 | **"untick any you skip"**, but there is nothing to untick. Temple trips also show "jeep". | Emma, Linda | Change the wording, and name only what the trip really includes. |
| 9 | **"Included" on a trip, but "Add to basket USD 30" on the same activity's page.** | Linda | On the activity page, say "Included in your trip". |
| 10 | **Beach nights** raise the price but add no day card on the newer trips. | Markus | Add the beach-night day card on all trips. |
| 11 | **Honeymoon trip:** the panel pre-picks "Couple", and the Kotiya box asks "on a honeymoon?". | Emma | Pre-pick Honeymoon. Hide that box on Honeymoon and after the quiz. |
| 12 | **Planner pre-filled from a trip page** (Solo already picked, "4 nights, good choice"). | Linda | Start clean, or say "From Culture & Temples". |
| 13 | **Map stop circles** were read as day numbers. | Linda | Show "Stop 2" as text, not a bare number. |
| 14 | **Effort labels** (Easy/Moderate/Hard) can't be tapped. | Linda | Tap to see a short reason: steps, slope, time. |
| 15 | **Checkout bits:** "Instant confirmation" is still in one place; an old error stays on the success screen; "rest USD 0 on arrival"; the deposit is not exactly 30%; the date is mm/dd/yyyy; no email field. | Jake, Markus, Linda | Fix the wording, round the deposit exactly, use "12 Feb 2027", add email. |
| 16 | **The "Your trip is ready" message** covers things on every page. Kotiya's page jumps to the top when you pick an extra. | Emma, Markus | Hide the message after the result is seen. Keep the scroll position. |
| 17 | **Things to do** shows the same cards and photos in every row, and the map pins overlap. | Jake, Linda | Each card once per page. Group nearby pins. |
| 18 | **Day trips:** "Add to basket" sits under "Book"; the basket "− 1 +" has no label; harbour trips ask for a hotel pickup. | Jake | Put both buttons side by side, label it "People", and ask for pickup only when it's included. |
| 19 | **The Trips menu** lists 4 trips, with no Honeymoon and no "All trips". | Emma | List all trips, plus "See all". |

## Needs the owner

- **Safety page:** child seats, seat belts, insurance, licences, medical help. Markus and Linda came to check exactly this.
- **Crew faces and names**, plus **hotel names and photos** for each level (Emma: "Luxury means nothing without them").
- **Solo price on shared trips:** the whale boat costs the same for 1 as for 2. Jake called it a "tourist-trap price". Price per seat?
- **Season:** the planner says "August, lovely" with no warning (Q4 was "only warn"). I can add the warning to the month step without the owner.
- **Child prices**, **other currencies** (AUD, GBP, EUR), and **reviews**.
