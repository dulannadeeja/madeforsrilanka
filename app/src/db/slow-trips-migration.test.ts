import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
// Migration 0032 (slow trips, decisions.md 2026-12-11) must match the seed, on a new and on a filled database.
it("0032 on a filled database gives the same rows as the seed", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: 0032 must be a no-op
  await seed(db);
  const snap = async () => JSON.stringify([
    (await pg.query(`SELECT slug,name,plain_name,plain_line,nights,image,pick_this_if,lead,best_for,season_type,best_months_text,start_stops,who_for,themes,is_hidden FROM trips WHERE slug IN ('tea-hills-trains','deep-dive','hills-sea-breeze') ORDER BY slug`)).rows,
    (await pg.query(`SELECT trip_slug,variant,position,day_label,place_text,title,effort,included,add_ons,note FROM trip_days WHERE trip_slug IN ('tea-hills-trains','deep-dive','hills-sea-breeze') ORDER BY 1,2,3`)).rows,
    (await pg.query(`SELECT * FROM trip_routes WHERE trip_slug IN ('tea-hills-trains','deep-dive','hills-sea-breeze') ORDER BY 1,2`)).rows,
    (await pg.query(`SELECT name,trip_slugs FROM trip_groups ORDER BY position`)).rows]);
  const before = await snap();
  // Simulate the live database: the new trip does not exist yet, the old rows are there.
  await pg.exec(`DELETE FROM trips WHERE slug='hills-sea-breeze'`);
  const file = readFileSync("src/db/migrations/0032_slow_trip_routes.sql", "utf8");
  for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  // 0042 puts Culture & Temples into "Short and special" after 0032 set that group (Dulan, 2026-12-12).
  for (const s of readFileSync("src/db/migrations/0042_culture_temples.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  // 0044 moves Heart of the Island's Elpitiya nights to Galle (no Elpitiya, Dulan 2026-12-12).
  for (const s of readFileSync("src/db/migrations/0044_no_elpitiya.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  // 0047 gives Heart of the Island and the other slow trips routes with no 1-night stops (answer 8, Dulan 2026-12-13).
  for (const s of readFileSync("src/db/migrations/0047_slow_no_one_night.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  for (const s of (readFileSync("src/db/migrations/0048_month_summer_route.sql", "utf8") + "\n--> statement-breakpoint\n" + readFileSync("src/db/migrations/0050_month_summer_hills_first.sql", "utf8")) /* 0050: the summer route becomes "hills first" (Dulan, 2026-12-13) */.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0048: A Month in the Sun gets its May–Sep east-coast route (Dulan, 2026-12-13)
  for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way (Dulan, 2026-12-13)
  for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0057: summer routes and seasons (Dulan, 2026-12-15)
  for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip (Dulan, 2026-12-15)
  for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
  const after = await snap();
  expect(after).toBe(before);

}, 60_000);
