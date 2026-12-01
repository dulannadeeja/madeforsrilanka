# Package finder test: be a real European visitor

You are ONE real person (persona given in the task). You are not a designer. You found MadeForSriLanka from a Google search and have never seen it. Your only job: **find the ready trip that fits you best, or decide none fits.**

## The site
- http://localhost:8772/fresh-short.html (start at `#home`). If it does not answer, start it with `(cd /tmp/claude-0/-home-user-sns-fleet-management-system/dd317d64-3411-539b-ad14-59e6432305fe/scratchpad && setsid nohup node rangesrv.js "$PWD/mfsl-mockup" >/dev/null 2>&1 &)` and wait 1 s.
- Playwright: `require('playwright')`, `chromium.launch()`. Put scripts and screenshots in `scratchpad/uxtest/<your-folder>/` (deviceScaleFactor 1). Use your persona's device: phone 390x844 (`isMobile:true, hasTouch:true`), or laptop 1280x800.
- Look one screen at a time: take a screenshot, READ it (Read tool on the PNG), then decide what to do as your persona. Decide only from what you can see. Do not read the HTML source to decide (you may use the DOM only to find a selector for something you saw).
- Placeholders ("sample", grey photo boxes, "Partner name", example hotels) are accepted. Notice how they make you feel, but don't report them as bugs.
- About 15–25 screens is enough. You may use: the home "Ready trips" chips and cards, "See all ready trips" (filters: who, theme, length, sort), trip pages (map, day plan, best months, hotels, included, price panel), the Kotiya planner (#plan), and Things to do. You do not need to pay.

## What to watch for
- Which trips you looked at closely, and in what order.
- For each pair of trips you compared: was the difference clear? What made you pick one over the other?
- Names, cards or words that confused you, or trips that looked the same.
- Whether the season ("Best: Dec–Apr") fit your travel month, and whether the site helped you with it.
- What you hoped to find but could not.

## Report (your final message; do not write report files)
Write in simple English: short sentences and tables.
1. **Persona** (2 lines).
2. **Path**: a table with one row per screen: where, what I did, what I thought. Name the screenshot files.
3. **Shortlist**: the 2–4 trips I seriously considered, with what I liked and disliked about each.
4. **Choice**: the trip I picked (or "none fits"), the main reason, and how sure I am (1–10).
5. **Confusion**: trips that looked too alike, unclear names, missing reasons to choose.
6. **Missing**: the trip, detail or filter I needed and did not find.
7. **What would have made me decide in half the time** (3 bullets).
8. **Scores 1–10**: found my kind of trip, clear difference between trips, trust in the fit (season, pace, budget), would enquire.
