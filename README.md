# MadeForSriLanka

The website design for MadeForSriLanka: private Sri Lanka round trips with one driver-guide. This is Dulan's tour business, separate from SNS Rent Car.

## What is here

We keep only the design system and the real website (Dulan, 2026-12-09). There are no mockups; old ones are in git history.

| Path | What |
| --- | --- |
| [app/](app/) | **The real website** (Next.js). Its rules: [app/AGENTS.md](app/AGENTS.md) |
| [website/DESIGN.md](website/DESIGN.md) | **The design system**: colours, type, navigation (locked), logo, mascot, voice, photos, maps, every section's rules |
| [decisions.md](decisions.md) | Every decision, with dates |
| [website/product-truth.md](website/product-truth.md) | **The current state in one page**: what we sell, trips, money rules, conflicts |
| `website/*-plan.md`, [website/brief.md](website/brief.md) | The plan for each feature, with Dulan's answers |
| `logo/` | Logo, favicons, the download zip and the build scripts |
| `maps/` | Map demo; `maps/source/` has the scripts that made the map data |
| `research/` | Dated research: competitors, visitor tests, the expert audit, the owner interview of 22 Nov (`research/archive/`) |
| `seo/` | Search-word reports, data and tools |
| `.claude/agents/seo-specialist.md` | The SEO agent |

## The website

| What | Link |
| --- | --- |
| **The website (live)** | https://www.madeforsrilanka.com (built from `app/`, branch `development`; madeforsrilanka.com forwards here; also at madeforsrilanka.vercel.app) |
| Test sites | Each pull request gets its own Vercel test link (shown on the pull request) |

## Live copies (claude.ai)

| Page | Link | File |
| --- | --- | --- |
| Owner interview, 22 Nov (Doc, dated) | https://claude.ai/artifact/95o3PBpmZbbW23Cq7DeCRE | `research/archive/source-of-truth-2026-11-22.md` |
| Maps | https://claude.ai/artifact/GEPwzf6kD41fF747iFUvkJ | `maps/design.html` |
| Real route maps | https://claude.ai/artifact/YVpucgZWeL3jK53jzwtaAU | `maps/index.html` |

**Old mockup pages on claude.ai** (the website mockup, palette, typography, components, voice, photography, icons, motion, guides, hero, planner, real trips, phone menu and "Plan your kind of trip" directions) are records only. Their files were removed on 2026-12-09 and they are no longer updated. The design system is `website/DESIGN.md`; the real website is the source of how things look.

## How to see the website locally

Inside `app/`: `npm ci`, then `npm run dev` and open http://localhost:3000 (see `app/AGENTS.md`).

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
