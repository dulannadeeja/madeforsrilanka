import { describe, expect, it } from "vitest";
import { firstPlan, planFromQuery, planToQuery, type Plan } from "./plan";
import type { TripDetail } from "@/lib/data/trip";
import type { Day } from "./days";

// Only the fields planFromQuery reads.
const dy = (included: string[]) => [{ dayLabel: "Day 1–3", placeText: "Airport to Kandy", title: "Kandy", effort: "Easy", included, addOns: [] }, { dayLabel: "Day 4", placeText: "Kandy to the airport", title: "Home", effort: "Easy", included: [], addOns: [] }];
const t = { slug: "the-classic", routes: [{ variant: "main", days: dy(["sigiriya"]) }, { variant: "s", days: dy(["sigiriya", "galle"]) }],
  treatment: null, prices: { whales: {}, cook: {} }, tickets: { sigiriya: {}, galle: {}, yala: {} } } as unknown as TripDetail;

describe("a plan survives its link (Book, Kotiya, Send me this plan)", () => {
  it("round trip", () => {
    const p: Plan = { ...firstPlan(t), adults: 3, kids: [4, 12], rooms: 2, style: "Family", level: "Luxury", hs: { kandy: "Simple", ella: "Boutique" }, own: false,
      nd: 2, mob: true, nc: true, fly: true, ayx: true, lang: "German", up: false, adds: ["whales"], drop: ["sigiriya", "galle"], variant: "s" };
    expect(planFromQuery(t, planToQuery(p).toString())).toEqual(p);
  });
  it("ignores values we don't sell", () => {
    const p = planFromQuery(t, "adults=99&ages=40,3&level=Palace&nd=50&adds=gems,cook&route=x&hs=kandy:Gold");
    expect(p).toEqual({ ...firstPlan(t), kids: [3], style: "Family", adds: ["cook"] });
  });
  it("a removed activity must be one this route includes, with a ticket price (Dulan, 2026-12-04)", () => {
    expect(planFromQuery(t, "drop=sigiriya,galle,yala,gems").drop).toEqual(["sigiriya"]); // galle is only on route s; yala on no route
    expect(planFromQuery(t, "route=s&drop=galle,galle").drop).toEqual(["galle"]);
  });
});

const d = (dayLabel: string, placeText: string, o: Partial<Day> = {}): Day => ({ dayLabel, placeText, title: placeText, effort: "Easy", included: [], addOns: [], ...o });
const tc = { slug: "x", routes: [{ variant: "main", days: [d("Day 1", "Airport to Kandy"), d("Day 2–4", "Kandy"), d("Day 5–6", "Ayurveda stay", { title: "Ayurveda treatment" }), d("Day 7–9", "Ella", { addOns: ["adams"] }), d("Day 10", "Ella to the airport")] },
  { variant: "s", days: [d("Day 1", "Airport to Kandy"), d("Day 2–3", "Ella")] }],
  places: { kandy: {}, ella: {} }, treatment: null, prices: { whales: {} }, tickets: {} } as unknown as TripDetail;

describe("S7b: Kotiya 1's shorter-trip parts in old links (switchover, Dulan 2026-12-30)", () => {
  it("cut, sug, kb and a negative nd are not read and not written: the trip opens at its own nights", () => {
    expect(planFromQuery(tc, "cut=1:2,3:1&sug=ella:adams&kb=1&nd=-3&xn=ella:1")).toEqual({ ...firstPlan(tc), xn: { ella: 1 } });
    const q = planToQuery({ ...firstPlan(tc), xn: { ella: 1 } });
    for (const k of ["cut", "sug", "kb", "nd"]) expect(q.has(k), k).toBe(false);
  });
});
