// A08: on the day into Ella with the train, the scheduler counts only the drive to the station (Nanu Oya, near Nuwara Eliya),
// but the exported day.driveMin keeps the full road to Ella. Ranking (pace, Slower pace) reads driveMin.
// Requirement: exported drive = the road actually driven (checker's roadOf).
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { roadOf } from "@/lib/kotiya/validate/rules";
import { base, knowledge } from "./helpers";

describe("A08 driveMin on the train day", () => {
  it("driveMin equals the checker's road on every day of trips with the Ella train", async () => {
    const k = await knowledge();
    const bad: string[] = [];
    let trainDays = 0;
    for (const tiles of [["tea"], ["tea", "adv"], ["hist", "tea"], ["loc"]]) for (const nights of [7, 8, 10, 12]) for (const month of [0, 2, 7]) {
      const r = planTrips(base({ tiles, nights, month, chips: ["train"] }), k);
      for (const o of r.options) for (const d of o.itinerary.days) {
        if (!d.items.some((i) => i.thing === "train")) continue;
        trainDays++;
        const road = roadOf(d, k);
        if (road !== d.driveMin) bad.push(`${JSON.stringify(tiles)} ${nights}N m${month} ${o.role} day ${d.n} ${d.from}->${d.stop}: driveMin ${d.driveMin}, road actually driven ${road}`);
      }
    }
    console.log(`train days seen: ${trainDays}`);
    console.log([...new Set(bad)].slice(0, 10).join("\n"));
    expect(trainDays).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600_000);
});
