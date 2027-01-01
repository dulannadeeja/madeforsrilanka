// Regression WP1-16 (WP0 defects T1 and T7, with T4 kept as a check; research/kotiya-2/wp0/07-defects.md,
// evidence/audit-targets.test.ts).
// T1: the first-tile filter ran before the must-do filter, so a must-do the trip could keep was lost to the first tile's stop.
// WP0 example: must-do Adam's Peak, Temples and kings first, 4 nights, February (since WP1-15 Adam's Peak counts its road, 800 min,
// and fits no day at all). At 7bf8387: must-do the Wilpattu leopard safari, Temples and kings first, 3 nights, February gave
// airport > Anuradhapura without the safari ("mustDoMissing"), though airport > Wilpattu keeps it. Dulan 2026-12-19 (WP0 question 2, "Show both as options"): when a
// must-do and the first choice need different stops and both cannot fit, Best match keeps the must-do and another option keeps
// the first choice; each option says what it had to leave out.
// T7: an Ayurveda treatment named as a must-do was never planned without the Ayurveda tile (carry-over row 37). Dulan 2026-12-19
// (WP0 question 4, "Plan it"): a named Ayurveda must-do is planned even without the Ayurveda feeling; without the must-do,
// treatments still need the feeling.
// T4: the result's status never says "exact" while Best match leaves out a must-do or the first choice (the status may rest on
// any option for open items: Dulan 2026-12-28, "Any option is enough").
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { validate } from "../validate/validate";
import en from "../../../../messages/en.json";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 4, month: 1, start: null, ...o });
const TEXT = (en as { Kotiya2: { reason: Record<string, string> } }).Kotiya2.reason;
type Opt = PlanResult["options"][number];
// the test's own counts (not the planner's helpers)
const things = (o: Opt) => o.itinerary.days.flatMap((d) => d.items).filter((i) => i.kind !== "free").map((i) => i.thing);
const keepsMust = (o: Opt, m: string) => things(o).includes(m) || o.itinerary.substitutions.some((s) => s.ref === m && things(o).includes(s.replacedBy));
const FIRST: Record<string, (s: string) => boolean> = {
  hist: (s) => k.stops[s]?.region === "culture", wild: (s) => !!k.stops[s]?.roles.includes("safari-base"),
  tea: (s) => k.stops[s]?.region === "hills", beach: (s) => k.stops[s]?.kind === "beach",
};
/** A night at a stop of the tile's kind and a planned thing whose main tag is the tile (Beaches: the stop). */
const keepsFirst = (o: Opt, tile: string) => o.itinerary.stays.some((s) => s.nights > 0 && FIRST[tile](s.stop)) &&
  (tile === "beach" || things(o).some((id) => k.things[id]?.tags[tile] === "primary"));
const stays = (o: Opt) => o.itinerary.stays.map((s) => `${s.stop}${s.nights}`).join(" ");
/** Every option passes the checker; every guest line has its text and params. */
function checked(a: Answers, r: PlanResult) {
  for (const o of r.options) {
    expect(validate(o.itinerary, k, guestOf({ ...toProfile({ ...a, nights: null }), nights: o.itinerary.totalNights })), `${o.role} ${JSON.stringify(a)}`).toEqual([]);
    for (const x of [...o.reasons, ...(o.keeps ? [o.keeps] : []), ...(o.longer ? [o.longer] : [])]) {
      expect(TEXT[x.key], x.key).toBeTypeOf("string");
      for (const [, name] of TEXT[x.key].matchAll(/\{(\w+)\}/g)) expect(x.params[name], `${x.key}.${name}`).toBeDefined();
    }
  }
  for (const c of r.conflicts) {
    expect(TEXT[c.key], c.key).toBeTypeOf("string");
    for (const [, name] of TEXT[c.key].matchAll(/\{(\w+)\}/g)) expect(c.params[name], `${c.key}.${name}`).toBeDefined();
  }
}

