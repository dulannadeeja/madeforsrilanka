# Handover: Kotiya mascot redesign (2026-12-28)

For the next agent. Goal: **continue the design research and finish a simpler Kotiya that animates well.**
Read `AGENTS.md` first (how to talk to Dulan, the rules). This file covers only the mascot.

## 1. Where it stands

- **Nothing is approved. The website still shows the old drawing.**
- Dulan was shown two simpler levels and asked "1 or 2?". He did not pick. He asked for this handover, to research further.
- My pick was level 1 (it keeps the eye whites and cheek spots). That is advice, not a decision.

![Today, 1. Simple, 2. Very simple](compare.png)

## 2. What Dulan said, in order (2026-12-28)

| # | His words | What it was about | Lesson |
| --- | --- | --- | --- |
| 1 | "I need you to re design our kotiya mscout" (mascot) | The start | |
| 2 | "Think as the designer who creates mascots for dualingo like apps. Mascots need to simplified to be able to animate" | Round A | Too much detail. Think like an app mascot |
| 3 | "I think today is best design. Optimize it without re inventing new one" | Round B, a new cub | Do not make a new character. Start from today's drawing |
| 4 | "Simplify much more" | Round C, 31 parts | A clean-up is not enough. Remove details |
| 5 | "Write handover document to continue mascot design research further with another agent" | Round D, 22 and 20 parts | No comment on D itself, so do not read it as a yes or a no |

**The brief in one line:** today's Kotiya, recognisable at once, with far fewer details, built from parts that move.

## 3. The four rounds

Private pages: only Dulan's account can open them. Older rounds are in the page's version history.

