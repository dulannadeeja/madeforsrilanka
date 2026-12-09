# Web research: making "Plan your kind of trip" more special

IMPORTANT LIMIT: WebSearch worked, but WebFetch could not open any page (awwwards.com host did not resolve in this sandbox). Every entry below is from search-result snippets only. All are marked "not opened / not verified" - treat descriptions as second-hand, and have a human open each link before copying anything.

## 1. Award-winning / quiz-style travel sites

1. Banff & Lake Louise Tourism "Trip Builder" (Skift IDEA Award 2025, Traveler Journey)
   URL: https://www.banfflakelouise.com/trip-planner/  (news: https://www.banfflakelouise.com/lead-tourism-for-good/news/trip-builder-helping-visitors-plan-for-joy-not-disappointment)
   What: bookmark experiences while browsing, then assemble a personal trip; or start from curated itineraries. Built by VentureWeb (React, Sanity, Firebase). Not opened.
   Borrow: a visible "your trip so far" tray that fills as you choose; curated starting points for the undecided.
   Risk: app-like, heavy; the value is in the planner, not the look.

2. Explore Asheville travel quiz (Infillion/MMGY, 2025 Internet Advertising Competition)
   URL: https://webaward.org/iac/winner/19053/infillion--mmgy-wins-2025-iac-award-for-explore-asheville.html
   What: three short questions (who is coming, what they are like, which scene matches their vibe) lead to an itinerary. Not opened.
   Borrow: same shape as ours - 3 questions, then a result. Confirms the format is proven; the win is in presentation, not length.
   Risk: ad-campaign award, not a site award.

3. Travel by You quiz (Shorty Awards)
   URL: https://shortyawards.com/16th/travel-by-you-quiz
   What: "this or that" quiz that reads travel personality. Not opened.
   Borrow: binary / picture-led choices feel quick and fun.
   Risk: edition and year not confirmed.

4. Lonely Planet "50 anni di viaggi" (Awwwards page)
   URL: https://awwwards.com/sites/50-anni-di-viaggi-lonelyplanet
   What: element list mentions a travel-type quiz and a passport creation feature. Award status and date not confirmed. Not opened.
   Borrow: passport as the "result" object - you get a personalised document.
   Risk: unknown performance; a 50th-anniversary campaign, may be heavy.

5. Atlas Obscura "Where to Wander 2024" (Awwwards page)
   URL: https://awwwards.com/sites/where-to-wander-2024
   What: editorial travel site; snippet gave no quiz detail. Not opened.
   Borrow: editorial photography and typography as the "premium" signal.
   Risk: unverified relevance.

6. Klook "The Best You" (Awwwards page)
   URL: https://www.awwwards.com/sites/the-best-you-by-klook
   What: appeared in quiz/travel searches; content not read. Not verified.
   Risk: unknown.

7. Awwwards "interactive and animated quiz" inspiration collection
   URL: https://www.awwwards.com/inspiration/interactive-and-animated-quiz
   What: curated list of quiz UIs. Not opened - a good place for a human to browse.

## 2. Mascot / character-led

8. Eddie (Awwwards Site of the Day, 5 Oct 2025)
   URL: https://www.awwwards.com/sites/eddie
   What: per Awwwards description - bento grids, 3D animation, boxy friendly design and "a personalized character that guides users through a simple yet dynamic experience". Not opened; not a travel site.
   Borrow: character that guides but sits inside a calm grid, not on top of it.
   Risk: 3D likely heavy on phones; we only need the idea, in 2D.

9. Mascot best practice (Moz onboarding case, Candu)
   URL: https://www.candu.ai/blog/how-moz-got-8-out-of-10-users-to-love-its-onboarding
   What: robot mascot used at key moments, not every screen. Not opened.
   Borrow: Kotiya reacts to a choice and at the result; stays still otherwise.

10. SitePoint "30 Websites with Awesome Mascots" (older, pre-2023) https://www.sitepoint.com/30-websites-with-awesome-mascots/  - background only. Also Smashing "What To Do If People Hate Your Brand Mascot" https://smashingmagazine.com/2020/02/people-hate-brand-mascot-guide - older; use as caution (mascot must serve a purpose). Neither opened.

## 3. Visual devices (postcards, collage, tickets, stamps)

11. Traveler's Collage (Mari Hosho)
    URL: https://www.awwwards.com/sites/travelers-collage
    What: handmade digital collage of 13 years of travel, 120 cities. Award level not confirmed. Not opened.
    Borrow: cut-out photo collage with slight rotation for the result cards.
    Risk: collage sites are often heavy; keep to 3 cards.