describe("WP1-16 T1: the must-do comes before the first choice; another option keeps the first choice (Dulan 2026-12-19, Q5)", () => {
  it("must-do Wilpattu safari, Temples and kings first, 3 N, February: Best match keeps the safari, another option keeps the old cities", () => {
    const M = "wilpattu-leopard-safari";
    const a = couple({ mustDo: [M], nights: 3 });
    const r = planTrips(a, k);
    checked(a, r);
    const [best, ...rest] = r.options;
    expect(keepsMust(best, M), stays(best)).toBe(true);
    expect(best.itinerary.totalNights).toBe(3);
    expect(r.conflicts.map((c) => c.key)).not.toContain("mustDoMissing");
    // Best match says what it left out: the first choice, and that another option has it (not "no trip … fits")
    expect(r.conflicts.map((c) => c.key)).toContain("firstTileOtherTrip");
    expect(r.conflicts.map((c) => c.key)).not.toContain("firstTileMissing");
    expect(best.itinerary.unresolved).toContainEqual({ kind: "firstTile", ref: "hist", reason: "otherOption" });
    expect(best.itinerary.provisional.join(" | ")).not.toMatch(/no trip/);
    // the other option keeps the first choice and says what it left out: the must-do
    const fo = rest.find((o) => o.keeps?.key === "keepsFirstChoice");
    expect(fo, r.options.map(stays).join(" / ")).toBeDefined();
    expect(keepsFirst(fo!, "hist"), stays(fo!)).toBe(true);
    expect(keepsMust(fo!, M)).toBe(false);
    expect(fo!.itinerary.totalNights).toBe(3);
    expect(fo!.keeps!.params).toEqual({ tile: k.tags.hist.name, things: k.things[M].name });
    expect(fo!.itinerary.unresolved.some((u) => u.kind === "mustDo" && u.ref === M)).toBe(true);
    // Best match leaves out the first choice: never "exact"
    expect(r.status).toBe("alternatives");
  }, 120_000);

  it("the WP0 T1 loop: with the first tile, a must-do that some trip at the asked nights keeps is kept by Best match", () => {
    const hits: string[] = [];
    for (const m of ["wilpattu-leopard-safari", "whales", "yala", "arugam-bay-surf"]) for (const tile of ["hist", "wild", "tea", "beach"]) for (const nights of [3, 4, 5]) {
      const a = couple({ tiles: [tile], mustDo: [m], nights });
      const r = planTrips(a, k);
      checked(a, r);
      if (keepsMust(r.options[0], m)) {
        // when Best match does not keep the first choice, an option that keeps it at the same nights is shown when one exists
        continue;
      }
      const r2 = planTrips(couple({ tiles: [], mustDo: [m], nights }), k);
      if (r2.options.some((o) => o.itinerary.totalNights === nights && keepsMust(o, m))) hits.push(`${m} ${tile} ${nights} N: Best match ${stays(r.options[0])} lacks it`);
    }
    expect(hits).toEqual([]);
  }, 600_000);

  it("a trip that keeps both the must-do and the first choice is still Best match (no extra option)", () => {
    // Sigiriya is itself a Temples and kings thing at an old-city stop
    const a = couple({ mustDo: ["sigiriya"], nights: 5 });
    const r = planTrips(a, k);
    checked(a, r);
    expect(keepsMust(r.options[0], "sigiriya")).toBe(true);
    expect(keepsFirst(r.options[0], "hist")).toBe(true);
    expect(r.options.some((o) => o.keeps?.key === "keepsFirstChoice")).toBe(false);
    expect(r.conflicts.map((c) => c.key)).not.toContain("firstTileOtherTrip");
  }, 120_000);
});

describe("WP1-16: a must-do, the first choice and asked places that do not all fit: 3 trips (Dulan 2026-12-28, \"Drop 'most places'\")", () => {
  // the 7 answers of the targeted probe (480 answers) that wanted 4 trips: Best match (the must-do), the first-choice trip, the
  // "most places" trip and the longer trip
  // re-aimed for N10 (2027-01-01): Galle + Arugam Bay at 7 nights (wild) now fits another option, so no longer trip; Kandy + Arugam Bay still needs one
  const CASES: [string, string, string[], number, number][] = [
    ["wilpattu-leopard-safari", "hist", ["kandy", "yala"], 3, 1], ["wilpattu-leopard-safari", "hist", ["kandy", "yala"], 3, 7],
    ["wilpattu-leopard-safari", "wild", ["kandy", "arugam"], 7, 1], ["wilpattu-leopard-safari", "wild", ["kandy", "arugam"], 7, 7],
    ["whales", "hist", ["kandy", "yala"], 3, 1],
    ["minneriya", "beach", ["kandy", "yala"], 3, 1], ["minneriya", "beach", ["kandy", "yala"], 3, 7],
  ];
  it("History first, must-do Wilpattu safari, asked Kandy + Yala, 3 N, February: Best match, the first-choice trip, the longer trip", () => {
    const M = "wilpattu-leopard-safari";
    const a = couple({ mustDo: [M], nights: 3, include: ["kandy", "yala"] });
    const r = planTrips(a, k);
    checked(a, r);
    expect(r.options).toHaveLength(3);
    const [best, fo, lo] = r.options;
    expect(keepsMust(best, M), stays(best)).toBe(true);
    expect(best.itinerary.totalNights).toBe(3);
    expect(fo.keeps?.key).toBe("keepsFirstChoice");
    expect(keepsFirst(fo, "hist"), stays(fo)).toBe(true);
    expect(fo.itinerary.totalNights).toBe(3);
    expect(lo.longer?.key).toMatch(/^longerForStop/);
    expect(lo.itinerary.totalNights).toBeGreaterThan(3);
    for (const s of ["kandy", "yala"]) expect(lo.itinerary.stays.some((x) => x.stop === s && x.nights > 0), s).toBe(true);
    expect(r.options.some((o) => o.keeps?.key === "keepsAskedStops")).toBe(false);
  }, 120_000);
  for (const [m, tile, include, nights, month] of CASES) {
    it(`${m}, ${tile} first, asked ${include.join(" + ")}, ${nights} N, month ${month}: at most 3 trips: Best match, the first-choice trip, the longer trip`, () => {
      const a = couple({ tiles: [tile], mustDo: [m], nights, month, include });
      const r = planTrips(a, k);
      checked(a, r);
      expect(r.options.length).toBeLessThanOrEqual(3);
      expect(keepsMust(r.options[0], m), stays(r.options[0])).toBe(true);
      const fo = r.options.find((o) => o.keeps?.key === "keepsFirstChoice");
      expect(fo, r.options.map(stays).join(" / ")).toBeDefined();
      expect(keepsFirst(fo!, tile)).toBe(true);
      // the longer trip with asked places Best match lacks (as WP1-14 builds it), not the "most places" trip
      const at = (o: Opt, x: string) => o.itinerary.stays.some((y) => y.stop === x && y.nights > 0);
      expect(r.options.some((o) => o.longer && include.some((x) => at(o, x) && !at(r.options[0], x))), r.options.map(stays).join(" / ")).toBe(true);
      expect(r.options.some((o) => o.keeps?.key === "keepsAskedStops")).toBe(false);
    }, 120_000);
  }
});

