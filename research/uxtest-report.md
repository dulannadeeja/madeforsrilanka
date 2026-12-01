# MadeForSriLanka: real-visitor test report (2026-11-28)

Two rounds. Round 1 found 10 bugs; they were fixed; round 2 is the retest. Section A is the latest result. Section B is round 1, kept for reference.

# A. Round 2: retest after the fixes

Same 4 visitors, same goals, fresh browsers, short version.

## Scores, average of 4 (out of 10)
| | Before | After | Change |
|---|---|---|---|
| First impression | 6.8 | 7.5 | +0.7 |
| Clarity of offer | 6.8 | 7.3 | +0.5 |
| Keeping attention | 5.5 | 5.8 | +0.3 |
| Finishing the goal | 5.0 | 6.0 | +1.0 |
| Trust | 4.5 | 4.5 | 0 |
| Would enquire | 5.3 | 6.0 | +0.7 |

Per visitor (after): Jake 7/6/6/9/5/6 · Emma 8/8/6/6/6/7 · Linda 7/8/5/4/3/5 · Markus 8/7/6/5/4/6.

## Confirmed fixed
Prices match everywhere; trip cards open their own trip; beach nights; pay summary and required boxes; 5 quiz questions; footer links respond (message shows ~3 s at the bottom).

## New or remaining bugs (no owner decision needed)
1. Pace slider rewrites the quiz bar with old text ("3 regions · 10 days · from USD 2,600").
2. "(optional)" WhatsApp boxes at the quiz end are required.
3. Quiz answers are lost on the trip page (resets to 2 people, Couple, Boutique).
4. Quiz picks the trip only by nights; ignores regions (east coast) and pace.
5. "Couple / Family / Honeymoon" style: only Honeymoon changes anything; "Couple" shown for 4 people.
6. "See trips with romantic moments" opens a plain Classic page; no Honeymoon in the quiz.
7. Beach nights offered twice (checkbox and button).
8. "Step 2 of 2" with no step 1 on round-trip booking.
9. Day trips: tapping a card opens booking, no details; people preset to 2; card says "for 2".
10. Messages: "Please fill in…" covers the field; messages vanish fast.
11. Small words: "Classic" listed as a stop; "KDH van"; per-person × 2 differs from total by USD 5; slider words not tappable.

## Needs the owner
Crew faces and names; reviews; licence numbers; phone, email, "request a call"; Safety facts (seat belts, child seats, insurance); child price; weather by month; day plans for Quick Taste, Deep Dive, Full Island; day-trip details; GBP/EUR.


---

# B. Round 1: first test (before the fixes)

Tested: the short version, 2026-11-28. Testers: Markus (family, laptop), Jake (solo day trip, phone), Linda (retired, iPad). Emma (honeymoon, iPhone) added after.

## Scores (1–10)
| | Markus | Jake | Linda | Average |
|---|---|---|---|---|
| First impression | 7 | 6 | 6 | 6.3 |
| Clarity of offer | 7 | 5 | 7 | 6.3 |
| Keeping attention | 6 | 6 | 4 | 5.3 |
| Finishing the goal | 4 | 8 | 3 | 5.0 |
| Trust | 4 | 5 | 3 | 4.0 |
| Would enquire / book | 4 | 6 | 1–4 | ~4 |

## Verdict
- Strong first 10 seconds: all three understood "private trip, own driver-guide, local crew, no shop stops, prices shown".
- Strongest part: "Where every dollar goes" (all three).
- Weakest: trust, and a few bugs that show wrong numbers.

## Fix first: bugs (found by testers, checked in the code)
1. Every trip card opens The Classic (7 nights).
2. The day-trip booking form uses one price for every trip: USD 95 per person, minimum 2 (so USD 190). Card says USD 160, 120 or 85.
3. Quiz says "Five quick questions" but asks four.
4. Quiz result ignores answers (tea/temples/wellness → "Beach Dreamer"); never asks trip length or month.
5. Booking sheet title keeps "7 nights" after adding beach nights; booking form lets you pay with empty name/hotel/WhatsApp; "1 people".
6. Dead links: footer Safety, Email, Terms, Privacy, Our crew, Elpitiya homestay; trip card titles and photos; crew cards; day-trip cards.

## Attention drops
| Where | Who | Why |
|---|---|---|
| Footer licence line | all 3 | "…once they are issued" reads as "not licensed" |
| Crew cards | Markus, Linda | no faces, nothing opens |
| Reviews box | Linda, Markus | "none to show yet" = "nobody went" |
| 4×4 section | Linda | two screens of mud, nothing for her |
| Big green button | Jake | leads to a 10-day quiz, not day trips |
| Quiz end | Markus, Linda | promised "no sign-up", asks for WhatsApp |

## Flow
- Day trips hidden for people already in Sri Lanka (one grey line).
- Money tool should be closer to Pick your length.
- Missing: safety/kids answer; slow/comfortable path; phone/email/call; trust facts near the top.

## Top 10 fixes
1. Fix the wrong-trip and wrong-price bugs.
2. Real crew: faces, names, short story.
3. Change the licence line.
4. Safety and kids answer + working Safety link.
5. More ways to talk: phone, email, book a free call.
6. Money safety rules near the top (30% deposit, refund 30+ days).
7. Quiz: ask length and month, keep the promise, match the result, fix the count.
8. Day trips: bigger link near the top; short details; clear solo price.
9. Child price rule.
10. Slow/comfortable route for older travellers.

## Owner items
Licence numbers; crew photos and names; reviews; phone/email; safety facts (seat belts, child seats, insurance); child pricing; solo day-trip price; whether "Hard" days can be swapped.

## Emma (honeymoon, iPhone) — added
Scores: first impression 8, clarity 8, attention 6, goal 5, trust 6, enquire 7 / book tonight 3.
New averages (4 testers): first 6.8, clarity 6.8, attention 5.5, goal 5.0, trust 4.5, enquire/book ~4.4.
New bugs (checked):
7. No phone-size tag (<meta name="viewport">) in either file. Fine inside claude.ai, broken if hosted anywhere else.
8. "Swap this day for a beach day" adds 2 beach nights (+USD 260) instead of swapping a day; Day 3 still says Kandy; the "Swapped…" note is wider than the phone and pushes the page sideways (432 px), hiding the book button.
9. Quiz "Send me my full plan" works with empty name and WhatsApp.
10. "USD" in the menu does nothing.
Other: nothing near the top says couples/honeymoon; "Honeymoon" only adds cake and flowers (USD 60) and does not say so; pay step has no dates and no summary; "Free within about 15% more driving" unclear.
Strongest for her: the crossed-out "Gem shop stop" and "We earn from your trip, not your shopping".
