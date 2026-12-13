import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";

// Small fixes from the local experts' review, each chosen by Dulan (2026-12-13; decisions.md).
const IDS = ["hikkaduwa-snorkel", "south-diving", "pasikudah-water-sports", "batticaloa-lagoon", "pigeon-island-snorkel", "arugam-bay-surf", "adams",
  "trinco-whales", "lahugala-elephants", "jaffna-food", "mannar-baobab-adams-bridge", "ravana-falls", "pidurangala"];
const list = IDS.map((i) => `'${i}'`).join(",");

describe("the experts' small fixes (Dulan, 2026-12-13)", () => {
  it("the seed has Dulan's answers", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const row = async (id: string) => (await pg.query<{ name: string; months: number[] | null; effort: string | null }>(`SELECT name, months, effort FROM experiences WHERE id = '${id}'`)).rows[0];
    for (const id of ["hikkaduwa-snorkel", "south-diving"]) expect((await row(id)).months, id).toEqual([10, 11, 0, 1, 2, 3]); // closed May–Oct
    for (const id of ["pasikudah-water-sports", "batticaloa-lagoon", "pigeon-island-snorkel"]) expect((await row(id)).months, id).toEqual([3, 4, 5, 6, 7, 8]); // Apr–Sep
    expect((await row("arugam-bay-surf")).months).toEqual([3, 4, 5, 6, 7, 8, 9]);
    for (const id of ["adams", "trinco-whales", "lahugala-elephants", "jaffna-food", "mannar-baobab-adams-bridge"]) expect((await row(id)).effort, id).toBe("Easy");
    expect((await row("ravana-falls")).name).toBe("See Ravana Falls and the cave");
    expect((await row("pidurangala")).name).toBe("Sunrise on Pidurangala Rock");
    expect((await pg.query<{ add_ons: string[] }>(`SELECT add_ons FROM trip_days WHERE trip_slug = 'full-island' AND variant = 'main' AND position = 2`)).rows[0].add_ons.slice(0, 2)).toEqual(["hurulu", "wasgamuwa"]); // then the extras placed on 2026-12-13
    expect((await pg.query<{ price_for_2_usd: number }>(`SELECT price_for_2_usd FROM experience_options WHERE experience_id = 'hurulu' AND on_trip`)).rows.map((r) => r.price_for_2_usd)).toEqual([55]); // the day-trip operator price (rule 2026-12-05)
  }, 120_000);

  it("migration 0049 gives the live rows exactly the seed's values, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT * FROM experiences WHERE id IN (${list}) ORDER BY id`,
      `SELECT trip_slug, variant, position, add_ons FROM trip_days WHERE trip_slug = 'full-island' ORDER BY variant, position`,
      `SELECT experience_id, position, name, detail, price_for_2_usd, extra_person_usd, is_sample, on_trip FROM experience_options WHERE experience_id = 'hurulu' ORDER BY position`,
    ].map(async (q) => (await pg.query(q)).rows)));
    const want = await snap();
    // The live database before 0049.
    await pg.exec(`
      UPDATE experiences SET months = NULL, best_months = 'All year', off_note = NULL WHERE id IN ('hikkaduwa-snorkel','south-diving','pasikudah-water-sports','batticaloa-lagoon');
      UPDATE experiences SET months = ARRAY[4,5,6,7,8]::smallint[], best_months = 'May–Sep' WHERE id = 'pigeon-island-snorkel';
      UPDATE experiences SET months = ARRAY[4,5,6,7,8,9]::smallint[], best_months = 'May–Sep' WHERE id = 'arugam-bay-surf';
      UPDATE experiences SET effort = 'Moderate' WHERE id = 'adams';
      UPDATE experiences SET effort = NULL WHERE id IN ('trinco-whales','lahugala-elephants','jaffna-food','mannar-baobab-adams-bridge');
      UPDATE experiences SET name = 'Cool off at Ravana Falls', details = details - 'hl' WHERE id = 'ravana-falls';
      UPDATE experiences SET name = 'Watch sunrise facing the palace rock' WHERE id = 'pidurangala';
      UPDATE trip_days SET add_ons = ARRAY['pasikudah-water-sports','wasgamuwa','batticaloa-lagoon'] WHERE trip_slug = 'full-island' AND variant = 'main' AND position = 2;
      DELETE FROM experience_options WHERE experience_id = 'hurulu' AND on_trip;`);
    expect(await snap()).not.toBe(want);
    const file = readFileSync("src/db/migrations/0049_expert_small_fixes.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    expect(await snap()).toBe(want);
  }, 120_000);
});
