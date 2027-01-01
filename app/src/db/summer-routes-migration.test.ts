import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
// Migration 0057 (summer routes and seasons, Dulan 2026-12-15) must give the live database the same rows as the seed.
const SLUGS = "'full-island','slow-gentle','rapids-peaks-mist','family-island','grand-island','culture-calm','the-classic','deep-dive','hills-sea-breeze','kings-temples-tea'";
it("0057 on a filled database gives the same rows as the seed", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: 0057 must be a no-op
  await seed(db);
  const snap = async () => JSON.stringify([
    (await pg.query(`SELECT slug,lead,plain_line,season_type,best_months_text,good_for FROM trips WHERE slug IN (${SLUGS}) OR jsonb_array_length(good_for) > 0 ORDER BY slug`)).rows,
    (await pg.query(`SELECT trip_slug,variant,position,day_label,place_text,title,effort,included,add_ons,note FROM trip_days WHERE trip_slug IN (${SLUGS}) ORDER BY 1,2,3`)).rows,
    (await pg.query(`SELECT * FROM trip_routes WHERE trip_slug IN (${SLUGS}) ORDER BY 1,2`)).rows,
    (await pg.query(`SELECT * FROM season_types ORDER BY code`)).rows]);
  const before = await snap();
  // Simulate the live database before 0057: no summer routes, the old seasons.
  await pg.exec(`DELETE FROM trip_days WHERE variant = 's' AND trip_slug IN (${SLUGS});
    DELETE FROM trip_routes WHERE variant = 's' AND trip_slug IN (${SLUGS});
    UPDATE trip_routes SET label = NULL, months = NULL WHERE trip_slug IN (${SLUGS});
    UPDATE trips SET season_type = 'W', best_months_text = 'Dec–Apr', lead = 'old', good_for = '[]'::jsonb WHERE slug IN (${SLUGS});
    DELETE FROM season_types WHERE code IN ('G','T','Q');
    UPDATE trips SET plain_line = 'old' WHERE slug IN ('family-island','rapids-peaks-mist');`);
  for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "')) await pg.exec(s); // 0075: each route's main stop, thing or event, and December halfway to January (Dulan, 2026-12-31)
  expect(await snap()).toBe(before);
}, 60_000);
