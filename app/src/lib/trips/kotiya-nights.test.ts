import { describe, expect, it } from "vitest";
import { getPlannerData, plannerWire } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { kotiyaAsk, kotiyaNights, paceOf, planQuery, type Answers, type PlannerTrip } from "@/lib/planner";
import { sayEn } from "@/i18n/say";
import { BEACH, beachPlan, shorten, type Day } from "./days";
import expert from "./expert-nights.test-data.json";
import { fullStays, planShorter } from "./liking";
import { derive, planFromQuery } from "./plan";
import { bookedDays } from "./in-trip";

// Kotiya's nights (Dulan, 2026-12-11): extra nights at the stops the guest likes most (liking.ts), the rest by the sea, at most 6 nights in one
// beach hotel, then a second beach; a shorter trip loses nights at the stays the guest likes least, only where everything still fits.
// The trip page still reads an old link's kb=1 (keep beach nights in its own shorten).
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
  it("the trip page's shorten cuts the beach first, or last with an old kb=1 link", () => {
    expect(shorten(D3, 1).changes.map((c) => c.place)).toEqual(["Mirissa"]);
    expect(shorten(D3, 1, { keepBeach: true }).changes.map((c) => c.place)).toEqual(["Ella"]);
    expect(shorten(D3, 2, { keepBeach: true }).changes.map((c) => [c.place, c.to])).toEqual([["Ella", 1], ["Mirissa", 1]]); // nothing else left to cut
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

});


// Kotiya plans with liking (Dulan, 2026-12-11): the link carries the exact plan, so the trip page's price is Kotiya's price.
describe("Kotiya's nights by what the guest likes", () => {
  const ask = (t: PlannerTrip, change: number, feel: Answers["feel"], o: Partial<Answers> = {}) => ({ who: "couple", mon: 1, len: t.nights + change, feel, level: "Boutique", pace: [], do: [], ...o }) as Answers;
  const total = (r: Record<string | number, number>) => Object.values(r).reduce((x, k) => x + k, 0);
  it("Tea hills +2 on The Classic: nights only at stops with tea things; suggestions are add-ons there", async () => {
    const D = await getPlannerData(), t = D.trips["the-classic"], k = kotiyaNights(ask(t, 2, ["tea"]), t, D.things);
    const teaAt = new Set(t.stays!.filter((s) => s.things.some((x) => x.feelings.includes("calm"))).map((s) => s.place));
    expect(total(k.xn)).toBe(2);
    expect(k.nd).toBe(0);
    for (const p of Object.keys(k.xn)) expect(teaAt, p).toContain(p);
    for (const [p, ids] of Object.entries(k.sug)) for (const id of ids) expect(t.stays!.some((s) => s.place === p && s.things.some((x) => x.id === id && !x.included && x.feelings.includes("calm"))), `${p} ${id}`).toBe(true);
    const q = planQuery(ask(t, 2, ["tea"]), t, D.things);
    expect(q.get("xn")).toBeTruthy();
    expect(q.get("nd")).toBeNull();
    expect(q.get("sug")).toBe(Object.entries(k.sug).map(([p, ids]) => `${p}:${ids[0]}`).join(","));
  }, 60_000);
  it("a tick the chosen trip does not offer gives no suggestion and no value (Review Focus 4)", async () => {
    const D = await getPlannerData(), full = D.trips["the-classic"], t = { ...full, adds: full.adds.filter((id) => id !== "adams") }; // as if hidden
    for (const change of [2, -1]) {
      const plain = kotiyaNights(ask(t, change, ["wild"]), t, D.things);
      for (const id of ["adams", "trinco-whales"]) {
        const k = kotiyaNights(ask(t, change, ["wild"], { do: [id] }), t, D.things);
        expect(k, `${id} ${change}`).toEqual(plain);
        expect(Object.values(k.sug).flat()).not.toContain(id);
      }
    }
  }, 60_000);
  it("Ayurveda Retreat shorter: no treatment stay loses a night (Review Focus 3)", async () => {
    const D = await getPlannerData(), t = D.trips["ayurveda-retreat"];
    for (const change of [-1, -2, -3]) {
      const k = kotiyaNights(ask(t, change, ["ayur"]), t);
      for (const day of Object.keys(k.cut)) expect(t.stays!.find((s) => s.day === +day)!.treatment, `${change}`).toBe(false);
      expect(k.nd).toBe(0);
    }
  }, 60_000);
  it("the pace check counts the same stops from the stays as from the days", async () => {
    const D = await getPlannerData();
    for (const m of D.match.trips) if (D.trips[m.slug]) expect(paceOf(m.days, m.nights, m.nights, { stays: D.trips[m.slug].stays, ask: { feel: [], ticks: [] } }), m.slug).toEqual(paceOf(m.days, m.nights, m.nights));
  }, 60_000);
});

