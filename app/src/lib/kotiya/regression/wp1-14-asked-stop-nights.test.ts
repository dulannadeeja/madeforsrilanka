// Regression WP1-14 (defect N2 and target T2; research/kotiya-2/wp0/07-defects.md, evidence/new-include-vs-nights.test.ts). When an
// asked stop did not fit the asked nights, the planner first tried every other night count (-1, +1, ... up to 35) with the stop:
// 3 nights + Trincomalee gave a 16-night Best match, 3 nights + Arugam Bay 10, 3 nights + Sigiriya and Arugam Bay 14. Only then it
// planned without ALL the asked stops, and said "We could not plan a night in Sigiriya" when the trip had one (T2).
// Dulan 2026-12-19 ("Offer a longer option"): when an asked stop does not fit the guest's nights, Best match keeps the nights and
// plans without the stop, saying why; another option adds the nights the stop needs. The cap of those nights is
// SOFT.askedStopFactor (Dulan 2026-12-28, "Up to 2 × nights"). Review (Dulan 2026-12-28, "First interest wins"): when the asked
// stops and the first interest do not fit together, Best match keeps the first interest; another option keeps the most asked stops.
// Many asked stops used up the work budget and gave no trip at all, with the search said to be complete.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { SOFT } from "../rules/soft";
import { expectFast } from "../testing/speed";
import { hasFirstTileStop } from "../validate/rules";
import { validate } from "../validate/validate";
import en from "../../../../messages/en.json";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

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
    for (const x of [...o.reasons, ...(o.longer ? [o.longer] : []), ...(o.keeps ? [o.keeps] : [])]) {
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
    // re-aimed for N10 (2027-01-01): 7 nights with both now fits
    const a = couple({ nights: 4, include: ["sigiriya", "arugam"] });
    const r = planTrips(a, k);
    checked(a, r);
    const [best] = r.options;
    expect(nightsOf(best)).toBe(4);
    expect(has(best, "sigiriya")).toBe(true);
    expect(has(best, "arugam")).toBe(false);
    expect(best.itinerary.unresolved).toContainEqual({ kind: "include", ref: "arugam", reason: "needsNights" });
    expect(best.itinerary.unresolved.some((u) => u.kind === "include" && u.ref === "sigiriya")).toBe(false);
    const alt = r.options.find((o) => o.longer)!;
    expect(alt.role).toBe("alternative");
    expect(has(alt, "sigiriya") && has(alt, "arugam")).toBe(true);
    expect(alt.longer).toEqual({ key: "longerForStop", params: { nights: nightsOf(alt), extra: nightsOf(alt) - 4, stops: "Arugam Bay" } });
    expect(r.conflicts.filter((c) => /^include/.test(c.key))).toEqual([{ key: "includeNeedsNights", params: { stop: "Arugam Bay", asked: 4, nights: nightsOf(alt) } }]);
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

  it("3 nights + Kalpitiya: Best match 3 nights without it (was a 4-night Best match), the Alternative 5 nights with it and History", () => {
    const a = couple({ nights: 3, include: ["kalpitiya"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(r.nights).toBe(3);
    expect(r.closest).toBeNull();
    expect(has(r.options[0], "kalpitiya")).toBe(false);
    const alt = r.options.find((o) => o.longer)!;
    // review 3: the longer trip keeps the first interest; the 4-night trips with Kalpitiya have no History stop
    expect(planTrips(couple({ nights: 4, include: ["kalpitiya"] }), k).options.some((o) => nightsOf(o) === 4 && has(o, "kalpitiya") && hasFirstTileStop(o.itinerary.stays, k, "hist"))).toBe(false);
    expect(nightsOf(alt)).toBe(5);
    expect(has(alt, "kalpitiya") && hasFirstTileStop(alt.itinerary.stays, k, "hist")).toBe(true);
    expect(alt.longer).toEqual({ key: "longerForStop", params: { nights: 5, extra: 2, stops: "Kalpitiya" } });
    expect(r.conflicts).toContainEqual({ key: "includeNeedsNights", params: { stop: "Kalpitiya", asked: 3, nights: 5 } });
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

  it("many asked stops (10, 12) at 3 nights: a trip with the first interest, the search stays in the budget and says when it was cut", () => {
    const all = ["trinco", "arugam", "wilpattu", "yala", "kalpitiya", "ella", "galle", "mirissa", "pasikudah", "sinharaja", "udawalawe", "tangalle"];
    for (const [n, nights] of [[10, 3], [12, 3], [12, 7]]) {
      const a = couple({ nights, include: all.slice(0, n) });
      const r = planTrips(a, k);
      checked(a, r);
      const why = `${n} stops ${nights} N: ${r.status} work ${r.trace.work} ${r.truncation}`;
      expect(r.status, why).toBe("alternatives");
      expect(nightsOf(r.options[0]), why).toBe(nights);
      expect(hasFirstTileStop(r.options[0].itinerary.stays, k, "hist"), why).toBe(true);
      // the limit is checked before each route search and route built, so the work ends at most one of them past it (audit C)
      expectFast(r, "complex", why);
      // a cut search is never called complete
      expect(r.searchComplete, why).toBe(r.truncation.length === 0);
    }
  }, 300_000);

  it("first interest wins (Dulan 2026-12-28): 3 nights, History, 6 asked stops: Best match keeps the old cities; the Alternative keeps the most asked stops", () => {
    const a = couple({ nights: 3, include: ["trinco", "arugam", "wilpattu", "yala", "kalpitiya", "ella"] });
    const r = planTrips(a, k);
    checked(a, r);
    const [best] = r.options;
    expect(nightsOf(best)).toBe(3);
    expect(hasFirstTileStop(best.itinerary.stays, k, "hist")).toBe(true);
    expect(r.conflicts.some((c) => c.key === "firstTileMissing")).toBe(false);
    const alt = r.options.find((o) => o.role === "alternative")!;
    const kept = (o: PlanResult["options"][number]) => a.include!.filter((s) => has(o, s)).length;
    expect(kept(alt)).toBeGreaterThan(kept(best));
    expect(alt.keeps?.key ?? alt.longer?.key).toBeDefined();
    // a stop another option has is said so ("another option has a stay there")
    for (const s of a.include!) if (!has(best, s) && r.options.some((o) => o.itinerary.totalNights === 3 && has(o, s))) expect(r.conflicts).toContainEqual({ key: "includeOtherTrip", params: { stop: k.stops[s].name } });
  }, 120_000);

  it("first interest wins: 5 nights in June with Kalpitiya, Arugam Bay and Kitulgala: Best match keeps Sigiriya, the Alternative keeps Kalpitiya and Kitulgala", () => {
    const a = couple({ nights: 5, month: 5, include: ["kalpitiya", "arugam", "kitulgala"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(hasFirstTileStop(r.options[0].itinerary.stays, k, "hist")).toBe(true);
    const alt = r.options.find((o) => o.keeps)!;
    expect(nightsOf(alt)).toBe(5);
    expect(has(alt, "kalpitiya") && has(alt, "kitulgala")).toBe(true);
    expect(alt.keeps).toEqual({ key: "keepsAskedStops", params: { stops: "Kalpitiya and Kitulgala" } });
  }, 120_000);

  it("an unknown stop does not block the longer option for the others: 4 nights with Sigiriya, Arugam Bay and atlantis", () => {
    // re-aimed for N10 (2027-01-01): 7 nights with Arugam Bay now fits
    const a = couple({ nights: 4, include: ["sigiriya", "arugam", "atlantis"] });
    const r = planTrips(a, k);
    checked(a, r);
    const alt = r.options.find((o) => o.longer)!;
    expect(has(alt, "arugam")).toBe(true);
    expect(r.options[0].itinerary.unresolved).toContainEqual({ kind: "include", ref: "arugam", reason: "needsNights" });
    expect(r.options[0].itinerary.unresolved).toContainEqual({ kind: "include", ref: "atlantis", reason: "noTripFits" });
  }, 120_000);

  it("needsNights only while no option at those nights stays there, and a longer one does (grid of asked stops)", () => {
    for (const include of [["kalpitiya", "yala"], ["wilpattu", "kalpitiya"], ["arugam"], ["trinco", "kalpitiya"], ["arugam", "galle", "kalpitiya"]]) for (const nights of [3, 4, 5, 7]) {
      const r = planTrips(couple({ nights, include }), k);
      for (const o of r.options) for (const u of o.itinerary.unresolved) {
        if (u.reason !== "needsNights") continue;
        expect(r.options.some((x) => nightsOf(x) === nightsOf(o) && has(x, u.ref)), `${include} ${nights} N ${u.ref}: an option at ${nightsOf(o)} N has it`).toBe(false);
        expect(r.options.some((x) => x.longer && has(x, u.ref)), `${include} ${nights} N ${u.ref}`).toBe(true);
      }
    }
  }, 300_000);

  it("no trip at the asked nights even without the asked stop: the nights near them, as before (closest said)", () => {
    // most stay stops left out (the east coast and Kalpitiya stay): 3 nights cannot be planned at all, 4 nights with Kalpitiya can
    const exclude = ["sigiriya", "kandy", "galle", "bentota", "hikkaduwa", "kitulgala", "anuradhapura", "polonnaruwa", "wilpattu", "nuwara", "yala",
      "udawalawe", "ella", "haputale", "sinharaja", "ahangama", "mirissa", "tangalle", "hiriketiya"].filter((s) => k.stops[s]);
    // own check: without the asked stop, 3 nights cannot be planned either
    expect(planTrips(couple({ nights: 3, exclude }), k).options.filter((o) => nightsOf(o) === 3)).toEqual([]);
    const a = couple({ nights: 3, include: ["kalpitiya"], exclude });
    const r = planTrips(a, k);
    expect(r.closest).toEqual({ key: "closestNights", params: { asked: 3, nights: nightsOf(r.options[0]) } });
    expect(has(r.options[0], "kalpitiya")).toBe(true);
    expect(r.options.some((o) => o.longer)).toBe(false);
  }, 120_000);

  // Review 2 (Dulan 2026-12-28, "Drop Slower pace" and "First interest wins")
  it("a stop that fits at the asked nights is never said to need more nights: 4 nights, History, Arugam Bay, Galle and Polonnaruwa", () => {
    // re-aimed for N10 (2027-01-01): 7 nights with Arugam Bay now fits
    const a = couple({ nights: 4, include: ["arugam", "galle", "polonnaruwa"] });
    const r = planTrips(a, k);
    checked(a, r);
    // own check: Polonnaruwa alone fits in 4 nights, Arugam Bay alone does not
    expect(planTrips(couple({ nights: 4, include: ["polonnaruwa"] }), k).options.some((o) => nightsOf(o) === 4 && has(o, "polonnaruwa"))).toBe(true);
    expect(planTrips(couple({ nights: 4, include: ["arugam"] }), k).options.some((o) => nightsOf(o) === 4 && has(o, "arugam"))).toBe(false);
    for (const o of r.options) expect(o.itinerary.unresolved.filter((u) => u.reason === "needsNights").map((u) => u.ref), o.role).not.toContain("polonnaruwa");
    // another option stays there; no checked 4-night trip with Polonnaruwa lacks the first choice, so the line names no cause (audit C
    // re-review): "Polonnaruwa: another option has a stay there"
    expect(r.conflicts).toContainEqual({ key: "includeOtherOptionStay", params: { stop: "Polonnaruwa" } });
    expect(r.conflicts.find((c) => c.key === "includeNeedsNights")?.params.stop).toBe("Arugam Bay");
  }, 120_000);

  it("4 nights, Beaches, Arugam Bay, Galle and Kalpitiya: a 4-night trip stays in Kalpitiya", () => {
    const a = couple({ nights: 4, tiles: ["beach"], include: ["arugam", "galle", "kalpitiya"] });
    // at today's 4 h airport days (WP3 fix 6): at the file's 3 h, the 7-night "Summer on the Other Shore" with Arugam
    // Bay (WP3 fix 7) takes the place of the 4-night Kalpitiya trip
    const was = SOFT.airportDrive.value;
    SOFT.airportDrive.value = 240;
    try {
      const r = planTrips(a, k);
      checked(a, r);
      expect(r.options.some((o) => nightsOf(o) === 4 && has(o, "kalpitiya"))).toBe(true);
      expect(r.conflicts).not.toContainEqual(expect.objectContaining({ key: "includeNeedsNights", params: expect.objectContaining({ stop: "Kalpitiya" }) }));
    } finally {
      SOFT.airportDrive.value = was;
    }
  }, 120_000);

  it("the first interest with more asked stops wins: 9 nights, Tea, Arugam Bay, Yala, Ella and Kitulgala: Best match keeps 3 asked stops", () => {
    const a = couple({ nights: 9, tiles: ["tea"], include: ["arugam", "yala", "ella", "kitulgala"] });
    const r = planTrips(a, k);
    checked(a, r);
    const best = r.options[0];
    expect(hasFirstTileStop(best.itinerary.stays, k, "tea")).toBe(true);
    expect(["yala", "ella", "kitulgala"].every((s) => has(best, s))).toBe(true);
    expect(r.searchComplete).toBe(true);
  }, 120_000);

  it("Best match, the trip with the most asked stops, then the longer trip; no Slower pace: 5 nights, Wildlife, family", () => {
    const a: Answers = { who: "family", ages: [40, 38, 8, 5], tiles: ["wild"], nights: 5, month: 0, start: null, include: ["arugam", "yala", "ella", "kitulgala"] };
    const r = planTrips(a, k);
    checked(a, r);
    expect(r.options.map((o) => [o.role, !!o.keeps, !!o.longer])).toEqual([["best", false, false], ["alternative", true, false], ["alternative", false, true]]);
    const count = (o: PlanResult["options"][number]) => a.include!.filter((s) => has(o, s)).length;
    expect(nightsOf(r.options[1])).toBe(5);
    expect(count(r.options[1])).toBeGreaterThan(count(r.options[0]));
    expect(nightsOf(r.options[2])).toBeGreaterThan(5);
  }, 120_000);

  it("asked stop names read \"A, B and C\": 4 nights, History, five asked stops", () => {
    // re-aimed for N10 (2027-01-01): 5 nights with seven stops now misses only two in the longer trip (no "A, B and C")
    const a = couple({ nights: 4, include: ["arugam", "yala", "ella", "kandy", "galle"] });
    const r = planTrips(a, k);
    checked(a, r);
    const longer = r.options.find((o) => o.longer)!;
    const stops = String(longer.longer!.params.stops);
    expect(stops).toMatch(/^([^,]+, )+[^,]+ and [^,]+$/);
    // every name is a stop Best match lacks and the longer trip has
    for (const name of stops.split(/, | and /)) {
      const id = Object.keys(k.stops).find((s) => k.stops[s].name === name)!;
      expect(has(r.options[0], id) || !has(longer, id), name).toBe(false);
    }
  }, 120_000);

  // Review 3 (Dulan 2026-12-19, "another option adds the nights the stop needs"): the longer trip is Best match's trip plus the
  // asked stops it lacks; it keeps the asked stops Best match keeps and the first interest
  const longerOf = (r: PlanResult) => { const o = r.options.find((x) => x.longer); expect(o, "a longer option").toBeDefined(); return o!; };
  /** The test's own search: some trip of n nights (asked+1 .. cap) stays at every one of `stops`, with the first interest. */
  const anyWith = (a: Answers, stops: string[], tile: string) => {
    for (let n = a.nights! + 1; n <= a.nights! * SOFT.askedStopFactor.value; n++) {
      if (planTrips({ ...a, nights: n, include: stops }, k).options.some((o) => nightsOf(o) === n && stops.every((s) => has(o, s)) && hasFirstTileStop(o.itinerary.stays, k, tile))) return n;
    }
    return null;
  };

  it("9 nights, Tea, Arugam Bay, Yala, Ella and Kitulgala: the longer trip keeps Ella, Yala and Tea and adds Arugam Bay (was Arugam Bay alone)", () => {
    const a = couple({ nights: 9, tiles: ["tea"], include: ["arugam", "yala", "ella", "kitulgala"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(["yala", "ella", "kitulgala"].every((s) => has(r.options[0], s))).toBe(true);
    const longer = longerOf(r);
    expect(["arugam", "yala", "ella"].every((s) => has(longer, s)), "Arugam Bay, Yala and Ella").toBe(true);
    expect(hasFirstTileStop(longer.itinerary.stays, k, "tea")).toBe(true);
    expect(longer.longer!.key).toBe("longerForStop");
    expect(nightsOf(longer)).toBeLessThanOrEqual(18);
    // own check: no trip up to 18 nights has all four (so one stop Best match keeps is let go)
    expect(anyWith(a, ["arugam", "yala", "ella", "kitulgala"], "tea")).toBeNull();
  }, 300_000);

  it("4 nights, History, Arugam Bay, Galle and Kalpitiya: the longer trip keeps History and adds Arugam Bay; Galle with Arugam Bay fits no trip up to 8 nights", () => {
    // re-aimed for N10 (2027-01-01): 7 nights with Arugam Bay now fits
    const a = couple({ nights: 4, include: ["arugam", "galle", "kalpitiya"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(has(r.options[0], "galle")).toBe(true);
    const longer = longerOf(r);
    expect(has(longer, "arugam") && hasFirstTileStop(longer.itinerary.stays, k, "hist")).toBe(true);
    expect(anyWith(a, ["galle", "arugam"], "hist")).toBeNull();
  }, 300_000);

  it("5 nights, Wildlife, family: the longer trip with Arugam Bay keeps Wildlife, now that one fits in 10 nights", () => {
    // was: no Wildlife trip with Arugam Bay fitted in 10 nights, so the longer trip let Wildlife go; "Summer on the
    // Other Shore" from 7 nights (WP3 fix 7, Dulan 2026-12-31) has the wildlife parks after the east coast
    const a: Answers = { who: "family", ages: [40, 38, 8, 5], tiles: ["wild"], nights: 5, month: 0, start: null, include: ["arugam", "yala", "ella", "kitulgala"] };
    const r = planTrips(a, k);
    checked(a, r);
    const longer = longerOf(r);
    expect(has(longer, "arugam")).toBe(true);
    expect(anyWith(a, ["arugam"], "wild")).not.toBeNull();
    expect(hasFirstTileStop(longer.itinerary.stays, k, "wild")).toBe(true);
    expect(longer.longer?.key).toBe("longerForStop");
  }, 300_000);

  it("a stop another shown option stays at has the record otherOption", () => {
    const a = couple({ nights: 7, include: ["arugam", "galle", "kalpitiya"] });
    const r = planTrips(a, k);
    for (const o of r.options) for (const u of o.itinerary.unresolved.filter((x) => x.kind === "include")) {
      const other = r.options.some((x) => x !== o && has(x, u.ref));
      if (u.reason === "otherOption") expect(other, `${o.role} ${u.ref}`).toBe(true);
      if (u.reason === "noTripFits") expect(other, `${o.role} ${u.ref}`).toBe(false);
    }
    expect(r.options.some((o) => o.itinerary.unresolved.some((u) => u.reason === "otherOption"))).toBe(true);
  }, 120_000);
});
