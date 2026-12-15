import { describe, expect, it } from "vitest";
import { pickThings, type PickThing } from "./thing-picks";
import POP from "@/db/seed/popularity.json";

const T = (id: string, o: Partial<PickThing> = {}): PickThing => ({ id, feelings: ["wild"], months: null, kids: true, effort: "Easy", image: "x", region: id, popularity: 50, ...o });
const ids = (L: PickThing[]) => L.map((x) => x.id);

describe("Kotiya's picks on Things to do: match first, then most popular (Dulan, 2026-12-05)", () => {
  it("shows 5", () => {
    expect(pickThings({}, Array.from({ length: 9 }, (_, i) => T("t" + i))).length).toBe(5);
  });
  it("leaves out a thing that does not run in the month", () => {
    expect(ids(pickThings({ mon: 5 }, [T("whales", { months: [10, 11, 0, 1, 2, 3], popularity: 90 }), T("yala")]))).toEqual(["yala"]);
  });
  it("families get no Hard or not-for-kids things; slow travellers Easy only", () => {
    const L = [T("hard", { effort: "Hard" }), T("adult", { kids: false }), T("mod", { effort: "Moderate" }), T("easy")];
    expect(ids(pickThings({ who: "family" }, L))).toEqual(["mod", "easy"]);
    expect(ids(pickThings({ who: "slow" }, L))).toEqual(["adult", "easy"]);
  });
  it("with 2 feelings: the most popular of each first, then things matching both (popularity 30+), then turns (Dulan, 2026-12-06)", () => {
    const L = [T("hist90", { feelings: ["hist"], popularity: 90 }), T("beach80", { feelings: ["beach"], popularity: 80 }), T("wild20", { popularity: 20 }),
      T("wild60", { popularity: 60 }), T("beach30", { feelings: ["beach"], popularity: 30 }), T("both10", { feelings: ["wild", "beach"], popularity: 10 }),
      T("both40", { feelings: ["wild", "beach"], popularity: 40 })];
    expect(ids(pickThings({ feel: ["wild", "beach"] }, L))).toEqual(["wild60", "beach80", "both40", "wild20", "beach30"]);
  });
  it("famous first: a little-known thing never takes a place before the 2 most popular matches (Dulan, 2026-12-06)", () => {
    const L = [T("sigiriya", { feelings: ["hist"], popularity: 90 }), T("baobab", { feelings: ["hist", "wild"], popularity: 21 }), T("yala", { popularity: 84 }),
      T("flamingo", { feelings: ["wild"], popularity: 0, months: [0, 1, 2] })];
    const p = ids(pickThings({ feel: ["hist", "wild"], mon: 0 }, L));
    expect(p.slice(0, 2)).toEqual(["sigiriya", "yala"]);
    expect(p.indexOf("baobab")).toBeGreaterThan(1);
  });
  it("both feelings always show, even when the first has many more matches", () => {
    const L = [...Array.from({ length: 6 }, (_, i) => T("w" + i, { popularity: 99 - i })), T("b", { feelings: ["beach"], popularity: 5 })];
    expect(ids(pickThings({ feel: ["wild", "beach"] }, L))).toContain("b");
  });
  it("with 1 feeling its matches come first, most popular first", () => {
    const L = [T("hist90", { feelings: ["hist"], popularity: 90 }), T("wild20", { popularity: 20 }), T("wild60", { popularity: 60 })];
    expect(ids(pickThings({ feel: ["wild"] }, L))).toEqual(["wild60", "wild20", "hist90"]);
  });
  it("with no feeling, the most popular; a tie goes to the one with a photo", () => {
    const L = [T("low", { popularity: 10 }), T("noPhoto", { popularity: 70, image: null }), T("photo", { popularity: 70 }), T("top", { popularity: 99 })];
    expect(ids(pickThings({}, L))).toEqual(["top", "photo", "noPhoto", "low"]);
  });
  it("no region limit: the most popular matches, even all from one region", () => {
    const L = ["a", "b", "c", "d"].map((id, i) => T(id, { region: "south", popularity: 90 - i })).concat(T("e", { region: "hills", popularity: 10 }));
    expect(ids(pickThings({ feel: ["wild"] }, L))).toEqual(["a", "b", "c", "d", "e"]);
  });
  it("every researched thing has a popularity score from 0 to 100", () => {
    const s = Object.values(POP.scores);
    expect(s.length).toBe(105); // + Seetha Amman, a low sample (2026-12-12), + Mulkirigala and the Ella jeep day (samples, no Elpitiya)
    expect(POP.scores).toHaveProperty("adams");
    expect(s.every((v) => Number.isInteger(v) && v >= 0 && v <= 100)).toBe(true);
  });
  it("things with the feeling as their main one come before those with it as an extra", () => {
    const L = [T("ruinsAdv", { feelings: ["hist", "adv"], popularity: 90 }), T("hike", { feelings: ["adv"], popularity: 40 })];
    expect(ids(pickThings({ feel: ["adv"] }, L))).toEqual(["hike", "ruinsAdv"]);
  });
  it("a non-matching thing never comes before a match", () => {
    const L = [T("b1", { feelings: ["beach"], popularity: 60 }), T("b2", { feelings: ["beach"], popularity: 50 }), T("rock", { feelings: ["hist"], popularity: 99 })];
    expect(ids(pickThings({ feel: ["beach"] }, L))).toEqual(["b1", "b2", "rock"]);
  });
  it("in its best months a thing moves up a little (+10)", () => {
    const L = [T("a", { popularity: 50 }), T("b", { popularity: 45, peakMonths: [0, 1, 2] })];
    expect(ids(pickThings({ mon: 1 }, L))).toEqual(["b", "a"]);
    expect(ids(pickThings({ mon: 6 }, L))).toEqual(["a", "b"]);
  });
  it("monsoon: no beach things on the south and west coast May–Sep, or the east coast Nov–Mar, unless it is their best time", () => {
    const L = [T("south", { feelings: ["beach"], region: "south", popularity: 90 }), T("east", { feelings: ["beach"], region: "east", popularity: 10 }),
      T("kite", { feelings: ["adv", "beach"], region: "west", popularity: 5, peakMonths: [4, 5, 6, 7, 8] })];
    expect(ids(pickThings({ feel: ["beach"], mon: 5 }, L))).toEqual(["east", "kite"]);
    expect(ids(pickThings({ feel: ["beach"], mon: 11 }, L))).toEqual(["south", "kite"]);
  });
  it("2 'only now' slots: with a month, up to 2 short-season matching things that run then join the 5", () => {
    const L = [...Array.from({ length: 6 }, (_, i) => T("big" + i, { popularity: 90 - i })),
      T("perahera", { popularity: 40, months: [6, 7] }), T("gathering", { popularity: 30, months: [6, 7, 8, 9] }), T("bestOnly", { popularity: 35, peakMonths: [7] }), T("whales", { popularity: 60, months: [10, 11, 0, 1, 2, 3] })];
    expect(ids(pickThings({ mon: 7 }, L))).toEqual(["big0", "big1", "big2", "perahera", "gathering"]);
    expect(ids(pickThings({ mon: 0 }, L))).toEqual(["big0", "big1", "big2", "big3", "whales"]);
    expect(ids(pickThings({}, L))).toEqual(["big0", "big1", "big2", "big3", "big4"]);
  });
  it("families see whale watching after the other matches", () => {
    const L = [T("whales", { popularity: 90 }), T("yala", { popularity: 50 })];
    expect(ids(pickThings({ who: "family" }, L))).toEqual(["yala", "whales"]);
    expect(ids(pickThings({ who: "couple" }, L))).toEqual(["whales", "yala"]);
  });
});
