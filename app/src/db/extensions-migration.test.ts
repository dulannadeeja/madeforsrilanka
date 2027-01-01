import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";

// Extensions data (Dulan, 2026-12-30, EQ8 and EQ9): migration 0073 gives the live database what the seed gives a new one, safe twice.
const run = async (pg: PGlite) => {
  const file = readFileSync("src/db/migrations/0073_extensions_stops_treatment.sql", "utf8");
  for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
};

it("0073 adds Ahangama and Hiriketiya as stops and the hotel Ayurveda treatment, as the seed does; safe twice", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" }); // a new database: 0073 runs without error
  await seed(db);
  const snap = async () => JSON.stringify(await Promise.all([
    `SELECT id, stop_kind, coast, extra_nights FROM places WHERE id IN ('ahangama', 'hiriketiya') ORDER BY id`,
    `SELECT * FROM stop_words ORDER BY position`,
    `SELECT * FROM experiences WHERE id = 'ayurveda-at-hotel'`,
    `SELECT experience_id, position, name, detail, price_for_2_usd, extra_person_usd, on_trip, is_sample FROM experience_options WHERE experience_id = 'ayurveda-at-hotel'`,
    `SELECT * FROM thing_tags WHERE thing_id = 'ayurveda-at-hotel' ORDER BY tag_id`,
  ].map(async (s) => (await pg.query(s)).rows)));
  const seeded = await snap();
  expect(seeded).toContain("ayurveda-at-hotel");
  // The live database before 0073: the 2 towns are places but not stops, no day words for them, no treatment.
  await pg.exec(`
    UPDATE places SET stop_kind = NULL, coast = 'south-west' WHERE id IN ('ahangama', 'hiriketiya');
    DELETE FROM stop_words WHERE place_id IN ('ahangama', 'hiriketiya');
    DELETE FROM thing_tags WHERE thing_id = 'ayurveda-at-hotel';
    DELETE FROM experience_options WHERE experience_id = 'ayurveda-at-hotel';
    DELETE FROM experiences WHERE id = 'ayurveda-at-hotel';`);
  expect(await snap()).not.toBe(seeded);
  await run(pg); await run(pg);
  // 0077 runs later: the treatment's minimum age (WP3 fix 8)
  for (const s of readFileSync("src/db/migrations/0077_min_ages.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  expect(await snap()).toBe(seeded);
}, 120_000);
