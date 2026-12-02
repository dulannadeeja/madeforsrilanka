import { describe, expect, it } from "vitest";
import { firstPlan, planFromQuery, planToQuery, type Plan } from "./plan";
import type { TripDetail } from "@/lib/data/trip";

// Only the fields planFromQuery reads.
const t = { slug: "the-classic", routes: [{ variant: "main" }, { variant: "s" }], treatment: null, prices: { whales: {}, cook: {} } } as unknown as TripDetail;

describe("a plan survives its link (Book, Kotiya, Send me this plan)", () => {
  it("round trip", () => {
    const p: Plan = { ...firstPlan(t), adults: 3, kids: [4, 12], rooms: 2, style: "Family", level: "Luxury", hs: { kandy: "Simple", ella: "Boutique" }, own: false,
      nd: -1, mob: true, fly: true, ayx: true, lang: "German", up: false, adds: ["whales"], variant: "s" };
    expect(planFromQuery(t, planToQuery(p).toString())).toEqual(p);
  });
  it("ignores values we don't sell", () => {
    const p = planFromQuery(t, "adults=99&ages=40,3&level=Palace&nd=50&adds=gems,cook&route=x&hs=kandy:Gold");
    expect(p).toEqual({ ...firstPlan(t), kids: [3], style: "Family", adds: ["cook"] });
  });
});
