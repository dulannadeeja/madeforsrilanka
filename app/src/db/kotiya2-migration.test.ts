import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
import STOPS from "./seed/stops.json";
import REGIONS from "./seed/regions.json";

// Kotiya 2.0 core knowledge tables (plan 2026-12-17, task 2): regions, stop regions and roles from the seed; the migration is safe twice.
it("regions: the seed fills 7 regions, every stop gets a region and the stay role; the migration runs again unchanged", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);

  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM regions`)).rows[0].n)).toBe(7);
  const listed = Object.values(REGIONS.regions).flatMap((r) => r.stops).sort();
  expect(listed).toEqual(Object.keys(STOPS.stops).sort()); // each stop in exactly one region
  const bad = (await pg.query(`SELECT id FROM places WHERE stop_kind IS NOT NULL AND (region_id IS NULL OR NOT ('stay' = ANY(roles)))`)).rows;
  expect(bad).toEqual([]);
  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM places WHERE stop_kind IS NOT NULL`)).rows[0].n)).toBe(17);
  await expect(pg.query(`INSERT INTO location_months (place_id, month, score) VALUES ('ella', 0, 101)`)).rejects.toThrow();
  await expect(pg.query(`INSERT INTO location_months (place_id, month, score) VALUES ('ella', 12, 50)`)).rejects.toThrow();
  await expect(pg.query(`INSERT INTO experience_months (experience_id, month, score) VALUES ('x', 0, -1)`)).rejects.toThrow();

  const snap = async () => JSON.stringify([
    (await pg.query(`SELECT * FROM regions ORDER BY id`)).rows,
    (await pg.query(`SELECT id, region_id, roles FROM places ORDER BY id`)).rows]);
  const before = await snap();
  const file = readdirSync("src/db/migrations").find((f) => /^0060_.*\.sql$/.test(f));
  expect(file).toBeTruthy();
  for (const s of readFileSync(`src/db/migrations/${file}`, "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  expect(await snap()).toBe(before);

  // The live database before 0060's data: tables and columns exist, but no regions and no stop regions or roles.
  // (clusters and places.region_id have no data or no foreign key yet; clusters are empty, so regions can go.)
  await pg.exec(`DELETE FROM regions; UPDATE places SET region_id = NULL, roles = '{}'`);
  expect(await snap()).not.toBe(before);
  for (let i = 0; i < 2; i++) for (const s of readFileSync(`src/db/migrations/${file}`, "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
  expect(await snap()).toBe(before);
}, 60_000);

// Phase 2 task 1: the seed can run again, and every place's region exists.
it("seed twice gives the same knowledge rows; every place region exists", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const n = async (tbl: string) => Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM ${tbl}`)).rows[0].n);
  const base = await n("location_months");
  await pg.exec(`INSERT INTO location_months (place_id, month, score) VALUES ('ella', 0, 50)`);
  await pg.exec(`INSERT INTO experience_months (experience_id, month, score) VALUES ('x', 0, 50)`);
  await seed(db);
  expect(await n("location_months")).toBe(base);
  expect(await n("experience_months")).toBe(0);
  expect(await n("regions")).toBe(7);
  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM places WHERE region_id IS NOT NULL AND region_id NOT IN (SELECT id FROM regions)`)).rows[0].n)).toBe(0);
}, 60_000);
