// Property test: every trip planTrips returns passes the checker, for random guests (plan 2026-12-17 phase 3, task 10;
// S08-18, S10-03, S12-12, S12-16). fast-check with a fixed seed: the same runs every time; a failure prints the seed and answers.
// Run count (controller ruling 2026-12-18): 100 runs in `npm run check`; the full 2000 with `npm run test:kotiya-property`
// (KOTIYA_RUNS=2000, about 25 minutes). Speed: the full run asserts the exact limits (2 s standard, 5 s complex); the default
// run allows 1.5 × those, so a busy or slow test machine does not fail the check (builder; to confirm with Dulan).
import { describe, it, expect, beforeAll } from "vitest";
import * as fc from "fast-check";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { WHOS, type Who } from "@/lib/planner";
import { loadKnowledge, type Db } from "./knowledge/load";
import type { Knowledge } from "./knowledge/types";
import { FEELINGS, guestOf, toProfile, type Answers } from "./profile/profile";
import { hasFirstTileStop } from "./validate/rules";
import { validate } from "./validate/validate";
import { planTrips, type PlanResult } from "./plan";

const SEED = 42;
const FULL = !!process.env.KOTIYA_RUNS;
const RUNS = Number(process.env.KOTIYA_RUNS ?? 100);
// S12-16: standard request ≤ 2 s, complex (a must-do, or 21+ nights) ≤ 5 s; 1.5 × in the default run (see the header)
const MARGIN = FULL ? 1 : 1.5;
const STANDARD_MS = 2000 * MARGIN, COMPLEX_MS = 5000 * MARGIN;
const ROLES = ["best", "slower", "alternative"];

let k: Knowledge;
let liveThings: string[] = [], stayStops: string[] = [];
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
  liveThings = Object.keys(k.things).filter((id) => k.things[id].live).sort();
  // a guest may exclude any stay stop but the airport (the gateway), where every trip starts and ends (planTrips refuses it)
  stayStops = Object.keys(k.stops).filter((id) => k.stops[id].roles.includes("stay") && k.stops[id].region !== "gateway").sort();
}, 60_000);

const adults = (n: number, min: number, max: number) => fc.array(fc.integer({ min, max }), { minLength: n, maxLength: n });
/** Ages that fit the group: families have 1-3 children under 18; slow travellers are 55 and over. */
const agesFor = (who: Who): fc.Arbitrary<number[]> =>
  who === "solo" ? adults(1, 18, 80)
  : who === "couple" || who === "honeymoon" ? adults(2, 18, 80)
  : who === "friends" ? fc.integer({ min: 2, max: 8 }).chain((n) => adults(n, 18, 70))
  : who === "slow" ? fc.integer({ min: 1, max: 4 }).chain((n) => adults(n, 55, 85))
  : fc.tuple(adults(2, 25, 55), fc.array(fc.integer({ min: 0, max: 17 }), { minLength: 1, maxLength: 3 })).map(([a, c]) => [...a, ...c]);

/** Answers built after the knowledge loads (must-dos and excluded stops come from it). */
const answersArb = () => fc.constantFrom(...WHOS).chain((who) => fc.record({
  who: fc.constant(who), ages: agesFor(who),
  tiles: fc.uniqueArray(fc.constantFrom(...FEELINGS), { minLength: 0, maxLength: 3 }),
  month: fc.option(fc.integer({ min: 0, max: 11 }), { nil: null }),
  // null = home (no nights asked; final review I4)
  nights: fc.option(fc.integer({ min: 3, max: 35 }), { nil: null, freq: 5 }),
  // an arrival date sets the month (profile reads it from the text)
  start: fc.option(fc.integer({ min: 1, max: 12 }).map((m) => `2027-${String(m).padStart(2, "0")}-15`), { nil: null, freq: 4 }),
  pace: fc.option(fc.constantFrom("relaxed" as const, "balanced" as const, "active" as const), { nil: undefined }),
  needs: fc.subarray(["noclimb" as const, "easy" as const]),
  mustDo: fc.array(fc.constantFrom(...liveThings), { minLength: 0, maxLength: 1 }),
  exclude: fc.array(fc.constantFrom(...stayStops), { minLength: 0, maxLength: 1 }),
  include: fc.array(fc.constantFrom(...stayStops), { minLength: 0, maxLength: 1 }),
  chips: fc.subarray(["surf", "snorkel", "birds", "train"], { maxLength: 1 }),
  earlyFlight: fc.boolean(),
  been: fc.boolean(),
  // a stop both asked for and excluded is refused (RangeError): never drawn together
})).map((r): Answers => ({ ...r, tiles: [...r.tiles], include: r.include.filter((s) => !r.exclude.includes(s)) }));

