// Regression WP1-06 (R08.19, R12.17, Q01.6, Q11.8; audits A05 and A07, reproduced in research/kotiya-2/wp0/evidence/audit-A05.test.ts
// and audit-A07.test.ts).
// A05: no global work budget: the near-nights loop and the include fallback could run any number of searches.
// A07: searchComplete was true when the beam had dropped routes the full search finds (it looked only at candidateLimit), and the
// first-tile search again passed no stats.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { searchRoutes, type Route } from "../routing/routes";
import { SOFT } from "../rules/soft";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const BUDGET = SOFT.workBudget.value;
afterEach(() => { SOFT.workBudget.value = BUDGET; });

const base = (over: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...over });
const key = (r: Route) => `${r.skeleton}|${r.direction}|${r.bases.map((b) => b.stop).join(",")}`;

describe("S08-19 honest search completeness (A07)", () => {
  it("when the beam drops a route the full search finds, searchComplete is false and the truncation says beam", () => {
    let lostSeen = 0;
    for (const tiles of [["hist"], ["wild"], ["beach"], ["tea", "adv"]]) for (const [nights, month] of [[4, 0], [6, 9], [8, 5]]) {
      const a = base({ tiles, nights, month });
      const p = { ...toProfile(a), nights };
      const have = new Set(searchRoutes(p, k, { beamWidth: SOFT.beamWidth.value, limit: Infinity }).map(key));
      const lost = searchRoutes(p, k, { beamWidth: Infinity, limit: Infinity }).filter((r) => !have.has(key(r)));
      const res = planTrips(a, k);
      if (lost.length) {
        lostSeen++;
        expect(res.searchComplete, `${JSON.stringify(tiles)} ${nights}N m${month}: ${lost.length} lost`).toBe(false);
        expect(res.truncation).toContain("beam");
      }
      expect(res.searchComplete).toBe(res.truncation.length === 0);
    }
    // the evidence cases (["tea","adv"] 6 N October and others) reach the lost-route path
    expect(lostSeen).toBeGreaterThan(0);
  }, 600_000);

  it("a complete search has no truncation; a cut list says candidateLimit", () => {
    const small = planTrips(base({ nights: 3 }), k);
    expect(small.truncation).not.toContain("candidateLimit");
    const big = planTrips(base({ nights: 14, tiles: ["wild"] }), k);
    expect(big.truncation).toContain("candidateLimit");
    expect(big.searchComplete).toBe(false);
  }, 120_000);
});

describe("S12-17 a deterministic work budget, a separate time limit (A05)", () => {
  it("the hardest measured answers stay well inside the budget, so it changes no result today", () => {
    // 875 work units, the most measured on 2026-12-20 (home with two far asked stops)
    const r = planTrips(base({ nights: null, include: ["arugam", "kalpitiya"] }), k);
    expect(r.trace.work).toBeLessThan(BUDGET / 2);
    expect(r.truncation).not.toContain("workBudget");
  }, 120_000);

  it("workBudget: a small budget stops the search, says so, keeps only checked trips, and gives the same result twice", () => {
    SOFT.workBudget.value = 60;
    // the limit (the budget, and the longer search: audit C) is checked before each route search and route built: the work ends
    // at most one of them past it
    const most = 60 * SOFT.workLonger.value + 50;
    const a = base({ nights: 14, tiles: ["wild"] });
    const r1 = planTrips(a, k), r2 = planTrips(a, k);
    expect(r1.trace.work).toBeLessThanOrEqual(most);
    expect(r1.truncation).toContain("workBudget");
    expect(r1.searchComplete).toBe(false);
    expect(r1.diagnostics.some((d) => d.at === "work budget")).toBe(true);
    for (const o of r1.options) expect(validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights }))).toEqual([]);
    // deterministic: no clock in the decision
    expect(r2.options.map((o) => o.itinerary.id)).toEqual(r1.options.map((o) => o.itinerary.id));
    expect(r2.trace.work).toBe(r1.trace.work);
    // the near-nights loop and the include fallback stop too (they used to run up to 64 searches each)
    const far = planTrips(base({ nights: 3, include: ["kalpitiya", "arugam", "jaffna"] }), k);
    expect(far.trace.work).toBeLessThanOrEqual(most);
    // a budget of 1 still answers, with no trip and an honest status
    SOFT.workBudget.value = 1;
    const none = planTrips(a, k);
    expect(none.truncation).toContain("workBudget");
    expect(none.options).toEqual([]);
    expect(none.status).toBe("needs-assistance");
    // the include fallback does not claim "planned without them" when the budget stopped the search
    const inc = planTrips(base({ nights: 14, tiles: ["wild"], include: ["jaffna"] }), k);
    expect(inc.conflicts.some((c) => c.key === "includeMissing")).toBe(false);
    expect(inc.diagnostics.some((d) => d.detail.includes("planned without them"))).toBe(false);
  }, 300_000);

  it("timeoutMs: a passed time limit stops the search and says timeout; without it the result never depends on the clock", () => {
    const a = base({ nights: 10, tiles: ["beach"] });
    const r = planTrips(a, k, { timeoutMs: 0 });
    expect(r.truncation).toContain("timeout");
    expect(r.searchComplete).toBe(false);
    expect(planTrips(a, k).truncation).not.toContain("timeout");
  }, 120_000);
});
