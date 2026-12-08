# "Plan your kind of trip": 3 design directions (spec, 2026-12-08)

Goal (Dulan, 2026-12-08): **look more special and memorable**. Kept: Kotiya leads, the same 3 questions and 3 trip picks, the colours and fonts of `website/DESIGN.md`. Sources: `mobbin-research.md`, `web-research.md` (this folder).

## Shared rules (all 3 directions)

**Files.** Each direction is one standalone page in `website/plan-kind/`: `a-journal.html`, `b-editorial.html`, `c-island.html`. Each loads `kit.css` and `kit.js` (same folder) and photos from `../img/<slug>.jpg`. No other libraries; one inline `<style>` and one inline `<script>`. Onest from Google Fonts (`family=Onest:wght@400;500;600`). The page shows only this section on a stone page, with a small note at the top: "Design direction A · Travel journal (mockup, sample prices)".

**Content (same in all).**
- Title "Plan your kind of trip" (display-l: 36 px phone → 60 px laptop, weight 500, −0.03em). Line: "Tap what calls you. Kotiya shows trips that fit." (lead 18 px, mute).
- Kotiya: `leo(KPOSE[key])` inside `<div class="kanim">` (her idle motion comes from `kit.css`). Pose key = the last thing tapped (`wild`, `beach`, `hist`, `tea`, `adv`, `loc`, a group key, `season`, `x`), else `none`. After the picks show: `{...KPOSE[last], eyes:"wide"}`.
- Her line (`aria-live="polite"`): `KSAY[key]`; seasons use `KSAY["dec-mar"]` etc.; once picks show, `KSAY.res`. A small step label above it: "Step 1 of 3 · What calls you?", "Step 2 of 3 · Who's coming?", "Step 3 of 3 · When?", then "Your trips are ready". Lines are DRAFT.
- Hop on every pick: add class `r-pop` to the `.kanim` box for 550 ms (keyframes are in `kit.css`). **Only Kotiya bounces.**
- Step 1 "What calls you?" (Pick 1 or 2.): 6 choices from `VIBES` = [id, name, sub, photo]; dream line from `KDREAM[id]`. A third tap drops the oldest pick.
- Step 2 "Who's coming?" (Optional): 5 from `WHO` (k, t = name, s = short line, img = photo slug; Solo has no photo). Tap again to clear.
- Step 3 "When?" (Optional): `KSEASON_T` keys plus "Not sure yet" (key `x`). Tap again to clear.
- Picks: as soon as one tile is picked, show the 3 cards from `KPICKS` (sample: Shorter, **Best fit** in the middle on computers / first on phones, Longer). Each card: photo, feeling name, plain name (small), nights ("7 nights"), the 2 `why` lines with a lime tick, "from USD 1,910 <for whom>" with `KFOR[group]` (no group: "for 2") and a "sample price" note. The whole card is one link (`href="#"`).
- Button "Continue with Kotiya" (lime pill, max 440 px, centred, ≥ 48 px tall) once there are picks.
- One Kotiya drawing on screen. Group choices use photos or plain shapes, **never another Kotiya drawing**.

**Must pass.**
- Colours: only the DESIGN.md tokens in `kit.css` (`--page --card --tint --line --sand --ink --mute --lime --lime-2 --forest --clay`; ochre only inside Kotiya). Never text on lime except ink.
- Text ≥ 14 px (reading text 16–17 px); tap targets ≥ 44 × 44 px; radii from DESIGN.md (999, 28, 24, 20, 14).
- No sideways scrolling of the page at 320, 390 and 1280 px (a swipe row inside its own box is fine).
- Real `<button aria-pressed>` for every choice; visible focus ring (2 px ink outline, 2 px offset); keyboard works.
- Motion: transform and opacity only; durations 150–550 ms; `@media (prefers-reduced-motion: reduce)` removes all of it and shows the final state.
- No console errors. No invented facts: only the kit's data and labels.

**Check before reporting.** Use Playwright (pre-installed; `require('playwright')`, `chromium.launch()`), open the file with a `file://` URL (no server needed; fonts may not load offline, that is fine), and at 320, 390 and 1280 px wide: (1) `document.documentElement.scrollWidth <= innerWidth`, (2) no console errors, (3) click a tile, a group and a season and check that 3 cards and the button appear, (4) screenshot before and after picks (deviceScaleFactor 1) to `/tmp/claude-0/s/744743385977/scratchpad/pk/shots/<letter>-<width>-<before|after>.png`. Look at the screenshots yourself and fix what looks broken.

