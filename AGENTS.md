# MadeForSriLanka: instructions for every agent

This is Dulan's private Sri Lanka tour website: private round trips with one driver-guide, sold online with real prices. It is a separate business from SNS Rent Car. No SNS rules apply here.

## Talking to Dulan

- Dulan reads English as a second language.
- Write in simple English: short sentences, common words, one idea per sentence.
- Use tables and short lists, not long paragraphs.
- Explain any technical word the first time you use it.
- Ask one question at a time, with a recommended answer. Never decide an open item yourself.

## Source of truth, higher wins

1. `decisions.md`: every decision, with the date and who decided. Add a dated line for each new decision.
2. `website/DESIGN.md`: the design system. Its "Navigation — LOCKED" section changes only when Dulan asks.
3. `website/fresh-short.html`: the current website mockup.
4. `research/` and `seo/`: research and reports. These are advice, not decisions.

## Rules

- **Never invent data.** Label sample prices, example hotels, sample photos and placeholder people as samples.
- **No claims until the owner confirms them:** reviews, ratings, "best" or "No.1", the SLTDA licence, awards.
- **Never name or attack a competitor** on the site. No "without limits" claims.
- **What we sell:** private Sri Lanka trips. We don't sell Maldives packages, flights or small-group tours.
- **Trip names:** each trip has a feeling name plus a plain line. Search words go in page titles and text, not in the names.
- **Car models:** never name them. Say "4×4", "car" or "van".
- **Customer screens only** in the website mockup.
- The live copy on claude.ai is refreshed from these files, never edited by hand.

## Agents

- `seo-specialist` (`.claude/agents/`): search words, page titles, Google descriptions and new page ideas in English, German and Dutch.
  - It does research and drafts text. It never edits the website.
  - It uses the Ahrefs, Supermetrics and Similarweb connectors once they are connected.

## Checks

- Open pages through a local server (see `README.md`).
- Check a phone width (320 and 390 px) and a computer width (1280 px):
  - no sideways scrolling
  - no page errors

## Git

- One commit per change: `type(scope): summary`. Put who decided in the body.
- Never commit secrets, `.env` files or customer documents.
