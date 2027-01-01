import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import D from "@/db/seed/mockup-data.json";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { staysOf } from "@/test/stays-of";

// Answer 8 (Dulan, 2026-12-13): trips for slow guests have no 1-night stops. Every hotel stay is 2 nights or more.
const WHO = D.TG as Record<string, string[]>;
// Waiting for new routes that Dulan approves (decisions.md 2026-12-13). Take a trip off this list when its route is built.
const WAITING: string[] = [];
// Rebuilt in migration 0047 (Dulan, 2026-12-13).
const REBUILT = ["deep-dive", "slow-gentle", "beach-romance", "grand-island", "winter-sun", "ayurveda-retreat", "summer-family", "culture-calm"];
const TRIPS = (D.TRIPS as { slug: string; hide?: boolean }[]).filter((t) => !t.hide && WHO[t.slug]?.includes("slow")).map((t) => t.slug);

describe("slow trips have no 1-night stops (answer 8)", () => {
  it("there are slow trips to check", () => expect(TRIPS.length).toBeGreaterThan(5));
  for (const slug of TRIPS) {
    it(`${slug}: every stay is 2 nights or more, on every route${WAITING.includes(slug) ? " (waiting for its new route)" : ""}`, async () => {
      const t = (await getTripDetail(slug)) as TripDetail;
      for (const r of t.routes) {
        const ones = staysOf(r.days).filter(([, n]) => n < 2);
        if (WAITING.includes(slug)) expect(ones.length, `${slug} is fixed: take it off WAITING`).toBeGreaterThan(0);
        else expect(ones, `${slug} ${r.variant}`).toEqual([]);
      }
    }, 60_000);
  }

  it("migrations 0047 and 0048 give the live trips exactly the seed's routes, days and words, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const S = REBUILT.map((s) => `'${s}'`).join(",");
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT slug, plain_name, plain_line, lead, start_stops, pick_this_if FROM trips WHERE slug IN (${S}) ORDER BY slug`,
      `SELECT * FROM trip_routes WHERE trip_slug IN (${S}) ORDER BY trip_slug, variant`,
      `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note, is_sample FROM trip_days WHERE trip_slug IN (${S}) ORDER BY 1, 2, 3`, // not the row id
    ].map(async (q) => (await pg.query(q)).rows)));
    const want = await snap();
    // The live database before 0047: old routes with 1-night stops.
    await pg.exec(`
      DELETE FROM trip_days WHERE trip_slug IN (${S});
      UPDATE trip_routes SET place_ids = ARRAY['airport','galle','mirissa','hikkaduwa'] WHERE trip_slug = 'beach-romance';
      INSERT INTO trip_days (trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons) VALUES
        ('beach-romance','main',0,'Day 1','Airport to Galle','Sunset on the fort walls','Easy',ARRAY['galle'],'{}'),
        ('slow-gentle','main',2,'Day 5','Nuwara Eliya','Tea country and cool air','Easy',ARRAY['tea'],'{}');
      UPDATE trips SET plain_name = '3-Week Sri Lanka Tour with Beach Week', plain_line = 'everything, slowly, with a beach week' WHERE slug = 'grand-island';
      UPDATE trips SET pick_this_if = 'you want no climbs, short drives and a lot of rest' WHERE slug = 'slow-gentle';`);
    expect(await snap()).not.toBe(want);
    const file = readFileSync("src/db/migrations/0047_slow_no_one_night.sql", "utf8"), file48 = (readFileSync("src/db/migrations/0048_month_summer_route.sql", "utf8") + "\n--> statement-breakpoint\n" + readFileSync("src/db/migrations/0050_month_summer_hills_first.sql", "utf8")) /* 0050: the summer route becomes "hills first" (Dulan, 2026-12-13) */;
    // 0048 then gives A Month in the Sun its May–Sep route (Dulan, 2026-12-13).
    for (let i = 0; i < 2; i++) for (const s of [...file.split("--> statement-breakpoint"), ...file48.split("--> statement-breakpoint")]) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0057: summer routes and seasons (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
    // 0075 runs later on the live database: each route's main stop, thing or event (Dulan, 2026-12-31, WP3 Q3)
    for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "trip_routes"')) await pg.exec(s);
    expect(await snap()).toBe(want);
  }, 120_000);
});