12. Farawayfarers (Awwwards Honorable Mention, 27 Jun 2025)
    URL: https://www.awwwards.com/sites/farawayfarers
    What: travel, storytelling and commerce with endless scroll and custom media. Not opened.
    Risk: endless scroll - not for our compact section.

13. Hedwig: Curated Travel (Awwwards HM, dated Apr 2026 in listing)
    URL: https://www.awwwards.com/sites/hedwig-curated-travel
    What: bespoke travel, editorial storytelling, refined style. Not opened.
    Borrow: restrained luxury tone - proof that "premium" means quiet type and big photos.

14. Trawelt (Awwwards Site of the Day, 8 Jun 2025, score 7.29)
    URL: https://www.awwwards.com/sites/trawelt
    What: travel brand and site, black and green palette. Not opened.
    Borrow: strong two-colour discipline - similar to our ink + lime.

15. AC Visa Center (Awwwards HM, Dec 2025)
    URL: https://www.awwwards.com/sites/ac-visa-center
    What: airplane-window visuals to evoke the journey. Not opened.
    Borrow: a window / frame shape as a photo mask.

16. Boarding pass with seat map (Dribbble collection)
    URL: https://dribbble.com/timovaknar/collections/1844317-Travel
    What: concept shots of ticket UI. Not opened. Visual reference only.
    Risk: tickets are cliche; use only the notch and perforation, not the whole metaphor.

17. Travelscope (Designmodo list)
    URL: https://designmodo.com/hotel-travel-websites/
    What: small Chrome experiment with passport idea. Older; not opened.

## 4. Accessibility and performance (from search results, Chrome/web.dev/CSSWG)

18. Scroll-driven animations - Chrome guidance
    URL: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scrollytelling.md.txt
    Notes: wrap in @supports (animation-timeline and animation-range); do not rely on the scroll-timeline polyfill; treat as decorative enhancement; Firefox support was behind a flag in the guide I saw, so the static state must be complete.
19. prefers-reduced-motion: https://web.dev/articles/prefers-reduced-motion.md.txt - gate motion in (prefers-reduced-motion: no-preference); jump to end state for JS motion.
20. Chrome "stack drill down" (scroll-snap stacked views): https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/stack-drill-down
    Notes: swipe is touch-only, so always give a visible back button.
21. View Transitions - card expansion (Chris Coyier): https://chriscoyier.net/2023/04/11/expanding-grid-cards-with-view-transitions/
    Notes: trigger from a real button; check document.startViewTransition and fall back to plain DOM update; set durations to zero under reduced motion. Spec: https://www.w3.org/TR/css-view-transitions-1

## Top 8 ideas for our section
1. "Your passport page": the picks area looks like an open passport/notebook page on stone, with tiny dotted-line borders; chosen answers appear as round ink stamps (lime fill) in a row above Kotiya's picks.
2. Kotiya reacts per step: after each answer the speech bubble changes one line ("Good taste - leopards love tea hills too"); only Kotiya bounces, tiles just fade.
3. Photo tiles as slightly tilted prints with white borders (polaroid), 1-2 deg rotation, straighten and gain a lime ring + tick sticker when picked.
4. Trip cards as ticket stubs: perforated edge notch, "Best fit" as a lime sticker stamp rotated -4 deg that pops in with opacity+scale (transform only).
5. Mini route line: a thin SVG path across the three cards that draws itself (stroke-dashoffset is not transform - use a clip/scaleX reveal instead), with dots for each night block.
6. "Your trip so far" tray (from Banff Trip Builder): a sticky strip with chosen tiles, group and season so people see their answers building a plan.
7. Mobile stacked cards: on 320 px show the 3 picks as a swipe stack (scroll-snap, peek of next card) with visible Prev/Next buttons and dots; on desktop show side by side.
8. Photo masks and big editorial type: arch or window-shaped photos, Onest at heavy weight for the trip name, lots of space - the premium look comes from restraint (Trawelt/Hedwig approach).

## Avoid
- Full-viewport scroll-jacking or pinned scroll stories for a 3-question picker: hard on phones, breaks reading for 50+ users.
- 3D or WebGL mascots/maps (Eddie-style): heavy, battery drain, no gain for this audience.
- Confetti, flying stamps, parallax everywhere: competes with Kotiya, the only thing allowed to bounce.
- Passport/boarding-pass skeuomorphism taken literally (fake barcodes, tiny serif text): cliche and text falls under 14 px.
- Scroll-driven animation without @supports and a complete static state; hiding content until it animates in.