## Direction A · Travel journal

The section is Kotiya's travel journal: paper, stamps, prints and tickets. Warm and personal.

- **Journal page:** the steps sit on one white card (radius 28) with a faint dotted grid (`--line` dots every 24 px). On laptops it reads like an open notebook: a thin `--sand` spine line down the middle; Kotiya and her bubble on the left page (sticky inside the card, top 24 px), the 3 steps on the right page. On phones one page; Kotiya + bubble sit at the top of the card, side by side (Kotiya 96 px).
- **Bubble:** white with a 1.5 px ink line and a small tail, like a hand-drawn note; step label as a small ink "tab" on its top edge.
- **What calls you = prints:** photos as instant prints: white frame (10 px, 18 px at the bottom with the name in 16 px ink and the dream line in 14 px mute), soft shadow (float-s), each turned −2°, 1.5°, −1°, 2°… On pick it straightens (rotate 0), lifts (translateY −4 px), and gets a round lime "sticker" with an ink tick at its top right (pops in with scale .6 → 1). Unpicked prints show a hollow sand circle there. 2 across on phones, 3 on laptops' right page.
- **Who's coming = luggage tags:** 5 tag-shaped buttons (rounded rect with a punched hole circle on the left and a thin string line), photo thumb (48 × 48, radius 14) or for Solo a single ink dot, name + short line. Picked: ink fill, text in `--page`, the hole gets a lime ring.
- **When = stamps:** 5 round "postmark" stamps (88 px circle, double ring in ink 1.5 px, months in the middle, "Sri Lanka" small around the top via SVG textPath). Picked: lime fill inside the ring and rotate −8°. "Not sure yet" stamp has a "?".
- **Your answers so far:** a row above the picks where each answer shows as a small stamp chip (ink ring, 14 px text): "Wildlife", "Families", "Dec–Mar". Each chip has an × (44 px tap) to clear it.
- **Picks = ticket stubs:** white tickets with half-circle notches cut out on both sides at the perforation (CSS `mask` radial gradients) and a dashed `--sand` perforation line; left part = photo (radius 20, inset), right stub = nights as a big number (price-xl 36 px, tabular) + "nights". Best fit has a lime stamp "Best fit" rotated −6° overlapping the photo corner, and a 2 px ink border. Cards rise in one after another (opacity + translateY 16 px, 120 ms apart). Phones: horizontal scroll-snap row, cards 84% wide, with 44 px Prev/Next buttons and dots. Laptops: 3 across, Best fit in the middle and 12 px higher.

## Direction B · Editorial calm

A quiet luxury magazine spread. Special because of restraint: big type, arch photos, lots of space, one lime moment.

- **Big Kotiya line:** Kotiya (120 px phone, 180 px laptop) sits low-left on a stone "plinth" (a 28 px tall rounded ellipse in `--tint`), and her current line is the headline itself: display-s → up to 40 px on laptops, weight 500, ink, with a 2 px lime underline drawn under the key words (e.g. the tile name). It fades up (opacity, translateY 8 px) on each change. Step label in 14 px mute above it, with a 3-dot progress (8 px dots, ink when done, sand when not).
- **Layout:** laptops: a two-column grid 5 : 7: left column sticky (top 32 px) holds Kotiya + her line; right column holds the steps. Phones: Kotiya and the line at the top, then the steps; generous 32–48 px spacing.
- **What calls you = arches:** tall arch-shaped photos (top radius 999 px, bottom radius 20) 3:4, 2 across phones, 3 across laptops. Name in 20 px under the photo, dream line in 15.5 px mute. Picked: the photo scales to 1.03 inside its frame, a 3 px lime ring follows the arch (outline with the same shape), and a small ink circle "1" or "2" (order of pick, 600 weight, 14 px) appears top-centre. Unpicked tiles stay full colour (no greying).
- **Who's coming = editorial list:** 5 full-width rows with a hairline (`--line`) between them, 72 px tall: round photo 48 px (Solo: an ink ring with "1"), name 20 px, short line 15.5 px mute, and a chevron-free round check at the right (24 px sand circle → ink with a lime tick when picked). Hover: background `--tint`.
- **When = month ribbon:** a row of 12 month letters (J F M A M J J A S O N D, 14 px, each 44 px wide at least; on phones it scrolls inside its own box) above 5 season buttons; picking a season fills its months' cells with lime and makes the button ink. "Not sure yet" clears the ribbon.
- **Picks = reveal:** heading "Kotiya's picks" (title-l 28 px) and "3 trips that fit. Tap one to see it day by day.". Best fit is a large feature card: photo 16:10, radius 24, with a soft lime radial glow behind the card (a `radial-gradient` of `--lime` at 35% opacity, scaled in 0.8 → 1); "Best fit" as a lime pill; name 30 px; plain name 15.5 px mute; the 2 why lines; price-l 30 px. Shorter and Longer are smaller cards beside it (laptops: Best fit spans 2 rows on the left, the other two stacked on the right) or below it 2 across (phones ≥ 390) / stacked (320). They fade up one after another.
- No dashed lines, no tilt: everything straight and calm.

