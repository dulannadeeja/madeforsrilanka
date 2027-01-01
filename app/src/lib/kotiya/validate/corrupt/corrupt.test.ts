// WP1-10 corruption suite (plan research/kotiya-2/wp0/05-plan.md §2 "Corruption" and "Mutation"; R12.04, audit A14): 100+ small,
// named breaks of real, checked trips. The independent checker must refuse each with the rule id the case names (it may name
// others too). Every hard rule of the registry has at least one case, so a new rule needs a new case; and switching any one rule
// off makes at least one case fail (a light mutation check, without Stryker).
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../../knowledge/load";
import type { Knowledge } from "../../knowledge/types";
import { REGISTRY } from "../../rules/registry";
import { HARD } from "../rules";
import { validate } from "../validate";
import { BASES, type BaseFixture } from "./base";
import { CASES, LIMITS, type Case } from "./cases";
import { oldAirportDrive } from "../../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

const DIR = new URL("./", import.meta.url);
let k: Knowledge;
const bases = new Map<string, BaseFixture>();

/** Write the base trips again from their fixed answers (only with UPDATE_CORRUPT=1). */
async function writeBases(kk: Knowledge) {
  const { planTrips } = await import("../../plan");
  const { guestOf, toProfile } = await import("../../profile/profile");
  const { getTripDetail } = await import("@/lib/data/trip");
  const { firstPlan } = await import("@/lib/trips/plan");
  const { fromReadyTrip } = await import("../../adapters/ready-trip");
  for (const b of BASES) {
    let fx: BaseFixture;
    if (b.made === "planner") {
      const itinerary = planTrips(b.answers, kk).options[0].itinerary;
      // a base must be the trip the guest asked for: never copy other nights into the guest
      if (itinerary.totalNights !== b.answers.nights) throw new Error(`${b.id}: planned ${itinerary.totalNights} nights, asked ${b.answers.nights}`);
      fx = { id: b.id, what: b.what, made: b.made, answers: b.answers, guest: guestOf({ ...toProfile(b.answers), nights: itinerary.totalNights }), known: [], itinerary };
    } else {
      const td = await getTripDetail(b.trip);
      if (!td || "redirect" in td) throw new Error(`no ready trip ${b.trip}`);
      const itinerary = fromReadyTrip(td, firstPlan(td), b.month, kk);
      const guest = { ages: [35, 33], month: b.month, nights: itinerary.totalNights, mustDo: [] };
      fx = { id: b.id, what: b.what, made: b.made, trip: b.trip, guest, known: validate(itinerary, kk, guest).map((v) => `${v.rule} ${v.at}`), itinerary };
    }
    writeFileSync(new URL(`${b.id}.json`, DIR), JSON.stringify(fx, null, 1) + "\n");
  }
}

beforeAll(async () => {
  k = await loadKnowledge(await getDb());
  if (process.env.UPDATE_CORRUPT) await writeBases(k);
  for (const f of readdirSync(DIR).filter((x) => x.endsWith(".json"))) {
    const fx = JSON.parse(readFileSync(new URL(f, DIR), "utf8")) as BaseFixture;
    bases.set(fx.id, fx);
  }
}, 120_000);

const key = (v: { rule: string; at: string }) => `${v.rule} ${v.at}`;

/** Run one case: a copy of its base, broken by the case; the rule ids the checker gives beyond the base's known ones. */
function run(c: Case): { rules: string[]; at: string[] } {
  const b = bases.get(c.base);
  if (!b) throw new Error(`${c.id}: no base ${c.base}`);
  const x = { it: structuredClone(b.itinerary), g: structuredClone(b.guest), k: c.knowledge ? structuredClone(k) : k };
  c.f(x);
  const known = new Set(b.known);
  const v = validate(x.it, x.k, x.g).filter((y) => !known.has(key(y)));
  return { rules: [...new Set(v.map((y) => y.rule))], at: v.map(key) };
}

