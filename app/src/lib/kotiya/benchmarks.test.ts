// Benchmarks (plan 2026-12-17 phase 3 task 10; S08-16, S12-18): for each of today's ready trips, the answers a guest who wants
// that trip would give (its main feeling, its nights, its first great month). Since WP1-13 (defect A14) a benchmark passes only for
// the right reason: a trip at the asked nights, with a night at a stop for the first tile (old cities, safari base, hills, beach;
// Dulan 2026-12-19, answer 2), every picked tile served, status exact or provisional (never exact with no month or with a
// conflict), and the shape checked by an oracle of its own (research/kotiya-2/wp0/evidence/new-boundaries.test.ts), not the engine's checker; 95 % must pass
// fully. A second run adds the trip's first included thing (one Kotiya plans) as a must-do: 95 % must keep it. In both, a trip that
// misses something must say so (honest status): the typed conflict, and never "exact". Before WP1-13 it counted only "an option".
// The ready trips are read with the fields Kotiya 1's matcher read (main feeling, "good for", "who for", the season, the first
// route's included things), now from the catalog and the listed trips. The 2026-12-18 decision cuts the trips later; this still
// uses today's 31.
// Builder readings (to confirm with Dulan): the group is the trip's first "who for" (a trip picked for Honeymooners and with no
// main feeling: honeymoon); "first great month" is the first month in the trip's great list as stored (the season's start, e.g.
// December); a trip with no season gets no month; a trip shorter than 3 nights (Kandy Stopover, 2) is asked at 3, the shortest
// Kotiya 2.0 plans (research §21: under 3 is refused).
import { beforeAll, describe, expect, it } from "vitest";
import { getCatalog, type GoodFor } from "@/lib/data/catalog";
import { getDb } from "@/lib/data/db";
import { listedData } from "@/lib/data/listed-trips.testdata";
import type { Who } from "@/lib/planner";
import { loadKnowledge } from "./knowledge/load";
import { plannable, type Knowledge } from "./knowledge/types";
import type { Answers } from "./profile/profile";
import { planMs, planTrips, type PlanResult } from "./plan";
import type { Itinerary } from "./types";

/** The share of benchmarks that must pass for the right reason (all of them must be honest). */
const SHARE = 0.95;
const GROUP: Record<string, Who> = { couples: "couple", families: "family", friends: "friends", slow: "slow", solo: "solo", honeymoon: "honeymoon" };
const AGES: Record<Who, number[]> = { couple: [35, 33], honeymoon: [30, 29], friends: [28, 29, 30], solo: [30], slow: [68, 66], family: [40, 38, 10, 7] };

type ReadyTrip = { slug: string; nights: number; main: string | null; goodFor: GoodFor[]; whoFor: string[]; great: number[]; included: string[] };
let trips: ReadyTrip[], k: Knowledge;
beforeAll(async () => {
  const c = await getCatalog(), listed = (await listedData()).trips;
  trips = c.trips.filter((t) => listed[t.slug]).map((t) => ({ slug: t.slug, nights: t.nights, main: t.mainFeel, goodFor: t.goodFor, whoFor: t.whoFor,
    great: (t.seasonType ? c.seasonTypes[t.seasonType]?.greatMonths : null) ?? [], included: listed[t.slug].included }))
    .sort((a, b) => (a.slug < b.slug ? -1 : 1));
  k = await loadKnowledge(await getDb());
}, 120_000);

/** The answers of a guest who wants this ready trip. */
function benchmarkAnswers(t: ReadyTrip): Answers {
  const honey = !t.main && (t.goodFor ?? []).some((g) => g.for === "honeymoon");
  const who: Who = honey ? "honeymoon" : GROUP[t.whoFor[0]] ?? "couple";
  return { who, ages: AGES[who], tiles: t.main ? [t.main] : [], nights: Math.max(3, t.nights), month: t.great[0] ?? null, start: null };
}

