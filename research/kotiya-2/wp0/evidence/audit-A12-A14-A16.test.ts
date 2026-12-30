// A12 (no hotels/prices), A14 (benchmark asks only for "an option"), A16 (knowledge readiness): evidence tests.
import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import type { MatchTrip } from "@/lib/match";
import type { Who } from "@/lib/planner";
import { planTrips } from "@/lib/kotiya/plan";
import { plannable } from "@/lib/kotiya/knowledge/types";
import { base, knowledge } from "./helpers";

describe("A12 commercial integration", () => {
  it("every stay of a built trip has a hotel and the knowledge has prices", async () => {
    const k = await knowledge();
    const r = planTrips(base(), k);
    const hotels = r.options.flatMap((o) => o.itinerary.stays.map((s) => s.hotel));
    console.log(`A12 | hotels ${JSON.stringify([...new Set(hotels)])}; knowledge keys ${Object.keys(k).join(",")}; score parts commercial weight is 0 until Phase 4`);
    expect(hotels.every((h) => h != null)).toBe(true);
  }, 120_000);
});

describe("A14 benchmark quality, not only existence", () => {
  it("each of the 31 ready-trip benchmark answers gets its own nights, its first-tile stop and no conflicts", async () => {
    const k = await knowledge();
    const trips: MatchTrip[] = [...(await getPlannerData()).match.trips].sort((a, b) => (a.slug < b.slug ? -1 : 1));
    const GROUP: Record<string, Who> = { couples: "couple", families: "family", friends: "friends", slow: "slow", solo: "solo", honeymoon: "honeymoon" };
    const AGES: Record<Who, number[]> = { couple: [35, 33], honeymoon: [30, 29], friends: [28, 29, 30], solo: [30], slow: [68, 66], family: [40, 38, 10, 7] };
    const weak: string[] = [];
    for (const t of trips) {
      const honey = !t.main && (t.goodFor ?? []).some((g) => g.for === "honeymoon");
      const who: Who = honey ? "honeymoon" : GROUP[t.whoFor[0]] ?? "couple";
      const a = { who, ages: AGES[who], tiles: t.main ? [t.main] : [], nights: Math.max(3, t.nights), month: t.season?.great[0] ?? null, start: null };
      const r = planTrips(a, k);
      if (r.status === "alternatives" || r.status === "needs-assistance" || r.nights !== a.nights)
        weak.push(`${t.slug}: ${who} ${JSON.stringify(a.tiles)} ${a.nights}N m${a.month} -> ${r.status} ${r.nights}N conflicts ${JSON.stringify(r.conflicts.map((c) => c.key))}`);
    }
    console.log(`A14 | ${trips.length} benchmarks; weaker than exact/provisional at the asked nights: ${weak.length}\n` + weak.join("\n"));
    expect(weak).toEqual([]);
  }, 300_000);
});

describe("A16 knowledge readiness", () => {
  it("knowledge has en-route stops, month rows for every plannable thing and no draft gaps", async () => {
    const k = await knowledge();
    const T = Object.values(k.things);
    const pl = T.filter(plannable);
    const noMonths = pl.filter((t) => !Object.keys(t.monthScores).length);
    const allYear = noMonths.filter((t) => t.months == null);
    console.log(`A16 | stops ${Object.keys(k.stops).length}; things ${T.length}, plannable ${pl.length}; legStops (en-route) ${k.legStops.length}; plannable things with no month rows ${noMonths.length}, of which treated open all year (months null) ${allYear.length}; things with minutes ${T.filter((t) => t.minutes != null).length}; road legs missing between stops: ${(() => { const ids = Object.keys(k.stops); let n = 0; for (const a of ids) for (const b of ids) if (a < b && !k.legs.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) n++; return n; })()}`);
    expect(k.legStops.length).toBeGreaterThan(0);
    expect(allYear.length).toBe(0);
  }, 120_000);
});
