// Regression WP1-14 (defect N2 and target T2; research/kotiya-2/wp0/07-defects.md, evidence/new-include-vs-nights.test.ts). When an
// asked stop did not fit the asked nights, the planner first tried every other night count (-1, +1, ... up to 35) with the stop:
// 3 nights + Trincomalee gave a 16-night Best match, 3 nights + Arugam Bay 10, 3 nights + Sigiriya and Arugam Bay 14. Only then it
// planned without ALL the asked stops, and said "We could not plan a night in Sigiriya" when the trip had one (T2).
// Dulan 2026-12-19 ("Offer a longer option"): when an asked stop does not fit the guest's nights, Best match keeps the nights and
// plans without the stop, saying why; another option adds the nights the stop needs. The cap of those nights is
// SOFT.askedStopFactor (builder; to confirm with Dulan).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { SOFT } from "../rules/soft";
import { validate } from "../validate/validate";
import en from "../../../../messages/en.json";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 3, month: 0, start: null, ...o });
const TEXT = (en as { Kotiya2: { reason: Record<string, string> } }).Kotiya2.reason;
/** The test's own count: the nights of each stay added up, and the stops with a night. */
const nightsOf = (o: PlanResult["options"][number]) => o.itinerary.stays.reduce((s, x) => s + x.nights, 0);
const has = (o: PlanResult["options"][number], stop: string) => o.itinerary.stays.some((x) => x.stop === stop && x.nights > 0);
/** Every option passes the checker at its own nights; every guest line has its text and params. */
function checked(a: Answers, r: PlanResult) {
  for (const o of r.options) {
    expect(validate(o.itinerary, k, guestOf({ ...toProfile({ ...a, nights: null }), nights: o.itinerary.totalNights })), `${o.role} ${JSON.stringify(a)}`).toEqual([]);
    for (const x of [...o.reasons, ...(o.longer ? [o.longer] : [])]) {
      expect(TEXT[x.key], x.key).toBeTypeOf("string");
      for (const [, name] of TEXT[x.key].matchAll(/\{(\w+)\}/g)) expect(x.params[name], `${x.key}.${name}`).toBeDefined();
    }
  }
  for (const c of r.conflicts) expect(TEXT[c.key], c.key).toBeTypeOf("string");
}

