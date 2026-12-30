import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { readStops } from "@/lib/data/stops";
import STOPS from "@/db/seed/stops.json";
import { BEACH, setStops, stopData, type StopData } from "./stops";

// Stops in the database (Dulan, 2026-12-15): places.stop_kind, coast, extra_nights; stop_words; experiences.day_swap_to, day_swap_months.
describe("stops in the database", () => {
  it("migrations 0056 and 0073 fill the live rows with what the seed gives a new database", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const fromSeed = await readStops(db);
    expect(fromSeed.words).toEqual(STOPS.words);
    expect(fromSeed.swaps).toEqual(STOPS.swaps);
    expect(Object.keys(fromSeed.stops).sort()).toEqual(Object.keys(STOPS.stops).sort());
    // every day word points to a stop (no foreign key: old migration tests rebuild places)
    expect(fromSeed.words.filter(([, id]) => !fromSeed.stops[id])).toEqual([]);
    // the live database before 0056: no stop columns, no words, no swaps; then 0056's fill
    await pg.exec(`UPDATE places SET stop_kind = NULL, coast = NULL, extra_nights = NULL; DELETE FROM stop_words; UPDATE experiences SET day_swap_to = NULL, day_swap_months = NULL;`);
    expect(Object.keys((await readStops(db)).stops)).toEqual([]);
    for (const f of ["0056_stops_in_db.sql", "0073_extensions_stops_treatment.sql"]) // 0073: Ahangama and Hiriketiya (Dulan 2026-12-30)
      for (let i = 0; i < 2; i++) // each safe to run twice
        for (const s of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (s.trim() && !/CREATE TABLE|ALTER TABLE/.test(s)) await pg.exec(s);
    expect(await readStops(db)).toEqual(fromSeed);
    // a live database without one of the stops: the migration stops with an error, never plans with fewer stops
    await pg.exec(`UPDATE places SET stop_kind = NULL; DELETE FROM stop_words; UPDATE experiences SET day_swap_to = NULL, day_swap_months = NULL; UPDATE places SET id = id || '-old' WHERE id = 'tangalle';`);
    let err = "";
    try { for (const s of readFileSync("src/db/migrations/0056_stops_in_db.sql", "utf8").split("--> statement-breakpoint")) if (s.trim() && !/CREATE TABLE|ALTER TABLE/.test(s)) await pg.exec(s); }
    catch (e) { err = String(e); }
    expect(err).toMatch(/a stop, day word or day swap is missing/);
  }, 120_000);

  it("planning before the stops are loaded fails loudly, never quietly", () => {
    const g = globalThis as unknown as { mfslStops?: unknown }, keep = g.mfslStops;
    try {
      delete g.mfslStops;
      expect(() => BEACH.includes("mirissa")).toThrow(/not loaded/);
      expect(() => stopData()).toThrow(/not loaded/);
    } finally { g.mfslStops = keep; }
    setStops(STOPS as unknown as StopData);
    expect(BEACH.includes("mirissa")).toBe(true);
  });
});
