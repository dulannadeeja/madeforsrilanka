# MadeForSriLanka: instructions for every agent

This is Dulan's private Sri Lanka tour website: private round trips with one driver-guide, sold online with real prices. It is a separate business from SNS Rent Car. No SNS rules apply here.

**New session? Read `HANDOVER.md` first** (state, what is frozen, open items).

## Talking to Dulan

- Dulan reads English as a second language.
- Write in simple English: short sentences, common words, one idea per sentence.
- Use tables and short lists, not long paragraphs.
- Explain any technical word the first time you use it.
- Ask one question at a time, with a recommended answer. Never decide an open item yourself.

## Source of truth, higher wins

1. `decisions.md`: every decision, with the date and who decided. Add a dated line for each new decision. A later line replaces an earlier one. The owner interview of 2026-11-22 (`research/archive/source-of-truth-2026-11-22.md`) holds the owner's original rules; `decisions.md` wins where they differ. Keep `website/product-truth.md` (the current state) in step.
2. `website/DESIGN.md`: the design system. Its "Navigation — LOCKED" section changes only when Dulan asks.
3. `app/`: the real website. There are no mockups (Dulan, 2026-12-09): a design change goes into DESIGN.md first, then straight into `app/`.
4. `research/` and `seo/`: research and reports. These are advice, not decisions.

## Rules

- **Never invent data.** Label sample prices, example hotels, sample photos and placeholder people as samples.
- **No claims until the owner confirms them:** reviews, ratings, "best" or "No.1", the SLTDA licence, awards.
- **Never name or attack a competitor** on the site. No "without limits" claims.
- **What we sell:** private Sri Lanka trips. We don't sell Maldives packages, flights or small-group tours.
- **Trip names:** each trip has a feeling name plus a plain line. Search words go in page titles and text, not in the names.
- **Car models:** never name them. Say "4×4", "car" or "van".
- **Customer screens only** on the website (admin screens come later).
- Don't make new mockup pages. To compare looks before building, use a Vercel test link of a pull request, or a short-lived claude.ai page that is not kept in the repository.

## Agents

- **Work as the supervisor** (`.claude/skills/supervisor/`, Dulan, 2026-12-05): for any request with more than a couple of steps, ask every open decision first, then give each task to the cheapest doer that does it well (a script, Haiku, Sonnet), keep decisions and the final check for the top model, and report in simple English. Copy the folder to use it in another project.
- `seo-specialist` (`.claude/agents/`): search words, page titles, Google descriptions and new page ideas in English, German and Dutch.
  - It does research and drafts text. It never edits the website.
  - It uses the Ahrefs, Supermetrics and Similarweb connectors once they are connected.

## Checks

- In `app/`: run `npm run check` (lint, types, tests) and `npm run build` before every commit (see `app/AGENTS.md`). When a page changes on purpose, update its test in the same commit.
- Look at changed pages in the built site (`npm run build`, then `npm start` in `app/`) or on the pull request's Vercel test link.
- Check a phone width (320 and 390 px) and a computer width (1280 px). Keep text at least 14 px (reading text 16 px) and buttons at least 44 px tall (Dulan, 2026-12-01):
  - no sideways scrolling
  - no page errors

## Git

- One commit per change: `type(scope): summary`. Put who decided in the body.
- Never commit secrets, `.env` files or customer documents.
