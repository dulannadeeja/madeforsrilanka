// Benchmarks (plan 2026-12-17 phase 3 task 10; S08-16, S12-18): for each of today's ready trips, the answers a guest who wants
// that trip would give (its main feeling, its nights, its first great month); planTrips must give at least 1 option for 95 % of them.
// The ready trips are read the way Kotiya 1's matcher reads them (`src/lib/match.ts` MatchTrip: main, goodFor, whoFor, season);
// read only, Kotiya 1 does not change. The 2026-12-18 decision cuts the trips later; this still uses today's 31.
// Builder readings (to confirm with Dulan): the group is the trip's first "who for" (a trip picked for Honeymooners and with no
// main feeling: honeymoon); "first great month" is the first month in the trip's great list as stored (the season's start, e.g.
// December); a trip with no season gets no month; a trip shorter than 3 nights (Kandy Stopover, 2) is asked at 3, the shortest
// Kotiya 2.0 plans (research §21: under 3 is refused).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { getPlannerData } from "@/lib/data/planner";
import type { MatchTrip } from "@/lib/match";
import type { Who } from "@/lib/planner";
import { loadKnowledge } from "./knowledge/load";
import type { Knowledge } from "./knowledge/types";
import type { Answers } from "./profile/profile";
import { planTrips } from "./plan";

const SHARE = 0.95;
const GROUP: Record<string, Who> = { couples: "couple", families: "family", friends: "friends", slow: "slow", solo: "solo", honeymoon: "honeymoon" };
const AGES: Record<Who, number[]> = { couple: [35, 33], honeymoon: [30, 29], friends: [28, 29, 30], solo: [30], slow: [68, 66], family: [40, 38, 10, 7] };

let trips: MatchTrip[], k: Knowledge;
beforeAll(async () => {
  trips = [...(await getPlannerData()).match.trips].sort((a, b) => (a.slug < b.slug ? -1 : 1));
  k = await loadKnowledge(await getDb());
}, 120_000);

/** The answers of a guest who wants this ready trip. */
function benchmarkAnswers(t: MatchTrip): Answers {
  const honey = !t.main && (t.goodFor ?? []).some((g) => g.for === "honeymoon");
  const who: Who = honey ? "honeymoon" : GROUP[t.whoFor[0]] ?? "couple";
  return { who, ages: AGES[who], tiles: t.main ? [t.main] : [], nights: Math.max(3, t.nights), month: t.season?.great[0] ?? null, start: null };
}

describe("benchmarks: today's ready trips (plan 2026-12-17 phase 3 task 10; S08-16, S12-18)", () => {
  it("planTrips gives at least 1 option for 95 % of the ready trips; the misses are listed", () => {
    expect(trips.length).toBe(31);
    const rows = trips.map((t) => {
      const a = benchmarkAnswers(t);
      const res = planTrips(a, k);
      const best = res.options[0]?.itinerary;
      return { trip: t.slug, a, ok: res.options.length > 0, status: res.status, nights: best?.totalNights ?? null, skeleton: best?.source.kind === "built" ? best.source.skeleton : null, ms: Math.round(res.trace.ms) };
    });
    const misses = rows.filter((r) => !r.ok);
    console.log(`kotiya benchmarks: ${rows.length - misses.length}/${rows.length} give an option (${Math.round((100 * (rows.length - misses.length)) / rows.length)} %)`);
    for (const r of rows) console.log(`  ${r.ok ? "ok  " : "MISS"} ${r.trip}: ${r.a.who} ${JSON.stringify(r.a.tiles)} ${r.a.nights} N month ${r.a.month} -> ${r.status}${r.ok ? `, ${r.nights} N, ${r.skeleton}` : ""} (${r.ms} ms)`);
    expect((rows.length - misses.length) / rows.length, `misses: ${misses.map((r) => r.trip).join(", ")}`).toBeGreaterThanOrEqual(SHARE);
  }, 120_000);
});
