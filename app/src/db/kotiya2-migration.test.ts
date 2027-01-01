import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
import STOPS from "./seed/stops.json";
import REGIONS from "./seed/regions.json";
import K2STOPS from "./seed/kotiya2/stops.json";

const LATE = ["ahangama", "hiriketiya"]; // trip-page stops since 0073 (Dulan 2026-12-30, EQ9), not Phase 1 stops
const OLD17 = Object.keys(STOPS.stops).filter((x) => !LATE.includes(x));
const NEW7 = ["ahangama", "hiriketiya", "pasikudah", "kalpitiya", "haputale", "kitulgala", "wilpattu"];
// the region names 0060 itself writes: INSERT INTO "regions" (...) VALUES ('id','Name','kind'),...
const NAMES60 = (): Record<string, string> => {
  const sql = sqlOf(/^0060_.*\.sql$/).find((s) => /INSERT INTO "regions"/.test(s))!;
  return Object.fromEntries([...sql.matchAll(/\('([a-z-]+)','([^']+)','[a-z]+'\)/g)].map((x) => [x[1], x[2]]));
};
const sqlOf = (name: RegExp) => {
  const file = readdirSync("src/db/migrations").find((f) => name.test(f));
  expect(file).toBeTruthy();
  return readFileSync(`src/db/migrations/${file}`, "utf8").split("--> statement-breakpoint").filter((s) => s.trim());
};

// Kotiya 2.0 core knowledge tables (plan 2026-12-17, task 2): regions, stop regions and roles from the seed; the migration is safe twice.
it("regions: the seed fills 8 regions, every stop gets a region and the stay role; the migration runs again unchanged", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);

  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM regions`)).rows[0].n)).toBe(8);
  const listed = Object.values(REGIONS.regions).flatMap((r) => r.stops).sort();
  expect(listed).toEqual(Object.keys(K2STOPS).sort()); // each stop in exactly one region
  const bad = (await pg.query(`SELECT id FROM places WHERE stop_kind IS NOT NULL AND (region_id IS NULL OR NOT ('stay' = ANY(roles)))`)).rows;
  expect(bad).toEqual([]);
  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM places WHERE stay_kind IS NOT NULL`)).rows[0].n)).toBe(24);
  await expect(pg.query(`INSERT INTO location_months (place_id, month, score) VALUES ('ella', 0, 101)`)).rejects.toThrow();
  await expect(pg.query(`INSERT INTO location_months (place_id, month, score) VALUES ('ella', 12, 50)`)).rejects.toThrow();
  await expect(pg.query(`INSERT INTO experience_months (experience_id, month, score) VALUES ('x', 0, -1)`)).rejects.toThrow();

  // 0060's own data: the 7 Phase 1 regions and the 17 Phase 1 stops (0061 renames a region, adds the 8th and widens roles).
  const old = OLD17.map((x) => `'${x}'`).join(",");
  const snap = async () => JSON.stringify([
    (await pg.query(`SELECT id, kind FROM regions WHERE id <> 'north-west' ORDER BY id`)).rows,
    (await pg.query(`SELECT id, region_id, 'stay' = ANY(roles) AS stay FROM places WHERE id IN (${old}) ORDER BY id`)).rows]);
  const before = await snap();
  const m60 = sqlOf(/^0060_.*\.sql$/);
  for (const s of m60) await pg.exec(s);
  expect(await snap()).toBe(before);

  // The live database before 0060's data: tables and columns exist, but no regions and no stop regions or roles.
  // (clusters and places.region_id have no data or no foreign key yet; clusters are empty, so regions can go.)
  await pg.exec(`DELETE FROM clusters; DELETE FROM regions; UPDATE places SET region_id = NULL, roles = '{}'`);
  expect(await snap()).not.toBe(before);
  for (let i = 0; i < 2; i++) for (const s of m60) await pg.exec(s);
  expect(await snap()).toBe(before);
  // names: read from 0060's own SQL (0061 renames Rainforest later, so regions.json is not the check)
  const names60 = NAMES60();
  expect(Object.keys(names60).sort()).toEqual(["culture", "east-coast", "gateway", "hills", "rainforest", "south-coast", "wildlife"]);
  const names = Object.fromEntries((await pg.query<{ id: string; name: string }>(`SELECT id, name FROM regions WHERE id <> 'north-west'`)).rows.map((r) => [r.id, r.name]));
  expect(names).toEqual(names60);
}, 60_000);

