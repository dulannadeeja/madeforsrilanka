// Regression audit C (independent mid-implementation audit, 2026-12-28): a search cut short was shown as proof that no trip fits.
// (1) 12 asked stops, 7 nights, History, January: Best match said "no trip with a night here fits your answers" (noTripFits) for
//     Galle, Kalpitiya, Mirissa, Tangalle and Udawalawe, yet each one alone gives a 7-night History trip that stays there.
// (2) A lowered work budget: a cut sub-search counted as "tried alone" (triedAlone was set before the search ran), so Sigiriya got
//     noTripFits ("We could not plan a night in Sigiriya") though the full search keeps it in Best match.
// (3) Family 40/38/14, Local life + Adventure, 21 nights, December, Kandy + Sigiriya asked, must-do Wilpattu: about 6.2 s; the work
//     budget counted route searches and routes built, not the scheduling and checking inside them (audit F, the part needed here).
// Fix (Dulan 2026-12-28, "Search longer" and "Up to 5 seconds"): "no trip fits" only with proof (the stop tried alone in a search
// that was not cut, or a stop no one can stay at); a stop that fits alone is "notWithOthers"; a stop the search did not reach is
// "notChecked" ("We did not get to check a night in {stop}; ask our crew"); the result carries the evidence and the result check
// tests each record against it; the work budget counts the nights scheduled, checked, searched and built, and a cut search goes on
// up to SOFT.workLonger times the budget.
// Review round 1 (2026-12-28): (I1) a search trimmed by its width (beam, candidateLimit) also proves nothing, for an asked stop alone
// and for the first tile; (I2) the checker cross-checks the evidence against the result it ships (evidenceAlone, evidenceFits,
// evidenceCut; a notChecked record needs a result that is not searchComplete).
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import { finalGate, planTrips, type PlanResult } from "@/lib/kotiya/plan";
import { guestOf, toProfile, type Answers } from "@/lib/kotiya/profile/profile";
import { SOFT } from "@/lib/kotiya/rules/soft";
import { expectFast, expectWorkBand } from "@/lib/kotiya/testing/speed";
import { validateResult, type SearchEvidence, type SearchRun } from "@/lib/kotiya/validate/result";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const BUDGET = SOFT.workBudget.value, BEAM = SOFT.beamWidth.value, LIMIT = SOFT.candidateLimit.value, FACTOR = SOFT.askedStopFactor.value;
afterEach(() => { SOFT.workBudget.value = BUDGET; SOFT.beamWidth.value = BEAM; SOFT.candidateLimit.value = LIMIT; SOFT.askedStopFactor.value = FACTOR; });

/** The family case's work, pinned (Phase A, 2026-12-29: 4,002 units, a cut search that searches longer to the cap). */
const WORK_BAND = [3400, 4050] as const;
const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
/** Some option at `n` nights stays at `s`. */
const stays = (r: PlanResult, s: string, n = 7) => r.options.some((o) => o.itinerary.totalNights === n && o.itinerary.stays.some((x) => x.stop === s && x.nights > 0));
/** Every asked-stop record of the shown options, as "stop reason". */
const records = (r: PlanResult) => [...new Set(r.options.flatMap((o) => o.itinerary.unresolved.filter((u) => u.kind === "include").map((u) => `${u.ref} ${u.reason}`)))];
/** The result passes its own check, with the evidence it carries. */
const honest = (a: Answers, r: PlanResult) => { if (r.options.length) expect(validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, r), JSON.stringify(a)).toEqual([]); };

