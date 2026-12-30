import { it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import * as t from "./schema";
import { seed } from "./seed/seed";
import { getThings } from "@/lib/data/things";
import { getCatalog } from "@/lib/data/catalog";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";

// The 3 products Dulan removed (2026-12-18): the spice garden, Lotus Tower and the Kandy dance show.
const REMOVED = ["spice-garden-matale", "lotus-tower", "kandy-dance-show"];
const sqlOf = () => {
  const file = readdirSync("src/db/migrations").find((f) => /^0063_.*\.sql$/.test(f));
  expect(file).toBeTruthy();
  return readFileSync(`src/db/migrations/${file}`, "utf8").split("--> statement-breakpoint").filter((s) => s.trim());
};
const q = (ids: string[]) => ids.map((x) => `'${x}'`).join(",");

it("migration 0063 hides the 3 removed products, safe twice, and leaves the others alone", async () => {
  const pg = new PGlite(), db = drizzle(pg, { schema: t });
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  const state = async () => JSON.stringify((await pg.query(`SELECT id, status FROM experiences ORDER BY id`)).rows);
  expect((await pg.query(`SELECT id, status FROM experiences WHERE id IN (${q(REMOVED)}) ORDER BY id`)).rows.map((r) => (r as { status: string }).status)).toEqual(["hidden", "hidden", "hidden"]);

  // The live database before 0063: the 3 are live. The migration hides exactly them and runs again unchanged.
  const others = async () => JSON.stringify((await pg.query(`SELECT id, status FROM experiences WHERE id NOT IN (${q(REMOVED)}) ORDER BY id`)).rows);
  const o = await others(), before = await state();
  await pg.exec(`UPDATE experiences SET status = 'live' WHERE id IN (${q(REMOVED)})`);
  expect(await state()).not.toBe(before);
  for (let i = 0; i < 2; i++) for (const s of sqlOf()) await pg.exec(s);
  expect(await state()).toBe(before);
  expect(await others()).toBe(o);
}, 60_000);

it("the removed products are not listed, not offered as new add-ons, and a saved plan that holds one still prices it", async () => {
  const things = await getThings();
  for (const id of REMOVED) {
    expect(things.things.find((x) => x.id === id), `${id} listed`).toBeUndefined();
    expect(things.names[id], `${id} name kept`).toBeTruthy();
  }
  const C = await getCatalog();
  for (const { slug } of C.trips) {
    const tr = (await getTripDetail(slug)) as TripDetail, adds = tr.routes.flatMap((r) => r.days.flatMap((d) => d.addOns));
    // the trip page offers an extra only when it is live (`experiences[id].hidden`)
    for (const id of REMOVED) if (adds.includes(id)) expect(tr.experiences[id]?.hidden, `${slug} offers ${id}`).toBe(true);
  }

  // A saved plan that already adds the Kandy dance show still shows and prices it.
  const trip = (await getTripDetail("the-classic")) as TripDetail;
  expect(trip.prices["kandy-dance-show"]).toBeTruthy();
  const base = (await quote("trip=the-classic&adults=2"))!, withDance = (await quote("trip=the-classic&adults=2&adds=kandy-dance-show"))!;
  expect(withDance.total).toBeGreaterThan(base.total);
}, 60_000);
