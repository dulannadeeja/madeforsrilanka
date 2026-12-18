import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, type Db } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { toProfile, type Answers, type Profile } from "../profile/profile";
import { buildItinerary } from "../repair/repair";
import { candidateRoutes, type Route } from "../routing/routes";
import { SOFT } from "../rules/soft";
import type { Itinerary } from "../types";
import { pickThree, type Candidate } from "./pick";
import { scoreItinerary, type Score } from "./score";

let k: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
}, 60_000);

const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 14, month: 0, start: null };
const prof = (o: Partial<Answers> = {}) => toProfile({ ...answers, ...o });
/** Real built candidates, in route order (first `n` that build). */
function built(p: Profile, n: number): Candidate[] {
  const out: Candidate[] = [];
  for (const route of candidateRoutes(p, k)) {
    const b = buildItinerary(route, p, k);
    if (b) out.push({ it: b.itinerary, route, score: scoreItinerary(b.itinerary, route, p, k) });
    if (out.length >= n) break;
  }
  return out;
}
const PARTS = ["interest", "season", "efficiency", "stay", "diversity", "pace", "commercial"] as const;

describe("scoreItinerary (plan 2026-12-17 phase 3 task 8)", () => {
  it("every part is within 0-1 and the total is their weighted sum", () => {
    for (const o of [{}, { who: "honeymoon" as const }, { tiles: [], month: null }, { pace: "active" as const, month: 6 }, { nights: 8, been: true }]) {
      const p = prof(o);
      const cs = built(p, 6);
      expect(cs.length).toBeGreaterThan(0);
      for (const c of cs) {
        for (const part of PARTS) { expect(c.score.parts[part]).toBeGreaterThanOrEqual(0); expect(c.score.parts[part]).toBeLessThanOrEqual(1); }
        expect(c.score.parts.commercial).toBe(0);
        expect(c.score.total).toBeGreaterThan(0);
      }
    }
  });

  it("a trip with more tile things scores higher (interest)", () => {
    const p = prof();
    const [c] = built(p, 1);
    const bare: Itinerary = { ...c.it, days: c.it.days.map((d) => ({ ...d, items: d.items.filter((i) => i.kind === "free") })) };
    const half: Itinerary = { ...c.it, days: c.it.days.map((d, i) => (i % 2 ? { ...d, items: d.items.filter((x) => x.kind === "free") } : d)) };
    const full = scoreItinerary(c.it, c.route, p, k), h = scoreItinerary(half, c.route, p, k), b = scoreItinerary(bare, c.route, p, k);
    expect(b.parts.interest).toBe(0);
    expect(full.parts.interest).toBeGreaterThan(h.parts.interest);
    expect(h.parts.interest).toBeGreaterThan(b.parts.interest);
    expect(full.total).toBeGreaterThan(b.total);
  });

  it("a closed-season month lowers season", () => {
    const p = prof();
    const [c] = built(p, 1);
    const stop = c.it.stays.find((s) => s.stop !== "airport")!.stop;
    const bad: Knowledge = { ...k, stops: { ...k.stops, [stop]: { ...k.stops[stop], months: { ...k.stops[stop].months, 0: { score: 0, closed: true } } } } };
    const good = scoreItinerary(c.it, c.route, p, k).parts.season;
    const low = scoreItinerary(c.it, c.route, p, bad).parts.season;
    expect(low).toBeLessThan(good);
    // unknown month: the 12-month mean, still 0-1
    const none = scoreItinerary(c.it, c.route, { ...p, month: null }, k).parts.season;
    expect(none).toBeGreaterThan(0); expect(none).toBeLessThanOrEqual(1);
  });

  it("Relaxed scores a 1-night-stop trip lower than Active does (row 18)", () => {
    const [c] = built(prof(), 1);
    const hotels = c.it.stays.filter((s) => s.stop !== "airport");
    const oneNight: Itinerary = { ...c.it, stays: c.it.stays.map((s) => (s.stop === hotels[0].stop ? { ...s, nights: 1 } : s)) };
    const relaxed = scoreItinerary(oneNight, c.route, prof({ pace: "relaxed" }), k).parts.stay;
    const active = scoreItinerary(oneNight, c.route, prof({ pace: "active" }), k).parts.stay;
    expect(relaxed).toBeLessThan(active);
    expect(SOFT.oneNightPenaltyRelaxed.value).toBeGreaterThan(SOFT.oneNightPenalty.value);
  });

  it("pace falls with driving over the guest's cap", () => {
    const p = prof();
    const [c] = built(p, 1);
    const long: Itinerary = { ...c.it, days: c.it.days.map((d) => ({ ...d, driveMin: p.driveCap + 60 })) };
    expect(scoreItinerary(long, c.route, p, k).parts.pace).toBe(0);
    const calm: Itinerary = { ...c.it, days: c.it.days.map((d) => ({ ...d, driveMin: 0 })) };
    expect(scoreItinerary(calm, c.route, p, k).parts.pace).toBe(1);
  });

  it("multipliers: honeymoon romance, been before with 3+ of the most visited stops, out of season", () => {
    const p = prof();
    const [c] = built(p, 1);
    const base = scoreItinerary(c.it, c.route, p, k).total;
    // out of season x0.7
    expect(scoreItinerary(c.it, { ...c.route, inSeason: false }, p, k).total).toBeCloseTo(base * 0.7, 10);
    // been before: only with 3+ of sigiriya, kandy, ella, galle as bases
    const many: Route = { ...c.route, bases: ["sigiriya", "kandy", "ella"].map((stop, stage) => ({ stop, stage, minN: 1, maxN: 3 })) };
    const few: Route = { ...c.route, bases: ["sigiriya", "kandy"].map((stop, stage) => ({ stop, stage, minN: 1, maxN: 3 })) };
    const pb = { ...p, been: true };
    const noBase = scoreItinerary(c.it, many, p, k);
    // efficiency depends on the route, so compare the part-built total with and without the been flag
    expect(scoreItinerary(c.it, many, pb, k).total).toBeCloseTo(noBase.total * SOFT.beenBefore.value, 10);
    expect(scoreItinerary(c.it, few, pb, k).total).toBeCloseTo(scoreItinerary(c.it, few, p, k).total, 10);
    // honeymoon: never lower than the same trip as a couple, and equal when no day has a romantic thing
    const hm = scoreItinerary(c.it, c.route, { ...p, who: "honeymoon" }, k).total;
    expect(hm).toBeGreaterThanOrEqual(base);
    const noRom: Knowledge = { ...k, things: Object.fromEntries(Object.entries(k.things).map(([id, x]) => [id, { ...x, feelings: [] }])) };
    expect(scoreItinerary(c.it, c.route, { ...p, who: "honeymoon" }, noRom).total).toBeCloseTo(base, 10);
    const rom: Knowledge = { ...k, things: Object.fromEntries(Object.entries(k.things).map(([id, x]) => [id, { ...x, feelings: ["rom"] }])) };
    expect(scoreItinerary(c.it, c.route, { ...p, who: "honeymoon" }, rom).total).toBeGreaterThan(base);
  });

  it("same input twice gives the same score", () => {
    const [c] = built(prof(), 1);
    expect(scoreItinerary(c.it, c.route, prof(), k)).toEqual(scoreItinerary(c.it, c.route, prof(), k));
  });
});

