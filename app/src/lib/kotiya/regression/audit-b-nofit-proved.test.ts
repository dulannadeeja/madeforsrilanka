// Regression audit B (independent mid-implementation audit, 2026-12-28): typed reasons were taken as given. A must-do taken off the
// day that held it, with the record "does not fit" (noFit), passed the checker; so did a chip's and a tile's "does not fit".
// Fix: the checker tests noFit on the trip's own days with its own counts (validate/rules.ts fitsSomeDay): it refuses the record
// when a day of the trip takes the thing (listed at the stop, open that day, within the limits: the hard limits for a must-do and a
// chip, the guest's pace for a tile; the time line with some slot). A necessary condition only: things on the road between stops
// and the scheduler's order are not proved. "No trip fits" (noTripFits) for an asked stop or the first tile is a claim about the
// whole search: with one option shown nothing refutes it here (WP2-05, evidence records); against other shown options the result
// check of audit G tests it.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import type { Itinerary, Unresolved } from "../types";
import { validateResult } from "../validate/result";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
const rules = (it: Itinerary, kk: Knowledge, a: Answers) => [...new Set(validate(it, kk, guestAt(a, it.totalNights)).map((v) => v.rule))];
/** A copy of the trip without `id` on its days, with one more record. */
function forge(it: Itinerary, id: string, u: Unresolved): Itinerary {
  return { ...it, days: it.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== id) })), unresolved: [...it.unresolved, u] };
}
const things = (it: Itinerary) => it.days.flatMap((d) => d.items).filter((i) => i.kind !== "free").map((i) => i.thing);
/** The knowledge with these things made too long for any day (so "does not fit" is true). */
function tooLong(ids: string[]): Knowledge {
  const kk = structuredClone(k);
  for (const id of ids) kk.things[id] = { ...kk.things[id], minutes: 700, roadIncluded: true };
  return kk;
}

describe("audit B: the checker proves \"does not fit\" from the trip's own days", () => {
  it("scenario 1: a must-do taken off the day that held it, with 'does not fit', is refused (mustDoKept); a true one passes", () => {
    const a0 = couple({});
    const it = planTrips(a0, k).options[0].itinerary;
    const m = things(it)[0];
    const a = { ...a0, mustDo: [m] };
    const forged = forge(it, m, { kind: "mustDo", ref: m, reason: "noFit" });
    expect(rules(forged, k, a), m).toContain("mustDoKept");
    // the same record is true when the thing is too long for any day
    expect(rules(forged, tooLong([m]), a)).not.toContain("mustDoKept");
  });

  it("a chip's 'does not fit' is refused when a thing of the chip fits a day (chipKept); a true one passes", () => {
    const a = couple({ tiles: ["beach"], chips: ["surf"], month: 1, nights: 7 });
    const it = planTrips(a, k).options[0].itinerary;
    const surf = things(it).filter((id) => k.things[id]?.chip === "surf");
    expect(surf.length, JSON.stringify(things(it))).toBeGreaterThan(0);
    let forged = it;
    for (const s of surf) forged = forge(forged, s, { kind: "chip", ref: "chip-surf", reason: "noFit" });
    forged = { ...forged, unresolved: [...it.unresolved, { kind: "chip", ref: "chip-surf", reason: "noFit" }] };
    expect(rules(forged, k, a)).toContain("chipKept");
    const all = Object.values(k.things).filter((t) => t.chip === "surf").map((t) => t.id);
    expect(rules(forged, tooLong(all), a)).not.toContain("chipKept");
  });

  it("a tile's 'does not fit' is refused when a thing for the tile fits a day at the guest's pace (tileServed); a true one passes", () => {
    const a = couple({ tiles: ["hist"] });
    const it = planTrips(a, k).options[0].itinerary;
    const hist = things(it).filter((id) => k.things[id]?.tags.hist === "primary");
    let forged: Itinerary = { ...it, days: it.days.map((d) => ({ ...d, items: d.items.filter((i) => !hist.includes(i.thing)) })) };
    forged = { ...forged, unresolved: [...it.unresolved, { kind: "tile", ref: "hist", reason: "noFit" }] };
    expect(rules(forged, k, a)).toContain("tileServed");
    const all = Object.values(k.things).filter((t) => t.tags.hist === "primary").map((t) => t.id);
    expect(rules(forged, tooLong(all), a)).not.toContain("tileServed");
    // "nothing near" and "no stop" are tested from the data (confirmed, unchanged): both false for this trip
    for (const reason of ["noneNear", "noStop"] as const) {
      const f2 = { ...forged, unresolved: [...it.unresolved, { kind: "tile" as const, ref: "hist", reason }] };
      expect(rules(f2, k, a), reason).toContain("tileServed");
    }
  });

  it("scenario 2: Kandy asked for, a trip without it: 'another option has it' and 'needs more nights' are refused by the result check; 'no trip fits' needs the search's evidence (audit C)", () => {
    const beach = planTrips(couple({ tiles: ["beach"] }), k).options[0];
    expect(beach.itinerary.stays.some((s) => s.stop === "kandy")).toBe(false);
    const a = couple({ tiles: ["beach"], include: ["kandy"] });
    // the record and its guest line (lineRecord, WP2-05 part 2)
    const LINE: Partial<Record<Unresolved["reason"], string>> = { otherOption: "does not fit in this trip with your other answers; another option has it", needsNights: "needs more nights than asked; the longer trip has it", noTripFits: "no trip with a night here fits your answers" };
    const one = (reason: Unresolved["reason"]): PlanResult["options"] => [{ ...beach, itinerary: { ...beach.itinerary, unresolved: [...beach.itinerary.unresolved, { kind: "include", ref: "kandy", reason }], provisional: [...beach.itinerary.provisional, `stop kandy: ${LINE[reason]}`] } }];
    const g = guestAt(a, beach.itinerary.totalNights);
    const none = { cut: false, alone: [], fits: [], firstFits: false, firstChecked: true, nights: null };
    const done = { truncation: [], searchComplete: true };
    expect(validateResult(one("otherOption"), k, g, none, done).map((v) => v.rule)).toContain("includeOtherOption");
    expect(validateResult(one("needsNights"), k, g, none, done).map((v) => v.rule)).toContain("needsNightsLonger");
    // "no trip fits" needs the search's evidence (audit C, reviewer M3): refused unless the search tried Kandy alone, not cut
    expect(validateResult(one("noTripFits"), k, g, none, done).map((v) => v.rule)).toContain("includeNoTripFits");
    expect(validateResult(one("noTripFits"), k, g, { ...none, alone: ["kandy"] }, done)).toEqual([]);
  });

  it("every real Best match's noFit records hold (a few guests with must-dos, chips and tiles)", () => {
    const grid: Answers[] = [
      couple({ mustDo: ["adams-peak"], nights: 3 }), couple({ mustDo: ["whales", "yala"], nights: 4, month: 1 }),
      couple({ tiles: ["tea", "adv"], nights: 5, chips: ["train"] }), { who: "slow", ages: [70, 68], tiles: ["loc"], nights: 7, month: 0, start: null },
      { who: "family", ages: [40, 38, 6], tiles: ["wild", "adv"], nights: 5, month: 7, start: null, chips: ["snorkel"] },
    ];
    for (const a of grid) {
      const r = planTrips(a, k);
      if (r.options.length) expect(validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, r), JSON.stringify(a)).toEqual([]);
    }
  });
});
