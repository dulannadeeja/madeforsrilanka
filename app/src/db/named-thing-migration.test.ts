import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";

// Migration 0038 (the thing each trip is named for is included, Dulan 2026-12-12) must give the live database what the seed gives a new one.
const TRIPS = ["wildlife-birds", "kandy-perahera", "surf-chill", "ramayana-trail", "grand-island"];
const THINGS = ["sinharaja", "bundala", "esala-perahera", "weligama-surf", "arugam-bay-surf", "anuradhapura", "ravana-falls", "seetha-amman"];
const list = (l: string[]) => l.map((x) => `'${x}'`).join(",");

describe("named things included (migration 0038)", () => {
  it("on a filled database gives the same rows as the seed, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema: t });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const snap = async () => JSON.stringify([
      (await pg.query(`SELECT trip_slug,variant,position,day_label,place_text,title,effort,included,add_ons,note FROM trip_days WHERE trip_slug IN (${list(TRIPS)}) ORDER BY 1,2,3`)).rows,
      (await pg.query(`SELECT id,ticket_adult_usd,ticket_child_usd,ticket_group_usd,ticket_locked FROM experiences WHERE id IN (${list(THINGS)}) ORDER BY id`)).rows,
      (await pg.query(`SELECT experience_id,position,name,detail,price_for_2_usd,extra_person_usd,on_trip,is_sample FROM experience_options WHERE experience_id IN (${list(THINGS)}) ORDER BY 1,2`)).rows]);
    const before = await snap();
    // The live database before 0038 (as 0015, 0022 and 0023 left it): the named things are add-ons or missing, with their gate tickets only.
    await pg.exec(`
      UPDATE trip_days SET included = '{}', title = 'Sinharaja rainforest: endemic birds with a local bird guide', add_ons = add_ons || ARRAY['sinharaja'] WHERE trip_slug='wildlife-birds' AND position=1;
      UPDATE trip_days SET included = '{}' WHERE trip_slug='wildlife-birds' AND position=4;
      UPDATE trip_days SET add_ons = add_ons || ARRAY['bundala'] WHERE trip_slug='wildlife-birds' AND position=3;
      UPDATE trip_days SET included = '{}', add_ons = add_ons || ARRAY['esala-perahera'] WHERE trip_slug='kandy-perahera' AND position=2;
      UPDATE trip_days SET included = '{}', title = 'Surf days in Weligama bay', add_ons = add_ons || ARRAY['weligama-surf'] WHERE trip_slug='surf-chill' AND variant='w' AND position=3;
      UPDATE trip_days SET included = '{}' WHERE trip_slug='surf-chill' AND variant='s' AND position=2;
      UPDATE trip_days SET included = '{}' WHERE trip_slug='ramayana-trail' AND position=2;
      UPDATE trip_days SET included = ARRAY['train'] WHERE trip_slug='ramayana-trail' AND position=3;
      UPDATE trip_days SET included = '{}', add_ons = add_ons || ARRAY['anuradhapura'] WHERE trip_slug='grand-island' AND position=1;
      UPDATE experiences SET ticket_adult_usd = NULL, ticket_child_usd = NULL, ticket_group_usd = NULL WHERE id IN (${list(THINGS)});
      UPDATE experiences SET ticket_adult_usd = 11 WHERE id = 'sinharaja';
      DELETE FROM experience_options WHERE experience_id = 'arugam-bay-surf' AND on_trip;`);
    expect(await snap()).not.toBe(before);
    const file = readFileSync("src/db/migrations/0038_named_thing_included.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    // 0044 rebuilds the days of the trips that had Elpitiya nights (Dulan, 2026-12-12).
    for (const s of readFileSync("src/db/migrations/0044_no_elpitiya.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0046_south_wildlife_trips.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0046: the wildlife trips stay in the south (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0047_slow_no_one_night.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0047: slow trips have no 1-night stops (answer 8, Dulan 2026-12-13)
    for (const s of (readFileSync("src/db/migrations/0048_month_summer_route.sql", "utf8") + "\n--> statement-breakpoint\n" + readFileSync("src/db/migrations/0050_month_summer_hills_first.sql", "utf8")) /* 0050: the summer route becomes "hills first" (Dulan, 2026-12-13) */.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0048: A Month in the Sun gets its May–Sep east-coast route (Dulan, 2026-12-13)
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    for (const s of readFileSync("src/db/migrations/0053_audit_fixes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0053: the expert audit fixes (Dulan, 2026-12-14)
    for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0057: summer routes and seasons (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
    expect(await snap()).toBe(before);
  }, 60_000);
});
