# MadeForSriLanka

The website design for MadeForSriLanka: private Sri Lanka round trips with one driver-guide. This is Dulan's tour business, separate from SNS Rent Car.

## What is here

| Path | What |
| --- | --- |
| [website/fresh-short.html](website/fresh-short.html) | **The current website mockup** (trips, trip pages, planner, booking) |
| [website/DESIGN.md](website/DESIGN.md) | The design system: colours, type, navigation (locked), logo, mascot, voice, photos, maps |
| [decisions.md](decisions.md) | Every decision, with dates |
| [website/catalogue-plan.md](website/catalogue-plan.md), [website/kotiya-plan.md](website/kotiya-plan.md) | The trip catalogue plan and the Kotiya planner plan |
| `website/*.html` (other) | Design system pages, hero and planner studies. `fresh.html` is the earlier mockup |
| `website/img/`, `website/vid/`, `website/map/` | Sample photos, the hero videos, real map data (OpenStreetMap) |
| `logo/` | Logo, favicons, the download zip and the build scripts |
| `maps/` | Real map demo; `maps/source/` has the scripts that made the map data |
| `research/` | Dated research: competitors, visitor tests, the expert audit, the owner interview of 22 Nov (`research/archive/`) |
| `seo/` | Search-word reports, data and tools |
| `tests/` | Browser checks for the website (`tests/run-all.sh`) |
| [website/product-truth.md](website/product-truth.md) | **The current state in one page**: what we sell, trips, money rules, conflicts |
| `website/*-plan.md` | The plan for each feature, with Dulan's answers |
| `website/archive/` | Old design directions (Spice, Luxe, Collage, the first mockup) |
| `.claude/agents/seo-specialist.md` | The SEO agent |

## The website

| What | Link |
| --- | --- |
| **The website (live)** | https://www.madeforsrilanka.com (built from `app/`, branch `development`; madeforsrilanka.com forwards here; also at madeforsrilanka.vercel.app) |
| Test sites | Each pull request gets its own Vercel test link (shown on the pull request) |

## Live copies (claude.ai)

The repository is the master. The claude.ai pages are copies, refreshed from these files.

| Page | Link | File |
| --- | --- | --- |
| Website mockup (design guide for `app/`) | https://claude.ai/artifact/RzetN5orLGRTT1vDfiThbY | `website/fresh-short.html` |
| Owner interview, 22 Nov (Doc, dated) | https://claude.ai/artifact/95o3PBpmZbbW23Cq7DeCRE | `research/archive/source-of-truth-2026-11-22.md` |
| Colour palette | https://claude.ai/artifact/JYxf4JC6WNGLP97tu2R3HP | `website/palette.html` |
| Plan your kind of trip: 5 design directions, E is Dulan's choice (2026-12-09) | https://claude.ai/artifact/YANxSQRHxGfKgksWyVrcGR | `website/plan-kind-directions.html` |
| Typography | https://claude.ai/artifact/UtAZyhMFjYgcBtNvLwim9c | `website/typography.html` |
| Spacing and components | https://claude.ai/artifact/JrpzQfcTwJAMBf3VhvZgYt | `website/components.html` |
| Voice and tone | https://claude.ai/artifact/XgPjD8vtnFy2LkuWYBug1r | `website/voice.html` |
| Photography | https://claude.ai/artifact/4vp88Z6cyLrxht2BS2YXzr | `website/photography.html` |
| Icons | https://claude.ai/artifact/Ba7aYZPiaF1T3Qgrc8k6FT | `website/icons.html` |
| Motion | https://claude.ai/artifact/HkdvJnaoh7QovToSq1W9c3 | `website/motion.html` |
| Travel guides | https://claude.ai/artifact/Lu4EVJR15PdDf2mwtbGTmd | `website/guides.html` |
| Maps | https://claude.ai/artifact/GEPwzf6kD41fF747iFUvkJ | `maps/design.html` |
| Real route maps | https://claude.ai/artifact/YVpucgZWeL3jK53jzwtaAU | `maps/index.html` |
| Hero directions / proposal | https://claude.ai/artifact/CcgGtjgWxdqKV78RmZR7vp · https://claude.ai/artifact/9p4vv8f8TjJ3VkFK1s4tnT | `website/hero-directions.html`, `website/hero-proposal.html` |
| Kotiya planner directions | https://claude.ai/artifact/AZbqNMvXBHi7FMyazWnsD6 | `website/planner-directions.html` |
| Real trips directions | https://claude.ai/artifact/3axNc7zTkDXZXdm11fiNiy | `website/real-trips.html` |
| Phone menu options | https://claude.ai/artifact/3mE29wpx1TnbsqfXTXmdEK | `website/mobilemenu.html` |

**Older studies, kept on claude.ai only as records:** Hero Ideas, Font Choice Mockups, Kotiya Mascot Studies, Kotiya Logo Studies, Route Maps Without Redrawing, Spice, Luxe, Collage. The chosen results are in `website/DESIGN.md`, `logo/` and `maps/`. Spice, Luxe and Collage are also in `website/archive/`.

## How to open the pages

Pages with a map need a small local web server, because browsers block map files opened straight from disk:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/website/fresh-short.html.

## SEO agent: connectors

Connect these at claude.ai → Customize → Connectors, then start a new session:

- **Ahrefs:** monthly search numbers, and the words competitors rank for
- **Supermetrics:** Google Search Console and Analytics, after launch
- **Similarweb:** competitor traffic

Without them, the agent uses Google suggestions (`seo/tools/suggest.py`) and web search, and says "no number".

## Still needed (real facts; all rules are confirmed by Dulan as owner, 2026-12-01)

- The "Talk to us" phone number
- Real prices: day rates, km rates, the driver-guide's stay, hotel rates by season, tickets, activities, the toll table
- Real hotel names and photos; place, car and day photos; driver-guide profiles with each one's written OK
- Reviews, the SLTDA licence number, the company registration
- The Ayurveda partner, a bird guide, German-speaking driver-guides
- Hero video rights; the Kotiya name check; Google Maps terms for the live site
