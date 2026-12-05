import { describe, expect, it } from "vitest";
import { pickThings, type PickThing } from "./thing-picks";

const T = (id: string, o: Partial<PickThing> = {}): PickThing => ({ id, feelings: ["wild"], months: null, kids: true, effort: "Easy", image: "x", isDayTrip: true, region: id, ...o });

describe("Kotiya's picks on Things to do (Dulan, 2026-12-05)", () => {
  it("shows 5", () => {
    expect(pickThings({}, Array.from({ length: 9 }, (_, i) => T("t" + i, { feelings: ["f" + i] }))).length).toBe(5);
  });
  it("leaves out a thing that does not run in the month", () => {
    const ids = pickThings({ mon: 5 }, [T("whales", { months: [10, 11, 0, 1, 2, 3] }), T("yala")]).map((x) => x.id);
    expect(ids).toEqual(["yala"]);
  });
  it("families get no Hard or not-for-kids things; slow travellers Easy only", () => {
    const L = [T("hard", { effort: "Hard" }), T("adult", { kids: false }), T("mod", { effort: "Moderate" }), T("easy")];
    expect(pickThings({ who: "family" }, L).map((x) => x.id)).toEqual(["mod", "easy"]);
    expect(pickThings({ who: "slow" }, L).map((x) => x.id)).toEqual(["adult", "easy"]);
  });
  it("the first feeling leads, the second counts less, a thing with a photo comes first", () => {
    const L = [T("beach", { feelings: ["beach"] }), T("hist", { feelings: ["hist"] }), T("wildNoPhoto", { image: null }), T("wild")];
    expect(pickThings({ feel: ["wild", "beach"] }, L).map((x) => x.id)).toEqual(["wild", "wildNoPhoto", "beach", "hist"]);
  });
  it("takes at most 2 from one region before filling up", () => {
    const L = ["a", "b", "c", "d"].map((id) => T(id, { region: "south" })).concat(T("e", { region: "hills" }));
    expect(pickThings({ feel: ["wild"] }, L).map((x) => x.id)).toEqual(["a", "b", "e", "c", "d"]);
  });
  it("with no feeling, one per kind first", () => {
    const L = [T("w1"), T("w2"), T("b1", { feelings: ["beach"] })];
    expect(pickThings({}, L).map((x) => x.id)).toEqual(["w1", "b1", "w2"]);
  });
});
