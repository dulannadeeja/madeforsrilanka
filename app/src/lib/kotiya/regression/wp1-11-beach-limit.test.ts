// Regression WP1-11 (Q01.5, determinism; research/kotiya-2/wp0/05-plan.md §4). Kotiya 2.0 read the beach limit (at most 6 nights at
// one beach stop) from Kotiya 1's run-time table `RULES.beachStay` (`@/lib/kotiya-rules`), which `setRules` can change while the
// site runs. The route search and the checker followed that number, but the rule registry hash did not: the same hash could give
// other trips. Now the number is the Kotiya 2.0 registry value `SOFT.beachStay` (rules/soft.ts), in the hash; Kotiya 1's table no
// longer moves Kotiya 2.0. The two numbers are the same decision (decisions.md 2026-12-11), so a test keeps them equal today.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { RULES, resetRules, setRules } from "@/lib/kotiya-rules";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { registryHash } from "../rules/registry";
import { SOFT } from "../rules/soft";
import { candidateRoutes } from "../routing/routes";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const LIMIT = SOFT.beachStay.value;
afterEach(() => { SOFT.beachStay.value = LIMIT; resetRules(); });

// couple, Beaches first, 12 nights, January: the trip keeps long beach stays
const answers: Answers = { who: "couple", ages: [35, 33], tiles: ["beach"], nights: 12, month: 0, start: null };
const beachNights = (r: PlanResult) => r.options.flatMap((o) => o.itinerary.stays.filter((s) => k.stops[s.stop]?.kind === "beach").map((s) => s.nights));
const ids = (r: PlanResult) => r.options.map((o) => o.itinerary.id);
const checked = (r: PlanResult) => r.options.map((o) => validate(o.itinerary, k, guestOf({ ...toProfile(answers), nights: o.itinerary.totalNights })).map((v) => v.rule));

describe("WP1-11 the beach limit is a Kotiya 2.0 rule value", () => {
  it("the registry holds the beach limit, 6 today, the same number as Kotiya 1's (one decision, decisions.md 2026-12-11)", () => {
    expect(SOFT.beachStay.value).toBe(6);
    expect(SOFT.beachStay.value, "Kotiya 2.0 and Kotiya 1 drifted apart: change both on purpose, or record the decision").toBe(RULES.beachStay.value);
  });

  it("changing the beach limit changes the rule registry hash", () => {
    const h = registryHash();
    SOFT.beachStay.value = 5;
    expect(registryHash()).not.toBe(h);
    SOFT.beachStay.value = LIMIT;
    expect(registryHash()).toBe(h);
  });

  it("Kotiya 1's run-time table no longer moves Kotiya 2.0: same hash, same routes, same checker, same trips", () => {
    const h = registryHash(), before = planTrips(answers, k);
    expect(Math.max(...beachNights(before))).toBeGreaterThan(3);
    setRules({ beachStay: 3 });
    expect(registryHash()).toBe(h);
    const after = planTrips(answers, k);
    expect(ids(after)).toEqual(ids(before));
    expect(checked(before).flat()).toEqual([]);
    expect(checked(after).flat()).toEqual([]);
  }, 300_000);

  it("the checker uses the registry value: a planned beach stay of n nights fails beachStay at n - 1 and passes at n", () => {
    const r = planTrips(answers, k), o = r.options[0].itinerary, g = guestOf({ ...toProfile(answers), nights: o.totalNights });
    const n = Math.max(...o.stays.filter((s) => k.stops[s.stop]?.kind === "beach").map((s) => s.nights));
    const has = () => validate(o, k, g).some((v) => v.rule === "beachStay");
    SOFT.beachStay.value = n;
    expect(has()).toBe(false);
    SOFT.beachStay.value = n - 1;
    expect(has()).toBe(true);
  }, 300_000);

  it("the route search and the planner use the registry value: with a limit of 3, no beach stay is over 3 and every trip passes", () => {
    const kk: Knowledge = structuredClone(k);
    for (const s of Object.values(kk.stops)) if (s.kind === "beach") s.maxNights = 10;
    SOFT.beachStay.value = 3;
    const beach = candidateRoutes(toProfile(answers), kk).flatMap((x) => x.bases).filter((b) => kk.stops[b.stop].kind === "beach");
    expect(beach.length).toBeGreaterThan(0);
    expect(Math.max(...beach.map((b) => b.maxN))).toBe(3);
    const r = planTrips(answers, k);
    expect(r.options.length).toBeGreaterThan(0);
    expect(Math.max(...beachNights(r))).toBeLessThanOrEqual(3);
    expect(checked(r).flat()).toEqual([]);
  }, 300_000);
});
