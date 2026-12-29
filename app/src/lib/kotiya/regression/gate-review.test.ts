// Regression: the whole-branch gate review of fd055b0 (2026-12-29; an AI review, not a human one). Each test failed on fd055b0.
// I1  a "does not fit" record with a `via` that is not a stand-in of a closed must-do was taken (any planned thing worked as `via`);
// I2  a must-do done as its stand-in had no guest line, and every left-out must-do said "does not fit" whatever the cause (M5: also
//     a must-do at a place the guest asked to skip);
// I3  "At most N hours of driving on any day" counted only the road between stops, not the side trips the checker counts;
// M1  the result check never tested Best match's nights or the status against the records;
// M2  "Easy walking" without "No hard climbs" let a Hard thing count as not too hard in the reason check;
// M3  the landing day could start at sunrise; Dulan 2026-12-29, "Nothing before afternoon".
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import type { Itinerary } from "../types";
import { dayCost } from "../validate/count";
import { resultLines, validateResult } from "../validate/result";
import type { Guest } from "../validate/rules";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple: Pick<Answers, "who" | "ages" | "start"> = { who: "couple", ages: [35, 33], start: null };
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
const gate = (a: Answers, r: PlanResult) => validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, r);
const lines = (a: Answers, r: PlanResult, over: Partial<PlanResult> = {}) => resultLines(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, { ...r, ...over }).map((v) => `${v.rule} ${v.at}`);
const honest = (a: Answers, r: PlanResult) => { expect(r.options.length, JSON.stringify(a)).toBeGreaterThan(0); expect(gate(a, r), JSON.stringify(a)).toEqual([]); };

