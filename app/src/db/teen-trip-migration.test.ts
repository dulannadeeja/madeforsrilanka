import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { staysOf } from "@/test/stays-of";
// Big Kids' Island, the summer trip for families with teens (Dulan, 2026-12-15): 12 nights, Udawalawe 2 (no 1-night stop), and migration 0059 gives the live database the seed's rows.
const S = "big-kids-island";
it("Big Kids' Island: 12 nights, Sigiriya 2 · Kandy 2 · Ella 3 · Arugam Bay 3 · Udawalawe 2", async () => {
  const d = (await getTripDetail(S)) as TripDetail;
  expect(staysOf(d.routes[0].days)).toEqual([["sigiriya", 2], ["kandy", 2], ["ella", 3], ["arugam", 3], ["udawalawe", 2]]);
}, 60_000);
it("0059 on a filled database gives the same rows as the seed, and is safe to run twice", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: 0059 must be a no-op
  await seed(db);
  const snap = async () => JSON.stringify(await Promise.all([
    `SELECT * FROM trips WHERE slug = '${S}'`,
    `SELECT * FROM trip_routes WHERE trip_slug = '${S}' ORDER BY 1, 2`,
    `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note, is_sample FROM trip_days WHERE trip_slug = '${S}' ORDER BY 1, 2, 3`,
    `SELECT name, position, trip_slugs FROM trip_groups ORDER BY position`,
  ].map(async (q) => (await pg.query(q)).rows)));
  const want = await snap();
  // The live database before 0059: no trip, groups without it.
  await pg.exec(`DELETE FROM trips WHERE slug = '${S}';
    UPDATE trip_groups SET trip_slugs = array_remove(trip_slugs, '${S}');`);
  expect(await snap()).not.toBe(want);
  const file = readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8");
  for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "')) await pg.exec(s); // 0075: each route's main stop, thing or event, and December halfway to January (Dulan, 2026-12-31)
  expect(await snap()).toBe(want);
}, 120_000);
