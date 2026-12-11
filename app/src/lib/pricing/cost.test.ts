import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COST_SETTINGS, VEHICLE_COSTS } from "@/db/price-keys";
import { activityKm, tripCost, tripKm, type CostData } from "@/lib/trips/cost-info";
import type { Day } from "@/lib/trips/days";
import { planPrice, type PlannerTrip } from "@/lib/planner";
import { costModelOn, driverStayRate, hireDayRate, optionSelling, paidKm, priceHire, priceTrip, transportCost, tripVehicle, withMargin, type TripCost } from "./index";
import { coords, experiences, legs, settings, vehicles } from "./test-context";

/** Cost + margin (decisions.md 2026-12-04). All numbers here are the SAMPLE costs and margins in price-keys.ts. */
const on = { ...settings, "pricing.cost_model": 1 };
const cost = (km: number, tickets: TripCost["tickets"] = []): TripCost => ({ km, tickets, vehicles: VEHICLE_COSTS });
const amounts = (r: { lines: { key: string; amount: number }[] }) => Object.fromEntries(r.lines.map((l) => [l.key, l.amount]));

describe("cost model: switch and rounding", () => {
  it("is off until the owner's numbers are in", () => {
    expect(costModelOn(settings)).toBe(false);
    expect(costModelOn(on)).toBe(true);
  });
  it("adds the margin and rounds up to whole USD, never below cost", () => {
    expect(withMargin(100, on, "hotels")).toBe(110); // 10 %: exactly 110, not 111 from a float error
    expect(withMargin(101, on, "hotels")).toBe(112); // 111.1 → 112
    expect(withMargin(60, on, "tickets")).toBe(60); // 0 %
    expect(withMargin(757, on, "transport")).toBe(947); // 946.25 → 947
  });
  it("adds the safety % to the km we pay for", () => expect(paidKm(1000, on)).toBe(1100));
  it("picks the vehicle by group size, as the fixed prices do", () => {
    expect([1, 2, 3, 6, 7].map((h) => tripVehicle(h, false))).toEqual(["car", "car", "van", "van", "large"]);
    expect(tripVehicle(2, true)).toBe("x4");
    expect(tripVehicle(4, true)).toBe("van");
  });
  it("pays the driver-guide and vehicle for nights + 1 days, and every km", () => {
    // (guide 30 + car 35) × 8 days + 0.12 × 1100 km + stay 15 × 7 nights
    expect(transportCost(8, 1000, 7, VEHICLE_COSTS.car, on)).toBeCloseTo(520 + 132 + 105);
  });
});

