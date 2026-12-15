import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "./mockup-data.json";
import NEW from "./things-new.json";
import ROADS from "./roads.json";

/** Measured roads and side trips (OpenStreetMap, decisions.md 2026-12-06): one list for the seed, the live-database migration and the mockup. */
const pair = (k: string) => k.split("|").sort().join("|");
const legs = data.LEGS as unknown as Record<string, [number, number]>;
const things = Object.entries(ROADS.things).filter(([k]) => k !== "_") as unknown as [string, [string, number, number]][];

describe("measured roads", () => {
  it("every pair of stops has a road with a source; times are whole 10 minutes", () => {
    const stops = Object.keys({ ...data.PLL, ...data.PLLX });
    for (const a of stops) for (const b of stops) if (a < b) expect(ROADS.legs, a + "|" + b).toHaveProperty(pair(a + "|" + b));
    for (const v of Object.values(ROADS.legs)) expect(["map", "research"]).toContain(v);
    for (const [k, [km, min]] of Object.entries(legs)) {
      expect(ROADS.legs, k).toHaveProperty(pair(k));
      expect(km > 0 && min % 10 === 0, k).toBe(true);
    }
  });
  it("both directions of a road agree", () => {
    for (const [k, v] of Object.entries(legs)) { const [a, b] = k.split("|"); if (legs[b + "|" + a]) expect(legs[b + "|" + a], k).toEqual(v); }
  });
  it("each side trip is a real thing to do from a real stop", () => {
    const ids = new Set([...(data.EXP as { id: string }[]).map((x) => x.id), ...NEW.experiences.map((x) => x.id)]);
    for (const [id, [stop, km, min]] of things) {
      expect(ids.has(id), id).toBe(true);
      expect({ ...data.PLL, ...data.PLLX }, id).toHaveProperty(stop);
      expect(km >= 0 && min >= 0 && min % 10 === 0, id).toBe(true);
    }
  });
  it("the migration fills the live database with the same roads and side trips", () => {
    const sql = readFileSync(new URL("../migrations/0029_road_sources.sql", import.meta.url), "utf8");
    // Bentota, Tangalle and Sinharaja, and the side trips that moved when Elpitiya went, come with migration 0044 (Dulan, 2026-12-12; no-elpitiya-migration.test.ts).
    const M12 = JSON.parse(readFileSync(new URL("../../../../research/roads/measured-2026-12-12.json", import.meta.url), "utf8")) as { stops: Record<string, unknown>; things: Record<string, unknown> };
    for (const [k, from] of Object.entries(ROADS.legs)) {
      if (k in M12.stops) continue;
      const [a, b] = k.split("|"), v = legs[k] ?? legs[b + "|" + a];
      expect(sql).toContain(`VALUES ('${a}','${b}',${v[0]},${v[1]},'${from}','${ROADS.measured}')`);
    }
    for (const [id, [stop, km, min]] of things)
      if (!(id in M12.things)) expect(sql).toContain(`SET "km_from_stay" = ${km}, "km_checked_at" = '${ROADS.measured}', "drive_stop" = '${stop}', "drive_minutes" = ${min} WHERE "id" = '${id}'`);
  });
});
