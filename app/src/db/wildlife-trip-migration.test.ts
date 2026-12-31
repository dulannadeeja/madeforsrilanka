import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { staysOf } from "@/test/stays-of";
// Giants at the Water, the summer wildlife trip (Dulan, 2026-12-15): 9 nights, no 1-night stop, and migration 0058 gives the live database the seed's rows.
const S = "giants-at-the-water";
it("Giants at the Water: 9 nights, Sigiriya 3 · Kandy 2 · Ella 2 · Yala 2", async () => {
  const d = (await getTripDetail(S)) as TripDetail;
  expect(staysOf(d.routes[0].days)).toEqual([["sigiriya", 3], ["kandy", 2], ["ella", 2], ["yala", 2]]);
}, 60_000);
it("0058 on a filled database gives the same rows as the seed, and is safe to run twice", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: 0058 must be a no-op
  await seed(db);
  const snap = async () => JSON.stringify(await Promise.all([
    `SELECT * FROM season_types WHERE code = 'E'`,
    `SELECT * FROM trips WHERE slug = '${S}'`,
    `SELECT * FROM trip_routes WHERE trip_slug = '${S}' ORDER BY 1, 2`,
    `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note, is_sample FROM trip_days WHERE trip_slug = '${S}' ORDER BY 1, 2, 3`,
    `SELECT name, position, trip_slugs FROM trip_groups ORDER BY position`,
  ].map(async (q) => (await pg.query(q)).rows)));
  const want = await snap();
  // The live database before 0058: no trip, no season E, groups without it.
  await pg.exec(`DELETE FROM trips WHERE slug = '${S}'; DELETE FROM season_types WHERE code = 'E';
    UPDATE trip_groups SET trip_slugs = array_remove(trip_slugs, '${S}');`);
  expect(await snap()).not.toBe(want);
  const file = readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8");
  for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "')) await pg.exec(s); // 0075: each route's main stop, thing or event, and December halfway to January (Dulan, 2026-12-31)
  expect(await snap()).toBe(want);
}, 120_000);
