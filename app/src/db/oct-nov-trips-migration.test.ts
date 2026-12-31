import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";

// Two trips that are great in October–November go live (Dulan, 2026-12-11 and 2026-12-12). The migrations must give the live database
// exactly what the seed gives a new one, and be safe to run twice.
const SLUGS = ["culture-temples", "little-trackers"];
const list = (l: string[]) => l.map((x) => `'${x}'`).join(",");
const run = async (pg: PGlite, f: string) => {
  const file = readFileSync(`src/db/migrations/${f}.sql`, "utf8");
  for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
};

describe("Oct–Nov trips go live (migrations 0042 and 0043)", () => {
  it("on a filled database gives the same rows as the seed, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema: t });
    await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: the new migrations must be no-ops
    await seed(db);
    const snap = async () => JSON.stringify([
      (await pg.query(`SELECT * FROM trips WHERE slug IN (${list(SLUGS)}) ORDER BY slug`)).rows,
      (await pg.query(`SELECT trip_slug,variant,position,day_label,place_text,title,effort,included,add_ons,note FROM trip_days WHERE trip_slug IN (${list(SLUGS)}) ORDER BY 1,2,3`)).rows,
      (await pg.query(`SELECT * FROM trip_routes WHERE trip_slug IN (${list(SLUGS)}) ORDER BY 1,2`)).rows,
      (await pg.query(`SELECT name,trip_slugs FROM trip_groups ORDER BY position`)).rows,
      (await pg.query(`SELECT * FROM season_types WHERE code = 'O'`)).rows,
      (await pg.query(`SELECT id,ticket_adult_usd,ticket_child_usd,ticket_group_usd,ticket_locked FROM experiences WHERE id = 'kaudulla'`)).rows]);
    const before = await snap();
    // The live database before 0042: Culture & Temples hidden, sent to Misty Hills, 4 nights and 3 hotels, not in a group.
    await pg.exec(`
      UPDATE trips SET plain_name = NULL, plain_line = NULL, pick_this_if = NULL, nights = 4, is_hidden = true, redirect_to = 'tea-hills-trains',
        lead = 'Old capitals, cave temples and the Temple of the Tooth, at a gentle pace.', start_stops = ARRAY['Anuradhapura','Dambulla','Kandy','Tea country'], themes = '{}' WHERE slug = 'culture-temples';
      DELETE FROM trip_days WHERE trip_slug = 'culture-temples';
      DELETE FROM trip_routes WHERE trip_slug = 'culture-temples';
      INSERT INTO trip_routes (trip_slug, variant, place_ids) VALUES ('culture-temples', 'main', ARRAY['airport','anuradhapura','sigiriya','kandy']);
      INSERT INTO trip_days (trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons) VALUES
        ('culture-temples','main',0,'Day 1','Airport to Anuradhapura','Land, then north to the old capital','Easy','{}','{}'),
        ('culture-temples','main',1,'Day 2','Dambulla and Sigiriya','Cave temple, then the rock','Moderate',ARRAY['dambulla'],ARRAY['sigiriya','polonnaruwa']),
        ('culture-temples','main',2,'Day 3','Kandy','Temple of the Tooth','Easy',ARRAY['tooth'],'{}'),
        ('culture-temples','main',3,'Day 4','Tea country','Tea factory','Easy',ARRAY['tea'],'{}');
      UPDATE trip_groups SET trip_slugs = array_remove(trip_slugs, 'culture-temples');
      -- Before 0043: no Little Trackers, no season type O, Kaudulla with its park ticket only (migration 0015).
      DELETE FROM trips WHERE slug = 'little-trackers';
      DELETE FROM season_types WHERE code = 'O';
      UPDATE experiences SET ticket_adult_usd = 25, ticket_child_usd = 15, ticket_group_usd = NULL WHERE id = 'kaudulla';
      UPDATE trip_groups SET trip_slugs = array_remove(trip_slugs, 'little-trackers');`);
    expect(await snap()).not.toBe(before);
    for (let i = 0; i < 2; i++) for (const f of ["0042_culture_temples", "0043_little_trackers", "0044_no_elpitiya"]) await run(pg, f); // 0044: Little Trackers ends in Galle (no Elpitiya)
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    for (const s of readFileSync("src/db/migrations/0052_new_trips.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0052: three new trips join the groups (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0054_main_feel.sql", "utf8").split("--> statement-breakpoint")) if (s.trim() && !s.includes("ALTER TABLE")) await pg.exec(s); // 0054: the main feeling of each trip (Dulan, 2026-12-14)
    for (const s of readFileSync("src/db/migrations/0055_lists_into_data.sql", "utf8").split("--> statement-breakpoint")) if (s.trim() && !s.includes("ALTER TABLE")) await pg.exec(s); // 0055: trip flags, chips and things open instead (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip joins the groups (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "')) await pg.exec(s); // 0075: each route's main stop, thing or event, and December halfway to January (Dulan, 2026-12-31)
    expect(await snap()).toBe(before);
  }, 60_000);
});
