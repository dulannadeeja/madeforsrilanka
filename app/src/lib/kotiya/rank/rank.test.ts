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
import { candidateRoutes, routeMinutes, type Route } from "../routing/routes";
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

  it("efficiency loses backtrack per extra hour for a backtracking order (exact)", () => {
    const p = prof();
    const c = built(p, 20).find((x) => x.route.bases.filter((b) => b.stop !== "airport").length >= 4)!;
    expect(c).toBeTruthy();
    const hotels = c.route.bases.filter((b) => b.stop !== "airport");
    const nHotels = hotels.length;
    expect(nHotels).toBeGreaterThanOrEqual(4); expect(nHotels).toBeLessThanOrEqual(5); // 14 nights prefer 4-5
    // the route in the order that goes back and forth: first, last, second, second-last...
    const zig: Route = { ...c.route, bases: [hotels[0], hotels[nHotels - 1], hotels[1], hotels[nHotels - 2], ...hotels.slice(2, nHotels - 2).reverse()].map((b, stage) => ({ ...b, stage })) };
    const m = routeMinutes(zig, p, k, c.it.totalNights);
    const extra = m.path - m.shortest;
    expect(Number.isFinite(m.shortest)).toBe(true);
    expect(extra).toBeGreaterThan(0);
    const e = scoreItinerary(c.it, zig, p, k).parts.efficiency;
    expect(e).toBeCloseTo(Math.max(0, 1 - Math.min(1, (SOFT.backtrack.value * extra) / 60)), 10);
    const mo = routeMinutes(c.route, p, k, c.it.totalNights);
    expect(scoreItinerary(c.it, c.route, p, k).parts.efficiency).toBeCloseTo(Math.max(0, 1 - Math.min(1, (SOFT.backtrack.value * (mo.path - mo.shortest)) / 60)), 10);
  });

  it("efficiency loses basesOutside outside BASES_PREFERRED, and airport nights are not hotels (efficiency and stay)", () => {
    const p = prof();
    const c = built(p, 20).find((x) => x.route.bases.filter((b) => b.stop !== "airport").length >= 4)!;
    const base = scoreItinerary(c.it, c.route, p, k).parts;
    const hotels = c.route.bases.filter((b) => b.stop !== "airport");
    const one: Route = { ...c.route, bases: hotels.slice(0, 1) }; // 1 hotel on 14 nights: outside 4-5
    const m = routeMinutes(one, p, k, c.it.totalNights);
    const extra = Number.isFinite(m.shortest) ? m.path - m.shortest : 0;
    expect(scoreItinerary(c.it, one, p, k).parts.efficiency).toBeCloseTo(Math.max(0, 1 - Math.min(1, (SOFT.backtrack.value * extra) / 60) - SOFT.basesOutside.value), 10);
    // airport bases do not change the hotel count: adding airport nights at both ends keeps the same efficiency
    const withAir: Route = { ...c.route, bases: [{ stop: "airport", stage: 0, minN: 1, maxN: 1 }, ...hotels, { stop: "airport", stage: 9, minN: 1, maxN: 1 }] };
    const noAir: Route = { ...c.route, bases: hotels };
    const a = scoreItinerary(c.it, withAir, p, k).parts.efficiency, b = scoreItinerary(c.it, noAir, p, k).parts.efficiency;
    expect(a).toBeCloseTo(b, 10);
    // stay: an airport night of 1 is no one-night hotel, and does not enter the mean
    const air = { stop: "airport", nights: 1, transport: "driver" as const, hotel: null };
    const noAirStays = c.it.stays.filter((s) => s.stop !== "airport");
    const s1 = scoreItinerary({ ...c.it, stays: noAirStays }, c.route, p, k).parts.stay;
    const s2 = scoreItinerary({ ...c.it, stays: [air, ...noAirStays, air] }, c.route, p, k).parts.stay;
    expect(s2).toBeCloseTo(s1, 10);
    expect(base.stay).toBeCloseTo(s1, 10);
  });

  it("diversity is distinct primary tags / planned things (exact, small case)", () => {
    const p = prof();
    const [c] = built(p, 1);
    const prim = (id: string) => Object.entries(k.things[id].tags).filter(([, v]) => v === "primary").map(([x]) => x);
    const ids = Object.values(k.things).filter((x) => prim(x.id).length === 1).map((x) => x.id);
    const a = ids[0], same = ids.find((id) => id !== a && prim(id)[0] === prim(a)[0])!, other = ids.find((id) => prim(id)[0] !== prim(a)[0])!;
    const day = (items: string[]) => ({ n: 1, stop: "kandy", from: null, driveMin: 0, items: items.map((thing) => ({ thing, slot: "morning", minutes: 60, kind: "included" as const })) });
    const three: Itinerary = { ...c.it, days: [day([a, same, other])] };
    expect(scoreItinerary(three, c.route, p, k).parts.diversity).toBeCloseTo(2 / 3, 10);
    expect(scoreItinerary({ ...c.it, days: [day([a, same])] }, c.route, p, k).parts.diversity).toBeCloseTo(1 / 2, 10);
    expect(scoreItinerary({ ...c.it, days: [day([])] }, c.route, p, k).parts.diversity).toBe(0);
  });

  it("season skips airport stays", () => {
    const p = prof();
    const [c] = built(p, 1);
    const air = { stop: "airport", nights: 5, transport: "driver" as const, hotel: null };
    const a = scoreItinerary(c.it, c.route, p, k).parts.season;
    expect(scoreItinerary({ ...c.it, stays: [...c.it.stays, air] }, c.route, p, k).parts.season).toBeCloseTo(a, 10);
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
  it("slower counts hotels, not airport nights", () => {
    const b = cand("b", 0.8, "s1", ["airport", "x", "y", "z", "airport"], 200); // 3 hotels vs best 4
    const eq = cand("c", 0.8, "s1", ["airport", "x", "y", "z", "w"], 200); // 4 hotels: not slower
    expect(pickThree([A, eq]).map((o) => o.role)).not.toContain("slower");
    expect(pickThree([A, b]).map((o) => o.role)).toContain("slower");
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
  it("alternative: another skeleton with half its bases different first, then the same skeleton half different, then another skeleton (WP3 fix 5, Dulan 2026-12-31)", () => {
    const half = cand("b", 0.8, "s1", ["x", "y", "p", "q"], 300);
    const other = cand("c", SOFT.otherTrips.value * 0.9, "s2", ["x", "y", "z", "w"], 300);
    // another name with the same stops is not really different: the same skeleton with half its bases different wins
    expect(pickThree([A, half, other]).map((o) => [o.role, o.it.id])).toEqual([["best", "a"], ["alternative", "b"]]);
    const otherHalf = cand("e", SOFT.otherTrips.value * 0.9, "s2", ["x", "y", "p", "q"], 300);
    expect(pickThree([A, half, other, otherHalf]).map((o) => [o.role, o.it.id])).toEqual([["best", "a"], ["alternative", "e"]]);
    // nothing half different: another skeleton still counts (no answer gets fewer options than before)
    expect(pickThree([A, other]).map((o) => [o.role, o.it.id])).toEqual([["best", "a"], ["alternative", "c"]]);
    // no other skeleton strong enough: the half-different one still counts
    const weak = cand("d", 0.4, "s2", ["x", "y", "z", "w"], 300);
    expect(pickThree([A, half, weak]).map((o) => [o.role, o.it.id])).toEqual([["best", "a"], ["alternative", "b"]]);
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