describe("gate review 2026-12-29", () => {
  it("I1: Sigiriya taken out with 'does not fit' via a planned thing (not its stand-in) is refused; without via too", () => {
    const a: Answers = { ...couple, tiles: ["hist"], nights: 7, month: 0, mustDo: ["sigiriya"] };
    const it0 = planTrips(a, k).options[0].itinerary;
    const via = it0.days.flatMap((d) => d.items).find((i) => i.kind !== "free" && i.thing !== "sigiriya")!.thing;
    const without = { ...it0, days: it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== "sigiriya") })) };
    const g = guestAt(a, it0.totalNights);
    for (const more of [{ via }, { via: "delft-nainativu-islands" }, {}]) {
      const forged: Itinerary = { ...without, unresolved: [...without.unresolved, { kind: "mustDo", ref: "sigiriya", reason: "noFit", ...more }] };
      expect(validate(forged, k, g).map((v) => `${v.rule} ${v.at}`), JSON.stringify(more)).toContain("mustDoKept sigiriya");
    }
  }, 120_000);

  it("I2: a must-do done as its stand-in is told, with the true cause; the left-out ones name theirs (M5: a skipped place)", () => {
    const cases: [Answers, { key: string; params: Record<string, string> }][] = [
      [{ ...couple, tiles: ["wild"], nights: 7, month: 8, mustDo: ["yala"] }, { key: "mustDoSwapped", params: { thing: k.things.yala.name, other: k.things.udawalawe.name } }],
      [{ ...couple, tiles: ["hist"], nights: 7, month: 5, mustDo: ["delft-nainativu-islands"] }, { key: "mustDoClosed", params: { thing: k.things["delft-nainativu-islands"].name } }],
      [{ ...couple, tiles: ["hist"], nights: 8, month: 2, mustDo: ["yala"], exclude: ["yala"] }, { key: "mustDoExcluded", params: { thing: k.things.yala.name } }],
      [{ who: "family", ages: [40, 38, 6], start: null, tiles: ["wild"], nights: 8, month: 0, mustDo: ["ella-rock"] }, { key: "mustDoKids", params: { thing: k.things["ella-rock"].name } }],
    ];
    for (const [a, line] of cases) {
      const r = planTrips(a, k);
      honest(a, r);
      expect(r.conflicts, JSON.stringify(a)).toContainEqual(line);
      expect(r.conflicts.filter((c) => c.key === "mustDoMissing"), JSON.stringify(a)).toEqual([]);
    }
    // the swap with its line taken away, or said as "does not fit": refused by the result check
    const a = cases[0][0];
    const r = planTrips(a, k);
    expect(lines(a, r, { conflicts: [] })).toEqual(["mustDoLine yala"]);
    expect(lines(a, r, { conflicts: [{ key: "mustDoMissing", params: { thing: k.things.yala.name } }] })).toEqual(["mustDoLine yala"]);
  }, 300_000);

  it("I3: the driving hours line holds on every day, side trips included; a line that says less is refused", () => {
    const grid: Answers[] = [
      { who: "slow", ages: [70, 68], start: null, tiles: ["beach"], nights: 13, month: 4, mustDo: ["wilpattu-leopard-safari"] },
      { ...couple, tiles: ["beach"], nights: 3, month: 4 },
      { ...couple, tiles: ["wild", "beach"], nights: 10, month: 1 },
    ];
    for (const a of grid) {
      const r = planTrips(a, k);
      honest(a, r);
      for (const o of r.options) for (const x of o.reasons.filter((y) => y.key === "pace")) {
        for (const d of o.itinerary.days) expect(dayCost(d, k).drive, `${JSON.stringify(a)} day ${d.n}`).toBeLessThanOrEqual(Number(x.params.hours) * 60);
      }
    }
    const a = grid[0];
    const r = planTrips(a, k);
    const o = r.options[0];
    const most = Math.max(...o.itinerary.days.map((d) => dayCost(d, k).drive));
    const less = { ...r, options: [{ ...o, reasons: [{ key: "pace", params: { hours: Math.floor(most / 60) - (most % 60 ? 0 : 1) } }] }, ...r.options.slice(1)] };
    expect(lines(a, less).filter((x) => x.startsWith("paceHours"))).not.toEqual([]);
  }, 300_000);

  it("M1: Best match at other nights while 'exact', or 'exact' with a must-do left out, is refused", () => {
    const a: Answers = { ...couple, tiles: ["hist"], nights: 7, month: 0, mustDo: ["sigiriya"] };
    const r = planTrips(a, k);
    honest(a, r);
    expect(r.status).toBe("exact");
    expect(lines(a, r, { asked: 8 })).toContain("bestNights 7 nights, asked 8, status exact");
    const it0 = r.options[0].itinerary;
    const lost = { ...it0, days: it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== "sigiriya") })), unresolved: [...it0.unresolved, { kind: "mustDo" as const, ref: "sigiriya", reason: "noFit" as const }] };
    const forged = { ...r, options: r.options.map((o) => ({ ...o, itinerary: { ...o.itinerary, days: lost.days, unresolved: lost.unresolved } })) };
    expect(lines(a, forged).filter((x) => x.startsWith("exactWhole"))).toEqual(["exactWhole no whole option at the asked nights"]);
  }, 120_000);

  it("M2: with 'Easy walking' alone, a Hard must-do's 'too hard' holds (as noHardClimbs reads it)", () => {
    const a: Answers = { ...couple, tiles: ["hist"], nights: 7, month: 0, mustDo: ["adams-peak"], needs: ["easy"] };
    const it0 = planTrips(a, k).options[0].itinerary;
    expect(k.things["adams-peak"].effort).toBe("Hard");
    const g: Guest = { ...guestAt(a, it0.totalNights), needs: ["easy"] };
    const said: Itinerary = { ...it0, days: it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== "adams-peak") })), unresolved: [...it0.unresolved.filter((u) => u.ref !== "adams-peak"), { kind: "mustDo", ref: "adams-peak", reason: "tooHard" }] };
    expect(validate(said, k, g).filter((v) => v.rule === "mustDoKept")).toEqual([]);
  }, 120_000);

  it("M3: on the landing day nothing is planned before the afternoon; a sunrise there is refused (Dulan 2026-12-29)", () => {
    const grid: Answers[] = [];
    for (const tiles of [["wild"], ["hist"], ["beach"], ["tea", "adv"]]) for (const month of [0, 8]) grid.push({ ...couple, tiles, nights: 8, month });
    for (const a of grid) {
      const r = planTrips(a, k);
      honest(a, r);
      for (const o of r.options) for (const i of o.itinerary.days[0].items.filter((x) => x.kind !== "free")) expect(["afternoon", "evening"], `${JSON.stringify(a)} ${i.thing}`).toContain(i.slot);
    }
    // the review's example: Wildlife, September; a birdwatch at sunrise on day 1 is refused
    const a: Answers = { ...couple, tiles: ["wild"], nights: 8, month: 8 };
    const it0 = planTrips(a, k).options[0].itinerary;
    const forged: Itinerary = { ...it0, days: it0.days.map((d) => (d.n === 1 ? { ...d, items: [{ thing: "anawilundawa-birdwatching", slot: "sunrise", minutes: 180, kind: "included" }] } : d)) };
    expect(validate(forged, k, guestAt(a, it0.totalNights)).map((v) => v.rule)).toContain("landingAfternoon");
  }, 300_000);
});
