import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { leg, tripFacts } from "./days";
import { tripKm } from "./cost-info";

// The cost model's km include the drive back to the airport (cost-info.ts line 3), also when a trip's days stop before it.
describe("cost km", () => {
  it("First Love ends at Galle: the drive back to the airport is counted once, and extra beach nights replace it", async () => {
    const t = (await getTripDetail("the-classic")) as TripDetail, days = t.routes[0].days, data = t.costData;
    const inDays = tripFacts(days, data.legs, data.coords, { home: false }).km, home = leg("galle", "airport", data.legs, data.coords)!.km;
    const base = tripKm(days, { data });
    expect(base).toBeGreaterThanOrEqual(inDays + home);
    const k = (a: string, b: string) => leg(a, b, data.legs, data.coords)!.km;
    expect(tripKm(days, { data, beachNights: 2 }) - base).toBe(k("galle", "mirissa") + k("mirissa", "airport") - home);
  }, 120_000);
});
