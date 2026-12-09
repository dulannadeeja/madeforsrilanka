# MadeForSriLanka design system: Fresh (final direction)

Chosen by Dulan on 2026-11-22. Base look: Perk (perk.com). Added ideas from Ceylon Shen Tours, Look Lanka, BookLanka and The Pekoe Trail.
Not chosen: Spice (index.html), Luxe (luxe.html), Collage (collage.html). Kept only as records.

**This file is the design system, and the only one (Dulan, 2026-12-09).** There are no mockups any more: a design change is written here first, then built straight into `app/`. Older lines below that point to a mockup file (`fresh-short.html`, `plan-kind/…`) are history; those files are in git history only.

## Latest changes (2026-11-30 to 2026-12-01; these replace older lines below where they differ)
- **Sizes (easy for 30–65; Dulan, 2026-12-01):** reading text 16 px, no text under 14 px (except the map's © credit), every button and link at least 44 px tall. Trip cards are compact on phones (photo 170 px, no "Starts with" line).
- **Compare trips on phones (Dulan, 2026-12-04):** each row shows its label on its own line, then one column per trip, so 2 or 3 trips fit without sideways scrolling. The compare bar's lime button may wrap to two lines; it and "Clear" always stay inside the dark bar.
- **Trip cards open on a tap anywhere (Dulan, 2026-12-04):** the photo, the text and the price all open the trip page, as in the mockup; "+ Compare" stays its own tap. No "See this trip" button, like TripAdvisor and GetYourGuide (Dulan, 2026-12-04); the price is the last line. For screen readers and the keyboard, the title is the one link.
- **Plan your kind of trip (Dulan, 2026-12-04; feel first and trip match 2026-12-05):** one section replaces "Who's coming?" and "How do you want to feel?", after Ready trips. Heading "Plan your kind of trip", line "Tap what calls you. Kotiya shows trips that fit." **The feeling comes first, to catch dreamers.** Step 1 "What calls you?" (Pick 1 or 2.): 6 big photo tiles, the same as the planner's step, each with a dream line (large) over the plain name (small): Wildlife "Spot a leopard at sunrise", Beaches "Meet a blue whale at dawn", Temples and kings "Climb the palace on a rock", Tea hills "Wake up above the clouds", Adventure "Find hidden waterfalls", Local life "Cook rice and curry with a family". 2 across and square on phones, 3 across and 4:5 tall on computers; a lime tick when picked; a third tap drops the oldest. Step 2 "Who's coming?" (Optional): 5 chips, each a round lime Kotiya group picture + the group name, 48 px tall. Step 3 "When?" (Optional): 5 chips Dec–Mar, Apr–May, Jun–Sep, Oct–Nov, Not sure yet. Tap a chip again to clear it. Ayurveda stays a tick box in the planner. Then a white card: Kotiya's line (before a pick: "Tap what calls you. I'll show you trips that fit."; after tiles: "<tile> and <tile>? Lovely. Here are the trips I'd start with."; a group alone: the group's line; a season alone: "<season>? Good choice. These trips are at their best then."), and, as soon as anything is tapped, **3 trip cards from the trip match engine** (decisions.md 2026-12-05): "Best fit" (a lime label), "Shorter", "Longer" (or "Also good"). Each card: name · nights, 2 lines "why it fits" with a tick ("Day 8 · Spot a leopard at sunrise", "Day 9–13 · 5 days on the coast · Mirissa", an add-on says "(add-on)"), the season note when the month is only OK, "from <price> for 2". The whole card opens the trip. Then one lime button "Plan my trip with Kotiya" (opens `/plan?who=…&feel=…&mon=…`, works with no picks). On computers the card sits on the right. A short-season trip (Christmas, Kandy Perahera) shown for a wider time has a bold "Only in December" / "Only in July–August" line on its card (Dulan, 2026-12-06).
- **Kotiya's stage (Dulan, 2026-12-06; replaces the layout of the line above, the steps and the trip match stay):** (1) **Stage:** a white card, radius 28. Kotiya stands on a round stone tile (300 px on computers, `min(170px, 46vw)` on phones) with a soft shadow; next to it (below on phones) a stone speech bubble with her line in 24–32 px, weight 500, and a sub line ("Step 1: pick 1 or 2 pictures below.", then "Here are 3 trips I'd start with. The middle one fits you most."), plus 3 step pills (the current one ink, done ones ink text). The line sits in `aria-live="polite"`. (2) **Poses** (eyes, mouth, head tilt, prop): nothing picked: looking, flat mouth, a thinking paw; Wildlife: binoculars; Beaches: sunglasses and a waving paw; Temples and kings: bucket hat; Tea hills: flower; Adventure: bucket hat, wide eyes; Local life: food plate; Friends: sunglasses; Couples: flower; Families: binoculars; Slow and easy: sleepy eyes; Solo: bucket hat; a season: happy; Not sure yet: thinking paw. Once trips show, wide eyes and 2 lime sparkles. Props only from section 5 (5 at most). (3) **Motion:** a hop on every pick (squash and stretch, 550 ms), the line fades up (350 ms); idle: head bob 4 s, blink every 5 s, tail swish. Transform and opacity only; with reduced motion she does not move and the line just changes. (4) **Questions:** one white card under the stage: tiles 3 across and square on phones, 6 across and 4:5 on computers, with the plain name and (on computers) the dream line; who and when chips 44 px+ (the group chip has the round Kotiya group picture). (5) **Trips that fit:** a heading and "Prices are "from" prices for 2." (the mockup adds "sample"), then 3 cards with the trip photo: Best fit has a lime label, a 2 px ink border, a bigger photo (280 px on computers), name 26–30 px and the price 28–34 px; the other two have a white label with an ink line. On computers 3 columns 1 : 1.25 : 1, Best fit in the middle (Shorter left, Longer or Also good right); on phones Best fit full width, the other two side by side. Cards rise in one after another (fade up). Each card: name, nights, 2 "why it fits" lines with lime ticks (different from the cards above when the trip has other fitting things), "Only in …" and the season note in clay, "from <price> for 2". (6) The lime button "Plan my trip with Kotiya" (max 440 px, centred) shows once there are trips. (7) **Phones:** when the stage scrolls out of view, a small sticky bar (a 56 px Kotiya on a stone tile + her line, white card, under the site header) shows over the questions and trips; it hides when the stage is back in view, so there is one Kotiya on screen; while it shows, the "Talk to us" pill shows a chat icon instead of its Kotiya head (Dulan, 2026-12-07). Kotiya's lines are draft (decisions.md 2026-12-06).
- **Kotiya leads (Dulan, 2026-12-07; replaces the stage layout above, the poses, props, motion, questions' tiles and trip match stay):** (1) **Kotiya's card:** no card background (Dulan, 2026-12-07): a full-body Kotiya (96 px phones, 132 px computers) with no tile sits on the stone page, and a white bubble (radius 18, a small tail to Kotiya) with a 14 px mute step label ("Step N of 3 · <question>", then "Your trips are ready") over her line (17 px phones, 22 px computers, weight 500, `aria-live="polite"`). It is `position: sticky` at the top of the section on all screens (top 0), **only while the 3 questions pass under it** (Dulan, 2026-12-07): its sticky container ends with the questions card, so it then scrolls on with "Kotiya's picks" as one page, with no gap; a full-width stone strip (page colour, so unseen at rest, never switched on or off) sits behind it so nothing slides under Kotiya; the site header slides up out of view (transform) as the card reaches it, so it never covers Kotiya, and slides back only once the card has left the screen (Dulan, 2026-12-07). (1b) **Kotiya explains the picks (Dulan, 2026-12-07):** once the picks row reaches the middle of the screen (and still shows below her card), the step label reads "Trip N of 3 · <card type>" and her line is the hand-written line for that trip and card type (DRAFT); phones follow the card in the middle as you swipe, computers start on the Best fit and follow the card under the mouse or keyboard focus. Scrolling back up restores her line for the last pick. (2) While the section is on screen, the "Talk to us" pill shows a chat icon in its lime circle instead of Kotiya's head. (3) **What calls you?** tiles 2 across on phones (4:5, name + dream line), 3 across from 600 px, 6 across on computers. (4) **Who's coming?** rows on stone, radius 18, at least 72 px tall: the group picture (84×56), the name (17 px) and its short line (14 px mute); 5 across on computers (picture on top). Picked: a 2 px ink line and a light lime fill. (5) **When?** chips 48 px. (6) **Kotiya's picks:** a heading with a lime tick badge and "3 trips that fit. Tap one to see it day by day."; ticket cards: photo (170 px; Best fit 240 px on computers), a dashed line with 2 round notches, name 20 px (Best fit 26 px on computers), nights, 2 "why it fits" lines, "Only in …"/season note in clay, "from <price> <for whom>". Best fit has a forest line and a lime label. Phones: Best fit first, cards 82% wide, swipe with snap, 44 px dots below. Computers: 3 columns 1 : 1.15 : 1, Best fit in the middle, raised 14 px, no dots. (7) **Price for the group:** Solo and Slow and easy "for 1", Couples and Friends "for 2", Families "for 2 adults + 1 child" (sample age 8), no group "for 2". (8) Lime button "Continue with Kotiya" (max 440 px) once there are picks. No road, milestones or step pills.
- **By width, not device (Dulan, 2026-12-09; replaces the screen rule in "By screen size" below: "1024 px wide with a mouse or trackpad" becomes "900 px and up", and phones/tablets become the widths here):** layout follows the section's width; touch or mouse changes only hover effects (hover styles only with `(hover:hover)`); taps are 44 px+ everywhere. **Under 600 px:** one column, Kotiya's card sticks at the top, feeling cards 2 across (4:5, name + dream line). **600–899 px:** one column, Kotiya's card sticks at the top, feeling cards 3 across, square, name only, at most 220 px wide, centred. **900 px and up (iPads sideways, laptops):** the 2-column layout below (Kotiya's line 30 px under 1024 px, 36–40 px above), feeling cards 3 across, 4:5, at most 220 px wide. On a screen shorter than 600 px Kotiya's card does not stick. The site menu hides for the whole section in the one-column layout and stays in the 2-column layout. Cards never grow past about 220 px: more room means space around them, not bigger cards.
- **By screen size (Dulan, 2026-12-09; mockup `website/plan-kind/e-by-screen.html`; changes "Kotiya leads" above only where it says so):** (1) **Phones and tablets (iPads, also in landscape)** keep "Kotiya leads" as it is. (2) **Laptops and bigger** = at least 1024 px wide with a mouse or trackpad (`(min-width:1024px) and (hover:hover) and (pointer:fine)`): direction B's layout. A 2-column grid 5 : 7 (4 : 8 below 1180 px), gap up to 72 px. **Left column, sticky (top 32 px) while the 3 questions scroll on the right, ending with them:** the step label with 3 small progress dots (8 px; ink when that step is answered, sand when not), Kotiya's line as a big headline (36–40 px, weight 500, fades up on change, `aria-live="polite"`), a 180 px Kotiya standing on a stone plinth (a 28 px tall `tint` ellipse), and a "See Kotiya's picks ↓" link (44 px) once there are picks. No white bubble and no sticky card at the top on laptops; one Kotiya on screen. **Right column, no white card:** headings 28 px with a small "01 / 02 / 03"; tiles 3 across (4:5, name + dream line, lime tick); Who's coming? as 5 full-width white rows (at least 72 px, hairline edge): the Kotiya group picture (about 96 × 64 on `tint`), name 19 px, short line 15.5 px mute; picked = 2 px ink line + light lime fill. **When? = a month ribbon:** 12 cells J F M A M J J A S O N D (44 px tall, `tint`, 14 px mute); picking a season lights its months lime (Dec–Mar: D J F M; Apr–May; Jun–Sep; Oct–Nov; "Not sure yet" lights none), above 5 season pills (48 px, white with a sand line; picked = ink). **Kotiya's picks** sit full width under the grid (heading 32 px): the same tickets 3 across 1 : 1.15 : 1, Best fit in the middle and raised. On laptops Kotiya does not explain each card (her column has ended above them). (3) **Who's coming? shows a Kotiya group picture for every option on every screen**, never a photo. (4) **The button under the picks says "Plan my trip with Kotiya"** (was "Continue with Kotiya"), in the normal main-button style: lime pill, small chevron (›), no hard shadow, max 440 px, 52 px tall. (5) **Phones:** the picks swipe row has only the 3 dots (44 px taps), no ‹ › buttons; each card's price is one line, "from <price> <for whom>", the last line of the card; the mockup labels its samples once, under the cards. (6) **Site menu (Dulan, 2026-12-09):** on phones and tablets the sticky site header hides for the whole section: it slides up when the top of the section reaches it and comes back only once the end of the section has passed (down or up). This replaces "slides up as the card reaches it, back once the card has left" in (1) above. On laptops the header stays, and the left column sits just under it.
- **Main button:** "Plan my trip with Kotiya · 2 minutes · a few simple questions" (Kotiya head in a white circle on the lime pill). The same Kotiya box sits at the top of All trips.
- **Help button:** the floating button is a "Talk to us" pill (Kotiya head + text). It opens a sheet: WhatsApp us · Call me back · Email us · Phone (number from the owner). A "Prefer to talk?" strip sits above every footer.
- **Trip cards:** feeling name, "N nights · N+1 days · plain line", "Pick this if", month fit, price per person, one lime button "See this trip". No option chips on cards.
- **All trips:** Kotiya box → month chips → "More filters" (folded) → Most loved (5) → each group 3 cards + "See all N".
- **Home order:** hero → most loved trips → Plan your kind of trip → Why us → How it works → Crew → Driver-guides and cars → Before you fly → 4×4 film → Where every dollar goes → Real trips (with the "From the road" clips and reviews).
- **Trip page:** gallery with a "1/5" counter and full-screen viewer; key facts row; jump tabs (Overview · Days · Hotels & prices · Good to know); folding days (Day 1 open, then "See N more days") with numbered stops inside each day; a map preview + "View map" (full-screen, day tabs, "DAY n" pins, swipe cards); a "See details" sheet for each stop; "Where you stay" with "All hotels" levels + a hotel per stop, or "I'll book my own"; Good to know + questions; similar trips; Download as PDF. On phones the long sections fold into a "Details" list.
- **Remove an included activity (Dulan, 2026-12-04):** in the day list, next to "✓ Ticket included", an underlined "Remove" text button (44 px tall, 14 px). Tapped, the line reads "Removed · USD 30 less" and the button says "Put back"; the price panel drops at once and the tickets line says "without …". Only activities with a ticket price get the button, and never the main reason for a stop (Yala, Udawalawe, Minneriya, Sigiriya rock, Polonnaruwa; Dulan, 2026-12-04). Trip page only.
- **Held price and price changes on Book (Dulan, 2026-12-05):** a booking from a sent plan shows one calm tint line above the summary: "Price held for you until 12 Dec (sent plan)". When the price changed (the 7 days ended, or a change while booking), a soft orange line (#FFF1E0, like form errors, no red) says "The price changed from USD X to USD Y." with the new total in the summary. No pop-ups.
- **New pages:** place pages (`#place/<id>`, 22) and `#places`; car + driver-guide by the day (`#car-hire`); Our crew (`#crew`: driver-guides, cars).
- **Hotel levels:** Simple / Boutique / Luxury (was Comfort / Boutique / Luxury).
- **Phone menu rows now:** Trips › (First Love · Heart of the Island · Two Weeks in Paradise · The Long Way Round · All ready trips · Plan with Kotiya · Car + driver-guide by the day), Things to do ›, How it works, Safety, Guides ›, Our crew (Driver-guides and cars), My booking.

## Colour
Every colour used on the website, logo and Kotiya is listed here. Nothing else may be added without updating this table.
Visual palette page (swatches, contrast checks, copyable codes): palette.html, published at https://claude.ai/artifact/JYxf4JC6WNGLP97tu2R3HP. Keep the two in step: change this table and that page together.

### 1. Core website colours
| Token | Hex | Role |
| --- | --- | --- |
| page (stone) | #F5F5EB | Page background; cards inside white bands; tiles behind Kotiya |
| card (white) | #FFFFFF | Cards, nav bar, sheets, panels, white bands |
| tint | rgba(25,25,15,.05) | Closed accordion rows, empty photo slots |
| line | rgba(25,25,15,.10) | Hairline dividers |
| sand | #D2D2C8 | Outlines on chips, steppers, progress track |
| ink | #14140F | Text, dark buttons, selected chips; logo text; Kotiya outlines, eyes, spots |
| mute | #6E6E64 | Secondary text (4.7:1 on page, 5.2:1 on white) |
| lime | #BEFF50 | Brand fill: main buttons, price total, icon tiles, visited route, footer, logo tile, Kotiya's bandana |
| forest | #2F4A2A | Island on route maps; Hidden-Path Explorer hat |
| clay | #A4472A | "Never" marks and the Help button outline (6.0:1 on white) |

### 2. Website support colours (states and dark surfaces)
| Token | Hex | Role |
| --- | --- | --- |
| lime-hover | #D6FF8F | Lime button hover |
| ink-hover | #2B2B24 | Ink button hover |
| text-on-ink | #E8E8DE | Body text on the dark photo band |
| mute-on-ink | #C9C9BE | Secondary text on ink (11.1:1) |
| text-on-lime | #3A3A32 | Body text inside lime cards (9.6:1) |
| hard-chip | #FFD9CC | "Hard" effort chip on day lists |

### 3. Logo (Kotiya Tile)
| Token | Hex | Role |
| --- | --- | --- |
| lime | #BEFF50 | The tile (face) |
| ochre | #E3A13B | Ears |
| ink | #14140F | Ear centres (always dark, also on the ink tile), eyes, nose, rosettes, wordmark |
| white | #FFFFFF | White logo text on dark or photos (SriLanka at 80% opacity); face details on the one-colour ink logo |
| stone | #F5F5EB | SriLanka text on ink at 70% opacity |
Versions: on white (lime tile), on ink (lime tile, stone text), on lime (ink tile, lime face, ochre ears), one colour ink, one colour white. App icon and social avatar: lime background.

### 4. Kotiya (mascot) body
| Token | Hex | Role |
| --- | --- | --- |
| ochre | #E3A13B | Fur: head, body, tail, ears, paws |
| cream | #F8E7C6 | Muzzle and belly |
| ink | #14140F | Outlines, ear centres, eyes, nose, rosettes, whiskers (55%) |
| white | #FFFFFF | Eye whites, eye shine; Sticker style white edge |
| lime | #BEFF50 | Bandana; sparkles on the "excited" face |
| tongue | #E46F5E | Tongue when the mouth is open |
| sweat | #7FB7E6 | Sweat drop on the "oops" face |
Sticker style (social only): adds a white edge, an ink outline and a soft ink shadow at 25%.

### 5. Kotiya props (only inside drawings, never as website colours)
| Token | Hex | Used for |
| --- | --- | --- |
| lens | #6D8BA6 | Binocular lenses (Wild Tracker) |
| flower-centre | #F5C842 | Araliya flower centre (Sunset Sweetheart; petals are white) |
| banana-leaf | #4E8A3A | Leaf plate (Village Foodie) |
| leaf-vein | #2F5E25 | Leaf vein |
| curry | #C9662B | Curry on the plate |
| dhal | #E8B23E | Dhal on the plate |
| forest | #2F4A2A | Bucket hat (Hidden-Path Explorer), with a lime band |
Headphones (Party Leopard) use ink with lime glow; sunglasses (Beach Dreamer) use ink.

### Map colours (base map only)
| Token | Hex | Role |
| --- | --- | --- |
| map-background | #EEF1E6 | Outside the land |
| map-land | #F5F5EB | Land (same as stone) |
| map-water | #BFD8DC | Sea, lakes, rivers |
| map-park | #DCE8CC / #D3E2C2 | National parks |
| map-wood | #D6E4C8 / #CCDDBB | Forest |
| map-scrub | #E3EBD5 / #DCE6CB | Scrubland |
| map-beach | #F2E8CC | Beaches, sand |
| map-roads | #FFFFFF | Main roads |
| map-sea-label | #5E8C92 | Ocean labels |
| map-town-label | #3A3A32 | Town labels (small places #6E6E64) |
| map-region-label | #9A9A8C | Province labels |
The route uses lime #BEFF50 with an ink #14140F edge. Maps page: https://claude.ai/artifact/GEPwzf6kD41fF747iFUvkJ.

### 6. Colour rules
- Text colours: ink on stone, white, lime, cream or ochre (8.3:1 or more). Lime on ink (15.5:1).
- Never use lime or ochre as text on white or stone: they fail contrast (1.1–2.2:1). They are fills only.
- Ochre, cream and the prop colours belong to Kotiya and the logo ears. They never become buttons, backgrounds or text.
- Kotiya always sits on a stone or white tile, never directly on lime (the bandana would vanish) or on photos with a real leopard.
- The logo pages and the mascot sketch page also have a dark theme (page #121210, card #1C1C18, text #F2F2E8, mute #A9A99C, clay #E0805F). The website itself stays light.

## Type
Visual typography page (fonts, named scale with live samples, numbers, rules): typography.html, published at https://claude.ai/artifact/UtAZyhMFjYgcBtNvLwim9c. Keep the two in step.
- Font choice confirmed by Dulan on 2026-11-23: Onest stays (option A). Compared against Instrument Serif + Instrument Sans, Bricolage Grotesque and Plus Jakarta Sans in real mockups (fontcmp/fonts.html).
- Fonts: Onest 400 / 500 / 600 (free stand-in for Perk's paid OTSono; covers German letters). Noto Sans Sinhala 500 for Sinhala words, always next to the English.
- Scale follows Perk (measured 2026-11-23: page title 80 px, section title 60 px, card title 28 px on a 1440 px screen; 42 / 36 / 24 px on phones). Reduced from the first mockup on Dulan's request.
- Weights: 400 body; 500 headlines, buttons, labels, prices; 600 only "MadeFor" in the logo and number badges.

| Style | Size (phone → laptop) | Weight · line · spacing | Used for |
| --- | --- | --- | --- |
| display-xl | 42 → 80 px | 500 · 0.95 · −0.03em | Hero headline, page titles |
| display-l | 36 → 60 px | 500 · 1.0 · −0.03em | Section titles, big statements |
| display-s | 24 → 36 px | 500 · 1.04 · −0.03em | Kotiya's bubble, quiz questions |
| marquee | 48 → 90 px | 500 · 1.1 · −0.04em | Moving line of places only |
| title-l | 28 px | 500 · 1.1 · −0.02em | Sheets, price panel, Never/Always |
| title-m | 24 px | 500 · 1.1 · −0.02em | Trip cards, promise cards, day titles |
| title-s | 22 px | 500 · 1.15 · −0.02em | Day-trip cards, moments, basics |
| label-l | 20 px | 500 · 1.1 · −0.02em | Accordion rows, crew names, number chips |
| lead | 18 px | 400 · 1.55 | Grey text under section titles |
| body | 17 px | 400 · 1.55 | All normal text, inputs |
| button | 16 / 17 px | 500 · 1 | Buttons, menu links |
| body-s | 15.5 px | 400 · 1.5 | Card text, stops, footer links |
| label | 14 px | 500 · 1.3 | Field labels, facts, quiz progress |
| caption | 13.5 px | 400 · 1.4 | Notes, badges, day chips |
| tiny | 12.5 px | 400 · 1.4 | Under prices, placeholder tags |
| price-xl / l / m / s | 36 / 30 / 24 / 20 px | 500, tabular figures, −0.02 to −0.03em | Stats, hero price card, totals, trip cards |

- Rules: sentence case, no all caps, no labels above headings; reading lines 56–64 characters; nothing under 12 px, Sinhala never under 14 px; numbers always tabular; one H1 per page; leave room for German (about 30% longer); never retype the logo wordmark.
- To tidy in the real build: the mockup uses a few near-duplicate sizes (15 and 15.5, 12 and 12.5, 13 and 13.5 px, several display ranges). Map them to the named styles above.

## Shape
Spacing and components page (spacing scale, layout, corners, shadows, touch sizes, 25 live components with specs): components.html.
- Spacing: 4, 8, 12, 16, 24, 32, 48, 64 px; 96–112 px between sections (64 on phones).
- Corners: pill 999 · xl 28 (big blocks, sheets) · l 24 (cards) · m 20 (photos in cards, tiles, bubbles) · s 14 (fields, icon tiles, date chips).
- Shadows only on floating parts: float-s (menu), float-m (WhatsApp, hero price card), float-l (hero swap card, share card), float-up (sticky bar, sheets).
- Breakpoints: phone under 760, tablet 760, laptop 1000, small phone under 430. Content max 1280 px, side margin 16 px.
- Touch targets at least 44 × 44 px.
- Cards 26px radius, big blocks 28px, photos inside cards 18–20px, inputs 14px.
- Buttons are pills (999px) with a small chevron. Lime = main action, ink = secondary, outline = third.
- Menu bar works like Perk's (Dulan, 2026-11-23): at the top it is flat, full width and stone, part of the hero; after about 24 px of scrolling it becomes a floating stone bar (28 px corners, hairline edge, soft shadow) that stays at the top. 0.25 s ease out. Soft shadows only on floating things (scrolled menu, phone, sheets, WhatsApp button).

## Navigation — LOCKED (Dulan, 2026-11-25)
Final. Change only if Dulan asks.

**Computers (960 px and wider)**
- Bar: full logo 38 px tall, page links, Plan my trip (lime pill), always visible.
- At the top: flat stone bar, 14 px above and below. After 24 px of scrolling: floating stone bar, 28 px corners, hairline edge, soft shadow, 8 px inside.

**Phones and tablets (under 960 px)**
- Top of the page: full logo (28 px; 25 px at 375 px or less; 21 px at 340 px or less; 38 px on tablets) + menu button. No Plan my trip in the bar, because the hero has its own big button.
- After the hero button scrolls under the bar (other pages: after 24 px): logo gets smaller with the name kept (22 px; 20 px at 375 px or less; 18 px at 340 px or less; 26 px on tablets), and a smaller Plan my trip (38 px tall, 14 px text) fades in. Smooth 0.3 s change, nothing jumps.
- Bar space: flat 24 px above and below, 12 px on the right; floating 12 px above and below, 16 px on the right, like Perk (Dulan, 2026-11-25; 4 px flat and 10 px floating on 320–340 px phones).
- Logo, Plan my trip and menu button always fit inside the bar, down to 320 px wide.

**Phone menu (dropdown)**
- Perk style: white card, 28 px corners, under the bar; page behind covered by stone at 45% with a 14 px blur.
- The bar keeps its state while open (flat at the top, floating after scrolling); the menu button's two lines turn into an X on a soft grey circle (same round shape when closed and open; Dulan, 2026-11-25) (Dulan, 2026-11-25: X kept after trying an up arrow).
- While open, Plan my trip leaves the bar and shows only in the menu; the bar shows the full logo.
- Rows: Trips ›, Day trips ›, How it works, Guides ›, Our crew, My trip; rows with › open a short list in place. (Updated 2026-12-01: see "Latest changes" for the current rows.)
- Then lime Plan my trip, outline WhatsApp us, EN/DE and USD. (Updated 2026-12-01: help is the "Talk to us" pill and sheet.)
- Tight spacing (card 8/18/18 px, rows 13 px above and below); fits a 390 × 844 phone without scrolling.
- Closes on the X, tapping outside, Escape, or choosing a link.

## Voice and tone
- Call the crew "island insiders", not "young locals" (Dulan, 2026-11-27). Crew headline: "Three island insiders. We plan, we drive, we answer." Line under it starts "We never run the same trip twice." The hero line no longer says "not a call centre" (Dulan, 2026-12-04).
- Compare with "a typical tour" (switch label "Typical tour"), not "big tour", "normal" or "common" (Dulan, 2026-11-27): neutral, never an attack, never names a company.
- Say "driver-guide", not "driver", when we talk to guests: a local who drives and shows you the island (Dulan, 2026-11-25). Say "licensed chauffeur guide" only if the owner confirms the licence. Staff-only words stay as they are ("driver app", internal rules). Search phrases in guide titles may keep "private driver" because that is what people type into Google. Say "our local crew, not a call centre"; never name a company.
Voice page (who speaks, five traits, tone by moment, word lists, writing rules, small-text examples, languages, checklist): voice.html.
- Speakers: "we" (the crew) for almost everything; Kotiya only in the quiz, tips, 404 and celebrations; a named person for WhatsApp, help and complaints.
- Voice: local and real, honest and specific, energetic not loud, simple, kind.
- Tone drops energy and play near money and problems: Dream, Plan, Decide, Book, Travel, Problem, Goodbye.
- Never: brochure clichés (paradise, hidden gem), unprovable "best" claims, licence claims before the SLTDA licence, fake urgency, "free cancellation" for round trips, medical claims, guaranteed wildlife.
- Open: British or American spelling (recommended British); German "du" or "Sie" (recommended "du").

## Motion
Motion page (timing tokens, curves, 11 live examples, less-motion preview, rules): motion.html.
- Speeds: fast 150 ms (hover, press), base 250 ms (chips, toasts, fades), slow 350–500 ms (sheets, Kotiya's bounce, quiz progress), party 1300 ms (booking confetti, once). Marquee 60 s linear loop.
- Curves: ease out cubic-bezier(.2,.7,.1,1) for almost everything; ease in-out cubic-bezier(.45,0,.2,1) for paths (route drawing); linear only for loops.
- Only Kotiya bounces. Animate transform and opacity only. Anything moving over 5 s can be paused. Always respect Reduce motion (video waits, marquee stops, no bounce or confetti, instant sheets, jump scrolling).
- Planned: route draws itself (1.2 s), card lift on laptops (4 px, 150 ms).

## Photography and video
Photography page (principles, page recipe, crops, look, video, permission and law, files, shot list): photography.html.
- Real only: own photos or guests' with permission; no stock, no AI images. Current mockup photos are AI-looking placeholders and must all be replaced before launch.
- Every page: 1 wide view, 2 close details, 1 people moment, plus one silent 3–10 s clip where useful. Natural light and colours, light edits only, subject inside the middle 60% so every crop works.
- Crops: hero 16:8 and 4:5, cards 4:3, vibe 3:2, stories 9:16, link preview 1.91:1. Upload originals; the site serves WebP/AVIF; page under ~2 MB on phones.
- Things to do (Dulan, 2026-12-05): until our own photos exist, a thing may use free-licence Wikimedia Commons photos (CC0, public domain, CC BY, CC BY-SA), 4 per thing, photo 1 the main photo. Each shows a small credit under the gallery: "Photos: author · licence · Wikimedia Commons", with links. No "Placeholder photo" badge on these.
- Permission: guests per photo on WhatsApp (withdrawable, GDPR); children only with a parent's yes; friends' and drone footage with written permission; drones only flown legally (CAASL); no baited or captive wildlife.

## Travel guides
Guides page (two templates, sample Ella page, writing, Google search, launch plan, checklist): https://claude.ai/artifact/Lu4EVJR15PdDf2mwtbGTmd.
- Place page: drone clip or wide photo; why go in 3 lines; 12-month best-time bar (dry lime, mixed, rainy water blue); top 5 things each with an honest insider tip (what to skip, traps); drive times from the places list; our trips with live from-prices; map; 3 questions; byline with "checked" date and language switch.
- Planning guide: answer first; table or live calculator; short sections; honest warnings; one sample trip with live price; questions and official sources; one "Plan my trip" button.
- Written by us from our own visits; system numbers only; changing facts link to official sources with a checked date; recheck yearly. EN and DE twins.
- Launch: 4 planning guides + 8 place pages (Galle, Mirissa/Weligama, Yala, Ella, Kandy, Sigiriya/Dambulla, Unawatuna/Hikkaduwa, Elpitiya), then one guide a month and every place in priority order.

## Maps
Maps page (two live states, parts and sizes, map colours, behaviour, data, Google plan, rules): https://claude.ai/artifact/GEPwzf6kD41fF747iFUvkJ.
- Decided by Dulan 2026-11-23: the live website will use **Google Maps** in future. Mockups use a real OpenStreetMap map (MapLibre + Protomaps data hosted with the mockup), because claude.ai blocks Google and Mapbox map images.
- Never draw a map per route. Places are saved once (name, lat/lng, and later a Google Place ID); a trip is an ordered list of places with nights. One RouteMap part draws any route: lime road line with ink edge, numbered white stops, names placed automatically. Guest trip page: visited legs and stops lime, upcoming white.
- Each day shows road km and drive time ("about 2 h 58 by road"). Drive times are routing estimates; add a safety margin for Sri Lankan roads (amount still open).
- Drivers get an "Open in Google Maps" link with the stops.
- When switching to Google: use the Maps JavaScript API with cloud map styling in our colours; road legs from Google's Routes API. Check Google's terms first: routes from Google must be shown on a Google map, and saving Google results long term is limited, so the "save each leg once" approach may need to change. Free allowance about 10,000 map loads a month for the standard map (check current prices); trip cards and PDFs can use static map images.
- Credits always visible: © OpenStreetMap in mockups, Google's logo and terms on the live site.
- Kotiya's picks (Things to do, Dulan 2026-12-05): 5 cards. Between the title and the cards, a tint pill bar: muted "For you:", the saved choices as white chips, and an ink "Change" chip; underlined "Clear" beside it. The bar opens a bottom sheet: 3 questions as legends with 44 px chips (selected = ink with a tick; past 2 feelings the others fade), the note "Saved only on this device", underlined "Clear all" left and a lime "Show my 5 picks" button right. Order: the 2 most popular matching things first (with 2 interests, the most popular of each); then things matching both, then turns between the two; "both interests" and "only now" things need popularity 30 or more (famous first, then special, decisions.md 2026-12-06); main interest before extra tags; most popular first; no region limit; no beach picks on a monsoon coast; with a month 2 "only now" picks (decisions.md 2026-12-05); no score or rating is shown.
- Speed (Dulan, 2026-12-05): a live map loads only when the visitor scrolls near it, so no page opens with a live map at the top. Things to do: the map block ("Everything on one map", note, counts) sits under "Kotiya's picks".

## Icons
Icons page (style, 17 icons used now, 16 planned, sizes, rules, copyable SVG): icons.html.
- One line style: 24 × 24 grid, 2.2 px line (2.4–2.6 px for small arrows and ticks), round ends, outline only (play and pause filled), currentColor.
- Sizes 16, 20 and 24 px. Icon next to words; icon-only buttons need a spoken name.
- No emoji or text symbols as icons; WhatsApp uses our chat bubble; no star ratings drawn by us.

## Section backgrounds
- Recommended and card sections sit on full-width white bands (Perk style): promises, trips + day trips, guest videos, basics + how it works. Cards inside a white band turn stone (#F5F5EB).
- Statement, vibe accordion, price, never/always, places line and crew stay on stone. The footer is lime.

## Phone menu
- Option A chosen by Dulan 2026-11-23 (Perk style): under 960 px a two-line menu button (turns into an X) opens a white card (28 px corners) under the bar. While open, the bar keeps its state (flat stone at the top, floating bar after scrolling) and everything behind is covered by a stone layer with a 14 px blur; the close button sits on a soft grey circle. Rows: Trips ›, Day trips ›, How it works, Guides ›, Our crew, My trip; rows with › open a short sub-list in place. Then lime Plan my trip, outline WhatsApp us, EN/DE and USD. While the menu is open on phones, Plan my trip fades out of the bar (its place stays, so nothing moves) and shows only in the menu; it comes back when the menu closes (Dulan, 2026-11-25). Bar on phones and tablets changes with scrolling (Dulan, 2026-11-25): at the top of the home page the hero already has Plan my trip, so the bar shows the full logo and the menu button only; once the hero button scrolls under the bar, the full logo gets smaller (22 px on phones, 20 px at 375 px or less, 18 px at 340 px or less, 26 px on tablets; the name always stays) and a smaller Plan my trip (38 px tall, 14 px text) fades into the bar. Other pages do the same after 24 px of scrolling. Computers always show the full logo and the button. Top bar space on phones and tablets, under 960 px (Dulan, 2026-11-25; computers keep 14 px flat and 8 px floating): flat bar 24 px above and below with 8 px extra on the right; floating bar 12 px above and below with 12–16 px on the right; the dropdown card does not change; logo in the bar 38 px tall on computers, 28 px on phones (25 px on phones 375 px wide or less with a smaller Plan my trip and menu button, 21 px on phones 340 px wide or less); on phones the logo, Plan my trip and menu button must always fit inside the bar with its right-side space, down to 320 px wide; 10 px between Plan my trip and the menu button on phones. The menu card itself keeps its tighter spacing. Options page: https://claude.ai/artifact/3mE29wpx1TnbsqfXTXmdEK.

## Showing the path (no step bar)
- Removed the always-on "Find your vibe · See your trip and price · Book" bar (Dulan, 2026-11-23).
- Buttons name the next step (updated 2026-12-01: the first button is now "Plan my trip with Kotiya"): Plan my trip in 2 minutes → See my trip and price (quiz) → Make it yours and book → Book with a 30% deposit / Continue to payment → Pay.
- One line under the hero buttons: "Book only when you love it" (Dulan 2026-11-26: "2 minutes to your plan" is already in the button and "see every price" is already in the line above); How it works (4 steps, with a Plan my trip button) sits right after the big-tour comparison.
- Progress only inside tasks: quiz progress bar; booking sheets say "Step 1 of 2" and "Step 2 of 2 · Pay".

## Sections (home, in order)
Section spacing on phones (under 760 px; Dulan, 2026-11-27): stone sections start 64 px from the one above; white bands have 56 px inside at top and bottom and 32 px of stone above them; joined white sections sit 8 px apart. Computers keep 110 px and 100 px.
Home page review (Dulan, 2026-11-27): the "0 shop stops" section and its 4 icon-tile promise cards are removed, because the hero swap card and the comparison already say it; the comparison and How it works move up, right after the hero; "Sri Lanka basics" becomes a short "Before you fly" band with links to the guides. The phone page went from about 19,150 px to about 16,300 px.
1. Hero: no greeting line (removed by Dulan, 2026-11-25); 64 px above the headline on computers, 20 px on phones and tablets under the bar; centred headline "Sri Lanka without the tourist traps." (chosen by Dulan 2026-11-23, replaces "Your Sri Lanka, your way. Honest price."), grey line under it ("Your group, your own driver-guide, our local crew." — Dulan 2026-12-04, short so the hero is not too much text), 3 ticks (Your pace, your places, your hotels · Watch the price as you plan · Change your mind on the road; "you decide your trip", Dulan 2026-12-04), lime + outline buttons (the "Book only when you love it" path line was removed, Dulan 2026-12-04), video in a 28px frame with pause button, lime price card on top (computers). The hero ends with the video (Dulan, 2026-11-27; space from the video to the "0 shop stops" headline: about 84 px of stone and 56 px of white on phones, about 124 px of stone and 100 px of white on computers): no comparison and no swap card in the hero; the day comparison lives in section 2. Comparison notes (now in section 2): two cards for the same sample day, "A typical tour" (tinted; commission stops crossed out in clay, other stops grey) and "With us" (white, lime ticks). Computers show both side by side (max 880 px); phones show one card with a "Typical tour / With us" switch, starting on "With us". Screen readers hear "Commission stop:" before crossed-out rows. Note under it: "A sample day, Kandy to Ella. Crossed out: commission stops." Old swap card notes, kept for history: Swap card (Dulan, 2026-11-25): white card "Day 3 · Kandy to Ella" with commission stops crossed out in clay (gem shop, "free" spice garden) and real moments ticked in lime (Ravana Falls swim, Lipton's Seat, Nine Arches sunset), note "Crossed out: what big round tours add." (shortened to fit one line on phones, Dulan 2026-11-26) No "Where we drive" line in the hero (removed by Dulan 2026-11-26; the places marquee shows them, with "Elpitiya · our home"). Hero video files (2026-11-26): phones get vid/hero-m.mp4 (9 s, 640×800, about 0.9 MB, poster hero-poster-m.jpg); computers get vid/hero-d.mp4 (21 s, 1440×788, about 4.4 MB). Both have the black bands of the source cut off. Nothing loads until the page decides: data saver, mobile data (when the browser reports it) or "reduce motion" show the still picture and the play button loads the video on request. The swap card is a list for screen readers: each row starts with hidden words "Not with us:" or "With us:". The menu button is 44 × 44 px on every screen. It is a labelled sample day: before launch every row must match a real trip day. Lime price card (tablets and computers only): 250 px wide, price 26 px, 12.5 px label (Dulan, 2026-11-26). Swap card size: 284 px wide on tablets and computers, 13.5 px text, 18 px icons (Dulan, 2026-11-26); on phones (under 760 px) 272 px wide, 13 px text, 17 px icons, about 260 px tall (Dulan, 2026-11-26). Airport pickup and 24/7 help move out of the hero to lower sections. Under the hero buttons, one underlined link "In Sri Lanka now? Day trips" to Things to do, with no arrow (Dulan, 2026-12-04).
2. "0 shop stops" section, one clear story in four steps (Dulan, 2026-11-27): (a) headline "0 shop stops. Not one, ever." and the lead line; (b) "One day, two ways": the same sample day as "A typical tour" vs "With us" cards (phone switch "Typical tour / With us"; computers side by side; With us card outlined in lime); (c) "And on every other day": the 7-row comparison table, redesigned after Mobbin references (Brilliant, WHOOP, Ploy, Daylight; Dulan, 2026-11-27): each row has a short grey "typical tour" line and a short bold "with us" line with a small detail; "With us" is one continuous lime-tinted column (lime 22% on white), also used for the "With us" day card; on phones the row name sits above two columns; max 980 px, same as the day cards; (d) "The kind of stops we make instead" (renamed by Dulan, 2026-11-27): the 3 real-moment photo cards, with the line under them "Just three examples. Every trip gets its own stops, picked around what you love."; while building, each photo carries a small grey "Placeholder photo" label instead of a note line, which swipe sideways on phones (cards 78% wide, snap);  The fair-use rule sits in the table's "On the road" row ("Free within about 15% more driving. New hotels or tickets at cost."); no "Plan a real trip with us" button (Dulan, 2026-11-27). Original section notes: Comparison, headline "0 shop stops. Not one, ever." (Dulan, 2026-11-27; was "Not another big-coach round tour", which stays as a line for ads and social): comparison of a typical big tour vs us (route, on the road, shopping, guide, changes, price, group), three real-moment photo cards, fair-use note, "Plan a real trip with us". Replaces the Never / Always cards. Never names a competitor. The 3 example stops (Dulan, 2026-11-27): line under the heading "Places most tourists never find, time with the people who live there, and time to just breathe."; cards "Lunch and stories with a local family" (meal + tea + maybe street cricket, one card), "A waterfall most tourists never find", "Floating down a quiet river on a tube" (warm water, jungle banks, life jacket on; labelled empty photo box). Line under heading ends "and simple fun along the way." Themes: real locals, secret places, fun (Dulan, 2026-11-28). Never write "no one knows" or "hidden gem"; say "most tourists never find". The night-out card moved out; it lives in the Social mood.
3. How it works, 4 steps (Look Lanka): 1 Tell us what you like, 2 See your trip and price, 3 Book when you love it, 4 Met at the airport (airport pickup + WhatsApp help 24/7, moved here from the hero; Dulan, 2026-11-25). 1 column on phones, 2 from 600 px, 4 from 1100 px.
4. Vibe accordion: 6 rows, one open, moments left, photo right (Perk role accordion). Redesigned after Mobbin (Swiggy and corner "what's your vibe" photo tiles, Stoic selected tile; Dulan, 2026-11-27): the grey accordion rows become 6 photo tiles with the mood name and a short line on the photo (computers: 6 in a row, 3:4; tablets: 3 by 2; phones: 2 by 3, 16:11); the chosen tile gets a lime ring and dot; one white panel below shows that mood's 2 real moments and "See trips with … moments". Adventurous uses the 4×4 track photo.
4b. Kotiya quiz teaser: lime card, Kotiya + speech bubble, three personality previews, ink "Start with Kotiya" button. No prices in this card. Redesigned after Mobbin (BitePal mascot asks the first question, Flo and 5 Minute Journal answer rows with a progress bar; Dulan, 2026-11-27): the first quiz question is asked right in the card, "Question 1 of 5 · About 2 minutes" with a bar, "Who's coming?" and four white answer rows (Just me, The two of us, Family with kids, A group of friends); a tap saves the answer and opens the quiz at question 2; "Ends with your trip and every price. No sign-up." Only one Kotiya in the card (the three leopard previews are removed, per the one-Kotiya rule). On phones Kotiya sits small beside the bubble. The old text said "eight questions"; the quiz has 5.
5. Trip cards with "N nights" badge, stops, facts, price, round arrow button (Look Lanka). Redesigned after Mobbin plan pickers (Stoic, Flo, WHOOP; Dulan, 2026-11-27): the facts every trip has (airport pickup, same driver-guide, move dates once free) sit once under the intro, not on each card; each card has a "Best for" line and a sample price with "about USD X a night"; The Classic is outlined in lime with the badge "Our pick for a first visit" (a recommendation, not a sales number); on phones a "5 · 7 · 10 · 14 nights" picker shows one card at a time, starting on 7 nights. (Updated 2026-12-04, Dulan: the points under "Ready trips" are "Car, hotels and tickets included" · "Same driver-guide all trip" · "Pay 30% now, the rest on arrival", each with a dark tick in a 22 px lime circle, 15 px ink text; one per line on phones, one row on computers; no "Book here: free village cooking lunch" (the lunch stays in the trip price panel). Each card: photo with "N nights", the plain name, "feeling name · plain line", "Pick this if", the best months (or the month fit), the price per person and for 2, and "See this trip"; no "N nights · N days" repeat, no "Starts with", no "without hotels" price. More space: 40 px above "Most loved" on phones (56 px on computers), 20–24 px above the cards, 12–16 px between cards, 48–56 px above "Or find yours", and a little more padding inside each card. Swipe rows on phones keep 16 px from the left edge, also after snapping.) Line under "Most loved": "Five ready trips to start from. Change any stop, day or hotel as you wish." (Dulan, 2026-12-04; no "first-time visitors").
6. Coast day trips with lime price chip on the photo (BookLanka). "Hidden waterfalls by Raptor 4×4" uses the 4×4 track photo. Redesigned after Mobbin (Airbnb "When?" chips, Viator/Fresha list rows, Klook free-cancel line; Dulan, 2026-11-27): two chip rows above the cards, "Pickup from" (Hikkaduwa, Galle / Unawatuna, Mirissa / Weligama, Tangalle) and "When" (Tomorrow and the next two days); the choices are filled in when the Book sheet opens. Every card says "Free cancellation until 24 h before" in forest green. On phones the cards are compact rows: square photo left, title, time and pickup, price with "Sample price", Book button.
6b. The 4×4 section, v2 "a short film" (Dulan, 2026-11-28; after Zoox list that lights up with the video, Rivian video-first, Lightship rows, story progress bars): darkest band on the page (#0F0F0B) with a soft blurred glow of the video still at the top. Desktop: headline "Some roads need a 4×4." and lead on the left; a tall 9:16 video card on the right with 5 story bars; under the lead a big chapter list (The coast road · Elephants on the road · Inside your 4×4 · Back roads in convoy · Arugam Bay) that lights up with the video, and a click jumps to that part; Adventure and Comfort side by side (lime labels), no tabs. Phone (made smaller 2026-11-28, about 1,170 px): square video card with the current chapter name on it, tighter rows, no small "One day" labels on the booking cards, chapter list hidden, Adventure / Comfort switch kept. Two booking cards with big prices (USD 160 for 2; from USD 520, both samples), lime buttons. Video plays silent only when on screen; pause button top right; still frame on data-saver or reduced motion.
7. Honest price breakdown in a white card, lime total row. Redesigned after Mobbin (Coda and GitBook live calculators, Vercel share bars, Glovo plain-word fees; Dulan, 2026-11-27): "How many people" (Just me, 2, 3, 4) and "Hotels" (Comfort, Boutique, Luxury) chips beside the receipt change every line live; a share bar at the top (car ink, hotels forest, tickets ochre) with the % on each line; a "Shop commissions USD 0 · We never stop at shops for a cut" line before the lime total. Sample numbers. (Updated 2026-12-01: hotel levels are Simple / Boutique / Luxury.)
8. Guest and Raptor/drone video cards (Ceylon Shen). Redesigned after Mobbin (Function captions on video, DoorDash/IKEA "shop this" links; Dulan, 2026-11-27): a white tag "Guest clip" or "Our film" at the top; the place as a caption over the bottom of the video ("Mirissa, at sea"), with a small line (country and trip length for guests, kept as a placeholder until real clips exist); under each video a "Seen on" link to the trip or day trip it shows, which opens that booking. Computers: 4 tall cards in one row; phones: swipe sideways, cards 70% wide. Captions and photos must match the real clip.
9. Moving line of place names with photo chips (Perk cities). It has a pause button (44 px, "Pause the moving places"); it also stops on hover and for "reduce motion". REPLACED (Dulan, 2026-11-27, after Mobbin: Expedia "Explore the area", Klook destination grid): no more moving strip; "Every corner of the island" is a still photo grid of 7 places, each with what we go there for (Sigiriya the palace on a rock, Kandy the lake and the temple, Ella tea hills and the blue train, Yala leopards at sunrise, Galle the old fort at sunset, Mirissa whales and beach nights); Elpitiya is the big tile with a lime "Our home" tag. Computers: 5 columns, Elpitiya 2×2; tablets: 3 columns; phones: Elpitiya full width, then 2 columns.
10. Before you fly: short band, heading plus four outline buttons (Visa, Getting around, When to go, Money) that open the guides. Redesigned after Mobbin (Save.design heading left with answers right, Relume plus rows; Dulan, 2026-11-27): four questions that open in place (Do I need a visa? How do we get around? When is the best time to go? What about money?), each with the short answer (no "Read the full guide" until real guides are written; Dulan, 2026-12-06); the first is open; the plus turns into a minus on a lime circle; "Something else? Ask us on WhatsApp" under the intro.
11. Dark photo band for the crew + 3 crew cards (Perk). On phones the 3 crew cards sit in one row (small square photos) until real photos exist. REPLACED (Dulan, 2026-11-27, after Mobbin: IntegratedBio text left with portraits right, Programa and Cohere portraits with role): no dark photo band; text left (headline, lead, three ticks: same people from first message to airport goodbye, based in Elpitiya, WhatsApp answered by us 24/7; "Plan with us" and "WhatsApp us"), three tall portrait cards right (photo, name, role in forest green, one line on what they do for you). Phones: text first, then cards that swipe, square photos. Names and photos are placeholders until real ones exist. Phones (under 600 px; Dulan, 2026-11-28): smaller headline (30 px), tighter ticks, the two buttons side by side, crew cards 40% wide with square photos and only name and role (the extra line shows on computers), smaller clip cards without the small line.
12. Lime footer: link columns, giant wordmark, SLTDA licence line (Look Lanka). Footer column titles are h3; every footer link row is at least 44 px tall. The page sets its language to English for screen readers.
13. Floating WhatsApp button (all Sri Lanka sites): Kotiya's head in a circle with a small lime chat badge, "WhatsApp us · Real people, 24/7". Never says "Ask Kotiya": a real person answers. When the Kotiya card is on screen, the button switches to a plain chat icon (one Kotiya per screen). Shown on home (Kotiya head), trip page (plain icon, because prices are on screen; sits above the price bar on phones; hidden on laptops because the price panel has its own "Ask us on WhatsApp" button) and 404 (plain icon, Kotiya is already there). Not on the quiz or the guest trip page. (Updated 2026-12-01: replaced by the "Talk to us" pill and sheet; see "Latest changes".)

Guest trip page: one Kotiya card under the actions. Shows a tip for today, then reacts to "How was today?" (Great: excited, Okay: curious). On "Not good" Kotiya steps aside and a plain message from the crew shows. Kotiya never sits in the Help flow.

Instagram share card (from the quiz result, "Share on Instagram"): 9:16 story on lime. Wordmark, "I'm a" + personality name, a real photo for that vibe with Kotiya in Sticker style (ink outline, white edge, tilted) breaking out of the photo corner, one line "My Sri Lanka: ...", ink pill "Which leopard are you? 2-minute quiz · madeforsrilanka.com". No prices, no guest names. Never a photo with a real leopard behind the cartoon.

Booking confirmation (sheet, after paying for a day trip or the trip deposit): Kotiya excited on a tile with a short confetti burst, bubble "You're booked! Bohoma sthuthi" (with Sinhala), the trip name, 3 numbered next steps, then the receipt in its own outlined card with no leopard. Day trip ends with "Done", round trip with "See my trip page".

404 page: Kotiya with the "oops" face on a white tile, "This page wandered off into Yala.", buttons to home and the quiz, quick links, WhatsApp line.

Trip page adds big number boxes (Pekoe Trail) above the map, day list and sticky price panel.

## Logo
- Kotiya Tile (chosen 2026-11-23): lime rounded square with Kotiya's ochre ears (dark backs), eyes, nose; rosettes on forehead and cheeks only at 48 px and up. Wordmark MadeFor (Onest SemiBold) + SriLanka (Onest Regular), outlined shapes. Files in logo/files (logo.svg, logo-white.svg, logo-mono.svg, logo-mark.svg, favicon.svg/.ico, apple-touch-icon.png, icon-192/512.png, og-avatar.png).
- Header: lockup 34 px high (27 px on phones). Footer on lime: full-width lockup with an ink tile and lime face. Share card: small ink tile.
- The logo is not the mascot: it may appear on every page, including price, payment and Help. The one-Kotiya-per-screen rule counts the mascot drawing only.

## Mascot
- Name: Kotiya (කොටියා, the Sinhala word for leopard), chosen by Dulan 2026-11-22.
- Sri Lankan leopard, Shape style (flat ochre #E3A13B, cream #F8E7C6, ink rosettes, lime bandana). Chosen by Dulan 2026-11-22. Sticker style (white edge) only for social posts and video stickers.
- Quiz: leopard + speech bubble asks each question; its face reacts to answers (happy, curious, excited, thinking, sleepy, oops); result shows the personality leopard with its prop. Price sits in a separate card, never beside the leopard.
- Never in the hero, price, payment, Help/safety screens, driver app, admin, or next to real wildlife photos. At most one per screen.
- Current drawings are sketches for the illustrator brief (mascot.html), not final art.

## Cancellation wording (must match the terms)
- Round trips: never say "free cancellation". Use "Move your trip once, free" (trip pages) or "Move dates once, free" (cards). Full rule: full refund 30+ days before minus payment fees; 15–29 days 50% of deposit kept; under 15 days deposit kept.
- Day trips and transfers: "Free cancellation until 24 hours before".

## Rules
- No labels above headings, no emoji icons (drawn SVG only), no gradients or glass.
- Never copy: fake discount labels ("-20%"), "likely to sell out", invented review counts.
- Sample prices always say "sample". Placeholders always say "Placeholder".
- Video: MP4 (H.264) + poster frame, muted, loop, plays inline, pause button, waits for play when the device asks for less motion.
- Hero video `vid/hero.mp4` comes from Dulan's upload `Home-Banner.webm`. Its rights are not confirmed yet (it looks like a professional tourism advert). Mockup only until written permission, or replace with our own drone and Raptor clips.


Voice: vehicles (Dulan, 2026-11-28): never name a car model or brand (no Raptor, Ranger, Ford). Say "4×4", "private 4×4" or "luxury 4×4". The trip page has one ride upgrade, "Luxury 4×4" (+USD 520, sample).


How it works on phones (Dulan, 2026-11-28): a slim numbered timeline instead of four cards (lime dots joined by a thin line, title and one short paragraph each). About 540 px tall on a 390 px phone. Tablets and computers keep the cards.

Where every dollar goes on phones (Dulan, 2026-11-28): label and chips on one row (stacked below 375 px), smaller chips, the money table straight after the controls, "Try it: change a day" button last, tighter table rows. About 720 px tall on a 390 px phone (was about 1,100).

Crew message (Dulan, 2026-11-28): the hero stays as it is. The crew section carries "we explore Sri Lanka as locals and bring you the outstanding finds": lead "We're locals who still explore our own island. When we find something outstanding, it goes into your trip. Most tours repeat one fixed route; we never run the same trip twice." First promise tick: "We try new places ourselves before we take you there".

Six ways to feel it on phones (Dulan, 2026-11-28): tiles 3 across and square, name only (the panel shows the short description), tighter moments panel; Kotiya card with a smaller mascot and shorter text ("No place names needed."). About 1,210 px on a 390 px phone (was about 1,700) in the short version.

Bug fixes after the real-visitor test (Dulan, 2026-11-28):
- Each trip card opens its own trip page (#quick-taste, #the-classic, #deep-dive, #full-island). Only The Classic has a day-by-day plan and map; the others show main stops and "we write the day plan with you".
- One price source: price(people, nights). Car and driver-guide are charged per night at The Classic rate, so card prices are now Quick Taste USD 1,430, Deep Dive 2,635, Full Island 3,600 (samples). Two beach nights add hotel and car nights (+USD 485 on The Classic).
- Day trips: the price is the card price for 1 or 2 people, half of it for each extra person.
- Quiz: 5 questions (new: how long and which month); result uses the chosen length, an exact sample price, and "Slow Wanderer" replaces "Beach Dreamer" for calm answers.
- Payment: shows a summary, asks the arrival date, and needs name and WhatsApp; day trips need hotel, name and WhatsApp.
- Footer, crew cards, day-trip cards and the USD label all respond.

Bug fixes, round 2 (Dulan, 2026-11-28):
- Quiz: new "Is this a honeymoon?" (Yes gives Sunset Sweetheart and the cake and flowers); one price for the bar, the slider and the result; result names every place picked and the pace; "See this trip" carries people, Family/Couple/Honeymoon and hotels to the trip page; the WhatsApp boxes are not called optional; "Slow" and "See it all" words can be tapped; the month line no longer promises rain advice.
- Trip page: "Who is it for" (was "Style") says what it does; 3+ people switch Couple to Family; beach nights have one name everywhere; pay step says "Last step"; "Car, picked for 2" and "Large van" (no model names); "about USD X per person"; Deep Dive and Full Island show "Highlights".
- Six ways: "See a [feeling] day on a trip" opens The Classic at the matching day.
- Day trips: prices say "for 1–2"; a line under the chips says where and when pickup is.
- Messages show near the top for 5 seconds.

Real trips (Dulan, 2026-11-28; direction B grid + C reels from real-trips directions page): its own section right after the Kotiya quiz (short version: after Six ways; current version: after the Kotiya section). Filter chips All · Wildlife · Beach · Tea hills · Culture · Adventure · Videos; square grid 6 across on computers, 4 on tablets, 3 on phones; a play mark on videos. A tap opens full-screen reels at that post: swipe up or down (arrows and keyboard on computers), counter "4 / 12", who · country, day · place: caption, and "See [trip]" or "Book [day trip]". Videos play silent only when on screen. All 12 posts are placeholders until real guest media arrives, each with the guest's written permission.

Page order (Dulan, 2026-11-28): "Six ways to feel it" and the Kotiya quiz moved up, right after "0 shop stops". Short version: hero, 0 shop stops, Six ways + Kotiya, crew, Pick your length, 4x4, How it works, Where every dollar goes, Real trips, Before you fly. Current version: hero, 0 shop stops, Six ways, Kotiya, How it works, Real trips, Pick your length, and the rest as before.

Versions (Dulan, 2026-11-28): only the short version (fresh-short.html) is kept and worked on from now. The long version artifact was deleted; its last file is kept offline in .archive/fresh-long-version.html.

Kotiya trip planner page (Dulan, 2026-11-28; picked "B with Kotiya speaks like A" from planner-directions): the home page and its Kotiya card stay as they were; the first answer on the card, and every "Plan my trip" button, opens the planner page (#plan). White page; top: Back, progress bar, "Step n of 5"; Kotiya (lime tile) with a speech bubble: reaction line + the question; answers as rows with a chevron, months as a 4-across grid, feelings as 6 photo tiles (pick 1 or 2); "Your trip so far" (dark): side panel on computers, bottom bar on phones (hidden on the finished trip), each row tappable to change, price shows once nights are known ("with Boutique hotels for now"). Ending: trip card with route, total, about per person, included, and See my full trip / Book with 30% deposit / Talk to a real person / Start again. Also: corner "Continue planning" button, "Plan a trip like this" in Real trips, Kotiya tip on trip pages.

Kotiya moves and reacts (Dulan, 2026-11-29): always a gentle head bob, a blink every few seconds and a swinging tail (planner and the home card). On the planner, every answer changes Kotiya's face, prop and move: couple or honeymoon = happy with a flower and floating hearts; family, friends, 14 nights or Luxury = wide eyes and a jump (friends dance with headphones); "Not sure yet" and "Help me choose" = head tilt, thinking; feelings = Wild binoculars + jump, Calm sunglasses + sleepy sway, Romantic flower + hearts, Social headphones + dance, Adventurous hat + jump, Real local food; the finished trip = jump with confetti. On computers Kotiya looks at the answer you point at, and shows each feeling's prop before you tap. All movement stops when the visitor has asked for less motion.

Home Kotiya card (Dulan, 2026-11-29): only Kotiya and a message, "Not sure where to start? Plan with Kotiya. Five quick taps and you see your trip, with every price. No sign-up.", and one button "Plan with Kotiya" that opens the planner page. No questions on the home page.

Who's coming (Dulan, 2026-11-29; replaces "One island. Six ways to feel it."): heading "Who's coming?", lead "Tell Kotiya, and see the kind of trip we plan for people like you." Four photo tiles: Friends (adventure and fun), Couples (romance and sunsets), Families (nature, wildlife, culture), Slow and easy (culture at a gentle pace). Each opens a panel: Kotiya with a matching prop and move says "Yes!" and what we plan; three real-moment rows; "Kotiya's pick" (Friends and Slow: Deep Dive; Couples and Families: The Classic) with a sample from-price; buttons "Plan a ... trip with Kotiya" (opens the planner with who and feeling already set) and "See [trip]". Line under: "Travelling alone? Kotiya plans solo trips too." The "Not sure where to start?" card stays below.

Page order (Dulan, 2026-11-29): "Who's coming?" (with the Kotiya card) moved after "Pick your length". Order: hero, 0 shop stops, crew, Pick your length, Who's coming? + Kotiya, 4x4, How it works, Where every dollar goes, Real trips, Before you fly.

Crew section (Dulan, 2026-11-29): the two buttons ("Plan with us", "WhatsApp us") are replaced by Kotiya handing over to a person: a new Kotiya icon (head with a headset, lime tile, a black typing bubble with three bouncing dots that pops in and out) and the message "Want to plan with a real person? I'll pass you to our crew. They answer on WhatsApp, 24/7. No bots." with one "WhatsApp us" button. The tick "WhatsApp answered by us, 24/7" was removed because Kotiya now says it.

Crew on phones (Dulan, 2026-11-29): smaller heading and text, the 3 crew cards in one row (photo, name, role; the long role line hidden), "From the road" without its sub-line and with smaller clip cards, a compact reviews note. About 1,080 px on a 390 px phone (was about 1,340). Also: the "Who's coming?" buttons wrap on very small phones (fixed 8 px sideways scroll at 320 px).

"The kind of stops we make instead" on phones (Dulan, 2026-11-29): smaller heading and line, narrower cards (68% of the screen), wider-than-tall photos (16:10), smaller titles, descriptions up to 3 lines. About 430 px on a 390 px phone (was about 560).

Pick a starting trip (Dulan, 2026-11-29): heading "Pick a starting trip" (was "Pick your length"); Kotiya (lime tile, moving) says "These are starting points, not fixed plans. Pick a length, then swap any stop, add a beach day or change the hotels. You can even change days on the road with your driver-guide." with a link "Shape one with me" to the planner. Each card's stop list starts with a small "Starts with" label.

Pick a starting trip on phones (Dulan, 2026-11-29): less padding, smaller heading, tighter Kotiya message, smaller facts line and length buttons, wider-than-tall trip photo (16:10), smaller card text and price. About 815 px on a 390 px phone (was about 1,040).

Voice rule (Dulan, 2026-11-29): keep text short and simple, no over-explaining. Kotiya speaks in one short line. Shortened: trips "Starting points, not fixed plans. Change any stop, day or hotel."; Who's coming lead "Pick one. Kotiya shows your kind of trip." and the four lines (Friends? Yes! 4x4 waterfalls, a rock to climb, beach nights. / In love? Yes! Sunsets, dinner on the sand, misty mornings. / With kids? Yes! Leopards, elephants and a train through tea hills. / No rush? Yes! Temples, old cities and tea country, slowly.); crew "Rather talk to a person? Our crew answers on WhatsApp, day and night."; Kotiya card "Five quick taps. Your trip and price. No sign-up."

Planner and Who's coming matched (Dulan, 2026-11-29): the planner's first step shows the same 4 photo tiles as the home page (Friends, Couples, Families, Slow and easy) plus "Just me". Slow and easy path for older travellers: "How many of you?" (The two of us / 3 / 4 / 5 or more), Kotiya sways with sunglasses ("No rush. Lovely." then "Easy days it is."), 10 and 14 nights marked "Good for a slow pace", Calm + Real local already picked, and at the end "Talk it over with a real person" is the first button. Home "Who's coming?" panel trimmed: moments show only the title and place; the pick shows only the trip and price; "Just me? Plan a solo trip".

Who's coming, 5 equal groups (Dulan, 2026-11-29): Friends, Couples, Families, Slow and easy, Solo. No photos: each card is Kotiya in a lime circle wearing that group's prop (headphones, flower, binoculars, sunglasses, explorer hat), the name and a short line (hidden on phones). Five across on every screen. Solo: "Solo? Yes! Your own pace, a local at the wheel." Pick: The Classic; button "Plan a solo trip with Kotiya". The planner's first step uses the same 5 cards.

Planner result, "Also good for you" (Dulan, 2026-12-06): under the route line, one muted line "Also good for you:" + up to 2 trips as underlined text buttons ("Wings & Wild · 10 nights"), each at least 44 px tall. Tapping one makes it the ready trip with the same answers (picked things are cleared); any changed answer goes back to Kotiya's own pick.

Planner result, pace and closed things (Dulan, 2026-12-06): a muted line "5 hotel changes in 10 nights." (or "One hotel for all N nights."); when more than half the stops are one night it adds "Most stops are one night. For fewer moves, ask us to skip a stop, or choose a trip with longer stays." The "Not running in …" line adds "Open nearby instead: …" when a nearby thing runs that month (Yala → Udawalawe, Minneriya → Kaudulla, rafting → Kitulgala canyoning).

Month note in "OK" months (Dulan, 2026-12-06): the planner result shows a warning line "May: some rain is possible this month." (the trip's own "OK" note) when the month is only OK for the trip; south-west trips in April–October add "For a drier beach in May, ask us to end on the east coast."

Solo prices said early (Dulan, 2026-12-06): after "Solo", Kotiya's next message adds "Travelling alone: the car, driver-guide and room cost the same for 1 or 2, so solo trips cost about USD X a night with Simple hotels (sample price)."; the solo result adds a muted line "Travelling alone: about USD X a night. With a friend: USD Y each."

Any number of nights (Dulan, 2026-12-06): the nights question shows 5, 7, 10, 14 nights, 3 weeks, 4 weeks, then "Another number" (small line "3 to 35 nights") and "Help me choose". "Another number" shows a − / + stepper (56 px round buttons, the number in 28 px, "One night less" / "One night more" for screen readers), starting at 10, from 3 to 35, and a button "Continue with N nights".

Any group size (Dulan, 2026-12-06): the three "How many of you?" questions (family, friends, slow and easy) keep their quick choices and end with "Another size" (small line "Any number of adults and children" for families, "2 to 8 people" for the others). It opens − / + counters in the same style as the nights stepper: families get "Adults" (1–8, starts at 2) and "Children, under 18" (1–6, starts at 1); friends and slow get "People" (2–8; friends start at 2, slow at 5). A grey line says "More than 8 people? Message us and we plan it with you." and the button says "Continue with 3 adults, 1 child". The limits match the people and child counters on the trip page.

Good to know (Dulan, 2026-12-06): "Anything special?" ends with 3 need chips, "Step-free room", "Vegan or vegetarian food", "Need a pool"; they never change the trip. The planner result shows a "Good to know" box (a tint card, 16 px corners, heading 17 px semibold, a bullet list): the longest drive ("Longest drive: Galle to Airport (Negombo), about 4 h, with stops on the way."), vegetarian food, the pool line for the hotel level plus "Need a pool? Tell us, and we check each hotel.", the step-free line, and "Read our safety rules" / "FAQ" links. Lines for ticked needs are bold, with "You told us: … We send this with your plan." on top. The trip page has the same 3 tick boxes, with "No extra cost. We ask each hotel and tell you what they say."; the booking step lists them.

Shortest cure (Dulan, 2026-12-06): when an Ayurveda trip is set to its shortest and that is still longer than the nights asked, the result adds a grey line under "The closest we can make it is N nights": "This trip needs at least N nights (<treatment>)." and, if another Ayurveda trip fits, "For <n> nights, see <trip> (<treatment>)." The trip name is a link button that picks that trip.

Drives (Dulan, 2026-12-06): "Is this trip right for you?" shows the longest drive between stops ("longest drive on the trip, Kandy to Ella") and a first list line "**Airport drives:** about 3 h on arrival and about 4 h at the end. With stops on the way." ("Airport drive:" when there is one). The km include the drive back to the airport. "Good to know" says the same in one line.

Anything special? (Dulan, 2026-12-06): an optional planner step after the feelings, "Anything special?", tick any or "Skip": Surf · Birds · Train rides · Snorkelling · Ramayana places · Scuba diving · The north (Jaffna) · Been here before. The first ticked chip with a specialist trip gets it within 5 nights (Ride the Waves, Wings & Wild, Misty Hills & the Blue Train, In the Footsteps of Sita); else the best trip that has the thing or can add it, with the thing ticked in "Anything you'd love to do?". Result lines: "Has your: …", "Not on this trip: …. Ask us to add a day.", "No ready trip yet for …. We plan it with you." (with WhatsApp), and for Been here before (classic-loop trips lose 40%) "Been here before? This trip goes beyond the classic loop."

How do you like to travel? (Dulan, 2026-12-06; replaces the walking question): the planner asks "How do you like to travel?" with three tick boxes, any or none: "Fewer hotel changes" · "No hard climbs" · "Easy walking only". The button says "Continue" when one is ticked and "None of these" when none is. Old answers "trouble with walking" count as "Easy walking only". Fewer hotel changes (ticked, or a slow traveller, or a family with a child under 12): a trip with mostly one-night stops at the guest's nights loses 40% of its score. No hard climbs (ticked, or "Easy walking only"): a trip with a Hard day loses 40%; if it still wins, the Sigiriya climb is taken out, its ticket comes off the price, the day reads "A slow day by the pool, with a view of Sigiriya Rock", and the result adds the muted line "No hard climbs: the Sigiriya climb is taken out, and that day is a slow day by the pool, with a view of Sigiriya Rock. Its ticket is off the price." Kotiya's picks show no Hard thing to these guests. The home "Slow and easy" group uses both rules for its 3 cards.

Dream board (Dulan, 2026-11-29; new section after Who's coming): heading "How do you want to feel?", line "Save the ones that call you." 8 photo cards, each a name and a few words: Wild (Leopards at sunrise), Calm (Tea hills and quiet), Romantic (Sunsets for two), Adventurous (Mud, falls, 4x4), Beach (Whales and warm sea), History (Kings, rocks, ruins), Real local (Lunch with a family), Nights out (Beach parties, safe rides). Tap = save with a heart (tap again to remove). A lime tray shows "Your dream: ..." with one moment per pick and Kotiya wearing the last pick's prop, and "Plan my dream with Kotiya" opens the planner with up to two feelings already picked (Beach counts as Calm, History as Real local). Computers: 4 across, 2 rows. Phones: one swipeable row.

Kotiya group scenes (Dulan, 2026-11-29), on the Who's coming cards, the open panel and the planner's first step, all built from Kotiya on a lime 3:2 tile: Friends = three Kotiyas (headphones, wide-eyed, explorer hat) with twinkling sparkles; Couples = two Kotiyas leaning in, one with a flower, a beating red heart above; Families = two grown-up Kotiyas and a small cub between them (one with binoculars); Slow and easy = Kotiya in sunglasses with a cup of tea and rising steam; Solo = Kotiya in an explorer hat with a green backpack and a bobbing map pin. Kotiyas blink and bob; extra motion stops when the visitor asks for less motion.

How do you want to feel? on phones (Dulan, 2026-11-29): less padding, smaller heading, narrower photo cards (about 3 in view), smaller hearts, a slimmer tray (only "Your dream: ..." and the button; the moments line is hidden), and a compact Kotiya card. About 500 px on a 390 px phone (was about 745).

Ready trips first (Dulan, 2026-11-29): the trips section moved right after the hero and is now called "Ready trips". Kotiya says "Book one as it is, or change any stop, day or hotel." Each card has two buttons: "Book this trip" (straight to the deposit step, 2 people, Boutique hotels) and "See or change it" (the trip page). Phones: side by side; computers: stacked. Order: hero, Ready trips, 0 shop stops, crew, Who's coming?, How do you want to feel? + Kotiya card, 4x4, How it works, Where every dollar goes, Real trips, Before you fly.

## Extras out of season (Dulan, 2026-12-06)

On a trip day, an extra that does not run in every one of the trip's best months gets "· Only Jul–Oct" after its price, in ink, medium weight. The guest can still add it. Months read as short runs ("Dec–May").

## Long days and extra nights (Dulan, 2026-12-06)

- **Add a night.** The night line of each trip day ("☾ 1 night in Ella") gets a small outline button under it: "+ Add a night in Ella · USD 120". Once added, the line reads "2 nights in Ella (1 added)" and the button becomes "Remove the added night". Up to 3 added nights per stop. The day labels after it move on by one ("Day 7" becomes "Day 8").
- **A long day.** When the guest's changes make a day too long, a tint box sits under that day's list, always visible (also when the day is folded, as a line in the day's subtitle: "About 11 h · long day"). Box text: "**This day becomes about 11 h** (5 h 30 of it driving). A good day is up to 10 h." Then one-tap buttons, 44 px, outline: "Add a night in Ella · USD 120" first, then "Take out Ella Rock" for each extra the guest added that day. The guest can still book.
- Planned days never show the box by themselves.

## Request box on Book (Dulan, 2026-12-06)

After "You" and before "How to pay": a text box, 4 lines tall, the same tint style as the other fields. Label "Anything else you'd like? (optional)", hint under it in 14 px mute: "A thing to do, a place or a hotel we don't show? We check and send you a price within 24 hours. Your price now does not change." My booking shows "Your request: …" with "We reply within 24 hours".

## Time slots in a day (2026-12-06)

Each thing on a trip day gets a small label above its name: 14 px, semibold, upper case, mute: "SUNRISE", "MORNING", "MIDDAY", "AFTERNOON", "EVENING"; in a stay of several nights "DAY 5 · SUNRISE"; before the next drive "NEXT MORNING · SUNRISE". Things are listed by when they happen; extras not yet added come after, by their slot. No clock times. An extra that does not fit joins the long-day box: "**Ella Rock does not fit this day:** you arrive after the drive, too late for it." with the same buttons.
