import { it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, legOf, type Db } from "./load";
import { plannable, type KThing } from "./types";

let db: Db;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  db = d as unknown as Db;
}, 60_000);

// Kotiya 2.0 knowledge loader (plan 2026-12-17, task 3)
it("loads 24 stops with regions, legs in either order, things, and a stable version", async () => {
  const k = await loadKnowledge(db);
  const stops = Object.values(k.stops);
  expect(stops).toHaveLength(24);
  for (const s of stops) { expect(s.region).toBeTruthy(); expect(s.roles).toContain("stay"); expect(["beach", "hill", "other"]).toContain(s.kind); }
  expect(k.stops.ella.kind).toBe("hill");
  expect(Object.keys(k.stops.ella.months)).toHaveLength(12); // location_months: the approved Phase 2 data

  const kl = legOf(k, "kandy", "ella");
  expect(kl).toBeDefined();
  expect(kl).toEqual(legOf(k, "ella", "kandy"));
  expect(kl!.minutes).toBeGreaterThan(0);
  expect(legOf(k, "kandy", "nowhere")).toBeUndefined();

  expect(Object.keys(k.things).length).toBeGreaterThan(0);
  expect(k.version).toMatch(/^[0-9a-f]{12}$/);
  expect((await loadKnowledge(db)).version).toBe(k.version);
});

it("months come from location_months and change the version", async () => {
  const saved = await db.select().from(t.locationMonths).where(eq(t.locationMonths.placeId, "ella"));
  try {
    await db.delete(t.locationMonths).where(eq(t.locationMonths.placeId, "ella"));
    const before = await loadKnowledge(db);
    await db.insert(t.locationMonths).values({ placeId: "ella", month: 3, score: 80, closed: false });
    const k = await loadKnowledge(db);
    expect(k.stops.ella.months).toEqual({ 3: { score: 80, closed: false } });
    expect(k.version).not.toBe(before.version);
  } finally {
    await db.delete(t.locationMonths).where(eq(t.locationMonths.placeId, "ella"));
    if (saved.length) await db.insert(t.locationMonths).values(saved);
  }
});

it("marks live things: a hidden thing loads with live=false", async () => {
  const [first] = await db.select().from(t.experiences).limit(1);
  const base = { ...first, id: "zz-hidden-test", name: "Hidden test", status: "hidden" };
  await db.insert(t.experiences).values(base);
  const k = await loadKnowledge(db);
  expect(k.things["zz-hidden-test"].live).toBe(false);
  expect(k.things[first.id].live).toBe(first.status === "live");
  expect(Object.values(k.things).some((x) => x.live)).toBe(true);
});

it("thing month scores come from experience_months and change the version", async () => {
  const before = await loadKnowledge(db);
  const id = Object.keys(before.things)[0];
  await db.delete(t.experienceMonths).where(eq(t.experienceMonths.experienceId, id));
  const before2 = await loadKnowledge(db);
  expect(before2.things[id].monthScores).toEqual({});
  await db.insert(t.experienceMonths).values({ experienceId: id, month: 5, score: 40, closed: true });
  const k = await loadKnowledge(db);
  expect(k.things[id].monthScores).toEqual({ 5: { score: 40, closed: true } });
  expect(k.version).not.toBe(before2.version);
});

// Phase 3 task 1: catalogue layers, thing drives and extra thing fields
const thingOf = (over: Partial<KThing>): KThing => ({
  id: "x", name: "X", live: true, stop: null, minutes: null, timeText: null, months: null, effort: null, minAge: null, driveStop: null, driveMinutes: null, lat: null, lng: null,
  monthScores: {}, tags: {}, offer: "paid", facts: "checked", parent: null, needsBooking: false, pillar: null, drives: {}, popularity: 0, iconic: false, slot: null,
  slotFixed: false, slotAlt: null, kids: false, chip: null, openInstead: [], dayTrip: false, feelings: [], ...over,
});

it("stops and things carry their display names (Dulan 2026-12-19, answer 4)", async () => {
  const k = await loadKnowledge(db);
  expect(k.stops.hikkaduwa.name).toBe("Hikkaduwa");
  expect(k.stops.airport.name).toBe("Airport (Negombo)");
  expect(k.things.train.name).toBe("Ride the train through tea hills");
  for (const x of [...Object.values(k.stops), ...Object.values(k.things)]) expect(x.name.trim(), x.id).not.toBe("");
});

it("plannable: only live, checked, paid or discovery things", () => {
  expect(plannable(thingOf({}))).toBe(true);
  expect(plannable(thingOf({ offer: "discovery" }))).toBe(true);
  expect(plannable(thingOf({ facts: "draft" }))).toBe(false);
  expect(plannable(thingOf({ facts: "withheld" }))).toBe(false);
  expect(plannable(thingOf({ offer: "editorial" }))).toBe(false);
  expect(plannable(thingOf({ offer: "specialist" }))).toBe(false);
  expect(plannable(thingOf({ offer: "withheld" }))).toBe(false);
  expect(plannable(thingOf({ live: false }))).toBe(false);
});

