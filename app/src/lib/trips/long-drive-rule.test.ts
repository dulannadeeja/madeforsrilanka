import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { derive, planFromQuery } from "./plan";
import { dayLoad, type LoadData } from "./day-load";

// Dulan, 2026-12-14 (decisions.md): a long drive (over 6 h driving or 10 h in all) is accepted only on an airport day.
// The one exception, the move to the extra beach nights, is not a trip day, so it is not here.
describe("long drives only on an airport day (Dulan, 2026-12-14)", () => {
  it("no planned day of any trip or route is too long, except the landing day and the drive to the airport", async () => {
    const P = await getPlannerData(), bad: string[] = [];
    for (const slug of Object.keys(P.trips)) {
      const t = (await getTripDetail(slug)) as TripDetail;
      const ld: LoadData = { legs: t.legs, coords: t.coords, things: t.experiences, points: t.costData?.acts };
      for (const r of t.routes) {
        const d = derive(t, planFromQuery(t, `route=${r.variant}`));
        for (const x of d.rows) {
          if (x.from === "airport" || x.to === "airport") continue;
          const L = dayLoad(x, x.included, ld);
          if (L.over) bad.push(`${slug}/${r.variant} ${x.dayLabel} ${x.from}→${x.to}: ${L.driving} min driving, ${L.minutes} min in all`);
        }
      }
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("a thing at the start or on the way counts only its detour (second audit: these days read 7–8 h before)", async () => {
    for (const [slug, i, thing] of [["culture-temples", 2, "dambulla"], ["wildlife-whales", 2, "udawalawe"], ["little-trackers", 8, "udawalawe"]] as const) {
      const t = (await getTripDetail(slug)) as TripDetail, ld: LoadData = { legs: t.legs, coords: t.coords, things: t.experiences, points: t.costData?.acts };
      const x = derive(t, planFromQuery(t, "")).rows[i], road = (t.legs[`${x.from}|${x.to}`] ?? t.legs[`${x.to}|${x.from}`]).minutes;
      expect(x.included, slug).toContain(thing);
      const L = dayLoad(x, x.included, ld);
      expect(L.driving, slug).toBeGreaterThanOrEqual(road);
      expect(L.driving, slug).toBeLessThanOrEqual(road + 30);
      expect(L.over, slug).toBe(false);
    }
  }, 60_000);
});
