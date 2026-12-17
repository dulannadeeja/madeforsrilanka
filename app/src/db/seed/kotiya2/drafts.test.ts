// Shape checks for the Phase 2 drafts (research/kotiya-2/phase2/), until Task 6 copies them next to this file.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve(__dirname, "../../../../../research/kotiya-2/phase2");
type Stop = { region: string; minNights: number; idealNights: number; maxNights: number; lat: number; lng: number; kind: string; coast: string | null; roles: string[]; maxStrict: boolean; isSample: boolean; sources: string[]; cluster: string | null };
type Cluster = { region: string; stops: string[] };
type Trip = { fromStop: string; lat: number; lng: number; minutes: number; isSample: boolean; sources: string[] };
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));

const REGIONS = ["gateway", "culture", "hills", "wildlife", "rainforest", "south-coast", "east-coast", "north-west"];
const ROLES = ["stay", "gateway", "day-trip-base", "safari-base"];

describe("stops draft is complete", () => {
  const stops = read("stops.json") as Record<string, Stop>;
  const clusters = read("clusters.json") as Record<string, Cluster>;
  it("has 24 stops", () => expect(Object.keys(stops)).toHaveLength(24));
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
