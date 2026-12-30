// Switchover S6: home "Plan your kind of trip" on Kotiya 2.0 (Dulan 2026-12-30; sample prices and data).
import { describe, expect, it } from "vitest";
import { getDb } from "./db";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { ADULT_AGE } from "@/lib/kotiya/serve/from-planner";
import { planAndSave } from "@/lib/kotiya/serve/serve";
import { quote } from "@/lib/booking/quote";
import { homeAnswers, homeCards, optionSig, readPick } from "./home-cards";

describe("S6 home cards on Kotiya 2.0", () => {
  it("S6: only picks home can make are read", () => {
    expect(readPick({ feel: ["wild"], who: null, when: null })).toEqual({ feel: ["wild"], who: null, when: null });
    expect(readPick({ feel: [], who: "solo", when: "jun-sep" })).toEqual({ feel: [], who: "solo", when: "jun-sep" });
    for (const bad of [null, "x", { feel: [] }, { feel: ["wild", "wild"] }, { feel: ["wild", "beach", "hist", "tea"] }, { feel: ["nope"] },
      { feel: "wild" }, { feel: ["wild"], who: "army" }, { feel: ["wild"], when: "july" }, { feel: ["wild"], who: 3 }, { feel: ["wild"], who: "toString" }, { feel: ["wild"], who: "__proto__" }, { feel: ["wild"], when: "constructor" }])
      expect(readPick(bad), JSON.stringify(bad)).toBeNull();
  });

  it("S6: no nights; a season is its first month; groups as today's prices, Slow and easy 2 adults (Dulan 2026-12-30)", () => {
    expect(homeAnswers({ feel: ["hist"], who: null, when: "dec-mar" })).toEqual({ who: "couple", ages: [ADULT_AGE, ADULT_AGE], tiles: ["hist"], nights: null, month: 11, start: null });
    expect(homeAnswers({ feel: [], who: "families", when: "jun-sep" })).toMatchObject({ who: "family", ages: [ADULT_AGE, ADULT_AGE, 8], month: 5 });
    expect(homeAnswers({ feel: [], who: "slow", when: null })).toMatchObject({ who: "slow", ages: [ADULT_AGE, ADULT_AGE], month: null });
    expect(homeAnswers({ feel: [], who: "solo", when: "oct-nov" })).toMatchObject({ who: "solo", ages: [ADULT_AGE], month: 9 });
  });

  it("S6: each card's price is the Your trip total of the same plan, with Simple hotels; a tap's plan is the same", async () => {
    for (const p of [{ feel: ["wild" as const, "beach" as const], who: "families", when: null }, { feel: ["ayur" as const], who: "honeymoon", when: "dec-mar" as const }]) {
      const cards = (await homeCards(p))!;
      expect(cards.length).toBeGreaterThan(0);
      const r = await planAndSave((await getDb()) as unknown as Db, homeAnswers(p), null);
      if ("error" in r) throw new Error(r.error);
      expect(r.result.options.map(optionSig)).toEqual(cards.map((c) => c.sig)); // a tap finds the same option at each place
      for (const [o, c] of cards.entries()) {
        expect(c.total).toBe((await quote(`plan=${r.id}&o=${o}&level=Simple`))!.total);
        expect(c.reasons.length).toBeLessThanOrEqual(2);
      }
      expect(await homeCards(p, () => false)).toEqual(cards); // the same picks again: the kept plan, no new plan needed (prices worked out again)
    }
  }, 120_000);

  it("S6: two cards can share a trip name; their signatures differ, so a tap opens the card tapped (review 2026-12-30)", async () => {
    const cards = (await homeCards({ feel: ["wild"], who: null, when: null }))!;
    expect(new Set(cards.map((c) => c.sig)).size).toBe(cards.length);
  }, 60_000);

  it("S6: once one place has made too many new plans, a new pick gets no cards", async () => {
    expect(await homeCards({ feel: ["tea"], who: "friends", when: "apr-may" }, () => false)).toBeNull();
  }, 60_000);
});