// Phase 2 task 1: the seed can run again, and every place's region exists.
it("seed twice gives the same knowledge rows; every place region exists", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const n = async (tbl: string) => Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM ${tbl}`)).rows[0].n);
  const base = await n("location_months"), baseEx = await n("experience_months");
  expect(base).toBe(288);
  await pg.exec(`INSERT INTO location_months (place_id, month, score) VALUES ('x', 0, 50)`);
  await pg.exec(`INSERT INTO experience_months (experience_id, month, score) VALUES ('x', 0, 50)`);
  await seed(db);
  expect(await n("location_months")).toBe(base);
  expect(await n("experience_months")).toBe(baseEx);
  expect(await n("regions")).toBe(8);
  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM places WHERE region_id IS NOT NULL AND region_id NOT IN (SELECT id FROM regions)`)).rows[0].n)).toBe(0);
}, 60_000);

// Phase 2 task 6a: the approved knowledge is loaded by the seed and by migration 0061; both give the same rows.
const KNOWLEDGE = [
  `SELECT id, name, kind FROM regions ORDER BY id`,
  `SELECT id, region_id, name FROM clusters ORDER BY id`,
  `SELECT id, name, lat, lng, stop_kind, stay_kind, coast, extra_nights, region_id, cluster_id, roles, min_nights, ideal_nights, max_nights, max_strict, status, is_sample FROM places WHERE stay_kind IS NOT NULL ORDER BY id`,
  `SELECT * FROM location_months ORDER BY place_id, month`,
  `SELECT * FROM experience_months ORDER BY experience_id, month`,
  `SELECT * FROM events ORDER BY id`,
  `SELECT * FROM tags ORDER BY id`,
  `SELECT * FROM thing_tags ORDER BY thing_id, tag_id`,
  `SELECT * FROM skeletons ORDER BY id`,
  `SELECT * FROM road_legs ORDER BY a, b`,
  `SELECT * FROM thing_drives ORDER BY thing_id, stop_id`,
  `SELECT place_id, level, name, is_partner_guesthouse, images, is_sample FROM hotels ORDER BY place_id, level`,
  `SELECT id, status, name, place_label, place_id, region, lat, lng, is_day_trip, minutes, drive_stop, is_sample FROM experiences WHERE id = 'polhena-snorkel'`,
];

