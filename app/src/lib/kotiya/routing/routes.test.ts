import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { DRIVE_LIMIT } from "@/lib/trips/day-load";
import { loadKnowledge, legOf, type Db } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { toProfile, type Answers } from "../profile/profile";
import { SOFT } from "../rules/soft";
import { TIMING } from "../testing/speed";
import { candidateRoutes, searchRoutes, type Route, type SearchStats } from "./routes";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
}, 60_000);

const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 12, month: 0, start: null };
const prof = (o: Partial<Answers> = {}) => toProfile({ ...answers, ...o });
const stopsOf = (r: Route) => r.bases.map((b) => b.stop);
const timed = <T>(f: () => T): T => {
  const t0 = performance.now();
  const out = f();
  slowest = Math.max(slowest, performance.now() - t0);
  return out;
};
let slowest = 0;
/** The most partial routes one of the cases below makes (measured at 737a933, + about 15%). */
const MADE_CEILING = 2900; // 2,531 (March, 10 nights)

/** Every move, with the arrival and departure roads, has an allowed leg of at most DRIVE_LIMIT. */
const movesOk = (r: Route, kk: Knowledge) => {
  const s = ["airport", ...stopsOf(r), "airport"];
  return s.slice(1).every((b, i) => s[i] === b || ((legOf(kk, s[i], b)?.allowed ?? false) && legOf(kk, s[i], b)!.minutes <= DRIVE_LIMIT));
};