/** The benchmark's own reading of the first-tile stops (Dulan 2026-12-19, answer 2), from the stop data. */
const FIRST: Record<string, (s: Knowledge["stops"][string]) => boolean> = {
  hist: (s) => s.region === "culture",
  wild: (s) => s.roles.includes("safari-base"),
  tea: (s) => s.region === "hills",
  beach: (s) => s.kind === "beach",
};
const hasFirst = (it: Itinerary, tile: string) => it.stays.some((s) => s.nights > 0 && !!k.stops[s.stop] && FIRST[tile](k.stops[s.stop]));
const planned = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((x) => x.kind !== "free").map((x) => x.thing));

/** The structural oracle of WP0 (new-boundaries.test.ts), counted here from the itinerary alone. */
function oracle(it: Itinerary): string[] {
  const out: string[] = [];
  if (it.days.length !== it.totalNights + 1) out.push(`days ${it.days.length} for ${it.totalNights} nights`);
  if (it.stays.reduce((a, s) => a + s.nights, 0) !== it.totalNights) out.push("stays do not add up to the nights");
  const expect: string[] = it.stays.flatMap((s) => Array(s.nights).fill(s.stop));
  it.days.forEach((d, i) => {
    if (d.n !== i + 1) out.push(`day ${i + 1} numbered ${d.n}`);
    if (i < expect.length && d.stop !== expect[i]) out.push(`day ${d.n} stop ${d.stop}, stays say ${expect[i]}`);
    if (i > 0 && d.from !== it.days[i - 1].stop) out.push(`day ${d.n} starts at ${d.from}, night before at ${it.days[i - 1].stop}`);
  });
  const last = it.days[it.days.length - 1];
  if (last && last.items.some((x) => x.kind !== "free")) out.push("departure day has things");
  const seen = new Set<string>();
  for (const id of planned(it)) { if (seen.has(id)) out.push(`${id} twice`); seen.add(id); }
  return out;
}

/**
 * What a result misses of the answers (`weak`: the benchmark does not pass for the right reason) and what it misses without saying
 * so (`dishonest`: never allowed).
 */
function judge(a: Answers, r: PlanResult): { weak: string[]; dishonest: string[] } {
  const weak: string[] = [], dishonest: string[] = [];
  const keys = new Set(r.conflicts.map((c) => c.key));
  const best = r.options[0]?.itinerary;
  if (!best) return { weak: [`no option (${r.status})`], dishonest: r.status === "needs-assistance" ? [] : [`no option, status ${r.status}`] };
  for (const o of r.options) for (const v of oracle(o.itinerary)) dishonest.push(`${o.role}: ${v}`);
  // the asked nights, or "closest" said
  if (a.nights != null && r.nights !== a.nights) {
    weak.push(`${r.nights} nights for ${a.nights}`);
    if (r.closest?.key !== "closestNights" || r.status === "exact") dishonest.push(`${r.nights} nights for ${a.nights}, not said`);
  }
  // the first tile's stop in Best match, or firstTileMissing said
  const tile = a.tiles[0];
  if (tile && FIRST[tile] && !hasFirst(best, tile)) {
    weak.push(`no stop for the first tile ${tile}`);
    if (!(keys.has("firstTileMissing") || keys.has("firstTileNotThisTrip")) || r.status !== "alternatives") dishonest.push(`no stop for ${tile}, not said`);
  }
  // every picked tile served, or its typed record said
  const tileKeys = ["firstTileMissing", "firstTileNotThisTrip", "tileNoStop", "tileNoneNear", "tileNoFit"];
  if (best.unresolved.some((u) => u.kind === "tile")) weak.push(`tiles not served: ${best.unresolved.filter((u) => u.kind === "tile").map((u) => `${u.ref} ${u.reason}`).join(", ")}`);
  if (best.unresolved.some((u) => u.kind === "tile") && (!tileKeys.some((x) => keys.has(x)) || r.status === "exact")) dishonest.push("a tile not served, not said");
  // every must-do kept (itself or its typed stand-in), or mustDoMissing said
  for (const m of a.mustDo ?? []) {
    const kept = planned(best).includes(m) || best.substitutions.some((s) => s.ref === m && planned(best).includes(s.replacedBy));
    if (kept) continue;
    weak.push(`must-do ${m} not kept`);
    if (!(keys.has("mustDoMissing") || keys.has("mustDoNotOffered")) || r.status === "exact") dishonest.push(`must-do ${m} not kept, not said`);
  }
  // status: exact or provisional (a train ticket to confirm, for example); with no month known never exact
  const noMonth = a.month == null && a.start == null;
  if (r.status !== "provisional" && (noMonth || r.status !== "exact")) weak.push(`status ${r.status}`);
  if (r.status === "exact" && r.conflicts.length) dishonest.push(`exact with conflicts ${[...keys].join(",")}`);
  return { weak, dishonest };
}