it("0061 loads the approved knowledge: the seed and the migration give the same rows, and the migration is safe twice and on the live database", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const n = async (tbl: string, where = "true") => Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM ${tbl} WHERE ${where}`)).rows[0].n);

  expect(await n("places", "stay_kind IS NOT NULL")).toBe(24);
  expect(await n("places", "stop_kind IS NOT NULL")).toBe(19); // the trip page's 17 stops + Ahangama and Hiriketiya (0073)
  expect(await n("places", `stop_kind IS NOT NULL AND id IN (${NEW7.filter((x) => !LATE.includes(x)).map((x) => `'${x}'`).join(",")})`)).toBe(0);
  expect(await n("places", "stay_kind IS NOT NULL AND (region_id IS NULL OR min_nights IS NULL OR ideal_nights IS NULL OR max_nights IS NULL OR cardinality(roles) = 0)")).toBe(0);
  expect(await n("location_months")).toBe(288);
  expect(await n("regions")).toBe(8);
  expect((await pg.query<{ name: string }>(`SELECT name FROM regions WHERE id = 'rainforest'`)).rows[0].name).toBe("Rainforest and rivers");
  expect(await n("regions", "id = 'north-west'")).toBe(1);
  expect(await n("skeletons")).toBeGreaterThanOrEqual(8);
  expect(await n("skeletons")).toBeLessThanOrEqual(12);
  expect(await n("events")).toBe(4);
  expect(await n("experience_months")).toBeGreaterThan(300);
  expect(await n("road_legs", `a IN (${NEW7.map((x) => `'${x}'`).join(",")}) OR b IN (${NEW7.map((x) => `'${x}'`).join(",")})`)).toBe(128);
  expect(await n("hotels", `place_id IN (${NEW7.map((x) => `'${x}'`).join(",")})`)).toBe(21);
  expect((await pg.query<{ status: string }>(`SELECT status FROM experiences WHERE id = 'polhena-snorkel'`)).rows[0].status).toBe("hidden");
  // Every row the AI drafted or estimated is a sample.
  for (const q of ["location_months", "experience_months", "events", "skeletons"]) expect(await n(q, "NOT is_sample"), q).toBe(0);
  expect(await n("places", `id IN (${NEW7.map((x) => `'${x}'`).join(",")}) AND NOT is_sample`)).toBe(0);
  expect(await n("road_legs", `(a IN (${NEW7.map((x) => `'${x}'`).join(",")}) OR b IN (${NEW7.map((x) => `'${x}'`).join(",")})) AND NOT is_sample`)).toBe(0);
  await expect(pg.query(`INSERT INTO events (id, name, months) VALUES ('x', 'x', ARRAY[12]::smallint[])`)).rejects.toThrow();

  const snap = async () => JSON.stringify(await Promise.all(KNOWLEDGE.map(async (q) => (await pg.query(q)).rows)));
  const seeded = await snap();
  const m61 = sqlOf(/^0061_.*\.sql$/);
  const m62 = sqlOf(/^0062_.*\.sql$/);
  // 0075 runs later on the live database: December halfway to January (Dulan, 2026-12-31, WP3 Q3)
  const m75 = sqlOf(/^0075_.*\.sql$/).filter((s) => s.includes('UPDATE "'));
  // 0076 also runs later: "Summer on the Other Shore" from 7 nights (Dulan, 2026-12-31, WP3 fix 7)
  const m76 = sqlOf(/^0076_.*\.sql$/);
  const m77 = sqlOf(/^0077_.*\.sql$/); // child minimum ages (WP3 fix 8)
  const m78 = sqlOf(/^0078_.*\.sql$/); // Ahangama and Hiriketiya take Galle's and Mirissa's month scores
  const m79 = sqlOf(/^0079_.*\.sql$/); // the Other Shore's plain line and the train label
  const m81 = sqlOf(/^0081_.*\.sql$/); // the two east-coast short trips (N10)
  const late = [...m75, ...m76, ...m77, ...m78, ...m79, ...m81];
  const replay = async () => { for (const s of [...m61, ...late]) await pg.exec(s); };
  const replay62 = async () => { for (const s of [...m62, ...late]) await pg.exec(s); };
  const m67 = sqlOf(/^0067_.*\.sql$/);
  const replay67 = async () => { for (const s of [...m67, ...late]) await pg.exec(s); };
  const m73 = sqlOf(/^0073_.*\.sql$/);
  const replay73 = async () => { for (const s of [...m73, ...late]) await pg.exec(s); };

  // Replay on the seeded database: nothing changes, twice.
  await replay(); expect(await snap()).toBe(seeded);
  await replay(); expect(await snap()).toBe(seeded);
  await replay62(); expect(await snap()).toBe(seeded); // 0062 (widened nights) is guarded: same, twice
  await replay62(); expect(await snap()).toBe(seeded);

  // Dulan 2026-12-17: the 9 widened stop limits are in the seeded rows.
  const WIDE: Record<string, [number, number]> = { udawalawe: [1, 2], mirissa: [1, 6], trinco: [2, 6], sinharaja: [1, 3], yala: [1, 3], kandy: [1, 4], galle: [1, 6], tangalle: [2, 6], bentota: [2, 6] };
  for (const [id, [mn, mx]] of Object.entries(WIDE)) {
    const row = (await pg.query<{ min_nights: number; ideal_nights: number; max_nights: number }>(`SELECT min_nights, ideal_nights, max_nights FROM places WHERE id = '${id}'`)).rows[0];
    expect([id, row.min_nights, row.max_nights]).toEqual([id, mn, mx]);
    expect(row.ideal_nights).toBeGreaterThanOrEqual(mn);
    expect(row.ideal_nights).toBeLessThanOrEqual(mx);
  }

  // The live database before 0061's data: 0060's tables and data, nothing else. Delete what 0061 inserts, reset what it updates.
  const NEW = NEW7.map((x) => `'${x}'`).join(","), OLD = OLD17.map((x) => `'${x}'`).join(",");
  await pg.exec(`
    DELETE FROM thing_tags; DELETE FROM tags; DELETE FROM thing_drives; DELETE FROM skeletons; DELETE FROM clusters;
    DELETE FROM location_months; DELETE FROM experience_months; DELETE FROM events;
    DELETE FROM road_legs WHERE a IN (${NEW}) OR b IN (${NEW});
    DELETE FROM hotels WHERE place_id IN (${NEW});
    DELETE FROM experiences WHERE id = 'polhena-snorkel';
    DELETE FROM places WHERE id IN ('hiriketiya','pasikudah','kalpitiya','wilpattu');
    UPDATE places SET stay_kind = NULL, coast = NULL, region_id = NULL, cluster_id = NULL, roles = '{}', min_nights = NULL, ideal_nights = NULL, max_nights = NULL, max_strict = false, stop_kind = NULL WHERE id IN ('ahangama','haputale','kitulgala'); -- already towns for the own-hotel check
    DELETE FROM regions WHERE id = 'north-west';
    UPDATE regions SET name = 'Rainforest' WHERE id = 'rainforest';
    UPDATE places SET stay_kind = NULL, cluster_id = NULL, roles = ARRAY['stay'], min_nights = NULL, ideal_nights = NULL, max_nights = NULL, max_strict = false WHERE id IN (${OLD});`);
  expect(await snap()).not.toBe(seeded);
  await replay(); await replay();
  await replay62(); await replay62(); // 0061 puts back the old limits; 0062 widens them
  await replay67(); await replay67(); // 0061 puts back the old order of Summer on the Other Shore; 0067 the new one
  await replay73(); await replay73(); // 0073: Ahangama and Hiriketiya become trip-page stops, the hotel treatment's tags (Dulan 2026-12-30)
  expect(await snap()).toBe(seeded);
}, 120_000);

// Phase 3 task 1: 0064 catalogue fields and 0065 Ahangama point
it("0064 adds the catalogue fields, is safe twice and refuses bad values; migrate-only and migrate+seed agree", async () => {
  const mig = new PGlite();
  await migrate(drizzle(mig, { schema: t }), { migrationsFolder: "src/db/migrations" });
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  // every live thing has a price today, so no thing is a discovery yet; the rule is tried on a thing with its price taken off
  const flags = async () => Object.fromEntries((await pg.query<{ id: string; offer: string; needs_booking: boolean }>(`SELECT id, offer, needs_booking FROM experiences WHERE id IN ('spice-garden-matale','lotus-tower','kandy-dance-show','train','coast-train-colombo-galle')`)).rows.map((r) => [r.id, [r.offer, r.needs_booking]]));
  const seeded = await flags();
  for (const id of ["spice-garden-matale", "lotus-tower", "kandy-dance-show"]) expect(seeded[id]).toEqual(["editorial", false]);
  expect(seeded.train).toEqual(["paid", true]);
  expect(seeded["coast-train-colombo-galle"]).toEqual(["paid", true]);
  // the migration alone (no seed) gives the same offers and flags as the seed
  const migOnly = Object.fromEntries((await mig.query<{ id: string; offer: string; needs_booking: boolean }>(`SELECT id, offer, needs_booking FROM experiences WHERE id IN ('spice-garden-matale','lotus-tower','kandy-dance-show','train','coast-train-colombo-galle')`)).rows.map((r) => [r.id, [r.offer, r.needs_booking]]));
  // (a fresh migrate-only database holds only the things the migrations themselves add; each of those agrees with the seed)
  expect(Object.keys(migOnly).length).toBeGreaterThan(0);
  for (const [id, v] of Object.entries(migOnly)) expect(seeded[id], id).toEqual(v);
  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM experiences WHERE offer <> 'paid'`)).rows[0].n)).toBe(3);

  const all = async () => JSON.stringify((await pg.query(`SELECT id, offer, fact_status, last_checked, parent_id, needs_booking, pillar FROM experiences ORDER BY id`)).rows);
  const before = await all();
  const m64 = sqlOf(/^0064_.*\.sql$/);
  for (let i = 0; i < 2; i++) for (const s of m64) await pg.exec(s);
  expect(await all()).toBe(before);
  expect(Number((await pg.query<{ n: string }>(`SELECT count(*) AS n FROM leg_stops`)).rows[0].n)).toBe(0);
  // the live database before 0064's data: the 3 removed products paid, the train rides not flagged; the migration sets them
  await pg.exec(`UPDATE experiences SET offer = 'paid' WHERE id IN ('spice-garden-matale','lotus-tower','kandy-dance-show'); UPDATE experiences SET needs_booking = false`);
  expect(await flags()).not.toEqual(seeded);
  for (const s of m64) await pg.exec(s);
  expect(await flags()).toEqual(seeded);
  // a live thing with no price becomes a discovery; a hidden one does not; a second run changes nothing
  await pg.exec(`UPDATE experiences SET from_price_usd = NULL WHERE id IN ('galle', 'polhena-snorkel')`);
  for (let i = 0; i < 2; i++) for (const s of m64) await pg.exec(s);
  const off = Object.fromEntries((await pg.query<{ id: string; offer: string }>(`SELECT id, offer FROM experiences WHERE id IN ('galle', 'polhena-snorkel')`)).rows.map((r) => [r.id, r.offer]));
  expect(off).toEqual({ galle: "discovery", "polhena-snorkel": "paid" });

  const bad = (col: string, v: string) => pg.query(`UPDATE experiences SET ${col} = '${v}' WHERE id = 'train'`);
  await expect(bad("offer", "x")).rejects.toThrow();
  await expect(bad("fact_status", "x")).rejects.toThrow();
  await expect(bad("pillar", "x")).rejects.toThrow();
  await expect(pg.query(`INSERT INTO leg_stops (a, b, thing_id, band, extra_minutes) VALUES ('a','b','t','far',1)`)).rejects.toThrow();
  await pg.query(`INSERT INTO leg_stops (a, b, thing_id, band, extra_minutes) VALUES ('a','b','t','quick',5)`);
  await expect(pg.query(`INSERT INTO leg_stops (a, b, thing_id, band, extra_minutes) VALUES ('a','b','t','short',5)`)).rejects.toThrow(); // same key
}, 120_000);