describe("WP1-14 an asked stop keeps the asked nights (N2, T2; Dulan 2026-12-19, \"Offer a longer option\")", () => {
  it("N2 cases: Best match keeps the asked nights, drops only the stop, says why, and is not exact", () => {
    const bad: string[] = [];
    for (const [nights, include] of [[3, ["sigiriya", "arugam"]], [3, ["arugam"]], [3, ["trinco"]], [4, ["trinco"]]] as [number, string[]][]) {
      for (const month of [0, 7]) {
        const a = couple({ nights, include, month });
        const r = planTrips(a, k);
        checked(a, r);
        const best = r.options[0];
        const why = `${nights} N ${include} m${month}: got ${r.nights} N, ${r.status}, ${best?.itinerary.stays.map((s) => s.stop + s.nights).join(">")}`;
        if (!best || nightsOf(best) !== nights || r.nights !== nights || r.closest) bad.push(`nights: ${why}`);
        if (r.status === "exact") bad.push(`exact: ${why}`);
        const miss = include.filter((s) => !has(best, s));
        if (!miss.length) bad.push(`no stop dropped: ${why}`);
        // one line for each missing stop, by name; none for a stop the trip has
        for (const s of include) {
          const said = r.conflicts.filter((c) => c.params.stop === k.stops[s].name && /^include/.test(c.key)).length;
          if (said !== (miss.includes(s) ? 1 : 0)) bad.push(`line for ${s} (${said}): ${why}`);
        }
        for (const s of miss) if (!best.itinerary.unresolved.some((u) => u.kind === "include" && u.ref === s)) bad.push(`no record for ${s}: ${why}`);
        // a longer option is at most SOFT.askedStopFactor x the asked nights (16 nights for 3 is not offered)
        for (const o of r.options) if (nightsOf(o) > nights * SOFT.askedStopFactor.value) bad.push(`${o.role} ${nightsOf(o)} N: ${why}`);
      }
    }
    expect(bad).toEqual([]);
  }, 300_000);

  it("two asked stops, only one blocks: Best match keeps Sigiriya, drops Arugam Bay, and the longer option has both", () => {
    const a = couple({ nights: 7, include: ["sigiriya", "arugam"] });
    const r = planTrips(a, k);
    checked(a, r);
    const [best] = r.options;
    expect(nightsOf(best)).toBe(7);
    expect(has(best, "sigiriya")).toBe(true);
    expect(has(best, "arugam")).toBe(false);
    expect(best.itinerary.unresolved).toContainEqual({ kind: "include", ref: "arugam", reason: "needsNights" });
    expect(best.itinerary.unresolved.some((u) => u.kind === "include" && u.ref === "sigiriya")).toBe(false);
    const alt = r.options.find((o) => o.longer)!;
    expect(alt.role).toBe("alternative");
    expect(has(alt, "sigiriya") && has(alt, "arugam")).toBe(true);
    expect(alt.longer).toEqual({ key: "longerForStop", params: { nights: nightsOf(alt), extra: nightsOf(alt) - 7, stops: "Arugam Bay" } });
    expect(r.conflicts.filter((c) => /^include/.test(c.key))).toEqual([{ key: "includeNeedsNights", params: { stop: "Arugam Bay", asked: 7, nights: nightsOf(alt) } }]);
    expect(r.status).toBe("alternatives");
  }, 120_000);

  it("the longer option has the fewest extra nights: no trip with Arugam Bay at fewer nights (own check, night by night)", () => {
    const a = couple({ nights: 5, include: ["arugam"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(nightsOf(r.options[0])).toBe(5);
    const alt = r.options.find((o) => o.longer)!;
    expect(has(alt, "arugam")).toBe(true);
    expect(nightsOf(alt)).toBeGreaterThan(5);
    expect(nightsOf(alt)).toBeLessThanOrEqual(5 * SOFT.askedStopFactor.value);
    // each night count in between: Best match at those nights has no night in Arugam Bay
    for (let n = 6; n < nightsOf(alt); n++) expect(has(planTrips({ ...a, nights: n }, k).options[0], "arugam"), `${n} N`).toBe(false);
  }, 300_000);

  it("3 nights + Kalpitiya: Best match 3 nights without it (was a 4-night Best match), the Alternative 4 nights with it", () => {
    const a = couple({ nights: 3, include: ["kalpitiya"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(r.nights).toBe(3);
    expect(r.closest).toBeNull();
    expect(has(r.options[0], "kalpitiya")).toBe(false);
    const alt = r.options.find((o) => o.longer)!;
    expect(nightsOf(alt)).toBe(4);
    expect(has(alt, "kalpitiya")).toBe(true);
    expect(alt.longer!.params).toMatchObject({ nights: 4, extra: 1, stops: "Kalpitiya" });
    expect(r.conflicts).toContainEqual({ key: "includeNeedsNights", params: { stop: "Kalpitiya", asked: 3, nights: 4 } });
  }, 120_000);

  it("T2: 7 nights + Sigiriya + a stop we do not know: Sigiriya stays, only the unknown stop is said to be missing", () => {
    const a = couple({ nights: 7, include: ["sigiriya", "atlantis"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(nightsOf(r.options[0])).toBe(7);
    for (const o of r.options) expect(has(o, "sigiriya"), o.role).toBe(true);
    expect(r.conflicts.filter((c) => /^include/.test(c.key))).toEqual([{ key: "includeMissing", params: { stop: "atlantis" } }]);
    expect(r.options.some((o) => o.longer)).toBe(false);
    expect(r.status).toBe("alternatives");
  }, 120_000);

  it("when the asked stops fit, nothing changes: 5 nights + Kalpitiya is exact, with no longer option and no line", () => {
    const a = couple({ nights: 5, include: ["kalpitiya"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(r.status).toBe("exact");
    for (const o of r.options) { expect(nightsOf(o)).toBe(5); expect(has(o, "kalpitiya")).toBe(true); expect(o.longer).toBeUndefined(); }
    expect(r.conflicts).toEqual([]);
  }, 120_000);
});
