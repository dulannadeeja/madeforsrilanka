// Regression audit G (independent mid-implementation audit, 2026-12-28): the shipped trip was changed after the checker passed it.
// planTrips added include records, "first <tile>: another option has it" records and their lines to the options after `validate`
// had run (and that run used a sub-search's asked stops). The shipped options were never checked again: for 7 nights, History,
// Sigiriya + Arugam Bay asked, Best match shipped {include arugam needsNights}, which the checker never saw.
// Fix: a final check (plan.ts finalGate -> validate/result.ts validateResult) over every shipped option with its final records, the
// guest's full answers at its own nights; the records that point at other options (needsNights, otherOption, noTripFits) are tested
// against the shown options. A failing option is dropped; a failing Best match leaves no option (builder, to confirm with Dulan).
import { beforeAll, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import * as plan from "../plan";
import type { PlanResult } from "../plan";
import type { Itinerary } from "../types";
import type { SearchEvidence, SearchRun } from "../validate/result";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

/** No search evidence: nothing was cut, nothing proved (audit C). */
const NONE: SearchEvidence = { cut: false, alone: [], fits: [], firstFits: false, firstChecked: true, nights: null };
/** A search that ran to the end. */
const DONE: SearchRun = { truncation: [], searchComplete: true };

/** Every itinerary the checker passed (no violation), with the guest it was checked for. */
const passed = vi.hoisted(() => new Set<string>());
/** A stable text of a value (object keys sorted), so the same trip and guest give the same key. */
const canon = vi.hoisted(() => {
  const c = (x: unknown): unknown => Array.isArray(x) ? x.map(c) : x && typeof x === "object"
    ? Object.fromEntries(Object.keys(x as object).sort().filter((key) => (x as Record<string, unknown>)[key] !== undefined).map((key) => [key, c((x as Record<string, unknown>)[key])]))
    : x;
  return (x: unknown) => JSON.stringify(c(x));
});
vi.mock("../validate/validate", async (importOriginal) => {
  const real = await importOriginal<typeof import("../validate/validate")>();
  return {
    ...real,
    validate: (it: Itinerary, k: Knowledge, g: Parameters<typeof real.validate>[2]) => {
      const v = real.validate(it, k, g);
      if (!v.length) passed.add(canon({ it, g }));
      return v;
    },
  };
});

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
type Opt = PlanResult["options"][number];
const stays = (o: Opt) => o.itinerary.stays.map((s) => `${s.stop}${s.nights}`).join(">");

// plain answers; asked stops that do not all fit (needsNights, a longer option); a must-do that clashes with the first choice
// (firstTile otherOption); an asked stop that needs a longer trip
const CASES: Answers[] = [
  couple({}),
  // re-aimed for N10 (2027-01-01): Sigiriya + Arugam Bay at 7 nights and Arugam Bay at 5 now fit
  couple({ nights: 4, include: ["sigiriya", "arugam"] }),
  couple({ nights: 3, month: 1, mustDo: ["wilpattu-leopard-safari"] }),
  couple({ nights: 4, include: ["arugam"] }),
];

describe("audit G: every shipped option is checked as it ships", () => {
  it.each(CASES.map((a) => [JSON.stringify(a), a] as const))("%s: each option, with its final records, passed the checker for the full answers", (_n, a) => {
    passed.clear();
    const r = plan.planTrips(a, k);
    expect(r.options.length).toBeGreaterThan(0);
    for (const o of r.options) {
      expect(passed.has(canon({ it: o.itinerary, g: guestAt(a, o.itinerary.totalNights) })), `${o.role} ${o.itinerary.id} ${stays(o)} ${JSON.stringify(o.itinerary.unresolved)}`).toBe(true);
    }
  });

  it("the scenario of the audit: Best match ships needsNights for Arugam Bay, and that record was checked", () => {
    // re-aimed for N10 (2027-01-01): 7 nights with both now fits
    const a = couple({ nights: 4, include: ["sigiriya", "arugam"] });
    passed.clear();
    const r = plan.planTrips(a, k);
    const best = r.options[0];
    expect(best.itinerary.unresolved).toContainEqual({ kind: "include", ref: "arugam", reason: "needsNights" });
    expect(passed.has(canon({ it: best.itinerary, g: guestAt(a, best.itinerary.totalNights) }))).toBe(true);
  });
});

describe("audit G: the result checker refuses forged records (corruption cases)", () => {
  // loaded here so the module under the mock is the same the planner uses
  const load = () => import("../validate/result");
  const gate = (a: Answers, os: Opt[], ev: SearchEvidence, run: SearchRun) => { const acc = { diagnostics: [] as PlanResult["diagnostics"] }; return { kept: plan.finalGate(os, k, toProfile(a), acc, ev, run), acc }; };

  it("the real results pass", async () => {
    const { validateResult } = await load();
    for (const a of CASES) {
      const r = plan.planTrips(a, k);
      expect(validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, r), JSON.stringify(a)).toEqual([]);
    }
  });

  it("a forged needsNights with no longer option is refused (needsNightsLonger)", async () => {
    const { validateResult } = await load();
    // re-aimed for N10 (2027-01-01): 7 nights with both now fits
    const a = couple({ nights: 4, include: ["sigiriya", "arugam"] });
    const r = plan.planTrips(a, k);
    expect(r.options.some((o) => o.longer)).toBe(true);
    // the longer option taken away: Best match still says the longer trip has Arugam Bay
    const os = r.options.filter((o) => !o.longer);
    expect(validateResult(os, k, guestAt(a, 4), NONE, DONE).map((v) => `${v.option} ${v.rule} ${v.at}`)).toContain("0 needsNightsLonger arugam");
    // the longer option kept, but no longer marked as longer
    const os2 = r.options.map((o) => ({ ...o, longer: undefined }));
    expect(validateResult(os2, k, guestAt(a, 4), NONE, DONE).map((v) => v.rule)).toContain("needsNightsLonger");
  });

  it("a forged otherOption for an asked stop no other option stays at is refused (includeOtherOption)", async () => {
    const { validateResult } = await load();
    const a = couple({ include: ["jaffna"] });
    const r = plan.planTrips(couple({}), k);
    expect(r.options.some((o) => o.itinerary.stays.some((s) => s.stop === "jaffna"))).toBe(false);
    const os = r.options.map((o, i) => i ? o : { ...o, itinerary: { ...o.itinerary, unresolved: [...o.itinerary.unresolved, { kind: "include" as const, ref: "jaffna", reason: "otherOption" as const }] } });
    expect(validateResult(os, k, guestAt(a, 7), NONE, DONE).map((v) => `${v.option} ${v.rule} ${v.at}`)).toContain("0 includeOtherOption jaffna");
  });

  it("a forged first-tile otherOption with no other option at a stop of its kind is refused (firstTileOtherOption)", async () => {
    const { validateResult } = await load();
    const a = couple({ tiles: ["wild"] });
    const r = plan.planTrips(couple({ tiles: ["hist"] }), k);
    const os = r.options;
    const safari = (o: Opt) => o.itinerary.stays.some((s) => s.nights > 0 && k.stops[s.stop]?.roles.includes("safari-base"));
    // keep only options without a safari base, then let the first say another option has one
    const none = os.filter((o) => !safari(o));
    expect(none.length).toBeGreaterThan(0);
    none[0] = { ...none[0], itinerary: { ...none[0].itinerary, unresolved: [...none[0].itinerary.unresolved, { kind: "firstTile", ref: "wild", reason: "otherOption" }] } };
    expect(validateResult(none, k, guestAt(a, 7), NONE, DONE).map((v) => `${v.option} ${v.rule} ${v.at}`)).toContain("0 firstTileOtherOption wild");
  });

  it("a record added after validation: the final gate drops that option; on Best match nothing ships", () => {
    // re-aimed for N10 (2027-01-01): 7 nights with both now fits
    const a = couple({ nights: 4, include: ["sigiriya", "arugam"] });
    const r = plan.planTrips(a, k);
    expect(r.options.length).toBeGreaterThan(1);
    expect(gate(a, r.options, r.evidence, r).kept).toHaveLength(r.options.length);
    // "no trip with a night in Sigiriya fits" added after the check: every option stays at Sigiriya (includeNoTripFits)
    const forge = (o: Opt): Opt => ({ ...o, itinerary: { ...o.itinerary, unresolved: [...o.itinerary.unresolved, { kind: "include", ref: "sigiriya", reason: "noTripFits" }] } });
    const last = r.options.length - 1;
    const g1 = gate(a, r.options.map((o, i) => (i === last ? forge(o) : o)), r.evidence, r);
    // the longer option is dropped; Best match's "the longer trip has Arugam Bay" (needsNights) is said again from what is shown
    // (reviewer M1) from the search's evidence (audit C): a checked trip stays there, so notWithOthers and "does not fit in this
    // trip with your other answers"; Best match itself is valid and ships
    expect(r.options[last].longer).toBeDefined();
    expect(g1.kept.map((o) => o.itinerary.id)).toEqual(r.options.slice(0, last).map((o) => o.itinerary.id));
    expect(g1.kept[0].itinerary.unresolved).toContainEqual({ kind: "include", ref: "arugam", reason: "notWithOthers" });
    expect(g1.kept[0].itinerary.unresolved).not.toContainEqual({ kind: "include", ref: "arugam", reason: "needsNights" });
    expect(g1.kept[0].itinerary.provisional).toContain("stop arugam: does not fit in this trip with your other answers");
    const said = g1.acc.diagnostics.map((d) => `${d.at}: ${d.detail}`).join(" | ");
    expect(said).toMatch(/final check, alternative .*includeNoTripFits at sigiriya/);
    expect(said).not.toMatch(/final check, best/);
    // a forged "no trip with a stop for Temples and kings fits" on the last option of a plain result: Best match has one, so only
    // that option is dropped
    const p0 = couple({});
    const r0 = plan.planTrips(p0, k);
    expect(r0.options.length).toBeGreaterThan(1);
    const l0 = r0.options.length - 1;
    const g0 = gate(p0, r0.options.map((o, i) => (i === l0 ? { ...o, itinerary: { ...o.itinerary, unresolved: [...o.itinerary.unresolved, { kind: "firstTile" as const, ref: "hist", reason: "noTripFits" as const }] } } : o)), r0.evidence, r0);
    expect(g0.kept.map((o) => o.itinerary.id)).toEqual(r0.options.slice(0, l0).map((o) => o.itinerary.id));
    expect(g0.acc.diagnostics.map((d) => d.detail).join(" | ")).toMatch(/firstTileNoTripFits at hist/);
    // the same on Best match: no option is shown
    const g2 = gate(a, r.options.map((o, i) => (i === 0 ? forge(o) : o)), r.evidence, r);
    expect(g2.kept).toEqual([]);
    expect(g2.acc.diagnostics.some((d) => /Best match failed the final check/.test(d.detail))).toBe(true);
  });

  it("a planned result whose Best match fails the gate is needs-assistance, never shipped (the gate runs inside planTrips)", async () => {
    const mod = await load();
    const a = couple({});
    const spy = vi.spyOn(mod, "validateResult").mockImplementation((os) => os.length ? [{ rule: "forged", at: "test", option: 0 }] : []);
    try {
      const r = plan.planTrips(a, k);
      expect(spy).toHaveBeenCalled();
      expect(r.options).toEqual([]);
      expect(r.status).toBe("needs-assistance");
    } finally { spy.mockRestore(); }
  });

  it("reviewer M1 and M4: when the longer trip fails the gate inside planTrips, Best match still ships, its lines and the roles agree", async () => {
    const mod = await load();
    const real = mod.validateResult;
    // re-aimed for N10 (2027-01-01): 7 nights with both now fits
    const a = couple({ nights: 4, include: ["sigiriya", "arugam"] });
    const r0 = plan.planTrips(a, k);
    const longerId = r0.options.find((o) => o.longer)!.itinerary.id;
    // the longer trip is said to fail the gate once; everything else is checked for real
    let first = true;
    const spy = vi.spyOn(mod, "validateResult").mockImplementation((os, kk, g, ev, run) => {
      const i = os.findIndex((o) => o.itinerary.id === longerId);
      if (first && i > 0) { first = false; return [{ rule: "forged", at: "test", option: i }]; }
      return real(os, kk, g, ev, run);
    });
    try {
      const r = plan.planTrips(a, k);
      expect(r.options.map((o) => o.itinerary.id)).toEqual(r0.options.filter((o) => o.itinerary.id !== longerId).map((o) => o.itinerary.id));
      const best = r.options[0];
      expect(best.itinerary.unresolved).toContainEqual({ kind: "include", ref: "arugam", reason: "notWithOthers" });
      // M4: roles in order, one Best match, no label that names a trip not shown, no "needs more nights" line without the longer trip
      const roles = r.options.map((o) => o.role);
      expect(roles[0]).toBe("best");
      expect(roles.filter((x) => x === "best")).toHaveLength(1);
      expect(r.options.some((o) => o.longer)).toBe(false);
      expect(r.conflicts.map((c) => c.key)).not.toContain("includeNeedsNights");
      expect(r.status).not.toBe("exact");
      expect(real(r.options, k, guestAt(a, 4), r.evidence, r)).toEqual([]);
    } finally { spy.mockRestore(); }
  });
  it("audit B review minor 3: when the option with the first tile's stop is dropped, Best match does not say 'no trip … fits'", async () => {
    const mod = await load();
    const real = mod.validateResult;
    const a = couple({ mustDo: ["wilpattu-leopard-safari"], nights: 3, month: 1 });
    const r0 = plan.planTrips(a, k);
    expect(r0.conflicts.map((c) => c.key)).toContain("firstTileOtherTrip");
    const bestId = r0.options[0].itinerary.id;
    // every option but Best match is said to fail the gate; Best match is checked for real
    const spy = vi.spyOn(mod, "validateResult").mockImplementation((os, kk, g, ev, run) => {
      const i = os.findIndex((o) => o.itinerary.id !== bestId);
      return i > 0 ? [{ rule: "forged", at: "test", option: i }] : real(os, kk, g, ev, run);
    });
    try {
      const r = plan.planTrips(a, k);
      expect(r.options.map((o) => o.itinerary.id)).toEqual([bestId]);
      expect(r.options[0].itinerary.unresolved).toContainEqual({ kind: "firstTile", ref: "hist", reason: "notWithOthers" });
      const keys = r.conflicts.map((c) => c.key);
      expect(keys).toContain("firstTileNotThisTrip");
      expect(keys).not.toContain("firstTileMissing");
      expect(keys).not.toContain("firstTileOtherTrip");
    } finally { spy.mockRestore(); }
  });
});