describe("WP1-16 review: the first-choice trip is searched; \"Must-do wins\" over asked places (Dulan 2026-12-28)", () => {
  it("I1: History, must-do Yala, 5 N, August: Best match keeps Yala, another option keeps the old cities (it was \"no trip … fits\")", () => {
    const a = couple({ mustDo: ["yala"], nights: 5, month: 7 });
    const r = planTrips(a, k);
    checked(a, r);
    expect(keepsMust(r.options[0], "yala"), stays(r.options[0])).toBe(true);
    const fo = r.options.find((o) => o.keeps?.key === "keepsFirstChoice");
    expect(fo, r.options.map(stays).join(" / ")).toBeDefined();
    expect(keepsFirst(fo!, "hist")).toBe(true);
    expect(fo!.itinerary.totalNights).toBe(5);
    expect(r.conflicts.map((c) => c.key)).toContain("firstTileOtherTrip");
    expect(r.conflicts.map((c) => c.key)).not.toContain("firstTileMissing");
  }, 120_000);

  it("I2: History, must-do Sigiriya, asked Kandy + Yala, 7 N, October: Best match keeps Sigiriya and as many asked places as fit", () => {
    const a = couple({ mustDo: ["sigiriya"], include: ["kandy", "yala"], nights: 7, month: 9 });
    const r = planTrips(a, k);
    checked(a, r);
    const best = r.options[0];
    expect(keepsMust(best, "sigiriya"), stays(best)).toBe(true);
    expect(best.itinerary.totalNights).toBe(7);
    // Sigiriya + Yala fit together at 7 nights
    expect(best.itinerary.stays.some((x) => x.stop === "yala" && x.nights > 0), stays(best)).toBe(true);
    // the place that does not fit is in another option, and Best match says why: the must-do
    expect(r.options.slice(1).some((o) => o.itinerary.stays.some((x) => x.stop === "kandy" && x.nights > 0)), r.options.map(stays).join(" / ")).toBe(true);
    expect(r.conflicts).toContainEqual({ key: "includeOtherTripMust", params: { stop: k.stops.kandy.name, things: k.things.sigiriya.name } });
    expect(r.conflicts.map((c) => c.key)).not.toContain("mustDoMissing");
  }, 300_000);

  it("M2: a longer trip says what it lacks: a must-do Best match keeps, or the first choice", () => {
    for (const a of [
      couple({ tiles: ["tea"], mustDo: ["wilpattu-leopard-safari"], include: ["kandy", "yala"], nights: 5, month: 7 }),
      couple({ mustDo: ["sigiriya"], include: ["kandy", "yala"], nights: 7, month: 9 }),
      couple({ mustDo: ["wilpattu-leopard-safari"], include: ["kandy", "yala"], nights: 3, month: 1 }),
    ]) {
      const r = planTrips(a, k);
      checked(a, r);
      const m = a.mustDo![0];
      for (const o of r.options.filter((x) => x.longer)) {
        const lacksMust = keepsMust(r.options[0], m) && !keepsMust(o, m);
        expect(o.longer!.key.startsWith("longerForStopNoMust"), `${JSON.stringify(a)}: ${stays(o)} ${o.longer!.key}`).toBe(lacksMust);
        if (lacksMust) expect(o.longer!.params.things).toBe(k.things[m].name);
        const noFirstKey = o.longer!.key === "longerForStopNoFirst" || o.longer!.key === "longerForStopNoMustFirst";
        expect(noFirstKey, `${JSON.stringify(a)}: ${stays(o)} ${o.longer!.key}`).toBe(!keepsFirst(o, a.tiles[0]));
      }
    }
  }, 300_000);
});

