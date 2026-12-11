import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { dayLength, dayPlaces, isDeparture, isTreatment } from "./days";
import type { LoadData } from "./day-load";
import { beachTailLike, buildStays, fitsWith, knowsLikes, planLonger, planShorter, stayLiking, thingValue, type LikeAsk, type Stay, type StayThing } from "./liking";

// Liking scores and the "still fits" check (Dulan, 2026-12-11).
const T = (id: string, o: Partial<StayThing> = {}): StayThing => ({ id, feelings: [], popularity: 0, total: 120, drive: 0, slot: null, slotFixed: false, included: true, ...o });
const S = (things: StayThing[], o: Partial<Stay> = {}): Stay => ({ day: 1, place: "ella", nights: 2, road: 0, treatment: false, things, ...o });
const ask = (o: Partial<LikeAsk> = {}): LikeAsk => ({ feel: [], ticks: [], ...o });

describe("thingValue", () => {
  it("3 if ticked, plus popularity", () => expect(thingValue(T("a", { popularity: 80 }), ask({ ticks: ["a"] }))).toBeCloseTo(3 + 0.4));
  it("the first matching tile's weight", () => {
    const x = T("a", { feelings: ["wild", "calm"], popularity: 40 });
    expect(thingValue(x, ask({ feel: ["tea"] }))).toBeCloseTo(1 + 0.2);
    expect(thingValue(x, ask({ feel: ["beach", "tea"] }))).toBeCloseTo(0.6 + 0.2);
    expect(thingValue(x, ask({ feel: ["beach", "hist", "tea"] }))).toBeCloseTo(0.4 + 0.2);
  });
  it("tea-tagged thing with feel wild, tea", () => expect(thingValue(T("a", { feelings: ["calm"] }), ask({ feel: ["wild", "tea"] }))).toBeCloseTo(0.6));
  it("no match: popularity only", () => expect(thingValue(T("a", { feelings: ["hist"], popularity: 60 }), ask({ feel: ["wild"] }))).toBeCloseTo(0.3));
});

describe("stayLiking", () => {
  it("skips dropped included things and counts ticked add-ons only", () => {
    const s = S([T("a", { popularity: 100, feelings: ["wild"] }), T("b", { popularity: 100, feelings: ["wild"] }), T("c", { included: false, popularity: 100 }), T("d", { included: false, popularity: 100 })]);
    expect(stayLiking(s, ask({ feel: ["wild"], drop: ["b"], ticks: ["d"] }))).toBeCloseTo(1.5 + 3.5);
  });
  it("popularity counts only on things the guest likes (Dulan, 2026-12-11)", () => {
    expect(stayLiking(S([T("a", { popularity: 100 })]), ask({ feel: ["wild"] }))).toBe(0);
  });
});

describe("knowsLikes", () => {
  it("false with nothing, true with a tile or a tick", () => {
    expect(knowsLikes(ask())).toBe(false);
    expect(knowsLikes(ask({ feel: ["wild"] }))).toBe(true);
    expect(knowsLikes(ask({ ticks: ["x"] }))).toBe(true);
  });
});

describe("fitsWith", () => {
  it("road 240 + two 300 min things fits at 2 nights, not at 1", () => {
    const s = S([T("a", { total: 300 }), T("b", { total: 300 })], { road: 240 });
    expect(fitsWith(s, 2, ask())).toBe(true);
    expect(fitsWith(s, 1, ask())).toBe(false);
  });
  it("ignores dropped things and unticked add-ons; counts ticked add-ons", () => {
    const s = S([T("a", { total: 400 }), T("b", { total: 400, included: false })]);
    expect(fitsWith(s, 1, ask())).toBe(true);
    expect(fitsWith(s, 1, ask({ ticks: ["b"] }))).toBe(false);
    expect(fitsWith(S([T("a", { total: 400 }), T("c", { total: 400 })]), 1, ask({ drop: ["c"] }))).toBe(true);
  });
  it("a stay already over may lose a night only if its longest day gets no worse", () => {
    expect(fitsWith(S([T("a", { total: 700 })]), 1, ask())).toBe(true);
    expect(fitsWith(S([T("a", { total: 700 }), T("b", { total: 100 })]), 1, ask())).toBe(false);
  });
  it("two slotFixed things in one slot fit at 2 nights, not at 1", () => {
    const s = S([T("a", { slot: "morning", slotFixed: true, total: 60 }), T("b", { slot: "morning", slotFixed: true, total: 60 })]);
    expect(fitsWith(s, 2, ask())).toBe(true);
    expect(fitsWith(s, 1, ask())).toBe(false);
  });
  it("never fits in no nights", () => expect(fitsWith(S([]), 0, ask())).toBe(false));
});

