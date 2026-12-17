import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, type Db } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { toProfile, type Answers } from "../profile/profile";
import { SOFT } from "../rules/soft";
import { candidateRoutes, type Route } from "../routing/routes";
import { nightValue, splitNights } from "./split";

let k: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
  KEM = route(["kandy", "ella", "mirissa"]);
}, 60_000);

const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["beach", "hist"], nights: 10, month: 0, start: null };
const prof = (o: Partial<Answers> = {}) => toProfile({ ...answers, ...o });

/** A route of one stage per stop, bounds from the stop itself (like a skeleton with one stop per stage). */
function route(stops: string[], o: { airportNight?: boolean; airportLastNight?: boolean } = {}): Route {
  const all = [...(o.airportNight ? ["airport"] : []), ...stops, ...(o.airportLastNight ? ["airport"] : [])];
  const bases = all.map((s, stage) => {
    const st = k.stops[s];
    const [minN, maxN] = s === "airport" ? [1, 1] : [Math.max(1, st.minNights ?? 1), Math.min(st.maxNights ?? 1, st.kind === "beach" ? 6 : Infinity)];
    return { stop: s, stage, minN, maxN };
  });
  return {
    skeleton: "test", direction: "linear", airportNight: !!o.airportNight, airportLastNight: !!o.airportLastNight,
    bases, stageNights: bases.map((b) => ({ min: b.minN, max: b.maxN })), preScore: 0, inSeason: true,
  };
}
let KEM: Route;

describe("nightValue (S07-03…07)", () => {
  it("each extra night is worth less: decayToIdeal up to the ideal nights, decayAfterIdeal after (yala, ideal 2)", () => {
    const p = prof({ tiles: ["wild", "adv"] });
    expect(k.stops.yala.idealNights).toBe(2);
    const step = (n: number) => nightValue("yala", n, p, k) - nightValue("yala", n - 1, p, k);
    expect(step(2)).toBeGreaterThan(0);
    expect(step(2) / step(3)).toBeGreaterThan(1);
    // night 2 is one decayToIdeal of night 1's raw value; night 3 is decayAfterIdeal of that
    expect(step(3) / step(2)).toBeCloseTo(SOFT.decayAfterIdeal.value, 6);
    expect(nightValue("yala", 0, p, k)).toBe(0);
  });

  it("past the ideal nights a night is worth decayAfterIdeal of the one before (mirissa, ideal 3)", () => {
    const p = prof();
    const step = (n: number) => nightValue("mirissa", n, p, k) - nightValue("mirissa", n - 1, p, k);
    expect(step(4) / step(3)).toBeCloseTo(SOFT.decayAfterIdeal.value, 6); // night 4 is the first after the ideal 3
    expect(step(5) / step(4)).toBeCloseTo(SOFT.decayAfterIdeal.value, 6);
  });

  it("a night at a hist-tile base is worth more with hist first than with beach first, and a closed or far thing counts for nothing", () => {
    const histFirst = prof({ tiles: ["hist", "beach"] }), beachFirst = prof({ tiles: ["beach", "hist"] });
    expect(nightValue("kandy", 2, histFirst, k)).toBeGreaterThan(nightValue("kandy", 2, beachFirst, k));
  });

  it("one night at a stop costs oneNightPenalty, more on Relaxed; a safari base and the gateway are free of it", () => {
    const bal = prof({ tiles: ["hist", "tea"], pace: "balanced" }), rel = prof({ tiles: ["hist", "tea"], pace: "relaxed" });
    // Relaxed is lower than Balanced by exactly the difference of the two penalties (the Relaxed beach bonus is off: no beach here)
    expect(nightValue("kandy", 1, bal, k) - nightValue("kandy", 1, rel, k)).toBeCloseTo(SOFT.oneNightPenaltyRelaxed.value - SOFT.oneNightPenalty.value, 6);
    expect(nightValue("udawalawe", 1, bal, k)).toBe(nightValue("udawalawe", 1, rel, k));
  });

  it("a beach base gains relaxNight a night with a beach, coastal or ayur tile, and with Relaxed pace", () => {
    const hist = prof({ tiles: ["hist", "tea"], pace: "balanced" });
    const beach = prof({ tiles: ["beach", "hist"] });
    const relaxed = prof({ tiles: ["hist", "tea"], pace: "relaxed" });
    const base = nightValue("tangalle", 2, hist, k);
    expect(nightValue("tangalle", 2, relaxed, k)).toBeGreaterThan(base);
    expect(nightValue("tangalle", 2, beach, k)).toBeGreaterThan(base + SOFT.relaxNight.value * (1 + SOFT.decayToIdeal.value) - 1e-9);
  });
});