it("0065 moves Ahangama to the draft point; the seed agrees; safe twice", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  const point = async () => (await pg.query<{ lat: number; lng: number }>(`SELECT lat, lng FROM places WHERE id = 'ahangama'`)).rows[0];
  expect(await point()).toEqual({ lat: 5.973, lng: 80.364 }); // migrate only
  await seed(db);
  expect(await point()).toEqual({ lat: 5.973, lng: 80.364 }); // migrate + seed
  const m65 = sqlOf(/^0065_.*\.sql$/);
  await pg.exec(`UPDATE places SET lat = 5.97, lng = 80.37 WHERE id = 'ahangama'`); // the old town point
  for (let i = 0; i < 2; i++) for (const s of m65) await pg.exec(s);
  expect(await point()).toEqual({ lat: 5.973, lng: 80.364 });
  await pg.exec(`UPDATE places SET lat = 1, lng = 2 WHERE id = 'ahangama'`);
  for (const s of m65) await pg.exec(s);
  expect(await point()).toEqual({ lat: 1, lng: 2 }); // guarded: only the old point changes
}, 60_000);

it("0066 gives the Ella train its Kotiya 2.0 time, 210 minutes; the label of today's site stays; the seed agrees; safe twice (Dulan 2026-12-19, answer 5)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  const train = async () => (await pg.query<{ minutes: number | null; time_text: string | null }>(`SELECT minutes, time_text FROM experiences WHERE id = 'train'`)).rows[0];
  expect((await train())?.minutes ?? 210).toBe(210); // migrate only (when the migrations hold the thing)
  await seed(db);
  expect(await train()).toEqual({ minutes: 210, time_text: "3½ h" }); // migrate + seed; the label follows since 0079 (Dulan, 2027-01-01)
  const others = async () => JSON.stringify((await pg.query(`SELECT id, minutes, time_text FROM experiences WHERE id <> 'train' ORDER BY id`)).rows);
  const o = await others();
  const m66 = sqlOf(/^0066_.*\.sql$/);
  await pg.exec(`UPDATE experiences SET minutes = NULL WHERE id = 'train'`); // the live database before 0066
  for (let i = 0; i < 2; i++) for (const s of m66) await pg.exec(s);
  expect(await train()).toEqual({ minutes: 210, time_text: "3½ h" }); // 0066 leaves the label alone
  expect(await others()).toBe(o);
  await pg.exec(`UPDATE experiences SET minutes = 200 WHERE id = 'train'`);
  for (const s of m66) await pg.exec(s);
  expect((await train()).minutes).toBe(200); // guarded: a time set by hand stays
}, 60_000);

