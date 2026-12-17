// Roads, thing drives and sample hotels for the 7 new stops (Phase 2 Task 5; decisions.md 2026-12-17 point 2).
// Task 6 loads these files; Kotiya 1 does not read them.
import { describe, expect, it } from "vitest";
import ROADS from "./roads-new.json";
import DRIVES from "./thing-drives-new.json";
import HOTELS from "./hotels-new.json";
import data from "../mockup-data.json";

const NEW = ["ahangama", "hiriketiya", "pasikudah", "kalpitiya", "haputale", "kitulgala", "wilpattu"];
const OLD = Object.keys({ ...data.PLL, ...data.PLLX });
const ALL = new Set([...OLD, ...NEW]);
const legs = ROADS.legs as Record<string, { km: number; minutes: number; source: string; measured: string }>;

/** Low end of the estimated time in research/kotiya-2/stops-research-2026-12-16.md (minutes). */
const FLOOR: Record<string, number> = {
  "ahangama|galle": 25, "ahangama|mirissa": 30, "hiriketiya|tangalle": 30, "hiriketiya|mirissa": 50,
  "ella|haputale": 60, "haputale|nuwara": 150, "pasikudah|trinco": 210, "pasikudah|polonnaruwa": 150,
  "airport|kalpitiya": 180, "anuradhapura|kalpitiya": 180, "airport|kitulgala": 150, "kandy|kitulgala": 180,
  "kitulgala|nuwara": 180, "anuradhapura|wilpattu": 60, "airport|wilpattu": 180,
};

describe("roads for the 7 new stops", () => {
  it("every key is a sorted pair of two known stops, with a source and a date", () => {
    for (const [k, v] of Object.entries(legs)) {
      const [a, b] = k.split("|");
      expect([a, b].sort().join("|"), k).toBe(k);
      expect(ALL.has(a) && ALL.has(b), k).toBe(true);
      expect(NEW.includes(a) || NEW.includes(b), k).toBe(true);
      expect(["map", "research"]).toContain(v.source);
      expect(v.measured).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(v.km).toBeGreaterThan(0);
    }
  });
  it("each new stop has at least 2 legs", () => {
    for (const s of NEW) expect(Object.keys(legs).filter((k) => k.split("|").includes(s)).length, s).toBeGreaterThanOrEqual(2);
  });
  it("minutes are whole 10 minutes and at least the researched time (every researched pair is present)", () => {
    for (const [k, v] of Object.entries(legs)) {
      expect(v.minutes % 10, k).toBe(0);
      if (FLOOR[k]) expect(v.minutes, k).toBeGreaterThanOrEqual(FLOOR[k]);
    }
    for (const k of Object.keys(FLOOR)) expect(legs, k).toHaveProperty(k);
  });
  it("thing drives: only new stops, every drive is a positive 10-minute step of at most 90", () => {
    expect(Object.keys(DRIVES).sort()).toEqual([...NEW].sort());
    for (const [s, m] of Object.entries(DRIVES as Record<string, Record<string, number>>)) {
      expect(Object.keys(m).length, s).toBeGreaterThan(0);
      for (const [t, min] of Object.entries(m)) { expect(min % 10 === 0 && min >= 0 && min <= 90, s + " " + t).toBe(true); }
    }
  });
  it("the Wilpattu safari starts at the park gate, so it is a short drive from Wilpattu", () => {
    expect((DRIVES as Record<string, Record<string, number>>).wilpattu["wilpattu-leopard-safari"]).toBeLessThanOrEqual(30);
  });
  it("3 sample hotels per new stop: Simple, Boutique, Luxury", () => {
    const h = HOTELS as Record<string, { level: string; name: string; isSample: boolean }[]>;
    expect(Object.keys(h).sort()).toEqual([...NEW].sort());
    for (const s of NEW) {
      expect(h[s].map((x) => x.level), s).toEqual(["Simple", "Boutique", "Luxury"]);
      for (const x of h[s]) { expect(x.name).toMatch(/^Sample (Simple|Boutique|Luxury) stay, /); expect(x.isSample).toBe(true); }
    }
  });
});