describe("WP1-16 T7: an Ayurveda treatment named as a must-do is planned without the Ayurveda tile (Dulan 2026-12-19, Q7)", () => {
  it("must-do Ayurveda, Beaches, 7 N, January: Best match plans it; no 'only with the Ayurveda tile' record", () => {
    expect(k.things.ayurveda.tags.ayur).toBe("primary");
    const a = couple({ tiles: ["beach"], mustDo: ["ayurveda"], nights: 7, month: 0 });
    const r = planTrips(a, k);
    checked(a, r);
    expect(things(r.options[0]), stays(r.options[0])).toContain("ayurveda");
    expect(r.conflicts.map((c) => c.key)).not.toContain("mustDoMissing");
    for (const o of r.options) expect(o.itinerary.unresolved.filter((u) => u.reason === "ayurTileOnly")).toEqual([]);
  }, 120_000);

  it("other guests and feelings without the Ayurveda tile: the named treatment is kept by Best match", () => {
    for (const a of [
      { who: "slow" as const, ages: [68, 66], tiles: ["tea"], nights: 7, month: 0, start: null, mustDo: ["ayurveda"] },
      { who: "family" as const, ages: [40, 38, 14], tiles: ["hist"], nights: 5, month: 7, start: null, mustDo: ["ayurveda"] },
      couple({ tiles: [], mustDo: ["ayurveda"], nights: 7, month: 3 }),
    ] as Answers[]) {
      const r = planTrips(a, k);
      checked(a, r);
      expect(things(r.options[0]), JSON.stringify(a)).toContain("ayurveda");
    }
  }, 240_000);

  it("without the must-do, a treatment still needs the Ayurveda tile (carry-over row 37); with the tile it is planned", () => {
    for (const nights of [5, 7, 12]) {
      const r = planTrips(couple({ tiles: ["hist"], nights, month: 0 }), k);
      for (const o of r.options) expect(things(o)).not.toContain("ayurveda");
      for (const o of r.options) expect(Object.values(o.extras).flat()).not.toContain("ayurveda");
    }
    const r = planTrips(couple({ tiles: ["ayur"], nights: 7, month: 0 }), k);
    expect(r.options.some((o) => things(o).includes("ayurveda"))).toBe(true);
  }, 240_000);

  it("the checker refuses 'only with the Ayurveda tile' for a treatment the guest named as a must-do", () => {
    const a = couple({ tiles: ["beach"], mustDo: ["ayurveda"], nights: 7, month: 0 });
    const it0 = structuredClone(planTrips(a, k).options[0].itinerary);
    it0.days = it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== "ayurveda") }));
    it0.unresolved = [...it0.unresolved, { kind: "mustDo", ref: "ayurveda", reason: "ayurTileOnly" }];
    expect(validate(it0, k, guestOf({ ...toProfile(a), nights: 7 })).map((v) => v.rule)).toContain("mustDoKept");
  }, 120_000);
});

describe("WP1-16 T4: the status never says 'exact' while Best match leaves out a must-do or the first choice", () => {
  it("must-do grid (3 must-dos x 4 tiles x 3 nights)", () => {
    const bad: string[] = [];
    for (const m of ["wilpattu-leopard-safari", "whales", "ayurveda"]) for (const tile of ["hist", "wild", "tea", "beach"]) for (const nights of [3, 5, 7]) {
      const a = couple({ tiles: [tile], mustDo: [m], nights });
      const r = planTrips(a, k);
      const b = r.options[0];
      if (r.status === "exact" && (!keepsMust(b, m) || !keepsFirst(b, tile))) bad.push(`${m} ${tile} ${nights} N: exact, Best match ${stays(b)}`);
      // "Any option is enough": exact needs some option at the asked nights with no open item
      if (r.status === "exact" && !r.options.some((o) => o.itinerary.totalNights === nights && !o.itinerary.provisional.length)) bad.push(`${m} ${tile} ${nights} N: exact with no clean option`);
    }
    expect(bad).toEqual([]);
  }, 600_000);
});
