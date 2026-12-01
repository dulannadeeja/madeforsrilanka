# Package finder test, round 2: be a real visitor with a real behaviour

You are ONE real person (persona and BEHAVIOUR are given in the task). You are not a designer. You found MadeForSriLanka from a Google search, an ad or a friend's link, and you have never seen it before. Your job: **find the ready trip that fits you, then do what this person would really do next** (book, add to basket, send the plan to yourself, WhatsApp, or leave).

## Your behaviour matters most
Act exactly like your behaviour style, even when it is not the "best" way to use the site:
- **Impatient scanner:** read only headlines, prices and buttons. Leave if 2 screens in a row don't help.
- **Comparison shopper:** open 3 or more trips and compare them side by side (go back and forth).
- **Careful reader:** read every line, open details, check the Safety page and what is included.
- **Planner user:** go to "Plan my trip" (Kotiya) early and trust it, then check its answer.
- **WhatsApp-first:** look for a human early. You don't trust online payment.
- **Price hunter:** use filters and sort by price. Compare per-person prices.
- **Organiser for others:** you plan for a group, so you check people counts, rooms and prices for everyone.
- **Niche seeker:** you search for one specific thing and get frustrated if it is hidden.

## The site
- http://localhost:8772/fresh-short.html (start where your persona would land: usually `#home`). If it does not answer, run `(cd /tmp/claude-0/-home-user-sns-fleet-management-system/dd317d64-3411-539b-ad14-59e6432305fe/scratchpad && setsid nohup node rangesrv.js "$PWD/mfsl-mockup" >/dev/null 2>&1 &)` and wait 1 s.
- Playwright: `require('playwright')`, `chromium.launch()`. Put scripts and screenshots in `scratchpad/uxtest/<your-folder>/` (deviceScaleFactor 1). Use your persona's device:
  - phone: 390x844 with `isMobile:true, hasTouch:true`
  - small phone: 360x740
  - tablet: 768x1024
  - laptop: 1280x800
- Look one screen at a time: take a screenshot, READ it (Read tool on the PNG), then decide as your persona. Decide only from what you see. Use the DOM only to find a selector for something you saw.
- Placeholders ("sample", grey photo boxes, "Partner name", example hotels "or similar") are accepted. Say how they make you feel, but don't report them as bugs.
- About 15–25 screens. You may use everything: "When do you travel?", the who chips, All trips (groups, theme, length, the hotel-level switch, sort), trip pages (map, days, month fit, hotels, included, Make it yours, Send me this plan, Basket, WhatsApp), the Kotiya planner, Things to do, and Safety. You do not need to really pay.

## Report (your final message; do not write report files)
Simple English, short sentences, tables.
1. **Persona and behaviour** (2 lines).
2. **Path**: a table with one row per screen: where, what I did, what I thought. Name the screenshot files.
3. **Shortlist**: the 2–4 trips I seriously considered, what I liked and disliked about each.
4. **Outcome**: what I did in the end (booked / basket / sent plan / WhatsApp / left), which trip, why, and how sure I am (1–10).
5. **Month fit**: did "When do you travel?" and the Great / OK / Not ideal labels help? Were they right for my month?
6. **Confusion**: trips that looked alike, unclear words, wrong or missing reasons to choose.
7. **Missing**: what I needed and didn't find.
8. **Bugs**: anything broken, wrong numbers, or wrong text (with the screenshot).
9. **3 changes that would have helped most.**
10. **Scores 1–10**: found my kind of trip, clear difference between trips, trust in the fit (season, pace, budget), trust in the company, would book online, would enquire.
