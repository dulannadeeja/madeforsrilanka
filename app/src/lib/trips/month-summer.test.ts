import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import D from "@/db/seed/mockup-data.json";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getPlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { rankTrips } from "@/lib/match";
import { canHold, chooseTrip, tripsFor, type Answers } from "@/lib/planner";
import { staysOf } from "@/test/stays-of";

// The answer sweep found no trip past 28 nights in May–Sep; A Month in the Sun gets a May–Sep east-coast route, "hills first" (draft A; Dulan, 2026-12-13, replacing Shape B after the local experts' review).
const SLUG = "winter-sun";
const LEGS = D.LEGS as Record<string, number[]>;
const mins = (a: string, b: string) => (LEGS[`${a}|${b}`] ?? LEGS[`${b}|${a}`])?.[1];

describe("A Month in the Sun: a May–Sep east-coast route", () => {
  it("two routes: Oct–Apr on the south coast, May–Sep on the east coast", async () => {
    const t = (await getTripDetail(SLUG)) as TripDetail;
    expect(t.routes.map((r) => r.variant)).toEqual(["w", "s"]);
    const s = t.routes[1];
    expect(staysOf(s.days)).toEqual([["kandy", 3], ["ella", 4], ["arugam", 7], ["polonnaruwa", 2], ["trinco", 8], ["sigiriya", 4]]);
    expect(s.days.filter((d) => /Ayurveda/.test(d.title)).map((d) => d.placeText)).toEqual(["Trincomalee"]); // the optional treatment week
    expect(s.days.every((d) => d.effort === "Easy")).toBe(true);
  }, 60_000);

  it("every drive is 5 h or less but Arugam Bay–Polonnaruwa, 5 h 10 (accepted, Dulan 2026-12-13); the train day drives to Nanu Oya only; no south-coast night", async () => {
    const r = ["airport", "kandy", "nuwara", "arugam", "polonnaruwa", "trinco", "sigiriya", "airport"]; // Kandy → Nanu Oya by road, then the train to Ella
    expect(mins("ella", "arugam")).toBeLessThanOrEqual(300);
    expect(mins("arugam", "polonnaruwa")).toBe(310);
    for (let i = 1; i < r.length; i++) if (r[i - 1] !== "nuwara" && r[i - 1] !== "arugam") expect(mins(r[i - 1], r[i]), `${r[i - 1]}–${r[i]}`).toBeLessThanOrEqual(300);
    const t = (await getTripDetail(SLUG)) as TripDetail;
    expect(staysOf(t.routes[1].days).map((x) => x[0]).filter((p) => ["tangalle", "mirissa", "galle", "hikkaduwa", "bentota", "yala"].includes(p))).toEqual([]);
  });

  it("Kotiya uses the east-coast route in May–Sep and the south coast the rest of the year", async () => {
    const P = await getPlannerData();
    for (const mon of [4, 5, 6, 7, 8]) expect(tripsFor(P.trips, mon)[SLUG].stays?.map((s) => s.place), String(mon)).toContain("arugam");
    for (const mon of [9, 10, 11, 0, 1, 2, 3]) expect(tripsFor(P.trips, mon)[SLUG].stays?.map((s) => s.place), String(mon)).toContain("mirissa");
  }, 60_000);

  it("29–35 nights in May–Sep: Kotiya gives a trip that holds them (was 28 at most)", async () => {
    const P = await getPlannerData();
    for (const who of ["couple", "slow", "friends", "solo"] as const) for (const mon of [4, 6, 8]) for (const len of [29, 32, 35]) {
      const a: Answers = { who, feel: [], mon, len, pace: [], level: "Boutique" };
      const t = chooseTrip(a, P.trips, P.match, P.things);
      expect(canHold(a, tripsFor(P.trips, mon)[t.slug], len), `${who} ${mon} ${len}: ${t.slug}`).toBe(true);
    }
  }, 120_000);

  it("home and the planner, Ayurveda tile: no A Month in the Sun when most months are May–Sep under 29 nights; it can show otherwise", async () => {
    const M = await getMatchData(), has = (when: number[], nights?: number) =>
      rankTrips({ feel: ["ayur", "beach"], who: "couples", when, ...(nights ? { calm: { fewer: false, noClimb: false, nights } } : {}) }, M.trips, M.things).some((r) => r.trip.slug === SLUG);
    for (const when of [[4], [6], [8], [3, 4, 5], [5, 6, 7, 8, 9]]) {
      expect(has(when), `home ${when}`).toBe(false); // home has no nights
      expect(has(when, 28), `28 nights ${when}`).toBe(false);
      expect(has(when, 29), `29 nights ${when}`).toBe(true);
    }
    for (const when of [[0], [9], [11], [2, 3, 4], [2, 3, 4, 5]]) expect(has(when), `home ${when}`).toBe(true); // not mostly summer
    expect(rankTrips({ feel: ["beach"], who: "couples", when: [6] }, M.trips, M.things).some((r) => r.trip.slug === SLUG), "no Ayurveda tile").toBe(true);
  }, 60_000);

  it("migration 0048 gives the live trip exactly the seed's routes, days, season and words, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT slug, plain_name, plain_line, lead, start_stops, pick_this_if, season_type, best_months_text FROM trips WHERE slug = '${SLUG}'`,
      `SELECT * FROM season_types WHERE code = 'M'`,
      `SELECT * FROM trip_routes WHERE trip_slug = '${SLUG}' ORDER BY variant`,
      `SELECT trip_slug, variant, position, day_label, place_text, title, effort, included, add_ons, note, is_sample FROM trip_days WHERE trip_slug = '${SLUG}' ORDER BY 1, 2, 3`, // not the row id
    ].map(async (q) => (await pg.query(q)).rows)));
    const want = await snap();
    // The live database before 0048: one south-coast route, season W.
    await pg.exec(`
      DELETE FROM trip_days WHERE trip_slug = '${SLUG}' AND variant = 's';
      DELETE FROM trip_routes WHERE trip_slug = '${SLUG}' AND variant = 's';
      UPDATE trip_routes SET variant = 'main', label = NULL, months = NULL WHERE trip_slug = '${SLUG}';
      UPDATE trip_days SET variant = 'main' WHERE trip_slug = '${SLUG}';
      UPDATE trips SET season_type = 'W', best_months_text = 'Dec–Apr', lead = 'Four weeks away from the cold.' WHERE slug = '${SLUG}';
      DELETE FROM season_types WHERE code = 'M';`);
    expect(await snap()).not.toBe(want);
    const file = (readFileSync("src/db/migrations/0048_month_summer_route.sql", "utf8") + "\n--> statement-breakpoint\n" + readFileSync("src/db/migrations/0050_month_summer_hills_first.sql", "utf8")) /* 0050: the summer route becomes "hills first" (Dulan, 2026-12-13) */;
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0051_open_answers.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0051: extras near the stop and along the way, and Dulan's other open answers (2026-12-13)
    expect(await snap()).toBe(want);
  }, 120_000);
});
