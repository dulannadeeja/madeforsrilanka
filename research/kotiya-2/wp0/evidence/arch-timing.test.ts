// WP0 scratch (architecture review): wall time of planTrips over the 31 benchmark answers. Not for commit.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { getPlannerData } from "@/lib/data/planner";
import type { MatchTrip } from "@/lib/match";
import type { Who } from "@/lib/planner";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { planTrips } from "@/lib/kotiya/plan";

const GROUP: Record<string, Who> = { couples: "couple", families: "family", friends: "friends", slow: "slow", solo: "solo", honeymoon: "honeymoon" };
const AGES: Record<Who, number[]> = { couple: [35, 33], honeymoon: [30, 29], friends: [28, 29, 30], solo: [30], slow: [68, 66], family: [40, 38, 10, 7] };

let trips: MatchTrip[], k: Knowledge, loadMs = 0;
beforeAll(async () => {
  trips = [...(await getPlannerData()).match.trips].sort((a, b) => (a.slug < b.slug ? -1 : 1));
  const db = await getDb();
  const t0 = performance.now();
  k = await loadKnowledge(db);
  loadMs = performance.now() - t0;
}, 300_000);

function answers(t: MatchTrip): Answers {
  const honey = !t.main && (t.goodFor ?? []).some((g) => g.for === "honeymoon");
  const who: Who = honey ? "honeymoon" : GROUP[t.whoFor[0]] ?? "couple";
  return { who, ages: AGES[who], tiles: t.main ? [t.main] : [], nights: Math.max(3, t.nights), month: t.season?.great[0] ?? null, start: null };
}
const pct = (xs: number[], q: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };

describe("arch timing", () => {
  it("planTrips wall time", () => {
    const out: string[] = [];
    for (const pass of ["cold", "warm"]) {
      const rows = trips.map((t) => {
        const a = answers(t);
        const t0 = performance.now();
        const r = planTrips(a, k);
        const ms = performance.now() - t0;
        return { trip: t.slug, ms, tried: r.trace.routesTried, built: r.trace.built, opts: r.options.length, status: r.status, n: a.nights, complete: r.searchComplete };
      });
      const ms = rows.map((r) => r.ms);
      out.push(`${pass}: n=${ms.length} p50=${pct(ms, 0.5).toFixed(0)} p95=${pct(ms, 0.95).toFixed(0)} max=${Math.max(...ms).toFixed(0)} sum=${ms.reduce((a, b) => a + b, 0).toFixed(0)} ms`);
      if (pass === "cold") for (const r of [...rows].sort((a, b) => b.ms - a.ms)) out.push(`  ${r.trip} ${r.n}N ${r.ms.toFixed(0)}ms routes=${r.tried} built=${r.built} opts=${r.opts} ${r.status} complete=${r.complete}`);
    }
    // a home ask (no nights) and the open "surprise me"
    for (const a of [
      { who: "couple", ages: [35, 33], tiles: [], nights: null, month: null, start: null },
      { who: "family", ages: [40, 38, 10, 7], tiles: ["wild", "beach", "hist"], nights: null, month: 6, start: null },
      { who: "couple", ages: [35, 33], tiles: ["hist", "tea", "beach"], nights: 21, month: 0, start: null },
    ] as Answers[]) {
      const t0 = performance.now(); const r = planTrips(a, k); const ms = performance.now() - t0;
      out.push(`extra ${JSON.stringify(a.tiles)} nights=${a.nights} month=${a.month}: ${ms.toFixed(0)}ms routes=${r.trace.routesTried} opts=${r.options.length} ${r.status}`);
    }
    out.push(`loadKnowledge (PGlite): ${loadMs.toFixed(0)} ms; stops=${Object.keys(k.stops).length} things=${Object.keys(k.things).length} legs=${k.legs.length} skeletons=${Object.keys(k.skeletons).length}`);
    console.log(out.join("\n"));
    expect(trips.length).toBe(31);
  }, 600_000);
});