it("0067 puts Summer on the Other Shore in the new order: old cities, east coast, hills, wildlife; the seed agrees; safe twice (Dulan 2026-12-19, answer 6)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  const order = async () => (await pg.query<{ stages: { region: string }[] }>(`SELECT stages FROM skeletons WHERE id = 'summer-on-the-other-coast'`)).rows[0]?.stages.map((g) => g.region);
  const NEW = ["gateway", "culture", "east-coast", "hills", "wildlife"];
  expect((await order()) ?? NEW).toEqual(NEW); // migrate only (when the migrations hold the skeleton)
  await seed(db);
  expect(await order()).toEqual(NEW);
  const all = async () => JSON.stringify((await pg.query(`SELECT * FROM skeletons ORDER BY id`)).rows);
  const seeded = await all();
  const m67 = sqlOf(/^0067_.*\.sql$/);
  for (let i = 0; i < 2; i++) for (const s of m67) await pg.exec(s);
  expect(await all()).toBe(seeded);
  // the live database before 0067: the old order (0061's); the migration changes only it
  const old = (await pg.query<{ stages: { region: string }[] }>(`SELECT stages FROM skeletons WHERE id = 'summer-on-the-other-coast'`)).rows[0].stages;
  // (0061's nights too: 0076 later starts old cities and the east coast at 2 nights)
  const byRegion = Object.fromEntries(old.map((g) => [g.region, { ...g, ...(g.region === "culture" || g.region === "east-coast" ? { minNights: 3 } : {}) }]));
  await pg.query(`UPDATE skeletons SET nights_min = 10, stages = $1::jsonb WHERE id = 'summer-on-the-other-coast'`, [JSON.stringify(["gateway", "culture", "hills", "wildlife", "east-coast"].map((r) => byRegion[r]))]);
  expect(await all()).not.toBe(seeded);
  const m76 = sqlOf(/^0076_.*\.sql$/);
  for (let i = 0; i < 2; i++) for (const s of [...m67, ...m76]) await pg.exec(s);
  expect(await all()).toBe(seeded);
  // guarded: another order set by hand stays
  await pg.query(`UPDATE skeletons SET stages = $1::jsonb WHERE id = 'summer-on-the-other-coast'`, [JSON.stringify(["gateway", "east-coast", "culture", "hills", "wildlife"].map((r) => byRegion[r]))]);
  for (const s of m67) await pg.exec(s);
  expect(await order()).toEqual(["gateway", "east-coast", "culture", "hills", "wildlife"]);
}, 60_000);

