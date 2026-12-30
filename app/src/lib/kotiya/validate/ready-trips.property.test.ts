// Each of today's ready trips, read by Kotiya 2.0's ready-trip adapter.
import { beforeAll, describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { getDb } from "@/lib/data/db";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { firstPlan } from "@/lib/trips/plan";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { fromReadyTrip } from "../adapters/ready-trip";

let K: Knowledge;
beforeAll(async () => { K = await loadKnowledge(await getDb()); }, 120_000);

describe("today's trips through the new checker", () => {
  // Switchover S7b (Dulan 2026-12-30): the property run of Kotiya 1's choices through the trip page ended here. Kotiya 1's
  // shorter trips (cut=) no longer open shorter on a ready trip page; Kotiya 1 was deleted in S8.
  it("the first plan of each of today's trips has the trip's nights", async () => {
    const c = await getCatalog(), slugs = c.trips.map((t) => t.slug).filter((s) => !c.redirects[s]);
    expect(slugs).toHaveLength(31);
    for (const slug of slugs) {
      const td = (await getTripDetail(slug)) as TripDetail;
      expect(fromReadyTrip(td, firstPlan(td), null, K).totalNights, slug).toBe(td.nights);
    }
  }, 120_000);
});
