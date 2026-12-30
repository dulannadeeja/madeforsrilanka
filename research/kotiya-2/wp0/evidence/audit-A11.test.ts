// A11: a stop with no month rows counts 100 (the best) for season; a thing with no month rows counts 100 in nearThings.
// Requirement / builder rule 2026-12-18: unknown is never free, open or safe; missing facts must not score as favourable.
// Note: decisions.md 2026-12-18 (Task 8) wrote "a stop with no month rows counts 100 for season" (builder, to confirm with Dulan).
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile } from "@/lib/kotiya/profile/profile";
import { scoreItinerary } from "@/lib/kotiya/rank/score";
import type { Route } from "@/lib/kotiya/routing/routes";
import { base, clone, knowledge } from "./helpers";

describe("A11 unknown month is not the best month", () => {
  it("removing a south-coast stop's month rows must not raise its June season score", async () => {
    const k = await knowledge();
    const a = base({ tiles: ["beach"], nights: 7, month: 5 });
    const it0 = planTrips(a, k).options[0].itinerary;
    const p = { ...toProfile(a), nights: 7 };
    const route: Route = { skeleton: (it0.source as { skeleton: string }).skeleton, direction: "linear", airportNight: false, airportLastNight: false,
      bases: it0.stays.map((s, i) => ({ stop: s.stop, stage: i, minN: 1, maxN: s.nights })), stageNights: it0.stays.map((s) => ({ min: s.nights, max: s.nights })), preScore: 0, inSeason: true };
    const before = scoreItinerary(it0, route, p, k);
    const blank = clone(k);
    for (const s of it0.stays) if (s.stop !== "airport") blank.stops[s.stop].months = {};
    const after = scoreItinerary(it0, route, p, blank);
    console.log(`A11 | stays ${it0.stays.map((s) => s.stop + ":" + (k.stops[s.stop].months[5]?.score ?? "-")).join(",")} | season known ${before.parts.season.toFixed(2)} -> unknown ${after.parts.season.toFixed(2)} | total ${before.total.toFixed(3)} -> ${after.total.toFixed(3)}`);
    expect(after.parts.season).toBeLessThanOrEqual(before.parts.season);
  }, 120_000);
});
