import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { keepBeach, nightsSplit, planPrice, planQuery, type Answers } from "@/lib/planner";
import { sayEn } from "@/i18n/say";
import { beachPlan, shorten, spreadNights, type Day } from "./days";
import { derive, planFromQuery, planToQuery } from "./plan";
import { bookedDays } from "./in-trip";

// Beach nights (Dulan, 2026-12-11): Beaches or Surf picked in Kotiya keeps the beach nights in a shorter trip; at most 6 nights in one
// beach hotel, then a second beach; a guest who did not pick Beaches or Surf gets extra nights at the trip's own stops first.
const day = (dayLabel: string, placeText: string): Day => ({ dayLabel, placeText, title: placeText, effort: "Easy", included: [], addOns: [] });
const D3: Day[] = [day("Day 1", "Airport to Kandy"), day("Day 2–3", "Ella"), day("Day 4–5", "Mirissa"), day("Day 6", "Mirissa to the airport")];

describe("where extra beach nights go", () => {
  it("fills the first beach up to 6 nights, then the next", () => {
    expect(beachPlan({}, 4)).toEqual([["mirissa", 4]]);
    expect(beachPlan({}, 6)).toEqual([["mirissa", 6]]);
    expect(beachPlan({}, 10)).toEqual([["mirissa", 6], ["galle", 4]]);
    expect(beachPlan({ mirissa: 8 }, 2)).toEqual([["galle", 2]]); // the trip's own 8 nights count
    expect(beachPlan({}, 14)).toEqual([["mirissa", 6], ["galle", 6], ["hikkaduwa", 2]]);
    expect(beachPlan({ mirissa: 2, galle: 1 }, 8)).toEqual([["mirissa", 4], ["hikkaduwa", 4]]); // not back to Galle, already left
    expect(beachPlan({}, 8, true)).toEqual([["trinco", 6], ["arugam", 2]]);
    expect(beachPlan({}, 14, true)).toEqual([["trinco", 6], ["arugam", 8]]); // the last beach takes what is left
  });
  it("never starts a new beach for one night", () => {
    expect(beachPlan({ mirissa: 2 }, 5)).toEqual([["mirissa", 3], ["galle", 2]]);
    expect(beachPlan({}, 7)).toEqual([["mirissa", 5], ["galle", 2]]);
  });
});

describe("a shorter trip", () => {
  it("cuts the beach first, or last when Beaches or Surf was picked", () => {
    expect(shorten(D3, 1).changes.map((c) => c.place)).toEqual(["Mirissa"]);
    expect(shorten(D3, 1, { keepBeach: true }).changes.map((c) => c.place)).toEqual(["Ella"]);
    expect(shorten(D3, 2, { keepBeach: true }).changes.map((c) => [c.place, c.to])).toEqual([["Ella", 1], ["Mirissa", 1]]); // nothing else left to cut
  });
  it("keeps the flag in the link", () => {
    const t = { routes: [], places: {}, prices: {}, tickets: {}, treatment: null } as unknown as TripDetail;
    expect(planFromQuery(t, "kb=1").kb).toBe(true);
    expect(planToQuery({ ...planFromQuery(t, "kb=1") }).get("kb")).toBe("1");
    expect(planFromQuery(t, "").kb).toBeUndefined();
  });
});

describe("extra nights at the trip's stops", () => {
  it("shortest stays first, one each per round, at most 3 a stop; never the airport or a beach", () => {
    expect(spreadNights([["airport", 1], ["kandy", 1], ["ella", 2], ["mirissa", 2]], 3)).toEqual({ xn: { kandy: 2, ella: 1 }, left: 0 });
    expect(spreadNights([["kandy", 1], ["ella", 2]], 8)).toEqual({ xn: { kandy: 3, ella: 3 }, left: 2 });
  });
  it("Kotiya: Beaches or Surf → by the sea; else at the stops first", () => {
    expect(keepBeach({ feel: ["beach"] })).toBe(true);
    expect(keepBeach({ sp: ["surf"] })).toBe(true);
    expect(keepBeach({ feel: ["hist"] })).toBe(false);
  });
});