/**
 * Local expert cases (expert-nights.test-data.json, 2026-12-11), on each trip directly. Hard rules: a "keep" stop never loses a night,
 * a "never" stop gets no extra night. Soft: a "get" stop gets at least one (or beach nights for "beach"). The expert's "a place slept
 * twice adds the nights together" is not used (each stay is its own; no stop is removed), so cases that need it can miss.
 */
// "get" misses, each a reasoned disagreement (task-5 report): ayurretreat-ayur-plus3 (the expert wants the treatment stay longer;
// the spec never adds nights to treatment days, so all 3 go by the sea); classic-beach-plus3 (the expert wants beach nights after the trip;
// all 3 go to Galle, the trip's own beach stop, since a new beach never gets just 1 night: was Galle 2 + 1 at Mirissa; Dulan, 2026-12-12);
// summerhoney-beachhist-plus2-cap (the expert wants Sigiriya or Kandy; Dulan, 2026-12-12: Beaches first gets 2 nights at Arugam Bay);
// deepdive-beach-plus3 (the expert wants beach nights after the trip; Heart of the Island now ends with 3 nights in Galle instead of Elpitiya,
// so all 3 go to Galle, the trip's own beach stop; no Elpitiya, Dulan 2026-12-12).
/** A keep stop cut on a near tie (last Kotiya review, 2026-12-14, shown to Dulan): Deep Dive, History, 3 nights shorter. Ella can now lose a
 * night (its tea factory counts only its detour, as on the trip page), so the 3rd cut is Kandy (liking 1.35, the Temple of the Tooth) or
 * Galle (1.39, the fort): Kandy goes, by 0.04. Exact list: any other keep cut still fails. */