it("0076 lets Summer on the Other Shore start at 7 nights; the seed agrees; safe twice; a hand change stays (Dulan 2026-12-31, WP3 fix 7)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const row = async () => (await pg.query<{ nights_min: number; nights_max: number; stages: { region: string; minNights: number }[] }>(`SELECT nights_min, nights_max, stages FROM skeletons WHERE id = 'summer-on-the-other-coast'`)).rows[0];
  const r = await row();
  expect([r.nights_min, r.nights_max]).toEqual([7, 14]);
  expect(r.stages.map((g) => [g.region, g.minNights])).toEqual([["gateway", 0], ["culture", 2], ["east-coast", 2], ["hills", 2], ["wildlife", 1]]);
  const all = async () => JSON.stringify((await pg.query(`SELECT * FROM skeletons ORDER BY id`)).rows);
  const seeded = await all();
  const m76 = sqlOf(/^0076_.*\.sql$/);
  for (let i = 0; i < 2; i++) for (const s of m76) await pg.exec(s);
  expect(await all()).toBe(seeded);
  // the live database before 0076: 10 nights, 3 in old cities and on the east coast
  const old = r.stages.map((g) => (g.region === "culture" || g.region === "east-coast" ? { ...g, minNights: 3 } : g));
  await pg.query(`UPDATE skeletons SET nights_min = 10, stages = $1::jsonb WHERE id = 'summer-on-the-other-coast'`, [JSON.stringify(old)]);
  expect(await all()).not.toBe(seeded);
  for (let i = 0; i < 2; i++) for (const s of m76) await pg.exec(s);
  expect(await all()).toBe(seeded);
  // guarded: a value set by hand stays
  await pg.query(`UPDATE skeletons SET nights_min = 9 WHERE id = 'summer-on-the-other-coast'`);
  for (const s of m76) await pg.exec(s);
  expect((await row()).nights_min).toBe(9);
});

