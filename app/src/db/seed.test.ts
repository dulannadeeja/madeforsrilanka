import { describe, expect, it, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import * as t from "./schema";
import { seed } from "./seed/seed";
import { COST_SETTINGS, VEHICLE_COSTS } from "./price-keys";

const db = drizzle(new PGlite(), { schema: t });

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
  await seed(db); // running twice must be safe
}, 60_000);

describe("database + sample data", () => {
  it("has the 31 listed trips, 6 hidden ones and the right names", async () => { // 24 with Misty Hills & Sea Breeze (decisions.md 2026-12-11), 26 with Culture & Temples and Little Trackers (2026-12-12), 29 with the three new trips (Dulan, 2026-12-13), 30 with Giants at the Water, 31 with Big Kids' Island (Dulan, 2026-12-15)
    const all = await db.select().from(t.trips);
    expect(all.filter((x) => !x.isHidden).length).toBe(31);
    expect(all.find((x) => x.slug === "little-trackers")).toMatchObject({ name: "Little Trackers", nights: 10, seasonType: "O", whoFor: ["families"], isHidden: false });
    expect(all.filter((x) => x.isHidden).length).toBe(6);
    expect(all.find((x) => x.slug === "culture-temples")).toMatchObject({ name: "Culture & Temples", nights: 5, isHidden: false, redirectTo: null });
    const fl = all.find((x) => x.slug === "the-classic")!;
    expect(fl.name).toBe("First Love");
    expect(fl.nights).toBe(7);
    expect(all.find((x) => x.slug === "island-to-island")!.isHidden).toBe(true); // no Maldives packages
  });

  it("has day plans for every listed trip, and both routes for the two-route trip", async () => {
    const days = await db.select().from(t.tripDays);
    const trips = await db.select().from(t.trips).where(eq(t.trips.isHidden, false));
    for (const tr of trips) expect(days.some((d) => d.tripSlug === tr.slug), tr.slug).toBe(true);
    const surf = await db.select().from(t.tripRoutes).where(eq(t.tripRoutes.tripSlug, "surf-chill"));
    expect(surf.map((r) => r.variant).sort()).toEqual(["s", "w"]);
  });

  it("has 22 place pages (12 stops + 10 sights) and towns for the own-hotel check", async () => {
    const pl = await db.select().from(t.places);
    const pages = pl.filter((p) => p.isPage);
    expect(pages.length).toBe(22);
    expect(pages.filter((p) => !p.parentId).length).toBe(12);
    expect(pl.find((p) => p.id === "nine-arches")!.parentId).toBe("ella");
    expect(pl.find((p) => p.id === "tangalle")?.lat).toBeTypeOf("number");
  });

  it("has 3 hotel levels per stop, 107 things to do (18 + 84 from research + Seetha Amman, 2026-12-12 + Mulkirigala and the Ella jeep day + the hidden Polhena day trip, 2026-12-17, no Elpitiya; + the hotel Ayurveda treatment, 2026-12-30), prices and vehicles; prices are real (owner, 2026-12-02), hotels stay samples", async () => {
    const h = await db.select().from(t.hotels);
    expect(h.filter((x) => x.placeId === "kandy").map((x) => x.level).sort()).toEqual(["Boutique", "Luxury", "Simple"]);
    expect((await db.select().from(t.experiences)).length).toBe(107);
    const ps = await db.select().from(t.priceSettings);
    expect(ps.find((p) => p.key === "driver.stay_per_night")!.valueUsd).toBe(25);
    const cost = new Set(COST_SETTINGS.map((c) => c.key)); // cost model numbers are samples until the owner sends real ones (decisions.md 2026-12-04)
    expect(ps.filter((p) => !cost.has(p.key) && p.key !== "hotel.peak_percent").every((p) => !p.isSample)).toBe(true);
    expect(ps.find((p) => p.key === "hotel.peak_percent")!.isSample).toBe(true); // Christmas–New Year %, a sample until Dulan gives it (decisions.md 2026-12-11)
    expect(ps.filter((p) => cost.has(p.key)).map((p) => p.key).sort()).toEqual([...cost].sort());
    expect(ps.filter((p) => cost.has(p.key)).every((p) => p.isSample)).toBe(true);
    expect(ps.find((p) => p.key === "pricing.cost_model")!.valueUsd).toBe(0); // off until then
    expect(h.every((x) => x.isSample)).toBe(true);
    const v = await db.select().from(t.vehicles);
    expect(v.map((x) => x.id).sort()).toEqual(["car", "large", "van", "x4"]);
    expect(v.every((x) => !x.isSample)).toBe(true);
    expect(Object.fromEntries(v.map((x) => [x.id, { dayUsd: x.costDayUsd, perKmUsd: x.costPerKmUsd }]))).toEqual(VEHICLE_COSTS);
    expect(v.every((x) => !/prius|kdh|ranger|raptor/i.test(x.name))).toBe(true); // never name car models
  });

  it("has road legs with pass-by towns and tolls", async () => {
    const legs = await db.select().from(t.roadLegs);
    const ag = legs.find((l) => l.a === "airport" && l.b === "galle");
    expect(ag?.tollUsd).toBe(8);
    expect(legs.find((l) => l.a === "airport" && l.b === "sigiriya")?.passBy).toBe("Kurunegala, Dambulla");
    expect(legs.find((l) => l.a === "mirissa" && l.b === "yala")).toMatchObject({ km: 139, minutes: 190, source: "map" }); // one length per road, measured (decisions.md 2026-12-06)
  });

  it("trip days carry the researched add-ons, each with an 'On your trip' price (Dulan, 2026-12-05)", async () => {
    const days = await db.select().from(t.tripDays).where(eq(t.tripDays.tripSlug, "summer-island"));
    const trinco = days.find((d) => d.placeText === "Trincomalee")!;
    expect(trinco.addOns).toEqual(expect.arrayContaining(["trinco-whales", "pigeon-island-snorkel"]));
    const opts = await db.select().from(t.experienceOptions).where(eq(t.experienceOptions.experienceId, "ella-rock"));
    expect(opts.map((o) => [o.onTrip, o.priceFor2Usd])).toEqual([[false, 120], [true, 0]]);
  });
});
