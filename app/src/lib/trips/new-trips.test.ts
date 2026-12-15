import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getCatalog } from "@/lib/data/catalog";
import { staysOf } from "@/test/stays-of";

// Three new trips from the local experts' drafts, built with sample hotels and prices, live (Dulan, 2026-12-13: "Build with samples", then "Don't keep hidden").
const NEW = { "kings-temples-tea": 12, "slow-coast-healing": 7, "rapids-peaks-mist": 10 } as Record<string, number>;

describe("three new trips (2026-12-13)", () => {
  it("are listed, with their nights and no 1-night stop", async () => {
    const C = await getCatalog();
    for (const [slug, n] of Object.entries(NEW)) {
      expect(C.trips.some((t) => t.slug === slug), slug).toBe(true);
      const t = (await getTripDetail(slug)) as TripDetail;
      expect(t, slug).toBeTruthy();
      const st = staysOf(t.routes[0].days);
      expect(st.reduce((s, x) => s + x[1], 0), slug).toBe(n);
      expect(st.filter((x) => x[1] < 2), slug).toEqual([]);
    }
  }, 60_000);

  it("migration 0052 gives the live database the seed's trips, days and groups, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const IN = Object.keys(NEW).map((s) => `'${s}'`).join(",");
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT * FROM trips WHERE slug IN (${IN}) ORDER BY slug`,
      `SELECT * FROM trip_routes WHERE trip_slug IN (${IN}) ORDER BY 1`,
      `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note, is_sample FROM trip_days WHERE trip_slug IN (${IN}) ORDER BY 1, 2, 3`,
      `SELECT name, position, trip_slugs FROM trip_groups ORDER BY position`,
    ].map(async (q) => (await pg.query(q)).rows)));
    const want = await snap();
    // The live database before 0052: no new trips, and groups without them.
    await pg.exec(`
      DELETE FROM trip_days WHERE trip_slug IN (${IN});
      DELETE FROM trip_routes WHERE trip_slug IN (${IN});
      DELETE FROM trips WHERE slug IN (${IN});
      UPDATE trip_groups SET trip_slugs = array_remove(array_remove(array_remove(trip_slugs, 'kings-temples-tea'), 'slow-coast-healing'), 'rapids-peaks-mist');`);
    expect(await snap()).not.toBe(want);
    const file = readFileSync("src/db/migrations/0052_new_trips.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0053_audit_fixes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0053: the expert audit fixes (Dulan, 2026-12-14)
    for (const s of readFileSync("src/db/migrations/0054_main_feel.sql", "utf8").split("--> statement-breakpoint")) if (s.trim() && !s.includes("ALTER TABLE")) await pg.exec(s); // 0054: the main feeling of each trip (Dulan, 2026-12-14)
    for (const s of readFileSync("src/db/migrations/0055_lists_into_data.sql", "utf8").split("--> statement-breakpoint")) if (s.trim() && !s.includes("ALTER TABLE")) await pg.exec(s); // 0055: trip flags, chips and things open instead (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0057: summer routes and seasons (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
    expect(await snap()).toBe(want);
  }, 120_000);
});
