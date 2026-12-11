import { describe, expect, it } from "vitest";
import { fitsWith, knowsLikes, stayLiking, thingValue, type LikeAsk, type Stay, type StayThing } from "./liking";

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
    const s = S([T("a", { popularity: 100 }), T("b", { popularity: 100 }), T("c", { included: false, popularity: 100 }), T("d", { included: false, popularity: 100 })]);
    expect(stayLiking(s, ask({ drop: ["b"], ticks: ["d"] }))).toBeCloseTo(0.5 + 3.5);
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