describe("beachTailLike", () => {
  it("Beaches tile weight, surf counts 1, else 0", () => {
    expect(beachTailLike(ask({ feel: ["beach"] }))).toBe(1);
    expect(beachTailLike(ask({ feel: ["wild", "beach"] }))).toBe(0.6);
    expect(beachTailLike(ask({ feel: ["wild", "tea", "beach"] }))).toBe(0.4);
    expect(beachTailLike(ask({ feel: ["wild"], sp: ["surf"] }))).toBe(1);
    expect(beachTailLike(ask({ feel: ["wild"] }))).toBe(0);
  });
});

describe("planLonger", () => {
  const tea = (id: string, o: Partial<StayThing> = {}) => T(id, { feelings: ["calm", "tea"], ...o });
  const route = () => [
    S([T("k-in")], { day: 1, place: "kandy", nights: 1 }),
    S([T("e-in")], { day: 2, place: "ella", nights: 2 }),
    S([T("y-in", { feelings: ["wild"] })], { day: 4, place: "yala", nights: 1 }),
  ];
  const withTea = () => {
    const r = route();
    r[0].things.push(tea("k-tea1", { included: false, popularity: 50 }), tea("k-tea2", { included: false, popularity: 10 }));
    r[1].things.push(tea("e-tea1", { included: false, popularity: 90 }), tea("e-tea2", { included: false, popularity: 20 }));
    return r;
  };
  it("no tiles, no ticks: all to the beach", () => expect(planLonger(route(), 3, ask())).toEqual({ xn: {}, nd: 3, sug: {} }));
  it("tea hills guest: nights go to the tea stops, one add-on each, no repeats", () => {
    const l = planLonger(withTea(), 2, ask({ feel: ["tea"] }));
    expect(l.nd).toBe(0);
    expect(l.xn).toEqual({ kandy: 1, ella: 1 });
    expect(l.sug).toEqual({ kandy: ["k-tea1"], ella: ["e-tea1"] });
  });
  it("no repeated suggestion at a stop", () => {
    const l = planLonger(withTea(), 3, ask({ feel: ["tea"] }));
    expect(l.xn.kandy + l.xn.ella).toBe(3);
    for (const v of Object.values(l.sug)) expect(new Set(v).size).toBe(v.length);
  });
  it("a ticked thing's stop wins over a tile match", () => {
    const r = withTea();
    r[2].things.push(T("y-tick", { included: false }));
    const l = planLonger(r, 1, ask({ feel: ["tea"], ticks: ["y-tick"] }));
    expect(l.xn).toEqual({ yala: 1 });
    expect(l.sug).toEqual({});
  });
  it("a stop never gets more than 3; overflow goes to the next best, then the beach", () => {
    const r = [S([tea("a")], { day: 1, place: "kandy", nights: 1 }), S([tea("b", { popularity: 100 })], { day: 2, place: "ella", nights: 1 })];
    const l = planLonger(r, 8, ask({ feel: ["tea"] }));
    expect(l.xn).toEqual({ kandy: 3, ella: 3 });
    expect(l.nd).toBe(2);
  });
  it("the beach tail adds the popularity of the liked add-ons at the beach its night goes to", () => {
    const r = [S([T("g", { feelings: ["beach"], included: false, popularity: 20 })], { day: 1, place: "galle", nights: 1 }), S([T("w", { feelings: ["beach"], included: false, popularity: 60 })], { day: 2, place: "mirissa", nights: 2 })];
    expect(planLonger(r, 2, ask({ feel: ["beach"] }))).toEqual({ xn: { mirissa: 1 }, nd: 1, sug: { mirissa: ["w"] } }); // then the tail's 1 + 0.3 beats Galle's 1 + 0.1
    expect(planLonger(r, 2, ask({ feel: ["beach"] }), { east: true })).toEqual({ xn: { mirissa: 1, galle: 1 }, nd: 0, sug: { mirissa: ["w"], galle: ["g"] } }); // no add-ons known at Trinco
    r[1].nights = 6; // Mirissa full: the tail goes to another beach, whose add-ons are not known
    expect(planLonger(r, 1, ask({ feel: ["beach"] }))).toEqual({ xn: { galle: 1 }, nd: 0, sug: { galle: ["g"] } });
  });
  it("beaches picked: nights go to the beach when no stop gains more", () => {
    const l = planLonger(route(), 2, ask({ feel: ["beach"] }));
    expect(l).toEqual({ xn: {}, nd: 2, sug: {} });
  });
  it("popularity alone never makes a candidate", () => {
    const r = [S([T("a", { popularity: 100 })], { place: "kandy" })];
    expect(planLonger(r, 2, ask({ feel: ["beach"] }))).toEqual({ xn: {}, nd: 2, sug: {} });
  });
  it("treatment stays and the airport never get nights", () => {
    const r = [S([tea("a")], { day: 1, place: "airport" }), S([tea("b")], { day: 2, place: "bentota", treatment: true }), S([T("c")], { day: 3, place: "kandy" })];
    expect(planLonger(r, 2, ask({ feel: ["tea"] }))).toEqual({ xn: {}, nd: 2, sug: {} });
  });
  it("suggests only add-ons the guest likes; popularity only orders them (Dulan, 2026-12-11)", () => {
    const r = [S([T("k-in", { feelings: ["calm"] }), T("k-pop", { included: false, popularity: 100 }), T("k-tea", { included: false, feelings: ["calm"], popularity: 10 })], { place: "kandy", nights: 1 })];
    expect(planLonger(r, 2, ask({ feel: ["tea"] }))).toEqual({ xn: { kandy: 2 }, nd: 0, sug: { kandy: ["k-tea"] } });
  });
  it("a beach stop gets no night past 6 in one beach hotel", () => {
    const r = [S([T("m", { included: false, feelings: ["beach"] }), T("m2", { included: false, feelings: ["beach"] })], { place: "mirissa", nights: 5 }), S([T("g", { feelings: ["beach"] })], { day: 6, place: "galle", nights: 1 })];
    const l = planLonger(r, 3, ask({ feel: ["beach"] }));
    expect(l.xn.mirissa).toBe(1);
    expect(l.xn.galle).toBe(2);
  });
  it("the cap is shared by a place slept twice", () => {
    const r = [S([tea("a")], { day: 1, place: "kandy" }), S([tea("a2")], { day: 5, place: "kandy" })];
    expect(planLonger(r, 5, ask({ feel: ["tea"] })).xn).toEqual({ kandy: 3 });
  });
});

