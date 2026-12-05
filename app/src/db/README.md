# Database (step 2)

PostgreSQL, through Drizzle. Tables are in `schema.ts`. The SQL that creates them is in `migrations/`.

| Table | What is in it |
| --- | --- |
| `places` | 12 main stops and 10 famous sights (place pages), route stops, and towns for the own-hotel distance check |
| `road_legs` | For each pair of places: km, minutes, towns you pass, expressway toll |
| `experiences`, `experience_options` | Things to do, and their price options (price for 2 + each extra person) |
| `season_types`, `month_notes` | Great / OK months for each season type; holiday notes by month |
| `trips`, `trip_routes`, `trip_days`, `trip_groups` | Ready trips (plain name shown first, feeling name, plain line), their routes (some trips have 2), day plans, groups such as "Most loved" |
| `hotels` | 3 example hotels per stop (Simple, Boutique, Luxury) |
| `price_settings` | Every price the site uses, by key (see `price-keys.ts`) |
| `vehicles`, `driver_guides` | For car hire and the crew page (never car model names; guides only with their written OK) |
| `guests`, `bookings`, `booking_own_hotels`, `payments` | Bookings, the exact plan and price lines agreed, own hotels, PayHere / bank payments |

**Rules:**
- Money is whole USD.
- `is_sample = true` marks sample data. All seed data is a sample until the owner changes it in the admin.
- A thing to do is `live` or `hidden` (`experiences.status`). Hide a thing; never delete one that is used. Use `src/lib/things/admin.ts` (`removeThing`, `hideThing`, `showThing`, `renameThing`).
- Database triggers (migration `0014_things_safety.sql`) keep trips safe, even from plain SQL:
  - a thing's id never changes, and it is lowercase words joined by "-" (e.g. `nine-arches`);
  - a thing that a trip day or place uses cannot be deleted;
  - a trip day (`included`, `add_ons`) or a place (`things_to_do`) cannot point to a thing that does not exist.
- So the seed clears trip days and places before things to do, and adds things to do first.

## Commands (inside `app/`, with `DATABASE_URL` set)

| Command | What |
| --- | --- |
| `npm run db:generate` | After a change to `schema.ts`: write a new migration |
| `npm run db:migrate` | Create or update the tables |
| `npm run db:seed` | Load the sample data from the mockup (`seed/mockup-data.json`). It replaces content, never bookings |
| `npm run db:setup` | Create or update the tables, then load the samples only if there are no trips yet. **Runs on every Vercel build** (`vercel-build`); skipped when `DATABASE_URL` is not set |

The tests (`seed.test.ts`) build the whole database in memory (PGlite), load the samples twice and check them. They need no database server.

## Hosting

- Neon PostgreSQL, through the Vercel Marketplace (free plan). Vercel sets `DATABASE_URL` for the project.
- The site runs in Frankfurt (`vercel.json`), close to the database and to visitors in Europe.