it("0077 sets the child minimum ages with a source each; the seed agrees; safe twice; an age set by hand stays (Dulan 2026-12-31, WP3 fix 8)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const AGES = JSON.parse(readFileSync("src/db/seed/min-ages.json", "utf8")) as Record<string, { minAge: number; source: string }>;
  const ages = async () => Object.fromEntries((await pg.query<{ id: string; min_age: number }>(`SELECT id, min_age FROM experiences WHERE min_age IS NOT NULL ORDER BY id`)).rows.map((r) => [r.id, r.min_age]));
  expect(await ages()).toEqual(Object.fromEntries(Object.entries(AGES).map(([id, x]) => [id, x.minAge]).sort()));
  expect((await pg.query<{ c: number }>(`SELECT count(*)::int AS c FROM fact_sources WHERE fact = 'min_age' AND checked_on IS NULL`)).rows[0].c).toBe(Object.keys(AGES).length);
  expect(AGES.rafting.minAge).toBe(14);
  expect(AGES.adams).toBeUndefined(); // Little Adam's Peak: no limit (Dulan, "No limit for both")
  const all = async () => JSON.stringify([(await pg.query(`SELECT id, min_age FROM experiences ORDER BY id`)).rows, (await pg.query(`SELECT * FROM fact_sources ORDER BY thing_id, fact`)).rows]);
  const seeded = await all();
  const m77 = sqlOf(/^0077_.*\.sql$/);
  for (let i = 0; i < 2; i++) for (const s of m77) await pg.exec(s);
  expect(await all()).toBe(seeded);
  // the live database before 0077: no ages, no sources
  await pg.exec(`UPDATE experiences SET min_age = NULL; DELETE FROM fact_sources WHERE fact = 'min_age'`);
  expect(await all()).not.toBe(seeded);
  for (let i = 0; i < 2; i++) for (const s of m77) await pg.exec(s);
  expect(await all()).toBe(seeded);
  // guarded: an age set by hand stays
  await pg.exec(`UPDATE experiences SET min_age = 15 WHERE id = 'rafting'`);
  for (const s of m77) await pg.exec(s);
  expect((await ages()).rafting).toBe(15);
});

