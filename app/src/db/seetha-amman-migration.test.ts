import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
import ADDED from "./seed/things-added.json";

// Migration 0037 (Seetha Amman Temple, Dulan 2026-12-12) must give the live database the same thing as the seed gives a new one.
describe("Seetha Amman Temple (migration 0037)", () => {
  it("on a filled database gives the same rows as the seed; it passes the things safety rules", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema: t });
    await migrate(db, { migrationsFolder: "src/db/migrations" }); // fresh: 0037 is a no-op
    expect((await pg.query(`SELECT 1 FROM experiences WHERE id='seetha-amman'`)).rows).toEqual([]);
    await seed(db);
    const snap = async () => JSON.stringify([
      (await pg.query(`SELECT * FROM experiences WHERE id='seetha-amman'`)).rows,
      (await pg.query(`SELECT experience_id,position,name,detail,price_for_2_usd,extra_person_usd,on_trip,is_sample,cost_for_2_usd FROM experience_options WHERE experience_id='seetha-amman' ORDER BY position`)).rows]);
    const before = await snap();
    expect(before).toContain('"slot":"morning"');
    // The live database: no Seetha Amman yet (nothing points to it before migration 0038).
    await pg.exec(`UPDATE trip_days SET included = array_remove(included, 'seetha-amman')`);
    await pg.exec(`DELETE FROM experience_options WHERE experience_id='seetha-amman'; DELETE FROM experiences WHERE id='seetha-amman'`);
    // 0038 then sets its ticket (free) and puts it on the Ramayana trip's Nuwara Eliya day.
    for (const f of ["0037_seetha_amman", "0038_named_thing_included", "0041_seetha_amman_older"]) {
      const file = readFileSync(`src/db/migrations/${f}.sql`, "utf8");
      for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // safe to run twice
    }
    expect((await pg.query(`SELECT included FROM trip_days WHERE trip_slug='ramayana-trail' AND position=2`)).rows).toEqual([{ included: ["seetha-amman"] }]);
    expect(await snap()).toBe(before);
  }, 60_000);
  it("is a sample with a free 'On your trip' option, an id the safety rules allow, and the sources in the note", () => {
    const x = ADDED.experiences.find((y) => y.id === "seetha-amman")!;
    expect(x.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect([x.isSample, x.details.sample, x.ticketIsSample, x.isDayTrip, x.months, x.goodForOlder]).toEqual([true, true, true, false, null, true]);
    expect(ADDED.options.filter((o) => o.experienceId === x.id)).toEqual([expect.objectContaining({ onTrip: true, priceFor2Usd: 0, extraPersonUsd: 0, isSample: true })]);
    expect(ADDED._about).toMatch(/wikipedia\.org\/wiki\/Seetha_Amman_Temple/);
    expect(ADDED._about).toMatch(/ESTIMATES/);
  });
});