describe("audit C: a cut search is never shown as \"no trip fits\"", () => {
  it("12 asked stops at 7 nights: a stop that fits alone is never 'no trip fits'; every 'no trip fits' is proved alone", () => {
    const all = ["trinco", "arugam", "wilpattu", "yala", "kalpitiya", "ella", "galle", "mirissa", "pasikudah", "sinharaja", "udawalawe", "tangalle"];
    const a = couple({ include: all });
    const r = planTrips(a, k);
    honest(a, r);
    const recs = records(r);
    for (const s of ["galle", "kalpitiya", "mirissa", "tangalle", "udawalawe"]) {
      expect(stays(planTrips(couple({ include: [s] }), k), s), `${s} alone`).toBe(true);
      expect(recs, s).not.toContain(`${s} noTripFits`);
    }
    // a stop said to fit no trip: no 7-night History trip stays there, even alone (Pasikudah: only an 11-night trip)
    for (const x of recs.filter((x) => x.endsWith(" noTripFits"))) {
      const s = x.split(" ")[0];
      expect(stays(planTrips(couple({ include: [s] }), k), s), `${s} said to fit no trip`).toBe(false);
    }
  }, 120_000);

  it("a lowered budget: Sigiriya (it fits) is 'not checked' or kept, never 'no trip fits'; 'not checked' only when the search was cut", () => {
    // re-aimed for N10 (2027-01-01): 7 nights with these stops now fits, and no budget gives "not checked"
    const a = couple({ nights: 5, include: ["sigiriya", "arugam", "kandy", "yala", "ella"] });
    expect(stays(planTrips(a, k), "sigiriya", 5)).toBe(true);
    let notChecked = 0;
    for (const budget of [20, 40, 60, 80, 100, 120, 160, 240, 320, 480]) {
      SOFT.workBudget.value = budget;
      const r = planTrips(a, k);
      const recs = records(r);
      expect(recs, `budget ${budget}`).not.toContain("sigiriya noTripFits");
      if (recs.some((x) => x.endsWith(" notChecked"))) {
        notChecked++;
        expect(r.searchComplete, `budget ${budget}`).toBe(false);
        expect(r.conflicts.map((c) => c.key), `budget ${budget}`).toContain("includeNotChecked");
      }
      honest(a, r);
    }
    expect(notChecked).toBeGreaterThan(0);
  }, 120_000);

  it("family, 21 nights, Kandy + Sigiriya asked, must-do Wilpattu: done within the longer budget (work units; 5 s with KOTIYA_TIMING=1), and honest", () => {
    const a = { who: "family", ages: [40, 38, 14], tiles: ["loc", "adv"], nights: 21, month: 11, start: null, include: ["kandy", "sigiriya"], mustDo: ["wilpattu-leopard-safari"], chips: [] } as Answers;
    const r = planTrips(a, k);
    // within the cap (the meter may pass it by its last step: 4,002 at the gate review); the guest's 5 s (Dulan, "Up to 5 seconds")
    // only with KOTIYA_TIMING=1; the work itself is pinned (a cut search that searches longer: just over the cap)
    expectFast(r, "complex");
    expectWorkBand(r, WORK_BAND[0], WORK_BAND[1]);
    expect(r.options.length).toBeGreaterThan(0);
    honest(a, r);
    // no "no trip fits" without proof: a cut search says "not checked"
    for (const o of r.options) for (const u of o.itinerary.unresolved) if (u.reason === "noTripFits") expect(r.evidence.cut && u.kind === "firstTile", JSON.stringify(u)).toBe(false);
  }, 60_000);

  it("review I1: a search trimmed by the beam or the candidate limit proves nothing (asked stop alone, first tile)", () => {
    // Trincomalee and Arugam Bay at 3 nights in January: with the full beam no part of the search is trimmed and each, tried alone,
    // gives no trip (noTripFits, proven); with a beam of 3 partial routes the alone searches are trimmed, so they are notChecked
    // re-aimed for N10 (2027-01-01): Arugam Bay at 3 nights now has a longer option (needsNights); with no longer option
    // (factor 1) the asked nights alone decide, as before
    SOFT.askedStopFactor.value = 1;
    const a = couple({ nights: 3, include: ["trinco", "arugam", "yala"] });
    const full = planTrips(a, k);
    expect(full.truncation).toEqual([]);
    expect(records(full)).toEqual(expect.arrayContaining(["trinco noTripFits", "arugam noTripFits"]));
    SOFT.beamWidth.value = 3;
    const r = planTrips(a, k);
    expect(r.truncation).toContain("beam");
    expect(r.evidence.cut).toBe(false);
    expect(records(r)).toEqual(expect.arrayContaining(["trinco notChecked", "arugam notChecked"]));
    expect(r.conflicts.map((c) => c.key)).toContain("includeNotChecked");
    honest(a, r);
    SOFT.askedStopFactor.value = FACTOR;
    // the first tile: History (or Beaches) at 3 nights with a must-do far from it; trimmed, "no trip that stays near it fits" is not proven
    for (const b of [couple({ nights: 3, month: 1, mustDo: ["yala"] }), couple({ nights: 3, month: 1, tiles: ["beach"], mustDo: ["adams-peak"] })]) {
      SOFT.beamWidth.value = BEAM;
      const f = planTrips(b, k);
      const t = b.tiles[0];
      expect(f.options[0].itinerary.unresolved, JSON.stringify(b)).toContainEqual({ kind: "firstTile", ref: t, reason: "noTripFits" });
      SOFT.beamWidth.value = 3;
      const g = planTrips(b, k);
      expect(g.evidence.firstChecked, JSON.stringify(b)).toBe(false);
      expect(g.options[0].itinerary.unresolved, JSON.stringify(b)).toContainEqual({ kind: "firstTile", ref: t, reason: "notChecked" });
      expect(g.conflicts.map((c) => c.key), JSON.stringify(b)).toContain("firstTileNotChecked");
      honest(b, g);
    }
    SOFT.askedStopFactor.value = 1;
    // the candidate limit: every "no trip fits" left is one no one can stay at, or a stop tried alone in an untrimmed search
    SOFT.beamWidth.value = BEAM;
    SOFT.candidateLimit.value = 2;
    const c = planTrips(a, k);
    expect(c.truncation).toContain("candidateLimit");
    honest(a, c);
    for (const o of c.options) for (const u of o.itinerary.unresolved) if (u.reason === "noTripFits") expect(u.kind === "include" && c.evidence.alone.includes(u.ref) || (u.kind === "firstTile" && c.evidence.firstChecked), JSON.stringify(u)).toBe(true);
  }, 120_000);
});