/** Complex request (S12-16): a must-do, or 21 nights or more; here also an asked stop or home (no nights), which may search
 * other nights (builder reading, final review I4). */
const complex = (a: Answers) => (a.mustDo?.length ?? 0) > 0 || (a.nights ?? 0) >= 21 || (a.include?.length ?? 0) > 0 || a.nights == null;

/** Every rule the brief asks of one answer set; throws with the answers on the first break. */
function check(a: Answers, res: PlanResult, kk: Knowledge = k) {
  const why = `answers ${JSON.stringify(a)}`;
  // roles in order; Best match once; two Alternatives only for the "most places" and the longer trip (Dulan 2026-12-28, "Drop Slower pace")
  const seen = res.options.map((o) => o.role);
  expect(seen, `roles in order; ${why}`).toEqual([...seen].sort((x, y) => ROLES.indexOf(x) - ROLES.indexOf(y)));
  expect(seen.filter((x) => x === "best").length === 1 || !seen.length, `one Best match; ${why}`).toBe(true);
  expect(seen.filter((x) => x === "slower").length, `at most one Slower pace; ${why}`).toBeLessThanOrEqual(1);
  if (seen.filter((x) => x === "alternative").length > 1) expect(res.options.some((o) => o.keeps) && res.options.some((o) => o.longer), `two Alternatives; ${why}`).toBe(true);
  const ids = res.options.map((o) => o.itinerary.id);
  expect(new Set(ids).size, `ids unique; ${why}`).toBe(ids.length);
  for (const o of res.options) {
    const it = o.itinerary;
    expect(it.stays.reduce((s, x) => s + x.nights, 0), `nights add up; ${why}`).toBe(it.totalNights);
    const g = guestOf({ ...toProfile({ ...a, nights: null }), nights: it.totalNights });
    // validate = [], with no known-violations list (S08-18, S10-03)
    expect(validate(it, kk, g), `${o.role} ${it.id}; ${why}`).toEqual([]);
  }
  expect(res.options.length > 0 || res.closest != null || res.status === "needs-assistance", `an option, a closest or needs-assistance; ${why}`).toBe(true);
  // the result's own lines are true (WP1-14 reviews 1 and 2): "needs more nights" only while no option at those nights stays there
  // (and a longer one does); "no trip stays near the first choice" only while no other option of the same nights has a stop for it
  const stayAt = (o: PlanResult["options"][number], s: string) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0);
  for (const o of res.options) for (const u of o.itinerary.unresolved) {
    if (u.kind !== "include" || u.reason !== "needsNights") continue;
    expect(res.options.some((x) => x.itinerary.totalNights === o.itinerary.totalNights && stayAt(x, u.ref)), `needsNights ${u.ref}, an option at ${o.itinerary.totalNights} nights has it; ${why}`).toBe(false);
    expect(res.options.some((x) => x.itinerary.totalNights > o.itinerary.totalNights && stayAt(x, u.ref)), `needsNights ${u.ref}, no longer option; ${why}`).toBe(true);
  }
  // "another option has it" (otherOption, WP1-14 review 3) only while another shown option stays there
  for (const o of res.options) for (const u of o.itinerary.unresolved) {
    if (u.kind === "include" && u.reason === "otherOption") expect(res.options.some((x) => x !== o && stayAt(x, u.ref)), `otherOption ${u.ref}, no other option stays there; ${why}`).toBe(true);
    // the first tile's "another option has it" (WP1-16) only while another shown option has a stop for it (WP1-16 review M1)
    if (u.kind === "firstTile" && u.reason === "otherOption") expect(res.options.some((x) => x !== o && hasFirstTileStop(x.itinerary.stays, kk, u.ref)), `firstTile otherOption ${u.ref}, no other option has a stop for it; ${why}`).toBe(true);
  }
  const best = res.options[0];
  const ft = best?.itinerary.unresolved.find((u) => u.kind === "firstTile" && u.reason === "noTripFits");
  if (best && ft) for (const o of res.options) {
    if (o.itinerary.totalNights === best.itinerary.totalNights) expect(hasFirstTileStop(o.itinerary.stays, kk, ft.ref), `firstTile ${ft.ref} said missing, ${o.role} has it; ${why}`).toBe(false);
  }
}

