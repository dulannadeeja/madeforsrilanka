import { it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, legOf, type Db } from "./load";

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