describe("cost model: a round trip", () => {
  const tickets = [{ id: "temple", name: "Temple", adultUsd: 30, childUsd: 15, groupUsd: 0 }];
  it("needs the trip's km and tickets", () => {
    expect(() => priceTrip({ adults: 2, level: "Simple" }, 7, on)).toThrow();
  });
  it("prices each line from cost + its margin; the total is rounded up to USD 5 in the car line", () => {
    const r = priceTrip({ adults: 2, level: "Simple", cost: cost(1000, tickets) }, 7, on);
    // car 757 × 1.25 = 947 (+1 to round 1469 up to 1470); hotels 1 room × 60 × 7 × 1.1 = 462; tickets 2 × 30, no margin
    expect(amounts(r)).toEqual({ car: 948, hotels: 462, tickets: 60 });
    expect(r.total).toBe(1470);
    expect(r.perPerson).toBe(735);
    // what each line costs us, saved with a booking (step 7.7): profit = 1470 − (757 + 420 + 60)
    expect(r.lines.map((l) => l.cost)).toEqual([757, 420, 60]);
  });
  it("own hotels: the guide's stay is its own line, at the rate shown", () => {
    const r = priceTrip({ adults: 2, level: "Simple", ownHotels: true, cost: cost(1000, tickets) }, 7, on);
    expect(driverStayRate(on)).toBe(19); // 15 × 1.25 = 18.75 → 19
    // car (65 × 8 + 132) × 1.25 = 815; stay 19 × 7 = 133; tickets 60 → 1008, rounded to 1010
    expect(amounts(r)).toEqual({ car: 817, driverStay: 133, tickets: 60 });
    expect(r.lines.map((l) => l.cost)).toEqual([652, 105, 60]); // the guide's stay costs 15 × 7
  });
  it("children: under 6 free, 6–11 at the child price; 3–6 guests go by van", () => {
    const r = priceTrip({ adults: 2, childAges: [4, 8], level: "Simple", cost: cost(0, tickets) }, 7, on);
    expect(amounts(r).tickets).toBe(30 + 30 + 15);
    // car ((30 + 50) × 8 + stay 15 × 7) × 1.25 = 931.25 → 932; hotels 2 rooms × 60 × 7 × 1.1 = 924; 932 + 924 + 75 = 1931 → 1935
    expect(amounts(r).car).toBe(936);
    expect(amounts(r).hotels).toBe(924);
  });
  it("hotels changed one by one use the cost rates", () => {
    const r = priceTrip({ adults: 2, level: "Simple", cost: { ...cost(0), stay: { kandy: 2 }, perStop: { kandy: "Boutique" } } }, 7, on);
    expect(amounts(r).hotels).toBe(withMargin(60 * 7 + (115 - 60) * 2, on, "hotels"));
  });
  it("extras use the extras margin", () => {
    const r = priceTrip({ adults: 2, level: "Simple", honeymoon: true, ayurvedaAddon: true, cost: cost(0) }, 7, on);
    expect(amounts(r).honeymoon).toBe(48); // 40 × 1.2
    expect(amounts(r).ayurveda).toBe(324); // 45 × 3 days × 2 people × 1.2
  });
  it("the fixed prices are used while the switch is off, even with a cost given", () => {
    expect(priceTrip({ adults: 2, level: "Simple", cost: cost(5000) }, 7, settings)).toEqual(priceTrip({ adults: 2, level: "Simple" }, 7, settings));
  });
});

describe("cost model: km of a trip", () => {
  const days: Day[] = [
    { dayLabel: "Day 1–2", placeText: "Airport to Kandy", title: "", effort: "Easy", included: ["temple"], addOns: ["walk"] },
    { dayLabel: "Day 3", placeText: "Kandy to the airport", title: "", effort: "Easy", included: [], addOns: [] },
  ];
  const data: CostData = {
    legs: { "airport|kandy": { km: 100, minutes: 180 }, "kandy|mirissa": { km: 200, minutes: 300 }, "mirissa|airport": { km: 150, minutes: 200 } },
    coords: { airport: [7.18, 79.88], kandy: [7.29, 80.63], mirissa: [5.95, 80.46] },
    acts: { temple: { lat: null, lng: null, kmFromStay: 10 }, walk: { lat: null, lng: null, kmFromStay: 20 }, far: { lat: 7.29, lng: 80.73, kmFromStay: null } },
    tickets: { temple: { id: "temple", name: "Temple", adultUsd: 30, childUsd: 15, groupUsd: 0 } }, vehicles: VEHICLE_COSTS,
  };
  it("road km + each included activity from its stop and back", () => expect(tripKm(days, { data })).toBe(210));
  it("a removed activity takes its km and ticket off", () => {
    expect(tripKm(days, { data, drop: ["temple"] })).toBe(200);
    expect(tripCost(days, { data, drop: ["temple"] }).tickets).toEqual([]);
    expect(tripCost(days, { data }).tickets.map((k) => k.id)).toEqual(["temple"]);
  });
  it("an added extra adds its km", () => expect(tripKm(days, { data, adds: ["walk"] })).toBe(230));
  it("beach nights add the drive to the beach and from it to the airport", () => expect(tripKm(days, { data, beachNights: 2 })).toBe(210 + 200 + 150 - 100));
  it("without saved Google Maps km, the road estimate there and back", () => {
    const one = activityKm("kandy", data.acts.far, data.coords);
    expect(one).toBeGreaterThan(0);
    expect(one % 2).toBe(0);
    expect(activityKm("kandy", undefined, data.coords)).toBe(0);
  });
});

