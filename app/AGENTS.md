# app/: the real MadeForSriLanka website

Next.js (App Router) + TypeScript + Tailwind CSS. Live at https://www.madeforsrilanka.com (Vercel project `madeforsrilanka`, branch `development`; madeforsrilanka.com forwards to www). The address is `SITE_URL` in `src/app/layout.tsx`. The plan and its steps are in `PLAN.md`. Rules come from `../decisions.md` and `../website/product-truth.md`. The looks and wording come from `../website/fresh-short.html` and `../website/DESIGN.md`.

## Commands (run inside `app/`)

| Command | What |
| --- | --- |
| `npm run dev` | Local site at http://localhost:3000 |
| `npm run check` | Lint + type check + money tests. Run before every commit |
| `npm run build` | Production build |
| `npm test` | Vitest only (`src/**/*.test.ts`); builds the database in memory (PGlite) |
| `npm run db:generate` / `db:migrate` / `db:seed` | Database: see `src/db/README.md` (needs `DATABASE_URL`) |

## Building blocks (`src/components/`)

- **ui/** Button and ButtonLink (lime, ink, outline; 46 or 54 px), Chip and ChipGroup, Stepper, Sheet, JumpTabs, FoldingDay, PhotoGallery (counter + full-screen viewer), RouteMap (our own map), Icon.
- **site/** SiteHeader (the locked navigation from DESIGN.md), SiteFooter + the "Prefer to talk?" strip, TalkButton ("Talk to us" pill and sheet). "Call me back" in the sheet saves a `callback_requests` row and emails our crew (`src/lib/talk/`; to `EMAIL_REPLY_TO`, else hello@madeforsrilanka.com; limited per phone and per place). The 404 page is `src/app/not-found.tsx`.
- **trip/** The trip page: `usePlan` (one plan → days, stays and the price from the price engine), DayList, WhereYouStay, MakeItYours, StopSheet, FullMap, PhoneDetails. Day text → places, nights and shorter trips: `src/lib/trips/days.ts`, checked against the mockup (`golden.test-data.json`).
- **things/** Things to do, places and areas: ThingCard (save heart, kept in this browser), ThingsBrowser (rows, filters, map), DayTripBox, PlaceTiles. Data: `src/lib/data/things.ts`. **ui/PinMap** shows one price pin per place.
- **hire/HirePlanner** car + driver-guide by the day (price: `priceHire`); **crew/FleetCards** driver-guide and car cards. "Ask for guide …" is kept in this browser (`mfsl-guide-wish`) for booking to read. Data: `src/lib/data/fleet.ts`.
- **planner/** Kotiya (`/plan`): one question at a time, then one ready trip with the price. Logic in `src/lib/planner.ts`, checked against the mockup (`planner.test-data.json`); answers kept in this browser (`mfsl-kotiya`, `useKotiya`), with a "Continue planning" corner button. "See my full trip" opens `/trips/<trip>?adults=…&ages=…&level=…&nd=…&hm=…&mob=…&ayx=…&adds=…` (read by `usePlan`).
- **booking/** Book (`/book?trip=…|do=…|hire=…`): `src/lib/booking/quote.ts` prices it again on the server from the link (never from the browser); `actions.ts` saves guest, booking and payment; My booking (`/my-booking/<code>?t=<secret>`, or code + WhatsApp/email). Your trip (`/my-booking/<code>/trip?t=<secret>`, round trips): days to go, then today and all days, from the booked plan (`src/lib/trips/in-trip.ts`); no Visited ticks or driver name until the driver app exists. **Booking is closed on the live site** until `BOOKING_OPEN=1` is set in Vercel (`lib/booking/open.ts`); test sites are open. Bank details: `src/content/bank.json` (sample). **Card: PayHere** (`lib/booking/payhere.ts`, `/pay/<code>`, `/api/payhere/notify`): on only when `PAYHERE_MERCHANT_ID` and `PAYHERE_MERCHANT_SECRET` are set in Vercel; test mode (sandbox) unless `PAYHERE_MODE=live`. PayHere's payment message needs a public address, so the full card test runs on the live site. **Emails: Resend** (`src/lib/email/`): the booking email and the card receipt (sent with `after()`, so a slow email never holds up a booking), and "Send me this plan" (`components/booking/SendPlan.tsx`, saved in `plan_requests`, limited per address and per place). On only when `RESEND_API_KEY` is set; `EMAIL_FROM` (default hello@madeforsrilanka.com, its domain verified in Resend) and `EMAIL_REPLY_TO` are optional.
- **basket/** Basket (`/basket`, decisions.md 2026-12-03, step 1 of 3): bag in the header, "Add to basket" on thing and trip pages. Kept in this browser (`mfsl-basket`, `useBasket`); priced on the server (`src/lib/basket/price.ts`): pay now = deposit on the round trip and its extras + day trips in full. One checkout (`/basket/checkout`, step 2): the whole basket becomes one booking with one payment due (`src/lib/basket/checkout.ts`, saved with `lib/booking/guest.ts`, which Book uses too); the basket is emptied only once the booking is saved. Step 3: "Replace …?" when a second round trip is added (the trip name is kept in the basket for this only), "Make it a day trip" for an off-route thing that is also a day trip, and the phone checkout bar.
- See them all at `/components` (not indexed, not linked).
- **The map** uses maplibre-gl 6.20 (5.x had a critical advisory), with `public/map/` (our Sri Lanka map data + fonts). Its worker file is copied to `public/` on every install (`postinstall`); it is git-ignored and not linted.

## Rules

- Design tokens live in `src/app/globals.css` (`@theme`). Change `../website/DESIGN.md` first, then the tokens.
- Sizes: reading text 16 px, never under 14 px, tap targets at least 44 px.
- Money: whole USD. Totals are rounded up to USD 5 inside a service line (`src/lib/money.ts`). Every money rule gets a test.
- Showing prices: the visitor picks USD, EUR, GBP or AUD (header and phone menu; `mfsl-currency`; sample rates in `lib/pricing/currency.ts`). In client components use `useMoney()`; on server pages use `<Money usd={…} />`. Book, checkout, payment, My booking and emails stay in USD, the money we charge (decisions.md 2026-11-30, 8).
- **Page text lives in `messages/en.json`** (next-intl, English only, no language in the address; decisions.md 2026-12-03). Client components: `const t = useTranslations("Area")`; server components: `await getTranslations("Area")`; page titles in `generateMetadata`. Text with bold parts: `t.rich`. A missing key fails the type check. `src/i18n/strings.test.ts` fails when a .tsx file has typed-in text. Text made in `src/lib` (form errors, booking rules, emails, drive times, the booked trip's days) comes from messages too: those functions take a `say` function (`src/i18n/say.ts`; tests use `sayEn`). Words saved with a booking are phrases (`src/i18n/phrase.ts`), shown in the viewer's language. Month names: `useMonths()` (`src/i18n/months.ts`). Brand and code that look like text: add an `i18n-ignore` comment on the line. German later = `messages/de.json`. Text in `src/content/*.json` (home "Who's coming" and dreams, bank) and the database is translated separately, later.
- **Search (step 8.1):** `/sitemap.xml` lists every public page from the database (fixed pages in `lib/seo/site-map.ts`; new trips, things to do, areas and places join by themselves). `/robots.txt` keeps guest pages out (`PRIVATE_PATHS`) and shuts test sites. Each public page sets its main address with `alternates: canonical(…)`; a guest page sets `robots: { index: false }`. A test fails when a new page misses either.
- Never type prices into page text: they come from `price_settings` and the other tables in the database.
- Change `src/db/schema.ts`, then run `npm run db:generate`, and commit the new migration with it. The live database was filled once and is not re-seeded: when a migration adds sample content, it also fills it for existing rows (see `0001_places_areas.sql`), and the seed fills it for a new database.
- Samples stay labelled "sample" until real data replaces them.
- Never name car models. No Maldives. No claims without proof.
- One branch and one pull request into `development` per step. Dulan merges.
