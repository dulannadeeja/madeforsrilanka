// Run one or more answer grids of Kotiya 2.0 and write one canonical digest file per grid (Phase A, 2026-12-29).
//   npm run grid:run -- --grid 766 --out out/766.json [--workers 2]
//   npm run grid:run -- --grid all --out-dir out/            every grid of src/lib/kotiya/golden/grids.ts
// The file is { grid, answers, digests } with every key sorted: the same code and data give the same bytes. Times are printed
// (and written next to it as <out>.ms.json), never put in the digest. Run from app/ (or a `git archive` copy of app/).
import { spawn } from "node:child_process";
import { availableParallelism, tmpdir } from "node:os";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const ALL = ["766", "must", "sweep", "bd", "bd2", "chips", "pairs"];
const app = join(dirname(fileURLToPath(import.meta.url)), "../..");
const workers = Number(arg("workers", Math.max(1, Math.min(4, availableParallelism() - 1))));
const gridArg = arg("grid", "766");
const grids = gridArg === "all" ? ALL : gridArg.split(",");
const outDir = arg("out-dir", null), outOne = arg("out", null);
if (grids.length > 1 && !outDir) throw new Error("several grids need --out-dir");
// checked before the run, not after it
if (!outDir && !outOne) throw new Error("give --out <file> (one grid) or --out-dir <folder>");

const sortKeys = (x) => Array.isArray(x) ? x.map(sortKeys) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])])) : x;
const tmp = mkdtempSync(join(tmpdir(), "kotiya-grid-"));

const shard = (grid, s) => new Promise((ok, bad) => {
  const file = join(tmp, `${grid}-${s}.json`);
  // never a real database: without DATABASE_URL the planner reads the in-memory sample database (src/lib/data/db.ts)
  const env = { ...process.env, GRID: grid, SHARD: String(s), SHARDS: String(workers), OUT: file };
  delete env.DATABASE_URL;
  const p = spawn("npx", ["vitest", "run", "-c", "scripts/kotiya-grids/vitest.config.mts"], { cwd: app, env, stdio: ["ignore", "ignore", "inherit"] });
  p.on("exit", (code) => (code === 0 ? ok(JSON.parse(readFileSync(file, "utf8"))) : bad(new Error(`${grid} shard ${s} stopped with code ${code}`))));
});

for (const grid of grids) {
  const t0 = Date.now();
  const parts = await Promise.all(Array.from({ length: workers }, (_, s) => shard(grid, s)));
  const digests = Object.assign({}, ...parts.map((p) => p.digests)), ms = Object.assign({}, ...parts.map((p) => p.ms));
  const out = outOne ?? join(outDir, `${grid}.json`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(sortKeys({ grid, answers: Object.keys(digests).length, digests }), null, 1) + "\n");
  writeFileSync(out.replace(/\.json$/, "") + ".ms.json", JSON.stringify(sortKeys(ms), null, 1) + "\n");
  const t = Object.values(ms).sort((a, b) => a - b);
  const slow = Object.entries(ms).sort((a, b) => b[1] - a[1])[0];
  console.log(`${grid}: ${Object.keys(digests).length} answers in ${Math.round((Date.now() - t0) / 1000)} s (${workers} workers); median ${t[t.length >> 1]} ms, slowest ${slow?.[1]} ms: ${slow?.[0]}`);
  console.log(`  -> ${out}`);
}
rmSync(tmp, { recursive: true, force: true });
