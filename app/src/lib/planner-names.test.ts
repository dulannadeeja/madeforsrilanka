import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { AYUR_TRIPS, CLASSIC_LOOP, CORE_TRIPS, HONEYMOON_TRIPS, SPECIAL_TRIPS, SWAPS } from "@/lib/planner";

// Trips and things named in the planner's code must be in the data (Dulan, 2026-12-09): a renamed or hidden one
// fails here, before the site goes live, instead of a rule quietly stopping.
describe("names in the planner's code", () => {
  it("every trip named in the code is a listed trip", async () => {
    const D = await getPlannerData();
    const named = [...Object.values(AYUR_TRIPS), ...Object.values(HONEYMOON_TRIPS), ...CORE_TRIPS.summer, ...CORE_TRIPS.main, ...CLASSIC_LOOP,
      ...Object.values(SPECIAL_TRIPS).map(([trip]) => trip).filter((x): x is string => !!x)];
    expect(named.filter((slug) => !D.trips[slug])).toEqual([]);
  }, 120_000);
  it("every thing to do named in the code exists and is live", async () => {
    const D = await getPlannerData(), live = new Set(Object.values(D.trips).flatMap((t) => [...t.adds, ...t.included]));
    const named = [...Object.values(SPECIAL_TRIPS).flatMap(([, ids]) => ids), ...Object.keys(SWAPS), ...Object.values(SWAPS).flat()];
    expect(named.filter((id) => !D.things[id])).toEqual([]);
    // each "Anything special?" chip keeps at least one thing a trip still offers, except the chips no ready trip has yet
    // (scuba diving and the north: "We plan it with you", decisions.md 2026-12-06)
    const noneYet = ["diving", "north"];
    for (const [chip, [, ids]] of Object.entries(SPECIAL_TRIPS)) if (!noneYet.includes(chip)) expect(ids.some((id) => live.has(id)), chip).toBe(true);
  }, 120_000);
});
