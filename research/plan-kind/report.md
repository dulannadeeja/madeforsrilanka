# "Plan your kind of trip": new look research (2026-12-08)

**Asked by Dulan:** make the home page section look more special and memorable. Keep Kotiya, the 3 questions, the 3 trip picks, and the DESIGN.md colours and fonts. These are research and mockups only. Nothing on the live site changes.

## How it was done

| Who | What | File |
| --- | --- | --- |
| Sonnet agent | Mobbin: 13 searches of real app and website screens (mascot quizzes, photo pickers, group and date pickers, result reveals, travel apps) | `mobbin-research.md` |
| Sonnet agent | Web: award lists and travel quiz sites, 2023–2026 | `web-research.md` |
| Haiku agent | Map of the section's code in the mockup | (used for `website/plan-kind/kit.js`) |
| Claude (supervisor) | Joined the research, chose 3 directions, wrote the spec | `directions-spec.md` |
| 3 Sonnet agents | Built one clickable mockup each | `website/plan-kind/` |

**Limits:**
- On the web, search worked but no page could be opened from here. All web examples come from search results and are marked "not verified".
- Mobbin worked fully, and its links are real.

## What the research says

| Finding | Seen in | What it means for us |
| --- | --- | --- |
| A mascot works best when it **reacts at key moments**, not all the time | Duolingo, Moz onboarding, Headspace | Kotiya changes her line and pose per pick and hops once. She stays calm in between |
| **Say how short it is** at the start | Duolingo "Just 7 quick questions" | A step label "Step 1 of 3" or 3 progress dots |
| Picked photo tiles get a **ring + tick badge**; empty ones show a hollow circle | Google Arts & Culture, Hypelist, Spotify, Skillshare | Clear "pick 1 or 2" without words |
| **Varied tile shapes** look richer than identical squares | Weverse (pebbles), arch photo masks (web) | Arches, prints, or rounded tiles |
| Group pickers as **big cards that fill ink** when picked | Tripadvisor "Who's coming with you?" | Bigger, friendlier group choices |
| Months as **cards or a ribbon**, not plain chips | Airbnb flexible months, Hopper month chips | A season picker that shows which months |
| A short **reveal beat** before results | Spotify "these were extra special", Ahead sunburst | Kotiya says "Here are 3 trips…", then the cards rise one by one |
| **Ticket notches and stamps** feel like travel, if not overdone | FocusFlight, Fresha, DICE stamp | Notches and a lime "Best fit" stamp, but no fake barcodes or tiny text |
| "Your trip so far" **tray** shows answers building up | Banff & Lake Louise Trip Builder (web, award 2025) | A row of picked answers above the trips |
| Premium comes from **restraint**: big type, space, few colours | Hedwig, Trawelt, KOBU (web) | One calm direction with no tilt and no dashes |

**Avoid** (from both studies):
- scroll-jacking (the page taking over your scrolling)
- 3D or WebGL
- confetti and parallax (backgrounds moving at a different speed)
- literal boarding passes with tiny text
- animation that hides content when motion is off

## The 3 directions

| | A · Travel journal | B · Editorial calm | C · Island route |
| --- | --- | --- | --- |
| Feeling | Warm, personal, playful | Quiet luxury, magazine | Alive, about the place |
| What calls you | Tilted instant prints with a lime sticker | Tall arch photos with a lime ring and pick number | Photo tiles that light up places on an island drawing |
| Who's coming | Luggage tags | Editorial list rows | Pills with faces |
| When | Round postmark stamps | 12-month ribbon that fills lime | The coast in season glows on the island |
| Trip picks | Ticket stubs with notches, "Best fit" stamp | One big feature card with a soft lime glow | Cards that draw their route on the island |
| Risk | Can feel busy if overdone | Less playful; Kotiya is quieter | The island is a simplified drawing; most work to build |

Mockups: https://claude.ai/artifact/YANxSQRHxGfKgksWyVrcGR (private copy on claude.ai), or `website/plan-kind-directions.html` (all 3, with a switcher), or each one alone in `website/plan-kind/`. Prices and Kotiya's lines are samples and drafts.

## Next decision (Dulan)

Pick one direction, or mix parts (for example, A's tickets with C's island). Building it in `app/` is a later step. It needs a dated line in `decisions.md` and an update to `website/DESIGN.md` first.