describe("on the real trips", () => {
  it("over 6 beach nights the trip page and Your trip show a second beach", async () => {
    const t = (await getTripDetail("grand-island")) as TripDetail; // 8 nights in Mirissa and 1 in Galle already: the second beach is Hikkaduwa
    const d = derive(t, planFromQuery(t, "adults=2&nd=4"));
    expect(d.beachParts).toEqual([["hikkaduwa", 4]]);
    const two = derive(t, planFromQuery(t, "adults=2&nd=0"));
    expect(d.stay.hikkaduwa).toBe(4);
    expect(d.stay.galle).toBe(two.stay.galle);
    const lines = bookedDays(t, planFromQuery(t, "adults=2&nd=4"), sayEn("InTrip"));
    expect(lines.filter((x) => /by the sea/.test(x.title)).map((x) => [x.place, x.last - x.first + 1])).toEqual([["The south coast", 4]]);
    expect(two.beachParts).toEqual([]);
  }, 60_000);

  it("two beaches: one line each, named, in order before the flight home", async () => {
    const t = (await getTripDetail("the-classic")) as TripDetail, p = planFromQuery(t, "adults=2&nd=10"), d = derive(t, p);
    const own = derive(t, planFromQuery(t, "adults=2")).stay;
    expect(d.beachParts.reduce((a, x) => a + x[1], 0)).toBe(10);
    expect(d.beachParts.length).toBe(2);
    d.beachParts.slice(0, -1).forEach(([b, n]) => expect((own[b] ?? 0) + n).toBeLessThanOrEqual(6));
    const sea = bookedDays(t, p, sayEn("InTrip")).filter((x) => /by the sea/.test(x.title));
    expect(sea.map((x) => x.place)).toEqual(d.beachParts.map(([b]) => t.places[b].name));
    expect(sea[1].first).toBe(sea[0].last + 1);
  }, 60_000);

  it("Kotiya's link and price match the trip page, with nights at the stops or by the sea", async () => {
    const D = await getPlannerData();
    for (const [feel, slug] of [[["hist"], "the-classic"], [["beach"], "the-classic"], [["hist"], "family-island"]] as [Answers["feel"], string][]) {
      const t = D.trips[slug], td = (await getTripDetail(slug)) as TripDetail;
      const a = { who: "couple", mon: 1, len: t.nights + 3, feel, level: "Boutique", pace: [], do: [] } as Answers;
      const s = nightsSplit(a, t), q = planQuery(a, t), d = derive(td, planFromQuery(td, q.toString()));
      if (keepBeach(a)) expect(s).toEqual({ nd: 3, xn: {} });
      else { expect(s.nd).toBe(0); expect(Object.values(s.xn).reduce((x, k) => x + k, 0)).toBe(3); expect(q.get("xn")).toBeTruthy(); }
      expect(d.nights, slug).toBe(t.nights + 3);
      expect(d.price.total, `${slug} ${feel}`).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
    }
  }, 120_000);

  it("a shorter trip from Kotiya with Beaches keeps the beach (kb=1)", async () => {
    const D = await getPlannerData(), t = D.trips["the-classic"], td = (await getTripDetail("the-classic")) as TripDetail;
    const a = { who: "couple", mon: 1, len: t.nights - 1, feel: ["beach"], level: "Boutique", pace: [], do: [] } as Answers;
    const q = planQuery(a, t);
    expect(q.get("kb")).toBe("1");
    const keep = derive(td, planFromQuery(td, q.toString())), cut = derive(td, planFromQuery(td, q.toString().replace("kb=1", "")));
    expect(keep.nights).toBe(cut.nights);
    const beach = (x: typeof keep) => ["mirissa", "trinco", "galle", "arugam", "hikkaduwa"].reduce((n, p) => n + (x.stay[p] ?? 0), 0);
    expect(beach(keep)).toBeGreaterThanOrEqual(beach(cut));
  }, 60_000);
});
