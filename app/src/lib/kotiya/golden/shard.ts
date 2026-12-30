// The golden test of the 766-answer grid (Phase A, 2026-12-29): each answer's digest (digest.ts) must stay byte for byte the same.
// The grid is split into SHARDS test files (golden-<n>.test.ts), each well under 90 s. Its saved answers and digests are in
// 766.<n>.json, one answer and its digest per line, so a git diff shows the changed answers (1.8 MB in all, not compressed). An intended change: `UPDATE_GOLDEN=1 npx vitest run src/lib/kotiya/golden`, then list the changed answers in
// the commit body: this test lists every changed answer; to sort them by cause, run `npm run grid:run` on the old and the new
// commit and `npm run grid:diff` on its two outputs (scripts/kotiya-grids/README.md; grid:diff does not read these 766.<n>.json files).
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { planTrips } from "../plan";
import type { Answers } from "../profile/profile";
import { diffFields, digest, sortKeys, stable } from "./digest";
import { GRIDS } from "./grids";

export const SHARDS = 5;
/** One line per answer: [answer, digest], each with sorted keys. */
type Saved = [Answers, unknown][];

export function goldenShard(n: number) {
  describe(`golden 766-answer grid, shard ${n + 1} of ${SHARDS}`, () => {
    it("every answer gives its saved digest (UPDATE_GOLDEN=1 writes them again)", async () => {
      const k = await loadKnowledge(await getDb());
      const file = new URL(`./766.${n}.json`, import.meta.url);
      const answers = GRIDS["766"](k).filter((_, i) => i % SHARDS === n);
      const now = (a: Answers) => sortKeys(digest(a, planTrips(a, k), k));
      if (process.env.UPDATE_GOLDEN === "1") {
        const rows = answers.map((a) => JSON.stringify([sortKeys(a), now(a)]));
        writeFileSync(file, `[\n${rows.join(",\n")}\n]\n`);
        return;
      }
      const saved = JSON.parse(readFileSync(file, "utf8")) as Saved;
      // the grid in grids.ts and the saved answers are the same list: a new grid needs UPDATE_GOLDEN=1
      expect(answers.map(stable), "the 766 grid changed: write the fixture again with UPDATE_GOLDEN=1").toEqual(saved.map(([a]) => stable(a)));
      const changed: string[] = [];
      for (const [a, before] of saved) {
        const d = now(a);
        if (stable(d) !== stable(before)) changed.push([stable(a), ...diffFields(before, d).map((f) => `  ${f}`)].join("\n"));
      }
      const head = `${changed.length} of ${saved.length} answers changed. If intended: UPDATE_GOLDEN=1, and list them in the commit body.`;
      // every changed answer is listed, so the commit body can name each one
      expect(changed, head).toEqual([]);
    }, 600_000);
  });
}
