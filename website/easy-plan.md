# Plan: an easier site for travellers aged 30–65 (2026-12-01)

**Why:** Dulan: "We are going to target 30 to 65 aged travelers."

**Measured on a phone (390 px) before the change:**

| Page | Screens | Buttons and links | Text under 14 px | Tap targets under 40 px |
| --- | --- | --- | --- | --- |
| Home | 15 | 191 | 47% | 75 |
| All trips | 26 | 270 | 54% | 182 |
| Trip page | 9 | 118 | 54% | 54 |

## Decisions (Dulan, 2026-12-01)

| # | Change | Answer |
| --- | --- | --- |
| 1 | Text and buttons | Normal text at least **16 px**, small notes at least **14 px**, every button and link at least **44 px** tall |
| 2 | Help choosing | **Keep Kotiya as it is, and make it bigger**: Kotiya's button becomes the main button at the top of the home page and All trips |
| 3 | All trips | **Most loved first, groups folded:** the Kotiya button and the month picker on top → the 5 most loved trips → each group shows 3 trips + "See all N". Simpler cards: photo, name, nights · days, "Pick this if", price per person, one button "See this trip". The nights and hotel options move to the trip page |
| 4 | Home page | **Keep all 12 sections, but put the most important in the first 8 screens** |
| 5 | Talk to a person | **Bigger help button + a strip:** the round chat button becomes a "Talk to us" pill (WhatsApp · Call me back · Email · Phone, with the number from the owner). A strip above the footer on every page: "Prefer to talk? A real person answers, 7am–10pm Sri Lanka time." |

## Home page order (proposed, keeping all 12)

| Place | Section | Note |
| --- | --- | --- |
| 1 | Hero | Plus a big "Plan with Kotiya" button |
| 2 | Most loved trips | 5 cards + "See all trips" |
| 3 | Who's coming? | Choose by group |
| 4 | Why us (0 shop stops) | |
| 5 | How it works | |
| 6 | Crew + driver-guides and cars | |
| 7 | Before you fly | |
| 8–12 | How do you want to feel? · the 4×4 video · Where every dollar goes · Real trips | |

Goal: places 1–7 within about 8 phone screens.

## Checks after the build

- Measure again. Targets: no text under 14 px, no tap target under 44 px, All trips under about 10 screens, places 1–7 of the home page within 8 screens.
- Test at 320, 390, 768 and 1280 px: no sideways scrolling, no page errors. The old test sets must pass.
- Then run the visitor test with 8 older visitors (50–65; UK, DE, NL, AU).
