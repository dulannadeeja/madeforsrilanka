// Regression WP1-09 (audit A09; research/kotiya-2/wp0/evidence/audit-A09.test.ts, NOT REPRODUCED on today's data).
// A09: the route search stopped at the first route family (in season, in season stretched, out of season, out of season stretched)
// that gave ANY route. When none of those routes passed the checker, the planner moved to other nights (or gave no trip) and never
// tried the next family at the asked nights. Today's data has no such answer, so the test makes one: a copy of the knowledge where
// only one route type is in season and the checker refuses the roads of its region.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { SOFT } from "../rules/soft";
import { validate } from "../validate/validate";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const BUDGET = SOFT.workBudget.value;
afterEach(() => { SOFT.workBudget.value = BUDGET; });

const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const ONLY = "leopards-and-lagoons"; // north-west (required) + culture, 7-10 nights, in season in June
const NW = ["kalpitiya", "wilpattu"];
/** Only ONLY is in season (every other route type is never in season), and nothing else changes. */
function oneInSeason(src: Knowledge): Knowledge {
  const x = copy(src);
  for (const [id, s] of Object.entries(x.skeletons)) if (id !== ONLY) s.months = [];
  return x;
}
/**
 * The same, and the checker refuses every road into the north-west: a not-allowed copy of each such leg comes first in the list.
 * The checker reads the first leg of a pair (validate/count.ts findLeg); the route search and the day builder read the last, so
 * they still build ONLY's routes, and every one of them fails the checker (legAllowed), which repair cannot change.
 */
function brokenNorthWest(src: Knowledge): Knowledge {
  const x = oneInSeason(src);
  const bad = x.legs.filter((l) => NW.includes(l.a) || NW.includes(l.b)).map((l) => ({ ...l, allowed: false }));
  x.legs = [...bad, ...x.legs];
  return x;
}
const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["hist"], nights: 8, month: 5, start: null };
const skeleton = (r: PlanResult, i = 0) => { const s = r.options[i].itinerary.source; return s.kind === "built" ? s.skeleton : s.trip; };
const passes = (r: PlanResult, kn: Knowledge, a: Answers) =>
  r.options.every((o) => validate(o.itinerary, kn, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights })).length === 0);
const familyLine = (r: PlanResult) => r.diagnostics.some((d) => d.detail.includes("passes the checker; trying"));

describe("A09 the route search goes on to the next route family", () => {
  it("when every route of the first family fails the checker, the asked nights are planned from the next family", () => {
    const kn = brokenNorthWest(k);
    const r = planTrips(answers, kn);
    // the fault: the in-season family gave routes, and none of them passed the checker after repair
    const failed = r.diagnostics.filter((d) => (d.stage === "repair" || d.stage === "validate") && d.at.startsWith(`${ONLY}|`));
    expect(failed.length).toBeGreaterThan(0);
    // the fix: a trip at the asked 8 nights from the out-of-season family (before: other nights or no trip)
    expect(familyLine(r)).toBe(true);
    expect(r.options.length).toBeGreaterThan(0);
    expect(r.nights).toBe(8);
    expect(r.closest).toBeNull();
    expect(r.status).not.toBe("needs-assistance");
    for (let i = 0; i < r.options.length; i++) expect(skeleton(r, i)).not.toBe(ONLY);
    for (const o of r.options) for (const s of o.itinerary.stays) expect(NW).not.toContain(s.stop);
    // every option passes the checker of the same knowledge
    expect(passes(r, kn, answers)).toBe(true);
    // the same answers twice give the same trips
    expect(planTrips(answers, kn).options.map((o) => o.itinerary.id)).toEqual(r.options.map((o) => o.itinerary.id));
  }, 300_000);

  it("when the first family gives a checked trip, nothing changes: no other family is searched", () => {
    const kn = oneInSeason(k);
    const r = planTrips(answers, kn);
    expect(familyLine(r)).toBe(false);
    expect(r.nights).toBe(8);
    expect(skeleton(r)).toBe(ONLY);
    expect(r.trace.searches).toBe(1);
    expect(passes(r, kn, answers)).toBe(true);
    // today's data: the first family gives a checked trip for the usual answers
    for (const a of [answers, { ...answers, month: 0, nights: 10 }, { ...answers, tiles: ["beach"], nights: 6 }]) expect(familyLine(planTrips(a, k))).toBe(false);
  }, 300_000);

  it("the next families are searched only within the work budget; when it ends, the search says so", () => {
    const kn = brokenNorthWest(k);
    const full = planTrips(answers, kn);
    // a budget that covers the first family's search and routes but not the next family
    const first = full.diagnostics.filter((d) => (d.stage === "validate" || d.stage === "repair") && d.at.startsWith(`${ONLY}|`)).length;
    // the smallest budget that builds every route of the first family (work units count what the plan costs: audit C)
    let r = full;
    for (let b = 1; b < BUDGET; b++) { SOFT.workBudget.value = b; r = planTrips(answers, kn); if (r.trace.routesTried >= first) break; }
    expect(r.trace.routesTried).toBe(first);
    expect(r.trace.searches).toBe(1);
    expect(r.truncation).toContain("workBudget");
    expect(r.searchComplete).toBe(false);
    expect(r.options).toEqual([]);
    expect(r.status).toBe("needs-assistance");
  }, 300_000);

  it("the later families use at most half the work budget, so the nights near the asked ones are still searched (WP1-09 review)", () => {
    // every road from the airport is refused by the checker: every route of every family fails, at every night count
    const kn = copy(k);
    kn.legs = [...kn.legs.filter((l) => l.a === "airport" || l.b === "airport").map((l) => ({ ...l, allowed: false })), ...kn.legs];
    const a: Answers = { ...answers, tiles: ["beach"], nights: 14 };
    const r = planTrips(a, kn);
    const reached = new Set(r.diagnostics.map((d) => d.detail.match(/\((\d+) nights/)?.[1]).filter(Boolean).map(Number));
    // without the share the 4 families of 14 nights used the whole budget and only 13 more was tried; with it, 9 to 19
    for (const n of [12, 13, 15, 16]) expect(reached.has(n), `${n} nights tried`).toBe(true);
    expect(r.diagnostics.some((d) => d.detail.includes("used their half of the work budget"))).toBe(true);
    expect(r.truncation).toContain("workBudget");
    // the limit is checked before each route search and route built: the work ends at most one of them past it (audit C)
    expect(r.trace.work).toBeLessThanOrEqual(SOFT.workBudget.value * SOFT.workLonger.value + 50);
  }, 300_000);

  it("A09 grid (smaller sample of the WP0 evidence): no answer loses its nights because only a first family was tried", () => {
    const allSeason = copy(k);
    for (const s of Object.values(allSeason.skeletons)) s.months = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const hits: string[] = [];
    for (const month of [0, 5, 8]) for (const tiles of [["hist"], ["beach"], ["wild", "beach"], ["tea", "adv"]]) for (const nights of [6, 12, 24]) for (const x of [{}, { exclude: ["ella", "nuwara", "haputale"] }]) {
      const a: Answers = { who: "couple", ages: [35, 33], tiles, nights, month, start: null, ...x };
      const r = planTrips(a, k);
      if (r.options.length && r.nights === nights) continue;
      const r2 = planTrips(a, allSeason);
      if (r2.options.length && r2.nights === nights) hits.push(`${JSON.stringify(a)}: ${r.status} ${r.nights} N`);
    }
    expect(hits).toEqual([]);
  }, 600_000);
});
