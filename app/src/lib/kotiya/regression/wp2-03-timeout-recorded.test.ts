// WP2-03 review (2026-12-30): a plan that the caller's time limit stops must say "timeout", wherever the clock runs
// out. Before, a check that skipped the asked-stop search past the deadline recorded nothing: the plan claimed a
// complete search (a guest saw "needs assistance" where 2 options exist) and a replay of it said "differs".
// A fake clock jumps past the deadline at each of its reads in turn: every result that is not the full plan says
// "timeout".
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import type { Answers } from "../profile/profile";
import { planTrips } from "../plan";

let k: Knowledge;
beforeAll(async () => {
  k = await loadKnowledge(await getDb());
}, 120_000);
const real = performance.now.bind(performance);
afterEach(() => {
  performance.now = real;
});

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 3, month: 1, start: null, ...o });
const CASES: [string, Answers][] = [
  ["Beaches, 3 nights, Trincomalee (the asked-stop search)", couple({ tiles: ["beach"], include: ["trincomalee"] })],
  ["History, 5 nights, Mirissa + Arugam Bay", couple({ nights: 5, include: ["mirissa", "arugam-bay"] })],
];

describe("WP2-03 review: a plan stopped by the time limit always says timeout", () => {
  it.each(CASES)("%s", (_name, a) => {
    const full = JSON.stringify(planTrips(a, k));
    let points = 0;
    const silent: number[] = [];
    for (let n = 1; n < 3000; n++) {
      let reads = 0;
      performance.now = () => (reads++ < n ? 0 : 1e9); // the clock jumps past the deadline at read n
      const r = planTrips(a, k, { timeoutMs: 5000 });
      performance.now = real;
      if (reads <= n) break; // the plan ended before read n: every point was tried
      points++;
      if (!r.truncation.includes("timeout") && JSON.stringify(r) !== full) silent.push(n);
      if (r.truncation.includes("timeout")) expect(r.searchComplete).toBe(false);
    }
    expect(points, "the fake clock reached no deadline").toBeGreaterThan(2);
    expect(silent, "clock reads where the time limit cut the plan without saying timeout").toEqual([]);
  }, 300_000);
});
