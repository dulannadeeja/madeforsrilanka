// Speed in work units (Phase A, 2026-12-29; audit F: the budget counts the planner's real work). The work of fixed answers is
// pinned in a band (the measured value -/+ about 15%), so a change that makes the planner search much more, or much less, shows
// up here on any machine; the clock is printed, and checked only with KOTIYA_TIMING=1 (testing/speed.ts).
import { beforeAll, describe, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import type { Answers } from "../profile/profile";
import { planMs, planTrips } from "../plan";
import { expectFast, expectWorkBand, TIMING } from "../testing/speed";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
// [answers, standard or complex, measured work at 737a933, band]
const CASES: [string, Answers, "standard" | "complex", number, [number, number]][] = [
  ["History, 3 nights, January", couple({ nights: 3 }), "standard", 15, [10, 25]],
  ["History, 7 nights, January", couple({}), "standard", 307, [260, 355]],
  ["Beaches + History, 14 nights, February", couple({ tiles: ["beach", "hist"], nights: 14, month: 1 }), "standard", 576, [490, 665]],
  ["History + Beaches, 7 nights, must-do whales", couple({ tiles: ["hist", "beach"], mustDo: ["whales"] }), "complex", 425, [360, 490]],
  ["C-M1: Coastal + History + Adventure, 8 nights, October, Galle + Mirissa, must-do Wilpattu + Minneriya",
    couple({ tiles: ["coastal", "hist", "adv"], nights: 8, month: 9, include: ["galle", "mirissa"], mustDo: ["wilpattu-leopard-safari", "minneriya"] }), "complex", 1938, [1650, 2230]],
  ["family, 21 nights, Kandy + Sigiriya, must-do Wilpattu (searches longer, to the cap)",
    { who: "family", ages: [40, 38, 14], tiles: ["loc", "adv"], nights: 21, month: 11, start: null, include: ["kandy", "sigiriya"], mustDo: ["wilpattu-leopard-safari"], chips: [] }, "complex", 4002, [3400, 4050]],
  // re-aimed for N10 (2027-01-01): 4,000 units (to the cap) before; re-measured 1,960 with the short east-coast routes
  ["family, 6 nights, Galle + Bentota + Mirissa, must-do Yala + Arugam Bay surf (the slowest sweep answer until N10)",
    { who: "family", ages: [40, 38, 14], tiles: ["beach", "adv", "coastal"], nights: 6, month: 0, start: null, include: ["galle", "bentota", "mirissa"], mustDo: ["yala", "arugam-bay-surf"], chips: [] }, "complex", 1960, [1670, 2250]],
];

describe("audit F: the work of fixed answers stays in its pinned band", () => {
  it.each(CASES)("%s", (_name, a, kind, _measured, [low, high]) => {
    const r = planTrips(a, k);
    if (TIMING) console.log(`${_name}: ${r.trace.work} units, ${Math.round(planMs(r) ?? NaN)} ms`);
    expectFast(r, kind);
    expectWorkBand(r, low, high);
  });
});