describe("benchmarks: today's ready trips (plan 2026-12-17 phase 3 task 10; S08-16, S12-18; WP1-13, A14)", () => {
  it("95 % pass for the right reason (nights, first-tile stop, tiles, status, oracle); every result is honest", () => {
    expect(trips.length).toBe(31);
    const rows = trips.map((t) => {
      const a = benchmarkAnswers(t);
      const res = planTrips(a, k);
      const best = res.options[0]?.itinerary;
      return { trip: t.slug, a, ...judge(a, res), status: res.status, nights: best?.totalNights ?? null, stays: best?.stays.map((s) => s.stop + s.nights).join(">") ?? "", ms: Math.round(planMs(res) ?? NaN) };
    });
    const misses = rows.filter((r) => r.weak.length);
    console.log(`kotiya benchmarks: ${rows.length - misses.length}/${rows.length} pass for the right reason (${Math.round((100 * (rows.length - misses.length)) / rows.length)} %)`);
    for (const r of rows) console.log(`  ${r.weak.length ? "MISS" : "ok  "} ${r.trip}: ${r.a.who} ${JSON.stringify(r.a.tiles)} ${r.a.nights} N month ${r.a.month} -> ${r.status}, ${r.nights} N, ${r.stays}${r.weak.length ? ` (${r.weak.join("; ")})` : ""} (${r.ms} ms)`);
    expect(rows.flatMap((r) => r.dishonest.map((x) => `${r.trip}: ${x}`))).toEqual([]);
    expect((rows.length - misses.length) / rows.length, `misses: ${misses.map((r) => `${r.trip} (${r.weak.join("; ")})`).join(", ")}`).toBeGreaterThanOrEqual(SHARE);
    // A14's own case: history first, 5 nights, no month (culture-temples) has a night in the old cities at 5 nights
    const temples = rows.find((r) => r.trip === "culture-temples")!;
    expect(temples.weak).toEqual([]);
    expect(temples.status).toBe("provisional");
  }, 120_000);

  it("with a must-do (the trip's first included thing Kotiya plans), every result keeps it or says so", () => {
    const rows = trips.flatMap((t) => {
      const m = t.included.find((id) => k.things[id] && plannable(k.things[id]));
      if (!m) return [];
      const a = { ...benchmarkAnswers(t), mustDo: [m] };
      return [{ trip: t.slug, m, ...judge(a, planTrips(a, k)) }];
    });
    const kept = rows.filter((r) => !r.weak.some((w) => w.startsWith("must-do")));
    console.log(`kotiya benchmarks with a must-do: ${rows.length} trips, ${kept.length} keep it`);
    for (const r of rows) if (r.weak.length) console.log(`  ${r.trip} + ${r.m}: ${r.weak.join("; ")}`);
    expect(rows.length).toBeGreaterThan(25);
    expect(rows.flatMap((r) => r.dishonest.map((x) => `${r.trip} + ${r.m}: ${x}`))).toEqual([]);
    // the must-do is kept in 95 % (31 of 31 when WP1-13 was built)
    expect(kept.length / rows.length, `not kept: ${rows.filter((r) => !kept.includes(r)).map((r) => `${r.trip} + ${r.m}`).join(", ")}`).toBeGreaterThanOrEqual(SHARE);
  }, 120_000);
});
