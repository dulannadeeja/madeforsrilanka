// Regression audit A (independent mid-implementation audit, 2026-12-28): the result can be "exact" while Best match has an open
// item ("train: tickets to confirm"), because another option at the asked nights has none. APPROVED BEHAVIOUR: Dulan decided on
// 2026-12-28, "Any option is enough" (decisions.md): the status is "exact" when any option at the asked nights keeps every must-do
// and chip and has no open item, even when Best match is provisional. This test pins that rule, so a change to it is a decision.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import type { Answers } from "../profile/profile";
import { planTrips } from "../plan";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

describe("audit A: \"Any option is enough\" (Dulan 2026-12-28)", () => {
  // the example moved with the landing-day rule (Dulan 2026-12-29, "Nothing before afternoon"): Tea hills + Adventure, 5 nights now
  // has an open item in every option, so its status is "provisional"; Tea hills + History, 7 nights shows the same approved rule
  it("couple, Tea hills + History, 7 nights, January: exact, though Best match has the open line for the Ella train tickets", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["tea", "hist"], nights: 7, month: 0, start: null };
    const r = planTrips(a, k);
    const [best, ...rest] = r.options;
    // Best match plans the Ella train, whose tickets are still to confirm: an open item
    expect(best.itinerary.totalNights).toBe(7);
    expect(best.itinerary.provisional.some((x) => /^train: /.test(x)), JSON.stringify(best.itinerary.provisional)).toBe(true);
    // another option at the asked nights has no open item, so the result stays "exact" (the approved rule)
    expect(rest.some((o) => o.itinerary.totalNights === 7 && o.itinerary.provisional.length === 0)).toBe(true);
    expect(r.status).toBe("exact");
  });

  it("the other way round holds: \"exact\" always has some option at the asked nights with no open item", () => {
    const grid: Answers[] = [];
    for (const tiles of [["tea", "adv"], ["tea"], ["hist", "beach"], ["wild", "tea"]]) for (const nights of [4, 5, 7]) for (const month of [0, 6]) {
      grid.push({ who: "couple", ages: [35, 33], tiles, nights, month, start: null });
    }
    for (const a of grid) {
      const r = planTrips(a, k);
      if (r.status !== "exact") continue;
      expect(r.options.some((o) => o.itinerary.totalNights === a.nights && o.itinerary.provisional.length === 0), JSON.stringify(a)).toBe(true);
    }
  });
});
