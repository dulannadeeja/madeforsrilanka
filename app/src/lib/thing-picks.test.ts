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
  it("with 2 feelings: things matching both first, then turns between the two, then the most popular of the rest", () => {
    const L = [T("hist90", { feelings: ["hist"], popularity: 90 }), T("beach80", { feelings: ["beach"], popularity: 80 }), T("wild20", { popularity: 20 }),
      T("wild60", { popularity: 60 }), T("beach30", { feelings: ["beach"], popularity: 30 }), T("both10", { feelings: ["wild", "beach"], popularity: 10 })];
    expect(ids(pickThings({ feel: ["wild", "beach"] }, L))).toEqual(["both10", "wild60", "beach80", "wild20", "beach30"]);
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
  it("takes at most 2 from one region before filling up", () => {
    const L = ["a", "b", "c", "d"].map((id, i) => T(id, { region: "south", popularity: 90 - i })).concat(T("e", { region: "hills", popularity: 10 }));
    expect(ids(pickThings({ feel: ["wild"] }, L))).toEqual(["a", "b", "e", "c", "d"]);
  });
  it("every researched thing has a popularity score from 0 to 100", () => {
    const s = Object.values(POP.scores);
    expect(s.length).toBe(102);
    expect(s.every((v) => Number.isInteger(v) && v >= 0 && v <= 100)).toBe(true);
  });
  it("things with the feeling as their main one come before those with it as an extra", () => {
    const L = [T("ruinsAdv", { feelings: ["hist", "adv"], popularity: 90 }), T("hike", { feelings: ["adv"], popularity: 40 })];
    expect(ids(pickThings({ feel: ["adv"] }, L))).toEqual(["hike", "ruinsAdv"]);
  });
  it("the region limit never lets a non-matching thing in before a match", () => {
    const L = [T("b1", { feelings: ["beach"], region: "south", popularity: 60 }), T("b2", { feelings: ["beach"], region: "south", popularity: 50 }),
      T("b3", { feelings: ["beach"], region: "south", popularity: 40 }), T("rock", { feelings: ["hist"], region: "cultural", popularity: 99 })];
    expect(ids(pickThings({ feel: ["beach"] }, L))).toEqual(["b1", "b2", "b3", "rock"]);
  });
  it("in its best months a thing moves up a little (+10)", () => {
    const L = [T("a", { popularity: 50 }), T("b", { popularity: 45, peakMonths: [0, 1, 2] })];
    expect(ids(pickThings({ mon: 1 }, L))).toEqual(["b", "a"]);
    expect(ids(pickThings({ mon: 6 }, L))).toEqual(["a", "b"]);
  });
});