describe("cost model: planner, things to do and car hire", () => {
  it("the planner adds the beach and extras' km", () => {
    const t: PlannerTrip = { slug: "x", name: "X", nights: 7, maxShort: 0, stops: "", included: [], adds: [], hard: [], hardInc: [], treatment: null,
      cost: { km: 1000, tickets: [], addKm: { walk: 20 }, beach: { last: "kandy", east: false, legs: {} } } };
    const p = planPrice({ who: "couple", level: "Simple", do: ["walk"] } as never, t, on, {}, VEHICLE_COSTS);
    expect(p).toEqual(priceTrip({ adults: 2, level: "Simple", addOnIds: ["walk"], cost: { km: 1020, tickets: [], vehicles: VEHICLE_COSTS }, beachNights: 0, shorterBy: 0,
      childAges: [], honeymoon: false, ayurvedaAddon: false, treatment: null }, 7, on, {}));
  });
  it("a thing to do sells at cost + the things margin once a cost is entered", () => {
    const o = { priceFor2Usd: 90, extraPersonUsd: 30, costFor2Usd: 80, costExtraPersonUsd: 20 };
    expect(optionSelling(o, on)).toMatchObject({ priceFor2Usd: 92, extraPersonUsd: 23 });
    expect(optionSelling(o, settings)).toBe(o);
    expect(optionSelling({ ...o, costFor2Usd: null }, on).priceFor2Usd).toBe(90); // no cost yet: the fixed price
  });
  it("car hire: guide + vehicle per day, every km + the safety %, the guide's stay; tolls at cost", () => {
    const V = vehicles.map((v) => ({ ...v, cost: VEHICLE_COSTS[v.id] }));
    const plan = { adults: 2, children: 0, start: "airport", end: "airport", days: [{ sleepAt: "kandy" }, { sleepAt: "kandy", dayOut: true }] };
    const r = priceHire(plan, on, V, legs, coords, experiences), L = amounts(r), days = r.dayCount;
    expect(hireDayRate(V.find((v) => v.id === "car")!, on)).toBe(82); // (30 + 35) × 1.25 = 81.25 → 82
    expect(L.extraKm).toBe(withMargin(0.12 * paidKm(r.km, on), on, "transport"));
    expect(L.driverStay).toBe((days - 1) * 19);
    expect(L.tolls).toBe(r.rows.reduce((a, x) => a + x.tollUsd, 0));
    const day = withMargin(65 * days, on, "transport");
    expect(L.dayRate - day).toBeGreaterThanOrEqual(0);
    expect(L.dayRate - day).toBeLessThan(5);
    expect(r.total % 5).toBe(0);
    expect(r.lines.find((l) => l.key === "dayRate")!.cost).toBe(65 * days);
    expect(r.lines.find((l) => l.key === "tolls")!.cost).toBe(L.tolls);
    expect(() => priceHire(plan, on, vehicles, legs, coords, experiences)).toThrow(); // no cost entered for the vehicle
  });
});

describe("cost model: the live database migration", () => {
  const sql = readFileSync(new URL("../../db/migrations/0011_cost_model.sql", import.meta.url), "utf8");
  it("adds every cost setting as a sample, without changing rows that exist", () => {
    for (const c of COST_SETTINGS) expect(sql).toContain(`VALUES ('${c.key}', ${c.valueUsd}, `);
    expect(sql.match(/ON CONFLICT \("key"\) DO NOTHING/g)?.length).toBe(COST_SETTINGS.length);
    expect(COST_SETTINGS.find((c) => c.key === "pricing.cost_model")!.valueUsd).toBe(0);
  });
  it("fills each vehicle's cost", () => {
    for (const [id, v] of Object.entries(VEHICLE_COSTS)) expect(sql).toContain(`SET "cost_day_usd" = ${v.dayUsd}, "cost_per_km_usd" = ${v.perKmUsd} WHERE "id" = '${id}'`);
  });
});
