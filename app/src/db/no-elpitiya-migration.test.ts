import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";

// No Elpitiya (Dulan, 2026-12-12): the migration must give the live database exactly what the seed gives a new one, and be safe to run twice.
const NEWP = ["bentota", "sinharaja", "tangalle"];
const run = async (pg: PGlite) => {
  const file = readFileSync("src/db/migrations/0044_no_elpitiya.sql", "utf8");
  for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
};

describe("No Elpitiya (migration 0044)", () => {
  it("on a filled database gives the same rows as the seed, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema: t });
    await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: the new migration must be a no-op
    expect((await pg.query(`SELECT 1 FROM experiences WHERE id IN ('mulkirigala','ella-jeep') UNION ALL SELECT 1 FROM places WHERE id IN ('bentota','tangalle','sinharaja')`)).rows).toHaveLength(0);
    await seed(db);
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT * FROM places WHERE id IN ('elpitiya','bentota','sinharaja','tangalle') ORDER BY id`,
      `SELECT place_id, level, name, is_partner_guesthouse FROM hotels ORDER BY place_id, level`,
      `SELECT * FROM road_legs ORDER BY a, b`,
      `SELECT * FROM experiences ORDER BY id`,
      `SELECT experience_id, position, name, detail, price_for_2_usd, extra_person_usd, on_trip, is_sample FROM experience_options ORDER BY experience_id, position`,
      `SELECT * FROM trips ORDER BY slug`,
      `SELECT * FROM trip_routes ORDER BY trip_slug, variant`,
      `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note FROM trip_days ORDER BY 1, 2, 3`,
      `SELECT first_name, home_area, line FROM driver_guides ORDER BY first_name`,
      `SELECT slug, line, tip FROM areas ORDER BY slug`,
    ].map(async (s) => (await pg.query(s)).rows)));
    const before = await snap();
    // The live database before 0044: Elpitiya is a stop with hotels and roads, its 4 things are live, Mulkirigala and the Ella jeep day don't exist.
    await pg.exec(`
      DELETE FROM trip_days WHERE trip_slug IN ('deep-dive','grand-island','winter-sun','culture-calm','wildlife-birds');
      DELETE FROM trip_routes WHERE trip_slug IN ('deep-dive','wildlife-birds');
      INSERT INTO trip_routes (trip_slug, variant, place_ids) VALUES ('deep-dive','main',ARRAY['airport','sigiriya','kandy','ella','yala','elpitiya']);
      INSERT INTO trip_days (trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons) VALUES
        ('deep-dive','main',6,'Day 9','Elpitiya','Down to our home by the river, then rest','Easy','{}',ARRAY['tube','cook']),
        ('deep-dive','main',7,'Day 10','Elpitiya','Hidden falls by 4×4','Moderate',ARRAY['falls'],'{}');
      DELETE FROM experience_options WHERE experience_id IN ('mulkirigala','ella-jeep') OR (experience_id = 'madu-river' AND on_trip);
      DELETE FROM experiences WHERE id IN ('mulkirigala','ella-jeep');
      UPDATE experiences SET status = 'live' WHERE id IN ('tube','cook','homestay','falls');
      UPDATE experiences SET drive_stop = 'elpitiya', drive_minutes = 30, ticket_adult_usd = NULL, ticket_child_usd = NULL WHERE id IN ('madu-river','sinharaja','lunuganga');
      DELETE FROM places WHERE id IN (${NEWP.map((p) => `'${p}'`).join(",")});
      INSERT INTO places (id, name, lat, lng, images) VALUES ('elpitiya','Elpitiya',6.293,80.16,ARRAY['philosophy_tea_train_v2']);
      DELETE FROM hotels WHERE place_id IN (${NEWP.map((p) => `'${p}'`).join(",")});
      INSERT INTO hotels (place_id, level, name, is_partner_guesthouse) VALUES ('elpitiya','Simple','Our partner village guesthouse',true);
      DELETE FROM road_legs WHERE a IN (${NEWP.map((p) => `'${p}'`).join(",")}) OR b IN (${NEWP.map((p) => `'${p}'`).join(",")});
      INSERT INTO road_legs (a, b, km, minutes) VALUES ('elpitiya','galle',40,60), ('airport','elpitiya',128,180);
      UPDATE trips SET lead = 'Four days of Ayurveda treatments near our home', start_stops = ARRAY['Our village'] WHERE slug = 'ayurveda-beach';
      UPDATE areas SET line = 'Whales, fort walls, jungle rivers and our home village.' WHERE slug = 'south-coast';
      UPDATE places SET stop_kind = NULL, coast = NULL WHERE id IN ('ahangama','hiriketiya'); DELETE FROM stop_words WHERE position >= 21; -- 0073's stops (2026-12-30) are not there yet
      UPDATE driver_guides SET home_area = 'Elpitiya', line = 'Knows every waterfall in the south.' WHERE first_name = 'Sample name A';`);
    expect(await snap()).not.toBe(before);
    for (let i = 0; i < 2; i++) await run(pg);
    await pg.exec(readFileSync("src/db/migrations/0045_month_in_sun_ayur_option.sql", "utf8")); // the later words of A Month in the Sun (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0046_south_wildlife_trips.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0046: the wildlife trips stay in the south (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0047_slow_no_one_night.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0047: slow trips have no 1-night stops (answer 8, Dulan 2026-12-13)
    for (const s of (readFileSync("src/db/migrations/0048_month_summer_route.sql", "utf8") + "\n--> statement-breakpoint\n" + readFileSync("src/db/migrations/0050_month_summer_hills_first.sql", "utf8")) /* 0050: the summer route becomes "hills first" (Dulan, 2026-12-13) */.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0048: A Month in the Sun gets its May–Sep east-coast route (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0049_expert_small_fixes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0049: the local experts' small fixes (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    for (const s of readFileSync("src/db/migrations/0053_audit_fixes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0053: the expert audit fixes (Dulan, 2026-12-14)
    for (const s of readFileSync("src/db/migrations/0056_stops_in_db.sql", "utf8").split("--> statement-breakpoint")) if (s.trim() && !/CREATE TABLE|ALTER TABLE/.test(s)) await pg.exec(s); // 0056: the stops in the database (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0057: summer routes and seasons (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0060_kotiya2_knowledge.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0060: regions and stay roles for the stops this test rebuilt (Kotiya 2.0)
    for (const s of readFileSync("src/db/migrations/0061_kotiya2_data.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0061: nights, roles and clusters of the stops this test rebuilt (Kotiya 2.0)
    for (const s of readFileSync("src/db/migrations/0062_kotiya2_stop_nights.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0062: the widened stop limits (Dulan, 2026-12-17)
    for (const s of readFileSync("src/db/migrations/0073_extensions_stops_treatment.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0073: the extension stops and the hotel treatment (Dulan, 2026-12-30)
    for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "')) await pg.exec(s); // 0075: each route's main stop, thing or event, and December halfway to January (Dulan, 2026-12-31)
    for (const s of readFileSync("src/db/migrations/0077_min_ages.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0077: the child minimum ages (Dulan, 2026-12-31, WP3 fix 8)
    expect(await snap()).toBe(before);
    // Nothing names Elpitiya any more, not even the 4 hidden things (their place is "South coast").
    // Every table, so no text is missed.
    const tables = (await pg.query<{ t: string }>(`SELECT table_name AS t FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`)).rows;
    const shown = JSON.stringify(await Promise.all(tables.map(async ({ t }) => (await pg.query(`SELECT * FROM "${t}"`)).rows)));
    expect(shown).not.toMatch(/elpitiya|our village|our home/i);
    expect((await pg.query(`SELECT id FROM experiences WHERE status = 'hidden' ORDER BY id`)).rows).toEqual(["cook", "elephant-ride", "falls", "homestay", "kandy-dance-show", "lotus-tower", "polhena-snorkel", "spice-garden-matale", "tube"].map((id) => ({ id }))); // + the elephant ride, hidden by 0051 (Dulan, 2026-12-13) + the Polhena day trip, hidden by 0061 (2026-12-17) + the spice garden, Lotus Tower and Kandy dance show, hidden by 0063 (2026-12-18)
  }, 120_000);
});
