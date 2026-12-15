import { describe, expect, it } from "vitest";
import { cutTotal, firstPlan, planFromQuery, planToQuery, type Plan } from "./plan";
import type { TripDetail } from "@/lib/data/trip";
import type { Day } from "./days";

// Only the fields planFromQuery reads.
// A 3-night stay, so the link's nd -1 is within what the route can lose (planFromQuery clamps a deeper nd).
const dy = (included: string[]) => [{ dayLabel: "Day 1–3", placeText: "Airport to Kandy", title: "Kandy", effort: "Easy", included, addOns: [] }, { dayLabel: "Day 4", placeText: "Kandy to the airport", title: "Home", effort: "Easy", included: [], addOns: [] }];
const t = { slug: "the-classic", routes: [{ variant: "main", days: dy(["sigiriya"]) }, { variant: "s", days: dy(["sigiriya", "galle"]) }],
  treatment: null, prices: { whales: {}, cook: {} }, tickets: { sigiriya: {}, galle: {}, yala: {} } } as unknown as TripDetail;

describe("a plan survives its link (Book, Kotiya, Send me this plan)", () => {
  it("round trip", () => {
    const p: Plan = { ...firstPlan(t), adults: 3, kids: [4, 12], rooms: 2, style: "Family", level: "Luxury", hs: { kandy: "Simple", ella: "Boutique" }, own: false,
      nd: -1, mob: true, nc: true, fly: true, ayx: true, lang: "German", up: false, adds: ["whales"], drop: ["sigiriya", "galle"], variant: "s" };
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

// Kotiya's cuts and suggestions (Dulan, 2026-12-11): `cut` names the route day (0-based), `sug` a place and an add-on of a day there.
const d = (dayLabel: string, placeText: string, o: Partial<Day> = {}): Day => ({ dayLabel, placeText, title: placeText, effort: "Easy", included: [], addOns: [], ...o });
const tc = { slug: "x", routes: [{ variant: "main", days: [d("Day 1", "Airport to Kandy"), d("Day 2–4", "Kandy"), d("Day 5–6", "Ayurveda stay", { title: "Ayurveda treatment" }), d("Day 7–9", "Ella", { addOns: ["adams"] }), d("Day 10", "Ella to the airport")] },
  { variant: "s", days: [d("Day 1", "Airport to Kandy"), d("Day 2–3", "Ella")] }],
  places: { kandy: {}, ella: {} }, treatment: null, prices: { whales: {} }, tickets: {} } as unknown as TripDetail;

describe("Kotiya's cut nights and suggestions in the link", () => {
  it("round trip", () => {
    const p: Plan = { ...firstPlan(tc), cut: { 1: 2, 3: 1 }, sug: { ella: "adams" }, xn: { ella: 1 } };
    const q = planToQuery(p);
    expect(q.get("cut")).toBe("1:2,3:1");
    expect(q.get("sug")).toBe("ella:adams");
    expect(planFromQuery(tc, q.toString())).toEqual(p);
    expect(cutTotal(p)).toBe(3);
    expect(planToQuery(firstPlan(tc)).has("cut")).toBe(false);
    expect(planToQuery(firstPlan(tc)).has("sug")).toBe(false);
  });
  it("drops cuts that name no stay, the airport drive, a treatment day, or cut it to nothing", () => {
    expect(planFromQuery(tc, "cut=9:1").cut).toBeUndefined(); // no such day
    expect(planFromQuery(tc, "cut=4:1").cut).toBeUndefined(); // the drive to the airport
    expect(planFromQuery(tc, "cut=2:1").cut).toBeUndefined(); // treatment
    expect(planFromQuery(tc, "cut=3:99").cut).toBeUndefined(); // not 1-13
    expect(planFromQuery(tc, "cut=3:0,1:x,a:1,1.5:1").cut).toBeUndefined();
    expect(planFromQuery(tc, "cut=3:3").cut).toBeUndefined(); // leaves 0 nights
    expect(planFromQuery(tc, "cut=3:2,1:3,0:1").cut).toEqual({ 3: 2 }); // day 0 sleeps 1 night; 1:3 leaves none
    expect(planFromQuery(tc, "route=s&cut=3:1").cut).toBeUndefined(); // the route s has no day 3
    expect(planFromQuery(tc, "route=s&cut=1:1").cut).toEqual({ 1: 1 });
  });
  it("drops suggestions for an unknown place, an unknown thing, or a thing not at that place", () => {
    expect(planFromQuery(tc, "sug=ella:adams").sug).toEqual({ ella: "adams" });
    expect(planFromQuery(tc, "sug=ella:gems").sug).toBeUndefined();
    expect(planFromQuery(tc, "sug=kandy:adams").sug).toBeUndefined();
    expect(planFromQuery(tc, "sug=mars:adams").sug).toBeUndefined();
    expect(planFromQuery(tc, "route=s&sug=ella:adams").sug).toBeUndefined(); // that route has no such add-on
  });
});