describe("candidateRoutes (Kotiya 2.0 routing, plan 2026-12-17 phase 3 task 4)", () => {
  it("12 nights in January, hist + beach: routes exist, all in season, every move on an allowed leg of at most 360", () => {
    const rs = timed(() => candidateRoutes(prof(), k));
    expect(rs.length).toBeGreaterThan(0);
    for (const r of rs) {
      expect(r.inSeason).toBe(true);
      expect(movesOk(r, k)).toBe(true);
      // nights can add up, and a stop is used once (the airport may close the trip too)
      expect(r.stageNights.reduce((a, s) => a + s.min, 0)).toBeLessThanOrEqual(12);
      expect(r.stageNights.reduce((a, s) => a + s.max, 0)).toBeGreaterThanOrEqual(12);
      const inner = stopsOf(r).filter((s) => s !== "airport");
      expect(new Set(inner).size).toBe(inner.length);
      for (const b of r.bases) expect(b.stage).toBeLessThan(r.stageNights.length);
    }
    // sorted by preScore, best first
    for (let i = 1; i < rs.length; i++) expect(rs[i - 1].preScore).toBeGreaterThanOrEqual(rs[i].preScore);
  });

  it("refuses a profile without nights", () => {
    expect(() => candidateRoutes(prof({ nights: null }), k)).toThrow(RangeError);
  });

  it("exclude kandy: no route has Kandy", () => {
    const rs = timed(() => candidateRoutes(prof({ exclude: ["kandy"] }), k));
    expect(rs.length).toBeGreaterThan(0);
    for (const r of rs) expect(stopsOf(r)).not.toContain("kandy");
  });

  it("include kalpitiya: every route has Kalpitiya", () => {
    const rs = timed(() => candidateRoutes(prof({ include: ["kalpitiya"] }), k));
    expect(rs.length).toBeGreaterThan(0);
    for (const r of rs) expect(stopsOf(r)).toContain("kalpitiya");
  });

  it("closed month: for every skeleton and every month 0-11, no route has a stop closed then", () => {
    // the seeded stops close in no month yet, so close the whole culture region in June (month 5) and Mirissa in March
    const kk: Knowledge = structuredClone(k);
    for (const s of Object.values(kk.stops)) if (s.region === "culture") s.months[5] = { score: 0, closed: true };
    kk.stops.mirissa.months[2] = { score: 0, closed: true };
    for (const kn of [k, kk]) {
      for (let m = 0; m < 12; m++) {
        const rs = timed(() => candidateRoutes(prof({ month: m, nights: 10 }), kn));
        for (const r of rs) for (const s of stopsOf(r)) expect(kn.stops[s].months[m]?.closed ?? false).toBe(false);
        if (kn === kk && m === 5) {
          // a required culture stage has no open stop: those skeletons are dropped, never a half route
          const needCulture = Object.entries(kn.skeletons).filter(([, s]) => s.stages.some((g) => g.region === "culture" && g.required)).map(([id]) => id);
          for (const r of rs) expect(needCulture).not.toContain(r.skeleton);
        }
      }
    }
  });

  it("airport days: far first base gives an airport night, far last base an airport last night, earlyFlight always the last night", () => {
    const air = (s: string) => legOf(k, "airport", s)!.minutes;
    for (const early of [false, true]) {
      const rs = timed(() => candidateRoutes(prof({ earlyFlight: early }), k));
      expect(rs.length).toBeGreaterThan(0);
      for (const r of rs) {
        const inner = stopsOf(r).filter((s) => s !== "airport");
        const first = inner[0], last = inner[inner.length - 1];
        expect(r.airportNight).toBe(air(first) > SOFT.airportDrive.value);
        expect(r.airportLastNight).toBe(early || air(last) > SOFT.airportDrive.value);
        expect(stopsOf(r)[0] === "airport").toBe(r.airportNight);
        expect(stopsOf(r)[r.bases.length - 1] === "airport").toBe(r.airportLastNight);
        if (early) expect(r.airportLastNight).toBe(true);
      }
    }
    // the move out of a first airport night, and into a last one, is a normal allowed leg of at most DRIVE_LIMIT (a travel day,
    // not the arrival or departure day); the arrival and departure days themselves have no road then
    const rs = candidateRoutes(prof(), k);
    expect(rs.some((r) => r.airportNight)).toBe(true);
    for (const r of rs) {
      const s = stopsOf(r);
      if (r.airportNight) { const l = legOf(k, "airport", s[1])!; expect(l.allowed && l.minutes <= DRIVE_LIMIT).toBe(true); }
      if (r.airportLastNight) { const l = legOf(k, s[s.length - 2], "airport")!; expect(l.allowed && l.minutes <= DRIVE_LIMIT).toBe(true); }
    }
  });

  it("21 nights: most routes have 5-7 bases (hotels; airport nights not counted, they cost 1 each on their own)", () => {
    const rs = timed(() => candidateRoutes(prof({ nights: 21 }), k));
    expect(rs.length).toBeGreaterThan(0);
    const hotels = (r: Route) => stopsOf(r).filter((s) => s !== "airport").length;
    const ok = rs.filter((r) => hotels(r) >= 5 && hotels(r) <= 7).length;
    expect(ok / rs.length).toBeGreaterThan(0.5);
  });

  it("3 nights: at least one short route near the airport", () => {
    const rs = timed(() => candidateRoutes(prof({ nights: 3 }), k));
    expect(rs.some((r) => r.skeleton.startsWith("short:"))).toBe(true);
    for (const r of rs) expect(r.bases.length).toBeLessThanOrEqual(3);
  });

  it("35 nights (long trip, Q2): a stage may take a second base, each stop keeping its own max", () => {
    const rs = timed(() => candidateRoutes(prof({ nights: 35, month: 0 }), k));
    expect(rs.length).toBeGreaterThan(0);
    for (const r of rs) {
      expect(r.stageNights.reduce((a, s) => a + s.max, 0)).toBeGreaterThanOrEqual(35);
      for (const b of r.bases) expect(b.maxN).toBeLessThanOrEqual(Math.min(k.stops[b.stop].maxNights ?? 99, k.stops[b.stop].kind === "beach" ? 6 : 99));
    }
  });

  it("backtrack costs exactly 0.3 per extra hour: same hotels in another order differ by 0.3 x extra minutes / 60", () => {
    const rs = candidateRoutes(prof(), k);
    const minutes = (r: Route) => { const s = ["airport", ...stopsOf(r), "airport"]; return s.slice(1).reduce((a, b, i) => a + (s[i] === b ? 0 : legOf(k, s[i], b)!.minutes), 0); };
    const same = (a: Route, b: Route) => a.skeleton === b.skeleton && a.airportNight === b.airportNight && a.airportLastNight === b.airportLastNight
      && JSON.stringify(a.stageNights) === JSON.stringify(b.stageNights) && [...stopsOf(a)].sort().join() === [...stopsOf(b)].sort().join() && minutes(a) !== minutes(b);
    let pairs = 0;
    for (const a of rs) for (const b of rs) if (a !== b && same(a, b)) {
      pairs++;
      expect(a.preScore - b.preScore).toBeCloseTo((SOFT.backtrack.value * (minutes(b) - minutes(a))) / 60, 9);
    }
    expect(pairs).toBeGreaterThan(0);
  });

  it("same profile twice gives equal lists; never more than candidateLimit", () => {
    const a = timed(() => candidateRoutes(prof({ tiles: ["wild", "tea"], nights: 14 }), k));
    const b = candidateRoutes(prof({ tiles: ["wild", "tea"], nights: 14 }), k);
    expect(a).toEqual(b);
    for (const n of [5, 10, 14, 21, 28]) expect(candidateRoutes(prof({ nights: n }), k).length).toBeLessThanOrEqual(SOFT.candidateLimit.value);
  });

  it("exhaustive: on a small fixture the beam's best route equals the best of a full search", () => {
    const keep = ["airport", "sigiriya", "kandy", "ella", "yala", "sinharaja", "mirissa", "galle"];
    const small: Knowledge = {
      ...k,
      stops: Object.fromEntries(keep.map((s) => [s, k.stops[s]])),
      legs: k.legs.filter((l) => keep.includes(l.a) && keep.includes(l.b)),
      things: Object.fromEntries(Object.entries(k.things).filter(([, x]) => [x.stop, x.driveStop].some((s) => s != null && keep.includes(s)))),
      clusters: Object.fromEntries(Object.entries(k.clusters).map(([id, c]) => [id, { ...c, stops: c.stops.filter((s) => keep.includes(s)) }])),
      skeletons: { "island-classic": k.skeletons["island-classic"], "coastal-living": k.skeletons["coastal-living"], "into-the-wild": k.skeletons["into-the-wild"] },
    };
    expect(Object.keys(small.stops)).toHaveLength(8);
    for (const [tiles, nights] of [[["hist", "beach"], 10], [["wild"], 9], [["beach"], 8], [["tea", "hist"], 12]] as const) {
      const p = prof({ tiles: [...tiles], nights });
      const beam = searchRoutes(p, small, { beamWidth: SOFT.beamWidth.value, limit: SOFT.candidateLimit.value });
      const full = searchRoutes(p, small, { beamWidth: Infinity, limit: Infinity });
      expect(full.length).toBeGreaterThan(0);
      expect(beam[0]).toEqual(full[0]);
      // a narrow beam prunes for real on the fixture, and still finds a best route (ties: the same score, one of the full search's best)
      const narrow = searchRoutes(p, small, { beamWidth: 2, limit: SOFT.candidateLimit.value });
      expect(narrow.length).toBeLessThan(full.length);
      expect(narrow[0].preScore).toBe(full[0].preScore);
      expect(full.filter((r) => r.preScore === full[0].preScore)).toContainEqual(narrow[0]);
    }
    // the fixture is small enough that the beam keeps everything; on the seeded knowledge it prunes, and still finds the best
    for (const [tiles, nights] of [[["hist", "beach"], 10], [["wild"], 9], [["tea", "hist"], 12]] as const) {
      const p = prof({ tiles: [...tiles], nights });
      const full = searchRoutes(p, k, { beamWidth: Infinity, limit: Infinity });
      expect(full.length).toBeGreaterThan(SOFT.candidateLimit.value);
      // a tie (e.g. the same loop clockwise and anticlockwise) may name another best route: same score, and one of the full search's best
      const best = candidateRoutes(p, k)[0];
      expect(best.preScore).toBe(full[0].preScore);
      expect(full.filter((r) => r.preScore === full[0].preScore)).toContainEqual(best);
    }
  });

  it("is fast: the search's work (partial routes made) stays under its pinned ceiling; seconds only with KOTIYA_TIMING=1", () => {
    // work units, not the clock (Phase A, 2026-12-29): the partial routes a search makes are what planTrips' work budget counts
    let most = 0, at = "";
    const cases: [string, Answers][] = [["base", answers], ["no Kandy", { ...answers, exclude: ["kandy"] }], ["Kalpitiya", { ...answers, include: ["kalpitiya"] }],
      ["early flight", { ...answers, earlyFlight: true }], ...Array.from({ length: 12 }, (_, m): [string, Answers] => [`month ${m}, 10 nights`, { ...answers, month: m, nights: 10 }])];
    for (const [name, a] of cases) {
      const st: SearchStats = { found: 0 };
      candidateRoutes(toProfile(a), k, st);
      if ((st.made ?? 0) > most) { most = st.made ?? 0; at = name; }
    }
    expect(most, `most partial routes made: ${most} (${at})`).toBeLessThanOrEqual(MADE_CEILING);
    if (TIMING) expect(slowest, `slowest candidateRoutes call ${slowest.toFixed(0)} ms`).toBeLessThan(2000);
  });
});

describe("beach nights (final review M5)", () => {
  it("a beach base's max nights follow SOFT.beachStay (the checker's number, in the registry), not a copy", () => {
    const was = SOFT.beachStay.value;
    const kk: Knowledge = structuredClone(k);
    for (const s of Object.values(kk.stops)) if (s.kind === "beach") s.maxNights = 10;
    try {
      for (const v of [was, 4]) {
        SOFT.beachStay.value = v;
        const routes = candidateRoutes(prof({ tiles: ["beach"], nights: 12 }), kk);
        expect(routes.length).toBeGreaterThan(0);
        const beach = routes.flatMap((r) => r.bases).filter((b) => kk.stops[b.stop].kind === "beach");
        expect(beach.length).toBeGreaterThan(0);
        for (const b of beach) expect(b.maxN, `${b.stop} at beachStay ${v}`).toBeLessThanOrEqual(v);
        expect(Math.max(...beach.map((b) => b.maxN))).toBe(v);
      }
    } finally {
      SOFT.beachStay.value = was;
    }
  });
});
