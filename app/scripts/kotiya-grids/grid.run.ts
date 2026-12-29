// One shard of a grid (run by run.mjs; not part of npm test). Env: GRID (a name of golden/grids.ts GRIDS), SHARD, SHARDS, OUT.
// Writes { digests: { answer key: digest }, ms: { answer key: milliseconds } } for the answers i with i % SHARDS === SHARD.
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import { planTrips } from "@/lib/kotiya/plan";
import { GRIDS } from "@/lib/kotiya/golden/grids";
import { answerKey, digest } from "@/lib/kotiya/golden/digest";

it("grid shard", async () => {
  const k = await loadKnowledge(await getDb());
  const name = process.env.GRID ?? "766";
  const make = GRIDS[name];
  if (!make) throw new Error(`no grid ${name}; grids: ${Object.keys(GRIDS).join(", ")}`);
  const shard = Number(process.env.SHARD ?? 0), shards = Number(process.env.SHARDS ?? 1);
  const digests: Record<string, unknown> = {}, ms: Record<string, number> = {};
  make(k).forEach((a, i) => {
    if (i % shards !== shard) return;
    const key = answerKey(a);
    const t = performance.now();
    try {
      const r = planTrips(a, k);
      ms[key] = Math.round(performance.now() - t);
      digests[key] = digest(a, r, k);
    } catch (e) {
      digests[key] = { status: `error: ${String(e)}` };
    }
  });
  writeFileSync(process.env.OUT!, JSON.stringify({ digests, ms }));
}, 3_600_000);