it("0078 gives Ahangama Galle's month scores and Hiriketiya Mirissa's; the seed agrees; safe twice (Dulan 2027-01-01)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const rows = async (id: string) => JSON.stringify((await pg.query(`SELECT month, score, closed, note FROM location_months WHERE place_id = '${id}' ORDER BY month`)).rows);
  expect(await rows("ahangama")).toBe(await rows("galle"));
  expect(await rows("hiriketiya")).toBe(await rows("mirissa"));
  const all = async () => JSON.stringify((await pg.query(`SELECT * FROM location_months ORDER BY place_id, month`)).rows);
  const seeded = await all();
  // the live database before 0078: the old sample scores, higher than Galle and Mirissa
  await pg.exec(`UPDATE location_months SET score = LEAST(100, score + 7), note = 'old sample' WHERE place_id IN ('ahangama', 'hiriketiya')`);
  expect(await all()).not.toBe(seeded);
  for (let i = 0; i < 2; i++) for (const s of sqlOf(/^0078_.*\.sql$/)) await pg.exec(s);
  expect(await all()).toBe(seeded);
});

it("0079 puts the Other Shore's line in route order and the Ella train at 3½ h; the seed agrees; safe twice; a hand change stays (Dulan 2027-01-01)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const line = async () => (await pg.query<{ plain_line: string }>(`SELECT plain_line FROM skeletons WHERE id = 'summer-on-the-other-coast'`)).rows[0].plain_line;
  const label = async () => (await pg.query<{ time_text: string }>(`SELECT time_text FROM experiences WHERE id = 'train'`)).rows[0].time_text;
  expect(await line()).toBe("Old cities, the east coast beaches and the hills, for the months when the south is wet.");
  expect(await label()).toBe("3½ h");
  const m79 = sqlOf(/^0079_.*\.sql$/);
  // the live database before 0079
  await pg.query(`UPDATE skeletons SET plain_line = $1 WHERE id = 'summer-on-the-other-coast'`, ["Old cities, hills and the east coast beaches, for the months when the south is wet."]);
  await pg.exec(`UPDATE experiences SET time_text = '7 h' WHERE id = 'train'`);
  for (let i = 0; i < 2; i++) for (const s of m79) await pg.exec(s);
  expect([await line(), await label()]).toEqual(["Old cities, the east coast beaches and the hills, for the months when the south is wet.", "3½ h"]);
  // guarded: a label set by hand stays
  await pg.exec(`UPDATE experiences SET time_text = '4 h' WHERE id = 'train'`);
  for (const s of m79) await pg.exec(s);
  expect(await label()).toBe("4 h");
});

it("0081 adds the two east-coast short trips for first-tile Beaches or an asked east stop; the seed agrees; safe twice; a hand change stays (Dulan 2027-01-01, N10)", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  const rows = async () => JSON.stringify((await pg.query(`SELECT id, name, plain_line, nights_min, nights_max, stages, directions, months, who_for, status, is_sample, for_tile, for_region FROM skeletons WHERE id IN ('temples-to-the-tide', 'over-the-hills-to-the-bay') ORDER BY id`)).rows);
  const migrated = await rows();
  expect(JSON.parse(migrated)).toHaveLength(2);
  await pg.exec(`DELETE FROM skeletons WHERE id IN ('temples-to-the-tide', 'over-the-hills-to-the-bay')`);
  await seed(db);
  expect(await rows()).toBe(migrated); // the migration and the seed give the same rows
  const m81 = sqlOf(/^0081_.*\.sql$/);
  for (let i = 0; i < 2; i++) for (const s of m81) await pg.exec(s);
  expect(await rows()).toBe(migrated);
  expect(JSON.parse(migrated).map((r: { for_tile: string; for_region: string; months: number[] }) => [r.for_tile, r.for_region, r.months])).toEqual([
    ["beach", "east-coast", [3, 4, 5, 6, 7, 8]],
    ["beach", "east-coast", [3, 4, 5, 6, 7, 8]],
  ]);
  await pg.exec(`UPDATE skeletons SET nights_max = 8 WHERE id = 'temples-to-the-tide'`);
  for (const s of m81) await pg.exec(s);
  expect((await pg.query<{ nights_max: number }>(`SELECT nights_max FROM skeletons WHERE id = 'temples-to-the-tide'`)).rows[0].nights_max).toBe(8);
});
