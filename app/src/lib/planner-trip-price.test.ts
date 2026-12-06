import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { planPrice, planQuery, type Answers } from "@/lib/planner";
import { derive, planFromQuery } from "@/lib/trips/plan";

describe("Kotiya's price is the trip page's price", () => {
  it("with and without No hard climbs (Dulan, 2026-12-06)", async () => {
    const D = await getPlannerData();
    for (const slug of ["grand-island", "the-classic", "family-island"]) {
      const t = D.trips[slug], td = (await getTripDetail(slug)) as TripDetail, totals: number[] = [];
      for (const pace of [[], ["noclimb"]] as NonNullable<Answers["pace"]>[]) {
        const a = { who: "couple", mon: 1, len: t.nights, feel: ["hist"], level: "Boutique", pace, do: [] } as Answers;
        const p = planPrice(a, t, D.settings, D.prices, D.vehicles), d = derive(td, planFromQuery(td, planQuery(a, t).toString()));
        expect(d.price.total, `${slug} ${pace}`).toBe(p.total);
        totals.push(p.total);
      }
      expect(totals[1], `${slug}: the climb's ticket comes off`).toBeLessThan(totals[0]);
    }
  }, 120_000);
});
