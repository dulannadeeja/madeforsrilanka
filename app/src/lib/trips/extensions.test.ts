// Extensions E1 (switchover plan §5; decisions.md 2026-12-30, EQ1–EQ7): a ready trip keeps its fixed parts whatever the
// guest picks, and offers no extension of its own main kind.
import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { listedData } from "@/lib/data/listed-trips.testdata";
import { derive, firstPlan, planFromQuery } from "./plan";
import { EXT_KINDS, EXT_NIGHTS, SEA_KINDS, extKinds, fixedParts, keepsFixed } from "./extensions";

describe("which extensions a trip may offer (EQ1, EQ3)", () => {
  it("no extension of the trip's own main kind; the others all stay", () => {
    expect(extKinds("wild")).toEqual(["hill", "well", "coast", "beach"]);
    expect(extKinds("tea")).toEqual(["wild", "well", "coast", "beach"]);
    expect(extKinds("ayur")).toEqual(["wild", "hill", "coast", "beach"]);
    expect(extKinds("beach")).toEqual(["wild", "hill", "well"]); // a beach trip: no sea extension (Dulan's own words)
    expect(extKinds("hist")).toEqual(EXT_KINDS);
    expect(extKinds(null)).toEqual(EXT_KINDS);
  });
  it("the nights a guest can pick (EQ4), and the sea kinds", () => {
    expect(EXT_NIGHTS).toEqual({ wild: { min: 2, max: 3 }, hill: { min: 2, max: 4 }, well: { min: 3, max: 7 }, coast: { min: 2, max: 14 }, beach: { min: 1, max: 14 } });
    expect(SEA_KINDS).toEqual(["coast", "beach"]);
  });
});

describe("a ready trip keeps its fixed parts (E1)", () => {
  const CHOICES = ["", "nd=3", "nd=14", "xn=galle:2", "land=1", "nc=1", "adults=1", "adults=4&ages=8,12", "level=Luxury"];
  it("every listed trip and route, with every choice: the same stops in order, never fewer nights", async () => {
    const { trips } = await listedData();
    let checked = 0;
    for (const slug of Object.keys(trips)) {
      const t = (await getTripDetail(slug)) as TripDetail;
      for (const r of t.routes) {
        const fixed = fixedParts(r.days);
        expect(fixed.length, `${slug}/${r.variant} has stops`).toBeGreaterThan(0);
        for (const c of CHOICES) {
          const p = planFromQuery(t, `${c}&route=${r.variant}`);
          const now = fixedParts(derive(t, p).rows);
          expect(keepsFixed(fixed, now), `${slug}/${r.variant} ?${c}`).toBe(true);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  }, 300_000);
  it("keepsFixed refuses a lost stop, a changed order and fewer nights", () => {
    const fixed = [{ stop: "kandy", nights: 2, things: [] }, { stop: "ella", nights: 2, things: [] }];
    expect(keepsFixed(fixed, [{ stop: "kandy", nights: 2, things: [] }, { stop: "ella", nights: 3, things: [] }, { stop: "galle", nights: 2, things: [] }])).toBe(true);
    expect(keepsFixed(fixed, [{ stop: "kandy", nights: 2, things: [] }])).toBe(false);
    expect(keepsFixed(fixed, [{ stop: "ella", nights: 2, things: [] }, { stop: "kandy", nights: 2, things: [] }])).toBe(false);
    expect(keepsFixed(fixed, [{ stop: "kandy", nights: 1, things: [] }, { stop: "ella", nights: 2, things: [] }])).toBe(false);
    expect(keepsFixed(fixed, [{ stop: "airport", nights: 1, things: [] }, ...fixed])).toBe(true); // Soft Landing first
  });
});

describe("beach nights only on trips that may have a sea extension (EQ1)", () => {
  it("a beach trip offers no beach nights, and a link asking for them gets none", async () => {
    const t = (await getTripDetail("beach-romance")) as TripDetail;
    expect(t.mainFeel).toBe("beach");
    const d = derive(t, planFromQuery(t, "nd=3"));
    expect(d.seaMax).toBe(0);
    expect(d.beach).toBe(0);
    expect(d.nights).toBe(t.nights);
  });
  it("other trips keep them", async () => {
    const t = (await getTripDetail("the-classic")) as TripDetail;
    expect(t.mainFeel).not.toBe("beach");
    const d = derive(t, planFromQuery(t, "nd=3"));
    expect(d.seaMax).toBeGreaterThan(0);
    expect(d.nights).toBe(t.nights + 3);
    expect(derive(t, firstPlan(t)).beach).toBe(0);
  });
});
