// Shape checks for the Phase 2 drafts (research/kotiya-2/phase2/), until Task 6 copies them next to this file.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "../../schema";
import { seed } from "../seed";

const dir = path.resolve(__dirname, "../../../../../research/kotiya-2/phase2");
type Stop = { region: string; minNights: number; idealNights: number; maxNights: number; lat: number; lng: number; kind: string; coast: string | null; roles: string[]; maxStrict: boolean; isSample: boolean; sources: string[]; cluster: string | null };
type Cluster = { region: string; stops: string[] };
type Trip = { fromStop: string; lat: number; lng: number; minutes: number; isSample: boolean; sources: string[] };
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));

const REGIONS = ["gateway", "culture", "hills", "wildlife", "rainforest", "south-coast", "east-coast", "north-west"];
const STOP_IDS = ["ahangama", "airport", "anuradhapura", "arugam", "bentota", "ella", "galle", "haputale", "hikkaduwa", "hiriketiya", "kalpitiya", "kandy", "kitulgala", "mirissa", "nuwara", "pasikudah", "polonnaruwa", "sigiriya", "sinharaja", "tangalle", "trinco", "udawalawe", "wilpattu", "yala"];
const ROLES = ["stay", "gateway", "day-trip-base", "safari-base"];

describe("stops draft is complete", () => {
  const stops = read("stops.json") as Record<string, Stop>;
  const clusters = read("clusters.json") as Record<string, Cluster>;
  it("has 24 stops", () => expect(Object.keys(stops)).toHaveLength(24));
  it("has exactly the 24 launch stops", () => expect(Object.keys(stops).sort()).toEqual(STOP_IDS));
  for (const [id, s] of Object.entries(stops)) {
    it(`${id} is well formed`, () => {
      expect(REGIONS).toContain(s.region);
      expect(s.minNights).toBeLessThanOrEqual(s.idealNights);
      expect(s.idealNights).toBeLessThanOrEqual(s.maxNights);
      expect(s.minNights).toBeGreaterThanOrEqual(0);
      expect(s.lat).toBeGreaterThanOrEqual(5.9);
      expect(s.lat).toBeLessThanOrEqual(9.9);
      expect(s.lng).toBeGreaterThanOrEqual(79.5);
      expect(s.lng).toBeLessThanOrEqual(81.9);
      if (s.kind === "beach") expect(["east", "south-west"]).toContain(s.coast);
      else expect(s.coast).toBeNull();
      expect(["beach", "hill", "other"]).toContain(s.kind);
      expect(s.roles).toContain("stay");
      for (const r of s.roles) expect(ROLES).toContain(r);
      expect(typeof s.maxStrict).toBe("boolean");
      expect(s.isSample).toBe(true);
      expect(s.sources.length).toBeGreaterThan(0);
      expect(s.cluster === null || typeof s.cluster === "string").toBe(true);
    });
  }
  it("clusters are valid", () => {
    const seen = new Set<string>();
    for (const [cid, c] of Object.entries(clusters)) {
      expect(c.stops.length).toBeGreaterThanOrEqual(2);
      for (const sid of c.stops) {
        expect(stops[sid], `${cid}: ${sid}`).toBeDefined();
        expect(stops[sid].cluster).toBe(cid);
        expect(stops[sid].region).toBe(c.region);
        expect(seen.has(sid)).toBe(false);
        seen.add(sid);
      }
    }
    for (const s of Object.values(stops)) if (s.cluster) expect(clusters[s.cluster]).toBeDefined();
  });
});

describe("day trips draft is well formed", () => {
  const trips = read("day-trips.json") as Trip[];
  it("has entries from mirissa", () => {
    expect(trips.length).toBeGreaterThan(0);
    for (const t of trips) {
      expect(t.fromStop).toBe("mirissa");
      expect(t.lat).toBeGreaterThanOrEqual(5.9);
      expect(t.lat).toBeLessThanOrEqual(9.9);
      expect(t.lng).toBeGreaterThanOrEqual(79.5);
      expect(t.lng).toBeLessThanOrEqual(81.9);
      expect(t.minutes).toBeGreaterThan(0);
      expect(t.isSample).toBe(true);
      expect(t.sources.length).toBeGreaterThan(0);
    }
  });
});