| Round | What | Parts | Result | Source |
| --- | --- | --- | --- | --- |
| Today | Live drawing | 66 | "best design" | `app/public/img/kotiya-head.svg` |
| A | Three new characters: Guide, Cub, Storyteller | not counted | Too detailed | `a-three-characters.js`, [page](https://claude.ai/artifact/H9We2iJf3jqifvbKzoG8ZN) |
| B | One new app-style cub that moves | 41 | Not wanted: a new character | `b-app-cub.js` |
| C | Today's drawing cleaned up | 31 | "Simplify much more" | `c-cleaned-up.js` |
| D | 1. Simple / 2. Very simple | 22 / 20 | **No answer yet** | `d-simple.js`, `simple-1.svg`, `simple-2.svg`, [page (B, C, D)](https://claude.ai/artifact/Ai3Jq4ttL43vB9UNjvEBmn) |

"Parts" = the number of `path`, `ellipse`, `circle` and `rect` tags in the resting drawing. Rounds C and D include two arms hidden behind the body. Round B was counted against today's `kotiya.svg` (69, with sparkles).

### What D keeps and removes

| Keeps | Removes | Changes |
| --- | --- | --- |
| Round head (same outline), round ears, cream muzzle, nose, lime scarf, belly, tail, colours | Whiskers, rosettes, body and tail spots, outlined paws | Solid spots (5 in level 1; 3 in level 2). No black eye ring (level 1) or solid dark eyes (level 2). One-curve smile. One-piece scarf. Dark inner ears show more |

## 4. What I think is still weak (my view, not Dulan's)

1. **Leopard or bear?** With round ears and few spots, level 2 looks a little like a bear. Level 1 is better, but not certain.
2. **No feet.** Without the paws the body is a plain block. Two simple bumps could help.
3. **Arms** are plain tubes, and they show only when raised.
4. **The three forehead spots** could be read as tiger stripes if they get longer.
5. **The hat, flower and headphones** still have the old level of detail (thin outlines on the petals).
6. **The logo** has ochre ears and dot eyes. Level 2's eyes are closer to it; level 1's are closer to today's mascot.

## 5. Research still to do

No outside research was done for these rounds: no study of other mascots, no test with people. The advice about app mascots came from general design knowledge. Treat it as a starting point.

| # | Question | How | Useful result |
| --- | --- | --- | --- |
| 1 | How do good app mascots stay simple and still feel alive? | Study 6–10 app and travel mascots (Mobbin is connected; also makers' own design articles). Note head-to-body size, eye type, number of colours, details left out | A one-page table with links and 5 rules for Kotiya |
| 2 | What is the smallest set of marks that says "leopard", not bear, tiger or cheetah? | Draw 4–6 spot and ear versions on the SAME head. Look at 28, 44 and 96 px, and as a black shape | One spot rule |
| 3 | Which eyes work best: ringed, white, or solid? | Same head, 3 eye types, 5 feelings, at 28 px and 180 px | One eye type |
| 4 | Is it still Kotiya? | Put it beside today's drawing and the logo. Ask Dulan first; real people only if he wants it. Never invent test results | A yes or no from Dulan |
| 5 | Is it too close to another mascot? | Look for leopard and cat mascots, first in travel and Sri Lanka. The trademark check on the name "Kotiya" is also still open (`decisions.md`) | A list of close ones. A lawyer decides, not us |
| 6 | Which way to animate? | Compare today's CSS with the small script in `d-simple.js`, and with Rive or Lottie (animation file formats). Compare file size, work and reduced motion | One recommendation |

**Suggested order:** 2 and 3 first (they answer the "1 or 2?" question), then 1, then 6.
Show Dulan at most 3 versions at a time, moving, beside today's drawing. Then ask one question.

## 6. Fixed rules

From `website/DESIGN.md` ("Mascot", colour sections 4 and 5, motion) and `AGENTS.md`:

- The name is Kotiya, a Sri Lankan leopard. Style "Shape": flat, rounded. No gradients, no glass, no emoji.
- Use only the colours in DESIGN.md. A new colour goes in that table first, after Dulan agrees. Rounds B, C and D add none. Round A used two extra (`#C47F22`, `#8FCB2B`).
- At most one Kotiya per screen. Never in the hero, price, payment, Help or safety screens, the driver app, admin, or beside real wildlife photos.
- The logo (Kotiya Tile) is separate. Do not change it.
- Animate only transform and opacity on the site. With "reduce motion" on, nothing moves.
- Do not copy another company's character, and do not name other companies on the site.
- Do not add mockup pages to the repository. Compare on a short-lived private claude.ai page.

**A conflict to ask Dulan about:** DESIGN.md says Kotiya never sits directly on lime, because the scarf disappears. But the site shows Kotiya on lime in several places (planner tiles, tips, small round icons).

## 7. How the drawing code works (`d-simple.js`)

Plain browser JavaScript, no libraries. It is a sketch, not site code.

```js
const k = new Kotiya(svgElement, { pose: "hello", prop: "hat", lv: 0 }); // lv 0 = 1. Simple, lv 1 = 2. Very simple
k.set("yay");      // idle hello talk think yay dance oops sleepy
k.prop("flower");  // none hat shades flower phones
k.look = [2, -1];  // where the eyes look
k.step(seconds, dt); // call on every frame; use small steps (about 1/120 s)
```

- `POSES`: a mood is a short list of numbers (head angle, mouth open, arm up). `move(t)` adds the rhythm. A new mood needs no new drawing.
- `step` moves every number with a spring, so moves overshoot a little and settle.
- `data-p` marks the moving parts: `head eL eR pup bl m tg aL aR tail all pr`.
- `live: false` gives a still drawing. Reduced motion also gives still poses.
- The script writes SVG attributes on every frame and redraws the mouth path. That is fine for a sketch, but it does not follow the "transform and opacity only" rule. Decide this in research question 6.

**Checked:** the sketch page at 1280, 390 and 320 px had no sideways scroll and no page errors, and a reduced-motion run gave no errors. **Not checked:** real phones, Safari, speed on slow phones, contrast.

## 8. Where Kotiya is on the site

| File | Used in |
| --- | --- |
| `app/src/components/home/kotiya-svg.ts` | The moving Kotiya on the home page (`KotiyaFigure.tsx`, `PlanKind.tsx`) |
| `app/src/app/globals.css` (`kt-*`) | Its animations |
| `app/public/img/kotiya-head.svg` | Small face, 28–72 px: planner, trip page, basket, Talk to us, things to do, My booking, home button, All trips |
| `app/public/img/kotiya.svg` | 404 page, planner |
| `app/public/img/kotiya-phones.svg` | Home, crew section |
| `app/public/img/kotiya-{couples,families,friends,honeymoon,slow,solo}.svg` | Group scenes: home and planner |

A redesign must keep these hooks or change them together with the CSS and `KotiyaFigure.tsx`: `kt-head`, `kt-turn`, `kt-eyes`, `kt-gaze`, `kt-mouth`, `kt-mouth-alt`, `kt-tail`, `kt-prop`, `kt-hi`, `kt-wave`.
The live drawing also has props the sketches do not have yet: binoculars, food plate, thinking paw. The group scenes add a heart, ring, cup, backpack and map pin.

## 9. After Dulan picks one

1. Write his choice in `decisions.md` (date, his words).
2. Write a short design note in `docs/superpowers/specs/` and get his yes. Then a plan.
3. Update `website/DESIGN.md` ("Mascot" and colour section 4: it still lists rosettes, whiskers and outlines).
4. Change `kotiya-svg.ts`, the CSS and **all 9** `kotiya*.svg` files together, so there are never two different Kotiyas on the site.
5. Run `npm run check` and `npm run build` in `app/`. Look at 320, 390 and 1280 px.
6. Ask Dulan before opening a pull request.

## 10. Start here

1. Read sections 2, 4 and 5.
2. Open `compare.png`, then the round D page (or run `d-simple.js`).
3. Do research questions 2 and 3 on today's head shape.
4. Show Dulan at most 3 moving versions, with one recommendation and one question.
