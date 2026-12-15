/**
 * Kotiya is frozen (Dulan, 2026-12-15: "Clear all doubts and freeze the kotiya with me"). Every home answer (feeling tiles × group × season
 * pill, 9,099 answers) must stay as saved in `kotiya-freeze.test-data.txt.gz`. A change that moves an answer fails here.
 * - A data change (trip, months, add-ons) may move answers: run `UPDATE_FREEZE=1 npx vitest run src/lib/kotiya-freeze.test.ts`, list the
 *   moved answers for Dulan (`git diff` shows the count below), and commit the new file with the change.
 * - A rule change (BANS, SCORE, pickTrip, RULES, NIGHT_STEPS) needs Dulan to unfreeze it first, with a dated line in decisions.md.
 * The planner's own answers are checked with the sample compare (app/AGENTS.md).
 */
import { describe, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { getMatchData } from "@/lib/data/match";
import { matchTrips, SEASONS, type Season } from "@/lib/match";
import type { Feel } from "@/lib/trips/tiles";

const FILE = new URL("./kotiya-freeze.test-data.txt.gz", import.meta.url);
const FEELS: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
const WHO = [null, "couples", "honeymoon", "families", "friends", "slow", "solo"];
const PILLS = [null, ...Object.keys(SEASONS)] as (Season | null)[];

describe("Kotiya is frozen", () => {
  it("every home answer is the saved one (9,099 answers)", async () => {
    const M = await getMatchData(), feelSets: Feel[][] = [[]];
    for (const a of FEELS) { feelSets.push([a]); for (const b of FEELS) if (b !== a) { feelSets.push([a, b]); for (const c of FEELS) if (c !== a && c !== b) feelSets.push([a, b, c]); } }
    const lines: string[] = [];
    for (const feel of feelSets) for (const who of WHO) for (const when of PILLS) {
      if (!feel.length && !who && !when) continue;
      const res = matchTrips({ feel, who, when }, M.trips, M.things);
      lines.push(`${feel.join("+") || "-"}|${who ?? "-"}|${when ?? "-"} => ${res.map((r) => `${r.role}:${r.slug}`).join(",")}`);
    }
    const now = lines.join("\n") + "\n";
    if (process.env.UPDATE_FREEZE) writeFileSync(FILE, gzipSync(now));
    const saved = gunzipSync(readFileSync(FILE)).toString().split("\n"), moved = lines.filter((l, i) => l !== saved[i]);
    expect(lines.length).toBe(9099);
    expect(moved.slice(0, 20), `${moved.length} home answers moved; see the file's header to update on purpose`).toEqual([]);
  }, 120_000);
});
