import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import data from "@/db/seed/mockup-data.json";
import { dayLoad, labelMinutes, longer, type LoadData } from "./day-load";
import { addNights } from "./days";
import { derive, firstPlan, planFromQuery, planToQuery } from "./plan";

// Day length and "Add a night" (decisions.md 2026-12-06).
const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;
const D: LoadData = {
  legs: { "a|b": { km: 100, minutes: 300 } }, coords: {},
  things: { short: { timeText: "2 h", driveStop: "b", driveMinutes: 30 }, long: { timeText: "7 h", driveStop: "b", driveMinutes: 120 }, train: { timeText: "7 h", driveStop: "x", driveMinutes: 100 } },
};

describe("how long a day is", () => {
  it("reads the time labels", () => {
    expect([labelMinutes("2 h"), labelMinutes("2½ h"), labelMinutes("30 min"), labelMinutes("1 night"), labelMinutes(null), labelMinutes("Full day")]).toEqual([120, 150, 30, 0, 120, 120]);
  });
  it("drive + things + side trips; a label of 6 h or more includes the road; the train replaces the drive", () => {
    expect(dayLoad({ dayLabel: "Day 2", from: "a", to: "b" }, ["short"], D)).toEqual({ minutes: 300 + 120 + 60, driving: 360, over: false });
    expect(dayLoad({ dayLabel: "Day 2", from: "a", to: "b" }, ["short", "long"], D)).toEqual({ minutes: 900, driving: 360, over: true });
    expect(dayLoad({ dayLabel: "Day 2", from: "a", to: "b" }, ["train"], D)).toMatchObject({ minutes: 420, driving: 0 });
  });
  it("a stay of several nights spreads its things over its days", () => {
    expect(dayLoad({ dayLabel: "Day 2–3", from: "a", to: "b" }, ["short", "long"], D)).toEqual({ minutes: 480, driving: 360, over: false });
  });
  it("warns only when the guest made a too-long day longer than planned", () => {
    const L = (minutes: number, over: boolean) => ({ minutes, driving: 0, over });
    expect(longer(L(700, true), L(700, true))).toBe(false); // our planned day: trusted
    expect(longer(L(800, true), L(700, true))).toBe(true); // the guest added to it
    expect(longer(L(700, true), L(500, false))).toBe(true);
    expect(longer(L(550, false), L(500, false))).toBe(false);
  });
});

describe("days on our trips", () => {
  it("no planned day warns by itself, on any trip", async () => {
    for (const slug of Object.keys(data.TDAYS)) {
      const t = await trip(slug);
      if (!t || "redirect" in t) continue;
      expect(Object.keys(derive(t, firstPlan(t)).long), slug).toEqual([]);
    }
  }, 120_000);
  it("an extra that makes a day too long warns with the extra to take out, and a night at that stop clears it", async () => {
    // Ramayana Trail: a 1-night Nuwara Eliya day (Misty Hills has none since 2026-12-11).
    const t = await trip("ramayana-trail"), p = firstPlan(t), v = derive(t, p);
    const ids = [...new Set(v.rows.flatMap((r) => r.addOns))].filter((id) => t.prices[id]);
    const id = ids.find((x) => Object.keys(derive(t, { ...p, adds: [x] }).long).length)!;
    expect(id).toBeTruthy();
    const w = derive(t, { ...p, adds: [id] }), [i, l] = Object.entries(w.long)[0];
    expect(l.added).toEqual([id]);
    expect(l.minutes).toBeGreaterThan(600);
    const fixed = derive(t, { ...p, adds: [id], xn: { [w.rows[+i].to]: 1 } });
    expect(fixed.long).toEqual({});
  }, 120_000);
});