## Direction C · Island route

The island is the stage. Each pick lights up Sri Lanka, and the trips draw a route.

- **Island drawing:** an SVG of Sri Lanka in `--forest` with a white 2 px coast line, on a stone card. Draw it as a smooth closed path through these coast points (lat, lng → x = (lng − 79.5) × 200, y = (10.0 − lat) × 200, viewBox 0 0 520 900): Point Pedro 9.83, 80.22 · Jaffna 9.66, 80.00 · Mannar 9.00, 79.90 · Kalpitiya 8.23, 79.77 · Puttalam 8.03, 79.82 · Negombo 7.20, 79.83 · Colombo 6.93, 79.85 · Bentota 6.42, 80.00 · Galle 6.03, 80.21 · Dondra 5.92, 80.59 · Hambantota 6.12, 81.12 · Yala coast 6.37, 81.52 · Arugam Bay 6.84, 81.84 · Batticaloa 7.72, 81.70 · Trincomalee 8.58, 81.23 · Mullaitivu 9.27, 80.82 → back to Point Pedro (Catmull-Rom or quadratic curves; it is a **simplified drawing, not a map**: add a 14 px mute caption "Simplified drawing").
- **Places (dots):** Sigiriya 7.96, 80.76 · Kandy 7.29, 80.63 · Nuwara Eliya 6.97, 80.78 · Ella 6.87, 81.05 · Yala 6.37, 81.40 · Mirissa 5.95, 80.46 · Galle 6.03, 80.22 · Trincomalee 8.58, 81.22 · Arugam Bay 6.84, 81.83 · Anuradhapura 8.31, 80.40. Each tile lights its places: wild → Yala, Sigiriya (Minneriya area); beach → Mirissa, Galle, Trincomalee, Arugam Bay; hist → Sigiriya, Kandy, Anuradhapura; tea → Nuwara Eliya, Ella, Kandy; adv → Ella, Kandy; loc → Kandy, Galle. Lit dots: lime fill, ink 2 px ring, 10 px, with a soft lime pulse ring (scale 1 → 1.8, opacity .6 → 0, once, 550 ms). Unlit: small `--page` dots. Place names (14 px, ink, white halo via paint-order stroke) only for lit dots.
- **Kotiya on the island:** Kotiya (110 px phone, 160 px laptop) stands at the bottom-right of the island card, in the sea, on a small stone round tile (DESIGN: Kotiya sits on a stone or white tile, never on lime or forest), with her bubble above-left of her.
- **Layout:** laptops: island card on the left (sticky, top 24 px, about 44% width), steps on the right. Phones: the island card first (island ~260 px tall) with Kotiya and the bubble, then the steps.
- **What calls you = compact photo tiles:** 3 across on phones (square, name only, 14–15 px on a bottom ink gradient), 3 × 2 on laptops (4:5, name + dream line). Picked: 3 px lime inset ring + lime tick badge, and the matching dots light on the island.
- **Who's coming = pills with faces:** 44+ px pills with a round photo (32 px) and the name; picked = ink with `--page` text. Below them one mute line with the picked group's short line.
- **When = sun over the coast:** 5 season buttons; picking one shades the coast that is in season with a lime glow on the island (Dec–Mar: south and west coast; Apr–May and Jun–Sep: east coast; Oct–Nov: south coast starting; Not sure: none), drawn as a thick lime stroke along that part of the coast at 60% opacity. Caption under the island: "In season: the south coast" etc.
- **Picks = route:** when the picks show, the Best fit trip's stops draw as a lime route line with ink outline on the island (First Love sample: airport (Negombo) → Sigiriya → Kandy → Ella → Yala → Galle), revealed with a clip-path (inset) transition, not stroke-dashoffset, 550 ms. The 3 cards sit below the steps as clean white cards (radius 24): photo, name, nights as "7 nights · 6 stops", 2 why lines, price. Tapping or focusing a card shows **its** route on the island (Leopards & Whales: Negombo → Udawalawe area (6.47, 80.89) → Yala → Mirissa; Two Weeks in Paradise: Negombo → Sigiriya → Kandy → Nuwara Eliya → Ella → Yala → Mirissa) and gives that card a 2 px ink border. Phones: swipe row with dots and Prev/Next; laptops: 3 across.