type Month = { month: number; score: number; closed: boolean; note: string };
const rowsOk = (id: string, rows: Month[]) => {
  expect(Array.isArray(rows), id).toBe(true);
  expect(rows, id).toHaveLength(12);
  expect(rows.map((r) => r.month).sort((a, b) => a - b), id).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  for (const r of rows) {
    expect(Number.isInteger(r.score), `${id} ${r.month}`).toBe(true);
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(typeof r.closed).toBe("boolean");
    expect(typeof r.note).toBe("string");
    expect(r.note.length).toBeGreaterThan(0);
    expect(r.note.length, `${id} ${r.month} note`).toBeLessThanOrEqual(100);
    expect(r.note).not.toMatch(/best|review|rating|No\.?1/i);
  }
};
const DRY: Record<string, number[]> = { east: [4, 5, 6, 7, 8], "south-west": [11, 0, 1, 2] };
const MONSOON: Record<string, number[]> = { east: [10, 11, 0], "south-west": [4, 5, 6, 7] };

describe("location months draft", () => {
  const stops = read("stops.json") as Record<string, Stop>;
  const lm = read("location-months.json") as Record<string, Month[]>;
  it("has the 24 stops, no others", () => expect(Object.keys(lm).sort()).toEqual(STOP_IDS));
  for (const [id, s] of Object.entries(stops)) {
    it(`${id}: 12 months, scores 0-100, short notes`, () => rowsOk(id, lm[id]));
    if (s.kind === "beach" && s.coast) {
      it(`${id} (${s.coast} coast): dry months score 70+, monsoon months 40 or less`, () => {
        for (const m of DRY[s.coast!]) expect(lm[id][m].score, `${id} dry month ${m}`).toBeGreaterThanOrEqual(70);
        for (const m of MONSOON[s.coast!]) expect(lm[id][m].score, `${id} monsoon month ${m}`).toBeLessThanOrEqual(40);
      });
    }
    it(`${id}: not closed all year`, () => expect(lm[id].filter((r) => r.closed).length).toBeLessThan(12));
  }
});

describe("experience months draft agrees with the seeded experiences.months", () => {
  const em = read("experience-months.json") as Record<string, Month[]>;
  let db: Record<string, { months: number[] | null; status: string }> = {};
  it("reads the seed", async () => {
    const pg = new PGlite(), d = drizzle(pg, { schema: t });
    await migrate(d, { migrationsFolder: "src/db/migrations" });
    await seed(d);
    const r = await pg.query<{ id: string; months: number[] | null; status: string }>(`SELECT id, months, status FROM experiences`);
    db = Object.fromEntries(r.rows.map((x) => [x.id, x]));
    expect(Object.keys(db).length).toBeGreaterThan(100);
  }, 120_000);
  it("has things, all real ids, all 12 months", () => {
    const ids = Object.keys(em);
    expect(ids.length).toBeGreaterThan(20);
    for (const id of ids) {
      expect(db[id], `${id} is not an experience`).toBeDefined();
      expect(db[id].status, id).toBe("live");
      rowsOk(id, em[id]);
    }
  });
  it("every thing with a seeded season is drafted, and closed is exactly the months outside it", () => {
    for (const [id, x] of Object.entries(db)) if (x.months && x.status === "live") expect(em[id], `${id} has months but no draft`).toBeDefined();
    for (const [id, rows] of Object.entries(em)) {
      const months = db[id].months;
      for (const r of rows) expect(r.closed, `${id} month ${r.month}`).toBe(months ? !months.includes(r.month) : false);
    }
  });
});

describe("events draft", () => {
  const ev = read("events.json") as Record<string, { name: string; place: string | null; months: number[]; verified: boolean; source: string }>;
  const stops = read("stops.json") as Record<string, Stop>;
  it("has the four events, unverified, each with a source", () => {
    expect(Object.keys(ev).sort()).toEqual(["christmas", "esala-perahera", "poson", "vesak"]);
    for (const [id, e] of Object.entries(ev)) {
      expect(e.name.length, id).toBeGreaterThan(0);
      expect(e.verified, id).toBe(false);
      expect(e.source === "estimate" || /^https?:\/\//.test(e.source), id).toBe(true);
      expect(e.months.length).toBeGreaterThan(0);
      for (const m of e.months) expect(m >= 0 && m <= 11 && Number.isInteger(m), id).toBe(true);
      expect(e.place === null || stops[e.place] !== undefined, `${id} place`).toBe(true);
    }
  });
});
