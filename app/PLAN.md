# Real website: plan (2026-12-01)

The design and every rule come from:
- (the mockup `website/fresh-short.html` was the guide until 2026-12-09; it is now removed, in git history)
- `website/DESIGN.md`
- `website/product-truth.md`
- `decisions.md`

## Decisions (Dulan, owner, 2026-12-01)

| # | Question | Answer |
| --- | --- | --- |
| 1 | What first | **The public website first.** Phase 1 has the customer site, booking with a deposit, My booking, and a simple admin. Later: the trip builder, the driver app, the full admin, marketplaces |
| 2 | Payment | **PayHere (Sri Lankan card gateway) + bank transfer.** Test mode until the company is registered. PayPal later |
| 3 | Hosting | **Vercel + a managed PostgreSQL** (Neon or Supabase), with daily backups |
| 4 | Languages | **English first, German ready**: every page built for `/en` and `/de`; German text soon after launch |
| 5 | Admin | **Simple admin pages** (`/admin`, login by email code). Partners edit trips, days, places, prices, hotels, rates and photos, and see bookings. Every price comes from the database |

From the owner interview (2026-11-22):
- one Next.js + PostgreSQL system
- no guest passwords (a link + a 6-digit code)
- first screen under 2.5 s on mobile data
- WCAG 2.2 AA
- automatic tests for all money rules before every release

## Technical choices (standard tools; Claude's choice, can change)

| Need | Tool |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript |
| Styles | Tailwind CSS, with the colours, type and sizes from `DESIGN.md` as tokens |
| Database access | Drizzle ORM + PostgreSQL |
| Languages | next-intl (`/en`, `/de`) |
| Maps | MapLibre + our own Sri Lanka map file (`website/map/`) — no Google Maps fees |
| Tests | Vitest (money rules), Playwright (pages, like `tests/`) |
| Email | Resend (Dulan, 2026-12-02) |
| Code checks | GitHub Actions: type check, lint, tests on every push |

## Phase 1 steps (one GitHub issue each)

| # | Step | Done when |
| --- | --- | --- |
| 1 | **Setup:** Next.js app in `app/`, Tailwind tokens, lint, Vitest, Playwright, GitHub Actions, Vercel preview | An empty page deploys; checks run on every push |
| 2 | **Data model + sample data:** trips, days, places, things to do, hotels (place × level), rates (car, km, driver stay, tolls, hotel levels), seasons, bookings, payments, guests. Seed from the mockup data, labelled as samples | Database created; seed loads |
| 3 | **Price engine:** trips, children's ages, rooms, hotel per stop, own hotels, car hire (day rate, km, tolls, driver stay), rounding up to USD 5 inside a line, currencies | Every money rule has a test; the totals match the mockup |
| 4 | **UI kit:** buttons, chips, steppers, cards, sheets, tabs, folding days, map, photo viewer, Talk to us, the locked navigation | A components page; 16/14/44 px sizes |
| 5 | **Pages:** home, All trips, trip page, place pages, things to do, car hire, Our crew, Safety, the Kotiya planner | Match the mockup at 320, 390, 768 and 1280 px; the `tests/` checks pass |
| 6 | **Booking:** pay sheet, PayHere (test), bank transfer, emails, My booking (link + code), own-hotel form, "Send me this plan" | A test booking goes from start to end |
| 7 | **Admin:** email-code login; edit trips, places, hotels, rates and photos; bookings and payments list | Partners change a price, and the site shows it |
| 8 | **Search and speed:** titles, Google descriptions, sitemap, structured data, image sizes, under 2.5 s, accessibility check | Lighthouse and accessibility checks pass |
| 9 | **Launch checklist:** real prices, photos, phone number, terms, privacy, PayHere live, domain | The owner signs off |

## Step 7 in detail: admin and connected prices (Dulan, 2026-12-04)

Goal: admins change trips, days, things to do, tickets, hotels, guide pay and vehicle rates while the business runs, and every price stays right. **No admin pages for now** (Dulan, 2026-12-04): build the website ready for them. Order now: 7.1 (a Vercel setting), 7.3, 7.6, 7.5 (only "pages refresh when data changes"), 7.7 (only "save cost and profit"); later: 7.2, 7.4, the preview in 7.5, the list in 7.7. Rules: `../decisions.md` 2026-12-04 ("Cost + margin" line). One pull request per row; each with tests for every money rule.

| # | Step | Done when |
| --- | --- | --- |
| 7.1 | **Test sites get their own database** (a Neon branch per preview). Today previews and the live site share one database, so a branch's database change reaches live data before the merge | A preview's database change does not touch the live data |
| 7.2 | **Admin base:** `/admin`, email-code login, two roles (owner, staff), a change log (who, when, old → new). Not indexed | The owner and a staff member log in; staff can't open owner pages |
| 7.3 | **Cost model:** costs (guide pay per day, the guide's room and meals per night, vehicle day + km rates per type, hotel cost per room night per level, ticket costs, things-to-do costs, extras) and one margin per kind. The price engine builds each line as cost + margin. A switch keeps the live site on today's prices until the owner turns it on. Sample costs labelled | Every price line has a test; with the switch off, every price equals today's |
| 7.4 | **Admin editing:** prices, costs and margins (owner); trips, routes and days, places, things to do and their options, hotels, vehicles, guides, photos (staff) | An admin changes each building block and the site uses it |
| 7.5 | **Preview, then publish:** changes wait as a draft; the admin shows how every trip price moves; Publish updates the site within a minute (pages refreshed on publish, not every 5 minutes) | A wrong price never goes live without the preview |
| 7.6 | **Quotes hold 7 days:** a sent or crew-made plan saves its price and keeps it for 7 days; Book shows "The price changed from X to Y" otherwise | A price change does not change a 3-day-old quote |
| 7.7 | **Bookings and payments list,** with the cost and profit saved with each booking | The owner sees the profit on each booking |
| 7.8 | **Switch on:** the owner enters real costs and margins, checks the preview, and turns the cost model on | The owner signs off |

## Rules for building

- `website/DESIGN.md` is the guide for looks and wording; `decisions.md` wins on rules. There is no mockup any more (Dulan, 2026-12-09).
- Samples stay labelled until real data replaces them in the admin.
- Never name car models. No claims without proof. No Maldives.
- Each step is one branch and one pull request into `development`. Dulan merges.