## Direction D · Live + journal touches (combination, 2026-12-08)

Today's live layout with 4 parts of direction A. File: `website/plan-kind/d-combined.html`. Shared rules above apply.

**Base = today's live section** (`website/DESIGN.md`, "Latest changes", the line "Kotiya leads (Dulan, 2026-12-07)"; read it fully). In short:
- Kotiya's card has **no card background**: a full-body Kotiya (96 px phones, 132 px laptops) sits on the stone page with a **white bubble** (radius 18, small tail to Kotiya). In the bubble: a 14 px mute step label ("Step N of 3 · <question>", then "Your trips are ready") over her line (17 px phones, 22 px laptops, weight 500, `aria-live="polite"`).
- The card is `position: sticky; top: 0` **only while the 3 questions pass under it**: its sticky container ends with the questions card, so it then scrolls on with the picks. A full-width stone strip sits behind it, so nothing shows through. (No site header in this mockup.)
- Once the picks are in view, Kotiya explains the card in view: step label "Trip N of 3 · <role>", line "<name>: <n> nights that fit what you picked." (draft). Phones: the card centred in the swipe row; laptops: Best fit first, then the card under the mouse or keyboard focus. Scrolling back up restores her line for the last pick.
- The 3 questions sit in **one white card** (radius 28) under Kotiya.
- **Who's coming?** rows on stone, radius 18, at least 72 px tall: the group photo (84 × 56, radius 14; Solo: a stone box with an ink dot), name 17 px, short line 14 px mute; 5 across on laptops (photo on top), stacked on phones. Picked: a 2 px ink line and a light lime fill (`--lime-2`).
- **Kotiya's picks:** a heading with a round lime tick badge, and "3 trips that fit. Tap one to see it day by day."; ticket cards (photo 170 px tall, Best fit 240 px on laptops). Phones: Best fit first, cards 82% wide, swipe with snap, 44 px dots + Prev/Next. Laptops: 3 columns 1 : 1.15 : 1, Best fit in the middle and raised 14 px.
- Price "from USD 1,910" + `KFOR[group]` (no group: "for 2"), "sample price". The lime button "Continue with Kotiya" (max 440 px) once there are picks.

**The 4 parts from A** (copy their look from `website/plan-kind/a-journal.html`):
1. **What calls you = tilted prints** (A's `.pr`): white frame, name + dream line in the frame, tilt −2° 1.5° −1° 2°…, straighten and lift when picked, lime tick sticker (hollow sand circle when not picked). 2 across on phones, 3 from 600 px, 6 across on laptops ≥ 1100 px (then the name only in the frame, dream line hidden below 1100 px if it does not fit; keep text ≥ 14 px).
2. **When = postmark stamps** (A's `.st`, the final version with the dashed middle ring and no arc text): 5 stamps, lime fill and −8° when picked. 3 across on phones, 5 in a row from 600 px.
3. **Ticket picks get A's notches and stamp**: half-circle notches on both edges at the dashed perforation line (CSS masks, as in A), and on the Best fit a tilted lime "Best fit" stamp overlapping the photo corner. Keep today's vertical ticket: photo on top, dashed line with the 2 notches between the photo and the text, then name, nights, why lines, price. **No barcodes.**
4. **"Your answers so far"** (A's `.ans` chips with a 44 px ×): above "Kotiya's picks".
