// A03: kidsOk = youngest >= 12 OR kids OR minAge <= youngest. Dulan 2026-12-19 (question 1, "Keep it") confirmed exactly this
// rule, so the OR is BY DESIGN. These tests document the behaviour (they pass) and show the data gap: no thing has a minAge.
import { describe, expect, it } from "vitest";
import { kidsOk, type KThing } from "@/lib/kotiya/knowledge/types";
import { planTrips } from "@/lib/kotiya/plan";
import { knowledge } from "./helpers";

describe("A03 children (by design)", () => {
  it("a thing not good with kids but with minAge 0 is allowed for a 1-year-old (OR branch)", async () => {
    const k = await knowledge();
    const t: KThing = { ...k.things["rafting"], kids: false, minAge: 0 };
    expect(kidsOk(t, [35, 33, 1])).toBe(true);
    expect(kidsOk({ ...t, minAge: null }, [35, 33, 1])).toBe(false);
  });
  it("data: no thing has a minimum age, so every child 0-11 is treated the same (an infant = an 11-year-old)", async () => {
    const k = await knowledge();
    expect(Object.values(k.things).filter((t) => t.minAge != null).length).toBe(0);
    const r = planTrips({ who: "family", ages: [35, 33, 1], tiles: ["wild", "beach"], nights: 10, month: 1, start: null }, k);
    const planned = [...new Set(r.options.flatMap((o) => o.itinerary.days.flatMap((d) => d.items.map((i) => i.thing))))].sort();
    console.log("family with a 1-year-old, Feb, wild+beach 10N plans:", planned.join(", "));
  }, 120_000);
});