describe("add a night at a stop", () => {
  it("the first day that sleeps there gets the night; later days move on", () => {
    const days = [
      { dayLabel: "Day 1", placeText: "Airport to Kandy", title: "", effort: "Easy" as const, included: [], addOns: [] },
      { dayLabel: "Day 2", placeText: "Kandy to Ella", title: "", effort: "Easy" as const, included: [], addOns: [] },
      { dayLabel: "Day 3", placeText: "Ella to the airport", title: "", effort: "Easy" as const, included: [], addOns: [] },
    ];
    expect(addNights(days, { kandy: 2 }).map((d) => d.dayLabel)).toEqual(["Day 1–3", "Day 4", "Day 5"]);
    expect(addNights(days, { ella: 9 }).map((d) => d.dayLabel)).toEqual(["Day 1", "Day 2–5", "Day 6"]); // at most 3 added
  });
  it("is priced like any other night, counts in the nights, and goes in the link", async () => {
    const t = await trip("tea-hills-trains"), p = firstPlan(t), base = derive(t, p);
    const one = derive(t, { ...p, xn: { ella: 1 } }), beach = derive(t, { ...p, nd: 1 });
    expect(one.nights).toBe(base.nights + 1);
    expect(one.price.total).toBe(beach.price.total);
    expect(base.nightPrice("kandy")).toBe(beach.price.total - base.price.total); // the first added night (a second one can round USD 5 apart)
    expect(one.stay.ella).toBe((base.stay.ella ?? 0) + 1);
    const q = planToQuery({ ...p, xn: { ella: 1 } });
    expect(q.get("xn")).toBe("ella:1");
    expect(planFromQuery(t, q.toString()).xn).toEqual({ ella: 1 });
    expect(planFromQuery(t, "xn=ella:9,nowhere:1").xn).toBeUndefined();
  }, 120_000);
  it("a stop the route does not sleep at adds nothing and costs nothing", async () => {
    const t = await trip("tea-hills-trains"), p = firstPlan(t), base = derive(t, p), v = derive(t, { ...p, xn: { trinco: 1 } });
    expect(v.price.total).toBe(base.price.total);
    expect(v.nights).toBe(base.nights);
    expect(v.xn).toEqual({});
    const a = derive(t, planFromQuery(t, "xn=airport:2")); // the drive to the airport is not a night (code review)
    expect(a.price.total).toBe(base.price.total);
    expect(a.nights).toBe(base.nights);
  }, 120_000);
});

describe("the order of things in a day (step 3)", () => {
  it("every thing to do has a slot; fixed times are marked", async () => {
    const S = (await import("@/db/seed/slots.json")).default as Record<string, unknown>;
    const ids = [...(data.EXP as { id: string }[]).map((x) => x.id), ...(await import("@/db/seed/things-new.json")).default.experiences.map((x: { id: string }) => x.id),
      ...(await import("@/db/seed/things-added.json")).default.experiences.map((x: { id: string }) => x.id)];
    for (const id of ids) expect(S, id).toHaveProperty(id);
    expect(S.yala).toEqual(["sunrise", "afternoon", 1]);
    expect(S.tooth).toEqual(["evening", null, 1]);
  });
  it("our planned days never clash; days are sorted by slot", async () => {
    for (const slug of Object.keys(data.TDAYS)) {
      const t = await trip(slug);
      if (!t || "redirect" in t) continue;
      const v = derive(t, firstPlan(t));
      expect(v.order.flatMap((o) => o.clashes), slug).toEqual([]);
    }
  }, 120_000);
  it("an extra that does not fit says why; a night at that stop makes room", async () => {
    // Ramayana Trail: a 1-night Nuwara Eliya day (Misty Hills has none since 2026-12-11).
    const t = await trip("ramayana-trail"), p = firstPlan(t), w = derive(t, { ...p, adds: ["horton-plains"] });
    const i = w.order.findIndex((o) => o.clashes.length);
    expect(w.order[i].clashes[0]).toMatchObject({ id: "horton-plains" });
    const f = derive(t, { ...p, adds: ["horton-plains"], xn: { [w.rows[i].to]: 1 } });
    expect(f.order.flatMap((o) => o.clashes)).toEqual([]);
    expect(f.order[i].placed.map((x) => x.id)).toContain("horton-plains");
  }, 120_000);
});
