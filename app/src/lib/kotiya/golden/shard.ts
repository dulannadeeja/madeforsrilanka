// The golden test of the 766-answer grid (Phase A, 2026-12-29): each answer's digest (digest.ts) must stay byte for byte the same,
// and each answer replays from the published copy to the same whole result, byte for byte (WP2-03).
// The grid is split into SHARDS test files (golden-<n>.test.ts), each well under 90 s. Its saved answers and digests are in
// 766.<n>.json, one answer and its digest per line, so a git diff shows the changed answers (1.8 MB in all, not compressed). An intended change: `UPDATE_GOLDEN=1 npx vitest run src/lib/kotiya/golden`, then list the changed answers in
// the commit body: this test lists every changed answer; to sort them by cause, run `npm run grid:run` on the old and the new
// commit and `npm run grid:diff` on its two outputs (scripts/kotiya-grids/README.md; grid:diff does not read these 766.<n>.json files).
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { loadPublishedKnowledge } from "../knowledge/publish";
import { planTrips, type PlanResult } from "../plan";
import { contentOf, replayOps } from "../ops";
import type { Answers } from "../profile/profile";
import { diffFields, digest, sortKeys, stable } from "./digest";
import { GRIDS } from "./grids";

export const SHARDS = 5;
/** One line per answer: [answer, digest], each with sorted keys. */
type Saved = [Answers, unknown][];

export function goldenShard(n: number) {
  describe(`golden 766-answer grid, shard ${n + 1} of ${SHARDS}`, () => {
    it("every answer gives its saved digest (UPDATE_GOLDEN=1 writes them again)", async () => {
      const db = await getDb();
      const k = await loadKnowledge(db);
      // WP2-03 replay: the published copy (the test database publishes the samples) gives every answer the same
      // result, byte for byte, as the tables it was published from
      const pub = await loadPublishedKnowledge(db);
      expect(pub?.version, "the published copy is the tables' knowledge").toBe(k.version);
      const file = new URL(`./766.${n}.json`, import.meta.url);
      const answers = GRIDS["766"](k).filter((_, i) => i % SHARDS === n);
      const replayed: string[] = [];
      // WP2-05: each option's operations replay to the option as shipped, revisions in order, each with its step
      const unlogged: string[] = [];
      const logOk = (r: PlanResult) =>
        r.options.every(
          (o) =>
            o.itinerary.revision === o.itinerary.ops.length - 1 &&
            o.itinerary.ops.every((op) => op.why !== "") &&
            stable(replayOps(o.itinerary.ops)) === stable(contentOf(o.itinerary)),
        );
      const now = (a: Answers) => {
        const r = planTrips(a, k);
        if (JSON.stringify(planTrips(a, pub!)) !== JSON.stringify(r)) replayed.push(stable(a));
        if (!logOk(r)) unlogged.push(stable(a));
        return sortKeys(digest(a, r, k));
      };
      if (process.env.UPDATE_GOLDEN === "1") {
        const rows = answers.map((a) => JSON.stringify([sortKeys(a), now(a)]));
        writeFileSync(file, `[\n${rows.join(",\n")}\n]\n`);
        expect(replayed, "answers whose replay from the published copy is not byte for byte the same").toEqual([]);
        expect(unlogged, "answers with an option whose operations do not replay to it").toEqual([]);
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
      expect(replayed, "answers whose replay from the published copy is not byte for byte the same").toEqual([]);
      expect(unlogged, "answers with an option whose operations do not replay to it").toEqual([]);
    }, 600_000);
  });
}