it("catalogue layers load: removed products are editorial and not plannable, the 2 train rides need booking", async () => {
  const k = await loadKnowledge(db);
  for (const id of ["spice-garden-matale", "lotus-tower", "kandy-dance-show"]) {
    expect(k.things[id].offer, id).toBe("editorial");
    expect(plannable(k.things[id]), id).toBe(false);
  }
  expect(k.things.train.needsBooking).toBe(true);
  expect(k.things["coast-train-colombo-galle"].needsBooking).toBe(true);
  expect(Object.values(k.things).filter((x) => x.needsBooking).map((x) => x.id).sort()).toEqual(["coast-train-colombo-galle", "train"]);
  expect(plannable(k.things.train)).toBe(true);
  expect(Object.values(k.things).every((x) => x.facts === "checked")).toBe(true);
  // every live thing without a price is a discovery (none today: every live thing has a price)
  const rows = await db.select().from(t.experiences);
  for (const r of rows) if (r.status === "live" && r.fromPriceUsd == null) expect(k.things[r.id].offer, r.id).toBe("discovery");
});

it("thing drives load per stop and change the version", async () => {
  const k = await loadKnowledge(db);
  // coconut-tree-hill is 30 minutes from Ahangama (thing_drives, Phase 2)
  const [row] = await db.select().from(t.thingDrives).where(eq(t.thingDrives.thingId, "coconut-tree-hill"));
  expect(k.things["coconut-tree-hill"].drives[row.stopId]).toBe(row.minutes);
  expect(k.things["coconut-tree-hill"].drives.ahangama).toBe(30);
  const other = Object.keys(k.things).find((id) => !Object.keys(k.things[id].drives).length)!;
  await db.insert(t.thingDrives).values({ thingId: other, stopId: "mirissa", km: 10, minutes: 25 });
  try {
    const k2 = await loadKnowledge(db);
    expect(k2.things[other].drives).toEqual({ mirissa: 25 });
    expect(k2.version).not.toBe(k.version);
  } finally {
    await db.delete(t.thingDrives).where(eq(t.thingDrives.thingId, other));
  }
});

it("popularity, iconic, chip, open_instead, slot, kids, day trip and feelings match the experiences row", async () => {
  await db.update(t.experiences).set({ iconic: true }).where(eq(t.experiences.id, "train")); // no thing is iconic in the seed yet
  try {
    const k = await loadKnowledge(db);
    const rows = await db.select().from(t.experiences);
    const pick = (f: (r: (typeof rows)[number]) => boolean) => rows.find(f)!;
    const checks = [pick((r) => r.id === "train"), pick((r) => !!r.chip), pick((r) => r.openInstead.length > 0), pick((r) => !!r.slot && r.slotFixed), pick((r) => r.goodWithKids), pick((r) => r.isDayTrip), pick((r) => r.feelings.length > 1), pick((r) => r.popularity > 0)];
    expect(checks.every(Boolean)).toBe(true);
    for (const r of checks) {
      const x = k.things[r.id];
      expect(x.popularity).toBe(r.popularity);
      expect(x.iconic).toBe(r.iconic);
      expect(x.chip).toBe(r.chip ?? null);
      expect(x.openInstead).toEqual(r.openInstead);
      expect(x.slot).toBe(r.slot ?? null);
      expect(x.slotFixed).toBe(r.slotFixed);
      expect(x.kids).toBe(r.goodWithKids);
      expect(x.dayTrip).toBe(r.isDayTrip);
      expect(x.feelings).toEqual([...r.feelings].sort());
      expect(x.parent).toBeNull();
      expect(x.pillar).toBeNull();
    }
    expect(k.things.train.iconic).toBe(true);
    expect(k.things.train.popularity).toBe(45);
  } finally {
    await db.update(t.experiences).set({ iconic: false }).where(eq(t.experiences.id, "train"));
  }
});

it("leg_stops rows show in legStops and change the version", async () => {
  const k = await loadKnowledge(db);
  expect(k.legStops).toEqual([]);
  const row = { a: "kandy", b: "ella", thingId: "train", band: "quick", extraMinutes: 20, source: "test", checkedOn: "2026-12-18" };
  await db.insert(t.legStops).values(row);
  try {
    const k2 = await loadKnowledge(db);
    expect(k2.legStops).toEqual([{ a: "kandy", b: "ella", thing: "train", band: "quick", extra: 20 }]);
    expect(k2.version).not.toBe(k.version);
  } finally {
    await db.delete(t.legStops);
  }
});

it("the new columns refuse values outside their lists", async () => {
  const [first] = await db.select().from(t.experiences).limit(1);
  const bad = (over: object) => db.insert(t.experiences).values({ ...first, id: "zz-bad", name: "Bad", ...over });
  await expect(bad({ offer: "x" })).rejects.toThrow();
  await expect(bad({ factStatus: "x" })).rejects.toThrow();
  await expect(bad({ pillar: "x" })).rejects.toThrow();
  await expect(db.insert(t.legStops).values({ a: "a", b: "b", thingId: "t", band: "far", extraMinutes: 1 })).rejects.toThrow();
});
