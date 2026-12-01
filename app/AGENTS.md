# app/: the real MadeForSriLanka website

Next.js (App Router) + TypeScript + Tailwind CSS. The plan and its steps are in `PLAN.md`. Rules come from `../decisions.md` and `../website/product-truth.md`. The looks and wording come from `../website/fresh-short.html` and `../website/DESIGN.md`.

## Commands (run inside `app/`)

| Command | What |
| --- | --- |
| `npm run dev` | Local site at http://localhost:3000 |
| `npm run check` | Lint + type check + money tests. Run before every commit |
| `npm run build` | Production build |
| `npm test` | Vitest only (`src/**/*.test.ts`); builds the database in memory (PGlite) |
| `npm run db:generate` / `db:migrate` / `db:seed` | Database: see `src/db/README.md` (needs `DATABASE_URL`) |

## Rules

- Design tokens live in `src/app/globals.css` (`@theme`). Change `../website/DESIGN.md` first, then the tokens.
- Sizes: reading text 16 px, never under 14 px, tap targets at least 44 px.
- Money: whole USD. Totals are rounded up to USD 5 inside a service line (`src/lib/money.ts`). Every money rule gets a test.
- Never type prices into page text: they come from `price_settings` and the other tables in the database.
- Change `src/db/schema.ts`, then run `npm run db:generate`, and commit the new migration with it.
- Samples stay labelled "sample" until real data replaces them.
- Never name car models. No Maldives. No claims without proof.
- One branch and one pull request into `development` per step. Dulan merges.