describe(`planTrips property (plan 2026-12-17 phase 3 task 10; ${RUNS} runs, seed ${SEED})`, () => {
  it("every option passes the checker; nights add up; ids unique; roles in order; standard ≤ 2 s and complex ≤ 5 s", () => {
    const slowest = { standard: { ms: 0, a: null as Answers | null }, complex: { ms: 0, a: null as Answers | null } };
    let runs = 0, noOption = 0;
    try {
      fc.assert(fc.property(answersArb(), (a) => {
        const t0 = performance.now();
        const res = planTrips(a, k);
        const ms = performance.now() - t0;
        runs++;
        if (!res.options.length) noOption++;
        const cls = complex(a) ? slowest.complex : slowest.standard;
        if (ms > cls.ms) { cls.ms = ms; cls.a = a; }
        check(a, res);
      }), { numRuns: RUNS, seed: SEED, endOnFailure: !FULL });
    } finally {
      // printed every run so the report can quote it (S12-12, S12-16)
      console.log(`kotiya property: ${runs} calls (seed ${SEED}), ${noOption} with no option; slowest standard ${Math.round(slowest.standard.ms)} ms ${JSON.stringify(slowest.standard.a)}; slowest complex ${Math.round(slowest.complex.ms)} ms ${JSON.stringify(slowest.complex.a)}`);
    }
    expect(slowest.standard.ms, `slowest standard call ${JSON.stringify(slowest.standard.a)}`).toBeLessThanOrEqual(STANDARD_MS);
    expect(slowest.complex.ms, `slowest complex call ${JSON.stringify(slowest.complex.a)}`).toBeLessThanOrEqual(COMPLEX_MS);
  }, RUNS * 5_000 + 60_000);
});

const planned = (r: PlanResult) => r.options.flatMap((o) => o.itinerary.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)));
const noMs = (r: PlanResult) => ({ ...r, trace: { ...r.trace, ms: 0 } });
const couple: Answers = { who: "couple", ages: [35, 33], tiles: ["beach", "hist"], nights: 14, month: 1, start: null };

/** A copy of the knowledge with the thing closed in month m (month rows when it has them, else its months list). */
function closeIn(src: Knowledge, id: string, m: number): Knowledge {
  const kk = structuredClone(src);
  const th = kk.things[id];
  if (Object.keys(th.monthScores).length) th.monthScores[m] = { score: 0, closed: true };
  else th.months = (th.months ?? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).filter((x) => x !== m);
  return kk;
}

describe("planTrips metamorphic tests (plan 2026-12-17 phase 3 task 10; research §21)", () => {
  it("a closure in the month of a planned thing removes it from every option; the options still pass the checker", () => {
    const before = planTrips(couple, k);
    const ids = [...new Set(planned(before))].slice(0, 2);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const kk = closeIn(k, id, couple.month!);
      const after = planTrips(couple, kk);
      expect(after.options.length, id).toBeGreaterThan(0);
      expect(planned(after), id).not.toContain(id);
      check(couple, after, kk);
    }
  }, 60_000);

  it("an unrelated draft thing changes nothing (same options, ids, order and reasons)", () => {
    const before = planTrips(couple, k);
    const kk = structuredClone(k);
    const stop = before.options[0].itinerary.stays.find((s) => kk.stops[s.stop].roles.includes("stay") && s.stop !== "airport")!.stop;
    kk.things["zz-metamorphic-draft"] = {
      ...structuredClone(Object.values(kk.things).find((x) => x.stop === stop)!),
      id: "zz-metamorphic-draft", live: true, facts: "draft", offer: "paid", stop, tags: { beach: "primary", hist: "primary" },
      popularity: 100, iconic: true, parent: null, openInstead: [], chip: null,
    };
    expect(noMs(planTrips(couple, kk))).toEqual(noMs(before));
  }, 60_000);

  it("changing only the pace never breaks a hard rule", () => {
    const sets: Answers[] = [
      couple,
      { who: "family", ages: [40, 38, 9, 4], tiles: ["wild", "adv"], nights: 10, month: 6, start: null },
      { who: "slow", ages: [70, 68], tiles: ["tea", "ayur", "hist"], nights: 21, month: 0, start: null },
    ];
    for (const a of sets) {
      for (const pace of ["relaxed", "balanced", "active"] as const) {
        const b = { ...a, pace };
        const res = planTrips(b, k);
        expect(res.options.length, `${a.who} ${pace}`).toBeGreaterThan(0);
        check(b, res);
      }
    }
  }, 120_000);

  it("the same tiles in another order change the weights, never validity", () => {
    const orders = [["beach", "hist", "wild"], ["wild", "beach", "hist"], ["hist", "wild", "beach"]];
    const weights = orders.map((tiles) => toProfile({ ...couple, tiles }).weights);
    expect(weights[0]).not.toEqual(weights[1]);
    expect(weights[1]).not.toEqual(weights[2]);
    for (const tiles of orders) {
      const a = { ...couple, tiles };
      const res = planTrips(a, k);
      expect(res.options.length, tiles.join(",")).toBeGreaterThan(0);
      check(a, res);
    }
  }, 60_000);
});