describe("planShorter", () => {
  const route = () => [
    S([T("a", { feelings: ["calm", "tea"] })], { day: 1, place: "kandy", nights: 2 }),
    S([T("b", { feelings: ["wild"] })], { day: 3, place: "yala", nights: 2 }),
    S([T("c")], { day: 5, place: "ella", nights: 1 }),
  ];
  it("cuts the least-liked stay with 2+ nights first", () => {
    expect(planShorter(route(), 1, ask({ feel: ["tea"] }))).toEqual({ cut: { 3: 1 }, done: 1 });
  });
  it("skips a stay that no longer fits", () => {
    const r = route();
    r[1].things = [T("b", { total: 400 }), T("b2", { total: 400 })];
    expect(planShorter(r, 1, ask({ feel: ["tea"] }))).toEqual({ cut: { 1: 1 }, done: 1 });
  });
  it("never cuts a treatment stay; done < k when nothing is left", () => {
    const r = [S([T("a")], { day: 1, place: "bentota", nights: 3, treatment: true }), S([T("b")], { day: 4, place: "ella", nights: 2 })];
    expect(planShorter(r, 3, ask())).toEqual({ cut: { 4: 1 }, done: 1 });
  });
  it("counts earlier cuts and keys by day for a place slept twice", () => {
    const r = [S([T("a")], { day: 1, place: "kandy", nights: 2 }), S([T("b", { feelings: ["calm", "tea"] })], { day: 6, place: "kandy", nights: 2 })];
    expect(planShorter(r, 2, ask({ feel: ["tea"] }))).toEqual({ cut: { 1: 1, 6: 1 }, done: 2 });
  });
  it("a beach guest keeps the beach nights: the sea counts as liked at a beach stay (as PR #103's keep beach)", () => {
    const r = [S([T("a", { feelings: ["hist"], popularity: 90 })], { day: 1, place: "kandy", nights: 2 }), S([], { day: 3, place: "mirissa", nights: 3 })];
    expect(planShorter(r, 1, ask({ feel: ["beach"] })).cut).toEqual({ 1: 1 });
    expect(planShorter(r, 1, ask({ feel: ["wild"] })).cut).toEqual({ 3: 1 }); // nothing liked: beach first, as shorten
  });
  it("beach first on a tie", () => {
    const r = [S([T("a")], { day: 1, place: "kandy", nights: 3 }), S([T("b")], { day: 4, place: "mirissa", nights: 2 })];
    expect(planShorter(r, 1, ask()).cut).toEqual({ 4: 1 });
  });
});