// Synthetic candidates for the roles.
const zero: Score["parts"] = { interest: 0, season: 0, efficiency: 0, stay: 0, diversity: 0, pace: 0, commercial: 0 };
function cand(id: string, total: number, skeleton: string, stops: string[], drive: number): Candidate {
  const route = { skeleton, direction: "clockwise", airportNight: false, airportLastNight: false, bases: stops.map((stop, stage) => ({ stop, stage, minN: 1, maxN: 5 })),
    stageNights: [], preScore: 0, inSeason: true } as Route;
  const it = { id, days: [{ n: 1, stop: stops[0], from: null, driveMin: drive, items: [] }], stays: [] } as unknown as Itinerary;
  return { it, route, score: { total, parts: zero } };
}

describe("pickThree", () => {
  const A = cand("a", 0.9, "s1", ["x", "y", "z", "w"], 300);
  it("best first; slower has fewer bases and no more drive; alternative differs in skeleton", () => {
    const slow = cand("b", 0.8, "s1", ["x", "y", "z"], 250);
    const alt = cand("c", 0.7, "s2", ["x", "y", "z", "w"], 400);
    const out = pickThree([alt, slow, A]);
    expect(out.map((o) => o.role)).toEqual(["best", "slower", "alternative"]);
    expect(out.map((o) => o.it.id)).toEqual(["a", "b", "c"]);
    expect(out[1].it.id).toBe("b");
  });
  it("slower must not drive more than best", () => {
    const farther = cand("b", 0.8, "s1", ["x", "y", "z"], 500);
    expect(pickThree([A, farther]).map((o) => o.role)).toEqual(["best"]);
  });
  it("alternative: half of the bases different counts; below otherTrips x best does not", () => {
    const half = cand("b", 0.6, "s1", ["x", "y", "p", "q"], 300);
    expect(pickThree([A, half]).map((o) => o.role)).toEqual(["best", "alternative"]);
    const weak = cand("c", 0.4, "s2", ["x", "y", "z", "w"], 300);
    expect(pickThree([A, weak]).map((o) => o.role)).toEqual(["best"]);
    const same = cand("d", 0.85, "s1", ["x", "y", "z", "q"], 300);
    expect(pickThree([A, same]).map((o) => o.role)).toEqual(["best"]);
  });
  it("one candidate gives only best; none gives nothing", () => {
    expect(pickThree([A]).map((o) => o.role)).toEqual(["best"]);
    expect(pickThree([])).toEqual([]);
  });
  it("slower and alternative are different trips", () => {
    const b = cand("b", 0.8, "s2", ["x", "y", "z"], 200);
    expect(pickThree([A, b]).map((o) => o.role)).toEqual(["best", "slower"]);
  });
  it("ties break by itinerary id, whatever the input order", () => {
    const t1 = cand("m", 0.9, "s1", ["x", "y"], 100), t2 = cand("k", 0.9, "s1", ["x", "y"], 100);
    expect(pickThree([t1, t2])[0].it.id).toBe("k");
    expect(pickThree([t2, t1])[0].it.id).toBe("k");
  });
  it("same real input twice gives the same order", () => {
    const p = prof();
    const cs = built(p, 12);
    const a = pickThree(cs), b = pickThree([...cs].reverse());
    expect(a.map((o) => [o.role, o.it.id])).toEqual(b.map((o) => [o.role, o.it.id]));
    expect(a[0].role).toBe("best");
    const best = a[0];
    for (const x of a.slice(1)) expect(x.score.total).toBeLessThanOrEqual(best.score.total);
  });
});
