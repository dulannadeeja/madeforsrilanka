import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import D from "@/db/seed/mockup-data.json";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { derive, planFromQuery } from "./plan";

// Answer 7 (Dulan, 2026-12-13): Leopards & Whales and Wings & Wild stay in the south, with Sinharaja, so no long north–south drive.
// Wings & Wild ends with 3 nights in Mirissa, blue whales included (Dulan chose Mirissa over Tangalle).
const TRIPS = { "wildlife-whales": 5, "wildlife-birds": 10 } as const;
const LEGS = D.LEGS as Record<string, number[]>;
const minutes = (a: string, b: string) => (LEGS[`${a}|${b}`] ?? LEGS[`${b}|${a}`])?.[1];

describe("wildlife trips stay in the south (answer 7)", () => {
  for (const [slug, nights] of Object.entries(TRIPS)) {
    it(`${slug}: Sinharaja, Udawalawe, Yala and Mirissa whales; ${nights} nights; no drive over 3 h 50`, async () => {
      const t = (await getTripDetail(slug)) as TripDetail, r = t.routes[0];
      expect(r.placeIds).toEqual(["airport", "sinharaja", "udawalawe", "yala", "mirissa"]);
      const inc = r.days.flatMap((d) => d.included);
      for (const id of ["sinharaja", "udawalawe", "yala", "whales"]) expect(inc, id).toContain(id);
      if (slug === "wildlife-birds") expect(inc).toContain("bundala"); // the thing it is named for stays included (2026-12-11)
      const v = derive(t, planFromQuery(t, "adults=2"));
      expect(v.nights).toBe(nights);
      const stops = [...r.placeIds, "airport"];
      for (let i = 1; i < stops.length; i++) expect(minutes(stops[i - 1], stops[i]), `${stops[i - 1]} → ${stops[i]}`).toBeLessThanOrEqual(230);
      expect(JSON.stringify(r)).not.toMatch(/sigiriya|minneriya|kaudulla|old lakes/i);
    }, 60_000);
  }

  it("migration 0046 gives the live trips exactly the seed's routes, days and words, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const S = Object.keys(TRIPS).map((s) => `'${s}'`).join(",");
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT slug, plain_line, lead, start_stops FROM trips WHERE slug IN (${S}) ORDER BY slug`,
      `SELECT * FROM trip_routes WHERE trip_slug IN (${S}) ORDER BY trip_slug, variant`,
      `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note, is_sample FROM trip_days WHERE trip_slug IN (${S}) ORDER BY 1, 2, 3`, // not the row id
    ].map(async (q) => (await pg.query(q)).rows)));
    const want = await snap();
    // The live database before 0046: the old routes through Sigiriya.
    await pg.exec(`
      DELETE FROM trip_days WHERE trip_slug IN (${S});
      UPDATE trip_routes SET place_ids = ARRAY['airport','sigiriya','yala','mirissa'] WHERE trip_slug = 'wildlife-whales';
      INSERT INTO trip_days (trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons) VALUES
        ('wildlife-whales','main',0,'Day 1','Airport to Sigiriya','Land, then drive north','Easy','{}','{}'),
        ('wildlife-birds','main',5,'Day 8–10','Sigiriya','Elephants at the old lakes, dawn birding','Easy','{}',ARRAY['dambulla','sigiriya']);
      UPDATE trips SET lead = 'Leopards in Yala, elephants and blue whales off Mirissa, in five days.', start_stops = ARRAY['Minneriya','Yala','Udawalawe','Mirissa whales'] WHERE slug = 'wildlife-whales';`);
    expect(await snap()).not.toBe(want);
    const file = readFileSync("src/db/migrations/0046_south_wildlife_trips.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    // 0075 runs later on the live database: each route's main stop, thing or event (Dulan, 2026-12-31, WP3 Q3)
    for (const s of readFileSync("src/db/migrations/0075_season_main.sql", "utf8").split("--> statement-breakpoint")) if (s.includes('UPDATE "trip_routes"')) await pg.exec(s);
    expect(await snap()).toBe(want);
  }, 120_000);
});