describe("buildStays on The Classic", () => {
  it("one stay per sleeping day, nights add up, roads and things filled", async () => {
    const t = (await getTripDetail("the-classic")) as TripDetail, days = t.routes[0].days, ld: LoadData = { legs: t.legs, coords: t.coords, things: t.experiences, points: t.costData?.acts };
    const things = Object.fromEntries(Object.values(t.experiences).map((x) => [x.id, { feelings: [], popularity: 7, slot: x.slot, slotFixed: x.slotFixed }]));
    const stays = buildStays(days, things, ld), P = dayPlaces(days), sleeping = days.filter((d) => !isDeparture(d));
    expect(stays).toHaveLength(sleeping.length);
    expect(stays.reduce((a, s) => a + s.nights, 0)).toBe(sleeping.reduce((a, d) => a + dayLength(d.dayLabel), 0));
    stays.forEach((s, k) => {
      expect(s.day).toBe(days.indexOf(sleeping[k]));
      expect(s.place).toBe(P[s.day][1]);
      expect(s.nights).toBe(dayLength(sleeping[k].dayLabel));
      expect(s.treatment).toBe(isTreatment(sleeping[k]));
      expect(s.things.map((x) => x.id)).toEqual([...sleeping[k].included, ...sleeping[k].addOns]);
      expect(s.things.filter((x) => x.included)).toHaveLength(sleeping[k].included.length);
    });
    expect(stays.some((s) => s.road > 0)).toBe(true);
    stays.forEach((s) => expect(s.road === 0).toBe(P[s.day][0] === P[s.day][1] || days[s.day].included.includes("train")));
    expect(stays.some((s) => s.things.some((x) => x.total > 0))).toBe(true);
  });
  it("no road on a day that stays put", () => {
    const day = (dayLabel: string, placeText: string) => ({ dayLabel, placeText, title: "x", effort: "Easy" as const, included: ["train"], addOns: ["a"] });
    const ld: LoadData = { legs: { "kandy|ella": { km: 100, minutes: 200 } }, coords: {}, things: { train: { timeText: "3 h", driveStop: null, driveMinutes: null }, a: { timeText: "1 h", driveStop: null, driveMinutes: null } } };
    const s = buildStays([day("Day 1", "Kandy to Ella"), day("Day 2", "Ella")], {}, ld);
    expect(s.map((x) => x.road)).toEqual([0, 0]);
    expect(s[0].things).toEqual([{ id: "train", feelings: [], popularity: 0, total: 180, drive: 0, slot: null, slotFixed: false, included: true }, { id: "a", feelings: [], popularity: 0, total: 60, drive: 0, slot: null, slotFixed: false, included: false }]);
  });
});
