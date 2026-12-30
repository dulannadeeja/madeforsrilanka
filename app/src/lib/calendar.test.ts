import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HOME_PILLS, SEASON_MONTHS, inSeason } from "./calendar";

// One season calendar (Dulan, 2026-12-15, review step B): every month rule reads calendar.json.
describe("season calendar", () => {
  it("holds the months the code had (2026-12-15)", () => {
    expect(SEASON_MONTHS).toEqual({
      "east-coast-good": [3, 4, 5, 6, 7, 8], "west-coast-good": [9, 10, 11, 0, 1, 2, 3], "south-west-monsoon": [4, 5, 6, 7, 8],
      "east-monsoon": [10, 11, 0, 1, 2], october: [9], "rough-sea-words": [4, 5, 6, 7, 8, 9], "east-end-note": [3, 4, 5, 6, 7, 8, 9], "hill-rain": [9, 10],
      "minneriya-early": [4, 5], perahera: [6, 7] });
    expect(HOME_PILLS).toEqual({ "dec-mar": [11, 0, 1, 2], "apr-may": [3, 4], "jun-sep": [5, 6, 7, 8], "oct-nov": [9, 10] });
    expect([inSeason("october", 9), inSeason("october", 8), inSeason("october", null), inSeason("october", "flex")]).toEqual([true, false, false, false]);
  });

  it("every season is a set of real months, and the home pills cover the year once", () => {
    for (const ms of Object.values(SEASON_MONTHS)) { expect(new Set(ms).size).toBe(ms.length); for (const m of ms) expect(m >= 0 && m <= 11).toBe(true); }
    expect(Object.values(HOME_PILLS).flat().sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it("the engine code writes no month range of its own", () => {
    for (const f of ["src/lib/match.ts", "src/lib/planner.ts", "src/lib/kotiya/serve/thing-rank.ts", "src/components/things/KotiyaPicks.tsx", "src/lib/trips/month-words.ts", "src/lib/trips/liking.ts",
      "src/components/planner/Planner.tsx", "src/components/home/PlanKind.tsx"]) {
      const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*\*)/.test(l)).join("\n");
      const ranges = (code.match(/\b(mon|m|x)\s*[<>]=?\s*\d+\s*&&|\.includes\(\d+\)|=\s*\[\d+(, \d+)*\];/g) ?? []).filter((x) => !/>=\s*0\s*&&|<=\s*11\s*&&/.test(x)); // 0–11: "is a real month"
      expect(ranges, f).toEqual([]);
    }
  });
});
