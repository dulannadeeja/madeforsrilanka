import { describe, expect, it } from "vitest";
import { guestOf, toProfile, type Answers } from "./profile";

const base: Answers = { who: "couple", ages: [35, 33], tiles: ["wild", "beach", "hist"], nights: 10, month: null, start: null };
const p = (o: Partial<Answers> = {}) => toProfile({ ...base, ...o });

describe("toProfile", () => {
  it("tile order sets the weights 1.0 / 0.6 / 0.4", () => {
    const r = p({ tiles: ["tea", "wild", "beach"] });
    expect(r.weights).toEqual({ tea: 1.0, wild: 0.6, beach: 0.4 });
    expect(r.surprise).toBe(false);
  });
  it("drops a 4th tile and ignores unknown tiles", () => {
    expect(p({ tiles: ["wild", "beach", "hist", "tea"] }).tiles).toEqual(["wild", "beach", "hist"]);
    expect(p({ tiles: ["nonsense", "wild", "beach", "hist", "tea"] }).tiles).toEqual(["wild", "beach", "hist"]);
  });
  it("no tiles is a surprise: 8 feelings at 0.4", () => {
    const r = p({ tiles: [] });
    expect(r.surprise).toBe(true);
    expect(Object.keys(r.weights).sort()).toEqual(["adv", "ayur", "beach", "coastal", "hist", "loc", "tea", "wild"]);
    expect(Object.values(r.weights).every((w) => w === 0.4)).toBe(true);
  });
  it("pace: slow and young families start Relaxed, a given pace wins", () => {
    expect(p({ who: "slow" }).pace).toBe("relaxed");
    expect(p({ who: "family", ages: [35, 8] }).pace).toBe("relaxed");
    expect(p({ who: "family", ages: [35, 14] }).pace).toBe("balanced");
    expect(p({ who: "couple" }).pace).toBe("balanced");
    expect(p({ who: "slow", pace: "active" }).pace).toBe("active");
  });
  it("caps follow the pace", () => {
    expect(p({ pace: "relaxed" })).toMatchObject({ driveCap: 180, dayCap: 360 });
    expect(p({ pace: "balanced" })).toMatchObject({ driveCap: 240, dayCap: 480 });
    expect(p({ pace: "active" })).toMatchObject({ driveCap: 300, dayCap: 600 });
  });
  it("month comes from the start date", () => {
    expect(p({ start: "2027-02-10" }).month).toBe(1);
    expect(p({ start: "2027-12-31", month: 4 }).month).toBe(11);
    expect(p({ month: 4 }).month).toBe(4);
  });
  it("nights 3 and 35 pass, 2 and 36 throw, null is kept", () => {
    expect(p({ nights: 3 }).nights).toBe(3);
    expect(p({ nights: 35 }).nights).toBe(35);
    expect(() => p({ nights: 2 })).toThrow(RangeError);
    expect(() => p({ nights: 36 })).toThrow(RangeError);
    expect(() => p({ nights: 7.5 })).toThrow(RangeError);
    expect(p({ nights: null }).nights).toBeNull();
  });
  it("easy implies noclimb; chips become tags; lists are deduplicated and sorted", () => {
    const r = p({ needs: ["easy"], chips: ["surf", "birds", "surf"], mustDo: ["b", "a", "b"], include: ["z", "y"], exclude: ["q", "q"] });
    expect(r.needs).toEqual(["easy", "noclimb"]);
    expect(r.chips).toEqual(["chip-birds", "chip-surf"]);
    expect(r.mustDo).toEqual(["a", "b"]);
    expect(r.include).toEqual(["y", "z"]);
    expect(r.exclude).toEqual(["q"]);
    expect(r.been).toBe(false);
    expect(r.earlyFlight).toBe(false);
  });
});

describe("guestOf", () => {
  it("carries what the checker needs", () => {
    const g = guestOf(p({ start: "2027-02-10", mustDo: ["x"], needs: ["noclimb"], include: ["i"], exclude: ["e"], chips: ["surf"], earlyFlight: true }));
    expect(g).toEqual({ ages: [35, 33], month: 1, nights: 10, mustDo: ["x"], needs: ["noclimb"], include: ["i"], exclude: ["e"], firstTile: "wild", chips: ["chip-surf"], earlyFlight: true });
  });
  it("firstTile is null without tiles", () => {
    expect(guestOf(p({ tiles: [] })).firstTile).toBeNull();
  });
  it("refuses a profile with no nights yet", () => {
    expect(() => guestOf(p({ nights: null }))).toThrow(RangeError);
  });
});
