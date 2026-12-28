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
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import { planTrips, type PlanResult } from "@/lib/kotiya/plan";
import { guestOf, toProfile, type Answers } from "@/lib/kotiya/profile/profile";
import { SOFT } from "@/lib/kotiya/rules/soft";
import { validateResult } from "@/lib/kotiya/validate/result";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const BUDGET = SOFT.workBudget.value;
afterEach(() => { SOFT.workBudget.value = BUDGET; });

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
/** Some option at `n` nights stays at `s`. */
const stays = (r: PlanResult, s: string, n = 7) => r.options.some((o) => o.itinerary.totalNights === n && o.itinerary.stays.some((x) => x.stop === s && x.nights > 0));
/** Every asked-stop record of the shown options, as "stop reason". */
const records = (r: PlanResult) => [...new Set(r.options.flatMap((o) => o.itinerary.unresolved.filter((u) => u.kind === "include").map((u) => `${u.ref} ${u.reason}`)))];
/** The result passes its own check, with the evidence it carries. */
const honest = (a: Answers, r: PlanResult) => { if (r.options.length) expect(validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence), JSON.stringify(a)).toEqual([]); };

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
    const a = couple({ include: ["sigiriya", "arugam", "kandy"] });
    expect(stays(planTrips(a, k), "sigiriya")).toBe(true);
    let notChecked = 0;
    for (const budget of [20, 40, 60, 80, 100, 120, 160, 240, 320, 480]) {
      SOFT.workBudget.value = budget;
      const r = planTrips(a, k);
      const recs = records(r);
      expect(recs, `budget ${budget}`).not.toContain("sigiriya noTripFits");
      if (recs.some((x) => x.endsWith(" notChecked"))) {
        notChecked++;
        expect(r.evidence.cut, `budget ${budget}`).toBe(true);
        expect(r.conflicts.map((c) => c.key), `budget ${budget}`).toContain("includeNotChecked");
      }
      honest(a, r);
    }
    expect(notChecked).toBeGreaterThan(0);
  }, 120_000);

  it("family, 21 nights, Kandy + Sigiriya asked, must-do Wilpattu: done within the longer budget and 5 s, and honest", () => {
    const a = { who: "family", ages: [40, 38, 14], tiles: ["loc", "adv"], nights: 21, month: 11, start: null, include: ["kandy", "sigiriya"], mustDo: ["wilpattu-leopard-safari"], chips: [] } as Answers;
    planTrips(couple({}), k);
    const t = performance.now();
    const r = planTrips(a, k);
    const ms = performance.now() - t;
    expect(r.trace.work).toBeLessThanOrEqual(SOFT.workBudget.value * SOFT.workLonger.value);
    expect(ms).toBeLessThanOrEqual(5000);
    expect(r.options.length).toBeGreaterThan(0);
    honest(a, r);
    // no "no trip fits" without proof: a cut search says "not checked"
    for (const o of r.options) for (const u of o.itinerary.unresolved) if (u.reason === "noTripFits") expect(r.evidence.cut && u.kind === "firstTile", JSON.stringify(u)).toBe(false);
  }, 60_000);
});
