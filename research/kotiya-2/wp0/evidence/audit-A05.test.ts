// A05: no global search budget. Requirement (S12-16): 2 s standard, 5 s complex (must-do, asked stop or 21+ nights).
// Worst-case style inputs, timed on this 4 vCPU container. Each must finish in 5 s.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { base, knowledge } from "./helpers";

const CASES: [string, Answers][] = [
  ["include kalpitiya+arugam, 3N", base({ nights: 3, include: ["kalpitiya", "arugam"] })],
  ["include kalpitiya+arugam+kitulgala, 5N, Jun", base({ nights: 5, month: 5, include: ["kalpitiya", "arugam", "kitulgala"] })],
  ["4 far must-dos, 35N, Jun", base({ nights: 35, month: 5, mustDo: ["delft-nainativu-islands", "arugam-bay-surf", "yala", "adams-peak"] })],
  ["4 far must-dos, 3N", base({ nights: 3, mustDo: ["delft-nainativu-islands", "arugam-bay-surf", "yala", "adams-peak"] })],
  ["35N, 3 tiles, Jan", base({ nights: 35, tiles: ["hist", "wild", "beach"] })],
  ["35N surprise, no month", base({ nights: 35, tiles: [], month: null })],
  ["home (no nights), include arugam+kalpitiya, Jan", base({ nights: null, include: ["arugam", "kalpitiya"] })],
  ["family infant easy adv 3N Jun chips surf+train+snorkel", { who: "family", ages: [35, 33, 1], tiles: ["adv"], nights: 3, month: 5, start: null, needs: ["easy"], chips: ["surf", "train", "snorkel"] }],
  ["include all 3 east coast + wilpattu, 21N, Jan", base({ nights: 21, include: ["trinco", "pasikudah", "arugam", "wilpattu"] })],
  ["22N wild first, Oct", base({ nights: 22, month: 9, tiles: ["wild"] })],
];

describe("A05 time budget", () => {
  for (const [name, a] of CASES) {
    it(name, async () => {
      const k = await knowledge();
      const t0 = performance.now();
      const r = planTrips(a, k);
      const ms = Math.round(performance.now() - t0);
      console.log(`TIMING | ${name} | ${ms} ms | status ${r.status} | options ${r.options.length} | nights ${r.nights} | routesTried ${r.trace.routesTried} built ${r.trace.built} passed ${r.trace.passed} | searchComplete ${r.searchComplete}`);
      expect(ms).toBeLessThan(5000);
    }, 600_000);
  }
});