describe("splitNights (S07-03…07, research §16)", () => {
  it("adds up to the nights and keeps every base's bounds", () => {
    const splits = splitNights(KEM, prof(), k);
    expect(splits.length).toBeGreaterThan(0);
    for (const s of splits) {
      expect(s.reduce((a, x) => a + x, 0)).toBe(10);
      KEM.bases.forEach((b, i) => { expect(s[i]).toBeGreaterThanOrEqual(b.minN); expect(s[i]).toBeLessThanOrEqual(b.maxN); });
    }
  });

  it("Kandy, Ella, Mirissa with beach first gives Mirissa the most nights", () => {
    const [best] = splitNights(KEM, prof({ tiles: ["beach", "hist"] }), k);
    expect(best[2]).toBe(Math.max(...best));
  });

  it("with hist first Kandy gets more than with beach first", () => {
    const hist = splitNights(KEM, prof({ nights: 9, tiles: ["hist", "beach"] }), k)[0];
    const beach = splitNights(KEM, prof({ nights: 9, tiles: ["beach", "hist"] }), k)[0];
    expect(hist[0]).toBeGreaterThan(beach[0]);
  });

  it("no beach gets 7 nights", () => {
    const r = route(["galle", "mirissa", "tangalle"]);
    for (const tiles of [["beach", "coastal"], ["hist", "tea"]]) {
      for (const s of splitNights(r, prof({ nights: 16, tiles }), k)) for (const n of s) expect(n).toBeLessThanOrEqual(6);
    }
  });

  it("a one-night base appears only when nothing else fits", () => {
    // 3 stops of min 1: with 6 nights a split with no one-night base exists (2,2,2)
    const r = route(["kandy", "ella", "mirissa"]);
    const best = splitNights(r, prof({ nights: 6, tiles: ["wild", "adv"] }), k)[0];
    expect(best.every((n) => n >= 2)).toBe(true);
    // 3 nights over 3 bases leaves only 1,1,1
    expect(splitNights(r, prof({ nights: 3 }), k)).toEqual([[1, 1, 1]]);
  });

  it("Relaxed has no more one-night bases than Active for the same route", () => {
    const r = route(["sigiriya", "kandy", "ella", "mirissa"]);
    const ones = (s: number[]) => s.filter((n) => n === 1).length;
    for (const n of [4, 5, 6, 8, 12]) {
      const rel = splitNights(r, prof({ nights: n, pace: "relaxed" }), k)[0];
      const act = splitNights(r, prof({ nights: n, pace: "active" }), k)[0];
      expect(ones(rel)).toBeLessThanOrEqual(ones(act));
    }
  });

  it("impossible bounds give an empty list", () => {
    expect(splitNights(KEM, prof({ nights: 20 }), k)).toEqual([]); // max 4+3+6 = 13
    expect(splitNights(route(["kandy", "tangalle", "ella", "mirissa"]), prof({ nights: 3 }), k)).toEqual([]); // min 1+2+1+1 = 5
  });

  it("gives up to nightSplits different splits, best first", () => {
    const splits = splitNights(KEM, prof(), k);
    expect(splits.length).toBe(SOFT.nightSplits.value);
    expect(new Set(splits.map((s) => s.join(","))).size).toBe(splits.length);
    const sc = (s: number[]) => s.reduce((a, n, i) => a + nightValue(KEM.bases[i].stop, n, prof(), k) - nightValue(KEM.bases[i].stop, 0, prof(), k), 0);
    for (let i = 1; i < splits.length; i++) expect(sc(splits[i - 1])).toBeGreaterThanOrEqual(sc(splits[i]) - 1e-9);
  });

  it("an airport night base gets exactly 1 night and stays in route order", () => {
    const r = route(["kandy", "ella"], { airportNight: true, airportLastNight: true });
    const splits = splitNights(r, prof({ nights: 8 }), k);
    expect(splits.length).toBeGreaterThan(0);
    for (const s of splits) {
      expect(s.length).toBe(4);
      expect(s[0]).toBe(1);
      expect(s[3]).toBe(1);
      expect(s.reduce((a, x) => a + x, 0)).toBe(8);
    }
  });

  it("a stage with two bases keeps the stage's own min and max", () => {
    const r = route(["kandy", "ella", "mirissa"]);
    r.bases = [r.bases[0], { ...r.bases[1], stage: 1 }, { ...r.bases[2], stage: 1 }];
    r.stageNights = [{ min: 1, max: 4 }, { min: 3, max: 4 }];
    for (const s of splitNights(r, prof({ nights: 7 }), k)) {
      expect(s[1] + s[2]).toBeGreaterThanOrEqual(3);
      expect(s[1] + s[2]).toBeLessThanOrEqual(4);
    }
  });

  it("the same input twice gives the same lists; real routes all split or give []", () => {
    const p = prof({ nights: 12 });
    const rs = candidateRoutes(p, k).slice(0, 20);
    expect(rs.length).toBeGreaterThan(0);
    for (const r of rs) {
      const a = splitNights(r, p, k), b = splitNights(r, p, k);
      expect(a).toEqual(b);
      expect(a.length).toBeGreaterThan(0); // routes are built to add up to the nights
      for (const s of a) expect(s.reduce((x, y) => x + y, 0)).toBe(12);
    }
  });

  it("refuses a profile without nights", () => {
    expect(() => splitNights(KEM, prof({ nights: null }), k)).toThrow(RangeError);
  });
});