describe("review I2: the checker cross-checks the search's evidence against the result (corruption cases)", () => {
  const a = couple({ nights: 3, include: ["trinco", "arugam", "yala"] });
  const rules = (r: PlanResult, ev: SearchEvidence, run: SearchRun = r) => validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), ev, run).map((v) => `${v.option} ${v.rule}`);
  // re-aimed for N10 (2027-01-01): Arugam Bay now has a longer option at 2 x 3 nights; factor 1 keeps "noTripFits" (afterEach restores it)
  it("each forged evidence or search record is refused with its rule; the real one passes; the final gate ships nothing", () => {
    SOFT.askedStopFactor.value = 1;
    const r = planTrips(a, k);
    expect(r.options.length).toBeGreaterThan(1);
    expect(rules(r, r.evidence)).toEqual([]);
    const shown = r.options.find((o) => o.itinerary.totalNights === 3 && o.itinerary.stays.some((x) => x.stop === "yala"));
    expect(shown).toBeDefined();
    // a stop said tried alone with no trip, yet a shown trip at those nights stays there
    expect(rules(r, { ...r.evidence, alone: [...r.evidence.alone, "yala"] })).toContain("0 evidenceAlone");
    // a shown asked stop missing from the stops some checked trip has
    expect(rules(r, { ...r.evidence, fits: r.evidence.fits.filter((s) => s !== "yala") })).toContain("0 evidenceFits");
    // cut, with no workBudget or timeout in the truncation; and the other way round
    expect(rules(r, { ...r.evidence, cut: true })).toContain("0 evidenceCut");
    expect(rules(r, r.evidence, { truncation: ["workBudget"], searchComplete: false })).toContain("0 evidenceCut");
    // a trimmed first-tile search with no truncation; searchComplete with a truncation
    expect(rules(r, { ...r.evidence, firstChecked: false })).toContain("0 evidenceCut");
    expect(rules(r, r.evidence, { truncation: ["beam"], searchComplete: true })).toContain("0 evidenceCut");
    // a notChecked record in a result that says its search ran to the end
    const nc = { ...r, options: r.options.map((o, i) => (i === 0 ? { ...o, itinerary: { ...o.itinerary, unresolved: o.itinerary.unresolved.map((u) => (u.kind === "include" && u.ref === "arugam" ? { ...u, reason: "notChecked" as const } : u)) } } : o)) };
    const ev = { ...r.evidence, alone: r.evidence.alone.filter((s) => s !== "arugam") };
    expect(rules(nc, ev)).toContain("0 includeNotChecked");
    expect(rules(nc, ev, { truncation: ["beam"], searchComplete: false })).not.toContain("0 includeNotChecked");
    // the final gate: forged evidence on the whole result, so Best match fails and no option ships
    const acc = { diagnostics: [] as PlanResult["diagnostics"] };
    expect(finalGate(r.options, k, toProfile(a), acc, { ...r.evidence, cut: true }, r)).toEqual([]);
  }, 60_000);
});