const CLOSE: Record<string, string> = { "deepdive-hist-minus3": "kandy" };
const EXPERT_MISSES = 2; // 2 with the nights spread (Dulan, 2026-12-14): 2 fewer misses; was 1, then 2, then 3, then 4
// "keep" stops cut because no other stay could lose a night (the expert counts a place slept twice as one stay, or the other stay's
// things would not fit): deepdive-hist-minus3, east-beach-minus2, family-wildbeach-minus3, surf-beach-minus1-keep-mirissa,
// perahera-wild-minus1, summerhoney-beach-minus2, summerfamily-wildbeach-minus3. Kotiya cuts the least-liked stay that fits, so the trip still meets the nights.
const EXPERT_FORCED = 6; // 6 since things at the start of a moving day count only their detour (2026-12-14): another stay can give a night; 7 7 since Elephants & Sandcastles has no 1-night stops (answer 8, Dulan 2026-12-13): at -3 every other stay is 2 nights, so Trincomalee gives one too; 6 before
const sum = (r: Record<string, number>) => Object.values(r).reduce((x, n) => x + n, 0);
type Case = { id: string; trip: string; feel: string[]; ticks: string[]; change: number; get: string[]; never: string[]; keep: string[] };
describe("local expert cases", () => {
  it("keep and never always hold; get holds but for the counted misses", async () => {
    const D = await getPlannerData(), misses: string[] = [], forcedCuts: string[] = [], hard: string[] = [], close: string[] = [];
    for (const c of (expert as { cases: Case[] }).cases) {
      const t = D.trips[c.trip], east = D.match.trips.find((m) => m.slug === c.trip)?.seasonType === "S";
      const a = { who: "couple", len: t.nights + c.change, feel: c.feel, do: c.ticks, level: "Boutique", pace: [] } as Answers;
      const k = kotiyaNights(a, t), own: Record<string, number> = {};
      for (const s of t.stays!) own[s.place] = (own[s.place] ?? 0) + s.nights;
      for (const [p, n] of Object.entries(k.xn)) own[p] = (own[p] ?? 0) + n;
      const sea = k.nd > 0 ? beachPlan(own, k.nd, east).map(([b]) => b) : [];
      const gets = (p: string) => (k.xn[p] ?? 0) > 0 || (p === "beach" ? k.nd > 0 : BEACH.includes(p) && sea.includes(p));
      const cutAt = (p: string) => t.stays!.some((s) => s.place === p && (k.cut[s.day] ?? 0) > 0);
      // A keep stop cut only because nothing else could be cut (most need the expert's merged stays) is a miss, not a failure.
      const others = planShorter(t.stays!.filter((s) => !c.keep.includes(s.place)), -c.change, kotiyaAsk(a, t)).done;
      const forced = others < -c.change;
      // Every night cut at a keep stop must be needed: no more than the nights the other stays could not give up.
      const keepCuts = t.stays!.filter((s) => c.keep.includes(s.place)).reduce((n, s) => n + (k.cut[s.day] ?? 0), 0);
      if (forced && keepCuts > -c.change - others) hard.push(`${c.id}: ${keepCuts} keep nights cut, only ${-c.change - others} needed`);
      for (const p of c.keep) if (cutAt(p)) (forced ? forcedCuts : CLOSE[c.id] === p ? close : hard).push(`${c.id}: cut at ${p}${forced ? " (nothing else can be cut)" : ""}`);
      for (const p of c.never) if (gets(p)) hard.push(`${c.id}: night at ${p}`);
      // Trincomalee full: the only night by the sea is at a new beach (Arugam Bay), so both extra nights go there, never just 1 (Dulan, 2026-12-12).
      if (c.id === "summerhoney-beachhist-plus2-cap" && (k.nd !== 2 || sum(k.xn) !== 0)) hard.push(`${c.id}: ${JSON.stringify({ xn: k.xn, nd: k.nd })}`);
      if (c.change > 0 && c.get.length && !c.get.some(gets)) misses.push(`${c.id}: ${JSON.stringify({ xn: k.xn, nd: k.nd })}`);
    }
    expect(hard, hard.join("\n")).toEqual([]);
    expect(close).toEqual(Object.entries(CLOSE).map(([id, p]) => `${id}: cut at ${p}`));
    expect(misses.length, misses.join("\n")).toBeLessThanOrEqual(EXPERT_MISSES); // at most (rules clean-up step 6, Dulan 2026-12-14): fewer misses is better
    expect(forcedCuts.length, forcedCuts.join("\n")).toBeLessThanOrEqual(EXPERT_FORCED); // at most (step 6)
  }, 120_000);
});

describe("what the page sends to the browser", () => {
  it("stays come back whole from things, and the match has only trips and things", async () => {
    const d = await getPlannerData(), w = plannerWire(d);
    expect(Object.keys(d.match).sort()).toEqual(["things", "trips"]);
    for (const [k, t] of Object.entries(w.trips)) {
      expect(JSON.stringify(t.stays)).not.toContain("popularity");
      expect(t.stays && fullStays(t.stays, w.things)).toEqual(d.trips[k].stays);
    }
  }, 60_000);
});
