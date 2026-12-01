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
| `research/` | Competitor research, visitor tests and the expert audit |
| `seo/` | Search-word reports, data and tools |
| `.claude/agents/seo-specialist.md` | The SEO agent |

## Live copy (claude.ai)

- Website mockup: https://claude.ai/artifact/RzetN5orLGRTT1vDfiThbY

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

## Still open (owner)

- Real prices, hotels, and hotel and day photos
- Reviews, the SLTDA licence, crew faces
- The cancelling rule for less than 30 days before the trip
- Hero video rights; the Kotiya name trademark check; Google Maps terms for the live site
