import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import D0 from "@/db/seed/mockup-data.json";
import en from "../../../messages/en.json";
import { getPlannerData, type PlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { planPrice, planQuery, tripsFor, type Answers } from "@/lib/planner";
import { derive, planFromQuery } from "./plan";
import { dayNotes, dayTitle, fixNights, thingNameKey } from "./month-words";

// The expert audit of 60 Kotiya plans (Dulan, 2026-12-14, decisions.md): words by month and real nights, Sep–Oct swaps, no climbs, the taster.
let D: PlannerData;
const TD: Record<string, TripDetail> = {};
beforeAll(async () => {
  D = await getPlannerData();
  for (const slug of Object.keys(D.trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
}, 60_000);
const W = en.Trip.Days as Record<string, string>, w = (k: string) => W[k];
const day = (o: Partial<Parameters<typeof dayTitle>[0]>) => ({ title: "Three calm beach days", dayLabel: "Day 4–6", included: [], to: "mirissa", ...o });

describe("expert audit fixes (Dulan, 2026-12-14)", () => {
  it("2. the day title follows the real nights", () => {
    expect(fixNights("Five days by the calm sea", 1)).toBe("One day by the calm sea");
    expect(fixNights("Three Ayurveda days by the sea", 2)).toBe("Two Ayurveda days by the sea");
    expect(fixNights("Two slow beach days", 2)).toBe("Two slow beach days");
    expect(fixNights("Two jeep drives: morning and afternoon", 1)).toBe("Two jeep drives: morning and afternoon");
    expect(dayTitle(day({ title: "Five days by the calm sea", dayLabel: "Day 5", to: "trinco" }), 5, w)).toBe("One day by the calm sea");
  });

  it("4, 5, 8. words and notes by the guest's month", () => {
    expect(dayTitle(day({}), 4, w)).toBe("Three beach days"); // south-west coast in May: no "calm"
    expect(dayNotes(day({}), 4)).toEqual(["roughSea"]);
    expect(dayTitle(day({}), 0, w)).toBe("Three calm beach days");
    expect(dayNotes(day({ to: "trinco" }), 4)).toEqual([]); // the east coast is calm in May
    const m = day({ title: "The great elephant gathering", dayLabel: "Day 3", to: "sigiriya", included: ["minneriya"] });
    expect(dayTitle(m, 5, w)).toBe(W.minneriyaEarlyTitle);
    expect(dayTitle(m, 7, w)).toBe("The great elephant gathering");
    expect([thingNameKey("minneriya", 4), thingNameKey("minneriya", 7), thingNameKey("yala", 4)]).toEqual(["minneriyaEarlyName", null, null]);
    expect(dayNotes(day({ to: "ella", included: ["ella-rock"] }), 9)).toEqual(["rainSwap"]);
    expect(dayNotes(day({ to: "ella", included: ["ella-rock"] }), 1)).toEqual([]);
    for (const k of ["whalesSwapTitle", "whalesSwap", "minneriyaEarlyTitle", "minneriyaEarlyName", "roughSea", "rainSwap"]) expect(en.InTrip[k as keyof typeof en.InTrip], k).toBe(W[k]);
  });

  it("Kotiya's link carries the month, and the trip page reads it", () => {
    const t = D.trips["culture-calm"], a = { who: "couple", mon: 4, len: t.nights, level: "Boutique", pace: [], do: [] } as unknown as Answers;
    const q = planQuery(a, t, D.things);
    expect(q.get("mon")).toBe("4");
    expect(planFromQuery(TD["culture-calm"], q.toString()).mon).toBe(4);
    expect(planFromQuery(TD["culture-calm"], "mon=12").mon).toBeUndefined();
  });

  it("3. Wings & Wild in Sep–Oct: a second Udawalawe safari (its own ticket) and the whale trip as an extra; Kotiya = trip page", () => {
    for (const mon of [8, 9]) {
      const t = tripsFor(D.trips, mon)["wildlife-birds"], td = TD["wildlife-birds"];
      expect(t.swap).toEqual(expect.arrayContaining(["yala", "whales"]));
      const a = { who: "friends", mon, len: t.nights, level: "Boutique", pace: [], do: [] } as unknown as Answers, q = planQuery(a, t, D.things);
      const d = derive(td, planFromQuery(td, q.toString()));
      expect(d.rows.filter((r) => r.included.includes("udawalawe")).length).toBe(2);
      expect(d.rows.some((r) => r.included.includes("yala") || r.included.includes("whales"))).toBe(false);
      expect(d.rows.some((r) => r.swapped?.includes("whales") && r.addOns.includes("whales"))).toBe(true);
      expect((t.tickets ?? []).filter((k) => k.id === "udawalawe").length).toBe(2);
      expect(d.price.total).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
      // Review fix: "Remove" on Udawalawe takes off both safaris, and says so.
      // Udawalawe is a locked park (no Remove), so the test gives it a test-only ticket.
      expect(td.tickets?.udawalawe).toBeUndefined();
      const tdx = { ...td, tickets: { ...td.tickets, udawalawe: td.tickets!.mulkirigala } } as TripDetail;
      const one = derive(tdx, planFromQuery(tdx, "")).dropPrice("udawalawe");
      expect(one).toBeGreaterThan(0);
      expect(derive(tdx, planFromQuery(tdx, q.toString())).dropPrice("udawalawe")).toBe(2 * one);
    }
    expect(tripsFor(D.trips, 10)["wildlife-birds"].swap).toBeUndefined();
  });

  it("6. no hard climbs: Mulkirigala and every Hard thing come off, also on an Easy day, and no Hard extras; Kotiya = trip page", () => {
    const td = TD["culture-calm"], t = D.trips["culture-calm"];
    expect(td.experiences.mulkirigala.effort).toBe("Hard");
    const a = { who: "slow", mon: 1, len: t.nights, level: "Boutique", pace: ["noclimb"], do: [] } as unknown as Answers, q = planQuery(a, t, D.things);
    expect(q.get("nc")).toBe("1");
    const d = derive(td, planFromQuery(td, q.toString())), full = derive(td, planFromQuery(td, q.toString().replace("nc=1", "")));
    const hard = (id: string) => td.experiences[id]?.effort === "Hard";
    expect(d.rows.flatMap((r) => [...r.included, ...r.addOns]).filter(hard)).toEqual([]);
    expect(full.rows.flatMap((r) => r.included)).toContain("mulkirigala");
    expect(d.price.total).toBeLessThanOrEqual(full.price.total);
    expect(d.price.total).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
  });

  it("7, 8. the taster and Rapids' season; no extra on Ride the Waves' landing day", () => {
    expect(TD["slow-coast-healing"].treatment?.label).toBe("Ayurveda taster, 3 days");
    // Rapids: no October or November (hill rain); since the summer route also Jun–Sep (season Q, Dulan 2026-12-15).
    const Q = (D0.FT as Record<string, unknown[]>).Q as number[][];
    expect([...Q[0], ...Q[1]].some((m) => m === 9 || m === 10)).toBe(false);
    expect((D0.TFT as Record<string, string>)["rapids-peaks-mist"]).toBe("Q");
    for (const r of TD["surf-chill"].routes) expect(r.days[0].addOns, r.variant).toEqual([]);
  });

  it("migration 0053 gives the live database the seed's rows, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const snap = async () => JSON.stringify(await Promise.all([
      `SELECT id, effort, months, best_months FROM experiences WHERE id IN ('mulkirigala','unawatuna-jungle-beach','hiriketiya') ORDER BY id`,
      `SELECT * FROM trips WHERE slug IN ('slow-coast-healing','rapids-peaks-mist') ORDER BY slug`,
      `SELECT * FROM season_types WHERE code = 'R'`,
      `SELECT trip_slug, variant, position, place_text, title, effort, add_ons FROM trip_days WHERE (trip_slug = 'slow-coast-healing' AND position = 1) OR (trip_slug = 'surf-chill' AND position = 0) ORDER BY 1, 2`,
    ].map(async (q) => (await pg.query(q)).rows)));
    const want = await snap();
    // The live database before 0053.
    await pg.exec(`
      UPDATE experiences SET effort = 'Moderate' WHERE id = 'mulkirigala';
      UPDATE experiences SET months = NULL, best_months = 'All year' WHERE id IN ('unawatuna-jungle-beach','hiriketiya');
      UPDATE trips SET treatment_label = 'Ayurveda treatments, 3 days', best_for = 'a short Ayurveda week by the sea', pick_this_if = 'x', lead = 'x', start_stops = '{}' WHERE slug = 'slow-coast-healing';
      UPDATE trip_days SET title = 'x' WHERE trip_slug = 'slow-coast-healing' AND position = 1;
      UPDATE trips SET season_type = 'W' WHERE slug = 'rapids-peaks-mist';
      DELETE FROM season_types WHERE code = 'R';
      UPDATE trip_days SET place_text = 'Kitulgala to Kandy', title = 'x', effort = 'Moderate', add_ons = ARRAY['rafting'] WHERE trip_slug = 'surf-chill' AND position = 0;`);
    expect(await snap()).not.toBe(want);
    const file = readFileSync("src/db/migrations/0053_audit_fixes.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const s of readFileSync("src/db/migrations/0057_summer_routes.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0057: summer routes and seasons (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0058_new_wildlife_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0058: the summer wildlife trip (Dulan, 2026-12-15)
    for (const s of readFileSync("src/db/migrations/0059_teen_family_trip.sql", "utf8").split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s); // 0059: the summer trip for families with teens (Dulan, 2026-12-15)
    expect(await snap()).toBe(want);
  }, 120_000);
});
