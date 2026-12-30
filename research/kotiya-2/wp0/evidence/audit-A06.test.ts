// A06: runtime input checks. Requirement (research §21, S01-02): bad input is refused, not changed. Each case must throw.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { base, knowledge } from "./helpers";

const BAD: [string, Answers][] = [
  ["start month 13", base({ start: "2026-13-01", month: null })],
  ["start 30 February", base({ start: "2026-02-30", month: null })],
  ["month 12", base({ month: 12 })],
  ["month -1", base({ month: -1 })],
  ["month 2.5", base({ month: 2.5 })],
  ["start and month disagree", base({ start: "2026-07-10", month: 0 })],
  ["negative age", base({ ages: [35, -4] })],
  ["NaN age", base({ ages: [35, Number.NaN] })],
  ["age 200", base({ ages: [35, 200] })],
  ["no ages at all", base({ ages: [] })],
  ["family without a child age (ages empty)", base({ who: "family", ages: [] })],
  ["unknown who", base({ who: "alien" as never })],
  ["unknown tile only", base({ tiles: ["volcano"] })],
  ["unknown must-do id", base({ mustDo: ["no-such-thing"] })],
  ["unknown include stop", base({ include: ["atlantis"] })],
  ["unknown chip", base({ chips: ["skiing"] })],
  ["unknown pace", base({ pace: "turbo" as never })],
];

describe("A06 bad input is refused", () => {
  for (const [name, a] of BAD) {
    it(name, async () => {
      const k = await knowledge();
      let out = "accepted";
      try {
        const r = planTrips(a, k);
        out = `accepted: status ${r.status}, month ${r.trace.month}, options ${r.options.length}, conflicts ${JSON.stringify(r.conflicts.map((c) => c.key))}`;
      } catch (e) { out = "refused: " + (e as Error).message; }
      console.log(`A06 | ${name} | ${out}`);
      expect(out.startsWith("refused")).toBe(true);
    }, 120_000);
  }
});