describe("WP1-10 the base trips are real and pass the checker", () => {
  it("every base listed has its saved trip, and no saved trip is unlisted", () => {
    expect([...bases.keys()].sort()).toEqual(BASES.map((b) => b.id).sort());
  });
  it.each(BASES.map((b) => b.id))("%s passes with 0 violations (a ready trip: only its known Kotiya 1 ones)", (id) => {
    const b = bases.get(id)!;
    expect(validate(b.itinerary, k, b.guest).map(key)).toEqual(b.known);
    if (b.made === "planner") expect(b.known).toEqual([]);
  });
});

describe("WP1-10 the checker refuses each broken trip with its rule id", () => {
  it("at least 100 cases, each with a unique id, a known base and known rule ids", () => {
    expect(CASES.length).toBeGreaterThanOrEqual(100);
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
    const ids = new Set(HARD.map((r) => r.id));
    for (const c of CASES) {
      expect(BASES.map((b) => b.id), c.id).toContain(c.base);
      expect(c.expect.length, c.id).toBeGreaterThan(0);
      for (const r of c.expect) expect(ids.has(r), `${c.id}: ${r}`).toBe(true);
    }
  });

  it.each(CASES.map((c) => [c.id, c] as const))("%s", (_id, c) => {
    const got = run(c);
    expect(got.rules, `${c.id}: ${c.says}; got ${got.at.join(", ")}`).toEqual(expect.arrayContaining(c.expect));
  });

  it("every hard rule of the registry is hit by at least one case", () => {
    const hit = new Set(CASES.flatMap((c) => c.expect));
    expect(REGISTRY.hard.map((r) => r.id).filter((id) => !hit.has(id))).toEqual([]);
    // CORRUPT_REPORT=1: each case with the rule ids it expects and gets, and the cases per rule (for the WP1-10 report)
    if (process.env.CORRUPT_REPORT) {
      console.log(CASES.map((c) => `${c.id} | ${c.base} | ${c.expect.join(" ")} | ${run(c).rules.join(" ")}`).join("\n"));
      console.log(REGISTRY.hard.map((r) => `${r.id}: ${CASES.filter((c) => c.expect.includes(r.id)).length}`).join("\n"));
    }
  });
});

describe("WP1-10 known limits (not refused today; see cases.ts LIMITS)", () => {
  it.each(LIMITS.map((c) => [c.id, c] as const))("%s", (_id, c) => {
    // a limit that the checker now refuses belongs in CASES, with its rule id
    expect(run(c).at, `${c.id} (${c.why}): ${c.says}`).toEqual([]);
  });
});

/**
 * The rules whose breaks are always caught by another rule too: with one of them switched off, no case passes the checker.
 * Pinned, so a change shows up: a new case that only such a rule catches (remove it here), or a rule that becomes the only catcher
 * of nothing (add it here, and ask whether it still needs its own case). beachStay always comes with stopNights (no beach stop
 * allows more than 6 nights); monthRange always comes with startMonth (a month out of range is never the guest's month; WP1-10 gaps).
 */
const ALWAYS_CAUGHT_ELSEWHERE = ["beachStay", "continuity", "dayCount", "knownStops", "monthRange", "nightsAddUp"];

describe("WP1-10 mutation check: each hard rule switched off once", () => {
  it("with a rule off, its cases pass the checker unless another rule catches them; the rules always caught elsewhere are pinned", () => {
    // A covered rule always loses its own cases when switched off (true by construction); the useful signal is which cases then
    // pass the checker completely, i.e. which rules are the only catcher of some break.
    const report: string[] = [];
    const elsewhere: string[] = [];
    for (const r of HARD) {
      const check = r.check;
      r.check = () => [];
      try {
        const mine = CASES.filter((c) => c.expect.includes(r.id));
        const through = mine.filter((c) => run(c).rules.length === 0);
        if (!through.length) elsewhere.push(r.id);
        report.push(`${r.id}: ${mine.length} cases; ${through.length} would pass the checker (${through.map((c) => c.id).join(" ") || "-"})`);
      } finally {
        r.check = check;
      }
    }
    if (process.env.CORRUPT_REPORT) console.log(report.join("\n"));
    expect(elsewhere.sort()).toEqual(ALWAYS_CAUGHT_ELSEWHERE);
    // the rules are back
    for (const c of CASES.slice(0, 5)) expect(run(c).rules).toEqual(expect.arrayContaining(c.expect));
  });
});
