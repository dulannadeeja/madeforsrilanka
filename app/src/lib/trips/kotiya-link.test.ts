import { describe, expect, it } from "vitest";
import { kotiyaLink, whoOf } from "./kotiya-link";

describe("S7c: the trip page's Kotiya link carries the trip's feeling, not its nights", () => {
  it("sends the main feeling, group, month and hotel level, and no trip or nights", () => {
    const url = kotiyaLink("wild", { adults: 2, kids: [8], level: "Luxury", mon: 6 });
    const q = new URL(url, "https://x").searchParams;
    expect(new URL(url, "https://x").pathname).toBe("/plan");
    expect(Object.fromEntries(q)).toEqual({ feel: "wild", who: "families", mon: "6", level: "Luxury" });
  });
  it("leaves out what it does not know", () => {
    expect(kotiyaLink(null, { adults: 2, kids: [], level: "Boutique", mon: undefined })).toBe("/plan?level=Boutique");
  });
  it("groups: children make a family, 1 adult solo, 3 or more friends, 2 adults unknown", () => {
    expect([whoOf(2, 1), whoOf(1, 0), whoOf(3, 0), whoOf(2, 0)]).toEqual(["families", "solo", "friends", null]);
  });
});
