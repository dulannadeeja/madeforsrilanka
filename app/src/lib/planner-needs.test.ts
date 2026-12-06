import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { chooseTrip, needsOf, planQuery, specials, type Answers } from "@/lib/planner";
import { planFromQuery, planToQuery } from "@/lib/trips/plan";

// Needs in "Anything special?" (Dulan, 2026-12-06): step-free room, vegan food, a pool.
describe("needs", () => {
  const ask = (sp: Answers["sp"]): Answers => ({ who: "couple", hm: 0, pace: [], mob: 0, mon: 1, len: 10, feel: ["hist"], sp, level: "Boutique" });
  it("never change the trip, and go with the plan to the trip page", async () => {
    const D = await getPlannerData(), pick = (a: Answers) => chooseTrip(a, D.trips, D.match, D.things);
    const plain = pick(ask([])), told = pick(ask(["stepfree", "vegan", "pool"]));
    expect(told.slug).toBe(plain.slug);
    expect(specials(ask(["vegan", "surf"]))).toEqual(["surf"]);
    expect(needsOf(ask(["pool", "stepfree"]))).toEqual(["stepfree", "pool"]);
    const q = planQuery(ask(["vegan", "pool"]), told);
    expect(q.get("needs")).toBe("vegan,pool");
    const t = (await getTripDetail(told.slug)) as TripDetail, p = planFromQuery(t, q.toString());
    expect(p.needs).toEqual(["vegan", "pool"]);
    expect(new URLSearchParams(planToQuery(p).toString()).get("needs")).toBe("vegan,pool");
    expect(planFromQuery(t, "adults=2&needs=pool,spa,stepfree").needs).toEqual(["stepfree", "pool"]); // unknown values are ignored
  }, 120_000);
  it("every ready trip knows its longest drive", async () => {
    const D = await getPlannerData();
    for (const t of Object.values(D.trips)) { expect((t.longest?.minutes ?? 0) + (t.airport?.arrive ?? 0)).toBeGreaterThan(0); expect(t.longest?.from ?? "").not.toMatch(/Airport/); expect(t.longest?.to ?? "").not.toMatch(/Airport/); }
  }, 120_000);
});
