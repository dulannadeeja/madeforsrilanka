import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import D from "@/db/seed/mockup-data.json";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { dayLength, isDeparture, PLACE_WORDS } from "./days";

// Answer 8 (Dulan, 2026-12-13): trips for slow guests have no 1-night stops. Every hotel stay is 2 nights or more.
const WHO = D.TG as Record<string, string[]>;
// Waiting for new routes that Dulan approves (decisions.md 2026-12-13). Take a trip off this list when its route is built.
const WAITING: string[] = [];
// Rebuilt in migration 0047 (Dulan, 2026-12-13).
const REBUILT = ["deep-dive", "slow-gentle", "beach-romance", "grand-island", "winter-sun", "ayurveda-retreat", "summer-family", "culture-calm"];
const TRIPS = (D.TRIPS as { slug: string; hide?: boolean }[]).filter((t) => !t.hide && WHO[t.slug]?.includes("slow")).map((t) => t.slug);

/** Hotel stays in order, as the match engine reads them (`paceOf`): a day "A to B" sleeps in B's stop (Minneriya and Dambulla sleep at Sigiriya); the drive to the airport has no night. */
export function staysOf(days: { dayLabel: string; placeText: string }[]) {
  const out: [string, number][] = [];
  let last = "airport";
  for (const d of days) {
    if (isDeparture(d)) continue;
    const p = d.placeText.split(" to "), place = PLACE_WORDS.find((x) => p[p.length - 1].includes(x[0]))?.[1] ?? last;
    last = place;
    const prev = out[out.length - 1];
    if (prev && prev[0] === place) prev[1] += dayLength(d.dayLabel); else out.push([place, dayLength(d.dayLabel)]);
  }
  return out;
}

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

  it("migration 0047 gives the live trips exactly the seed's routes, days and words, and is safe to run twice", async () => {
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
    const file = readFileSync("src/db/migrations/0047_slow_no_one_night.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    expect(await snap()).toBe(want);
  }, 120_000);
});
