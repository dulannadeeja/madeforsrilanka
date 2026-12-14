// The answer sweep (Dulan, 2026-12-13): runs src/sweep/all-answers.sweep.ts in parallel parts, joins their reports and fails on a broken rule.
//   node scripts/sweep.mjs                     the whole grid + 20,000 random answers (about 2 h on 4 cores)
//   node scripts/sweep.mjs --slice 2 --slices 4  one quarter of the grid (the weekly GitHub run takes the week number mod 4)
//   --workers N (default: CPU count), --sample N (default 20000), --out DIR (default sweep-report)
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const workers = Number(arg("workers", availableParallelism())), slices = Number(arg("slices", 1)), slice = Number(arg("slice", 0)) % slices;
const sample = Number(arg("sample", 20000)), out = arg("out", "sweep-report");
mkdirSync(out, { recursive: true });
const parts = workers * slices, t0 = Date.now();

const run = (w) => new Promise((ok, bad) => {
  const file = join(out, `part-${w}.json`);
  const env = { ...process.env, SWEEP_PART: String(slice * workers + w), SWEEP_PARTS: String(parts), SWEEP_SAMPLE: String(Math.ceil(sample / workers)), SWEEP_OUT: file };
  const p = spawn("npx", ["vitest", "run", "-c", "vitest.sweep.config.ts", "src/sweep/all-answers"], { env, stdio: ["ignore", "ignore", "inherit"] });
  p.on("exit", (code) => (code === 0 ? ok(JSON.parse(readFileSync(file, "utf8"))) : bad(new Error(`part ${w} stopped with code ${code}`))));
});
const reports = await Promise.all(Array.from({ length: workers }, (_, w) => run(w)));

const add = (to, from) => { for (const [k, v] of Object.entries(from)) to[k] = (to[k] ?? 0) + v; return to; };
const all = { answers: 0, priced: 0, fail: {}, tripCount: {}, notes: {}, offSeason: {}, nightsOff: {} };
for (const r of reports) {
  all.answers += r.answers; all.priced += r.priced;
  for (const k of ["tripCount", "notes", "offSeason", "nightsOff"]) add(all[k], r[k]);
  for (const [rule, f] of Object.entries(r.fail)) { const g = (all.fail[rule] ??= { n: 0, eg: [] }); g.n += f.n; g.eg.push(...f.eg.slice(0, 5 - g.eg.length)); }
}
const mins = Math.round((Date.now() - t0) / 60000), top = (o, n) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n);
const lines = [
  `# Answer sweep${slices > 1 ? `, quarter ${slice + 1} of ${slices}` : ""}`, "",
  `${all.answers.toLocaleString("en")} answers checked in ${mins} min (${workers} parts); ${all.priced.toLocaleString("en")} also priced on the trip page.`, "",
  "## Broken rules", "",
  ...(Object.keys(all.fail).length ? Object.entries(all.fail).flatMap(([rule, f]) => [`- **${rule}**: ${f.n.toLocaleString("en")} answers. Examples:`, ...f.eg.map((e) => `  - \`${e}\``)]) : ["None."]), "",
  "## Trips Kotiya chose", "", "| Trip | Answers |", "| --- | ---: |", ...top(all.tripCount, 99).map(([k, v]) => `| ${k} | ${v.toLocaleString("en")} |`), "",
  "## Nights lines", "", ...top(all.notes, 9).map(([k, v]) => `- ${k}: ${v.toLocaleString("en")}`), "",
  "## Not the asked nights (most often)", "", ...top(all.nightsOff, 20).map(([k, v]) => `- ${k}: ${v.toLocaleString("en")}`), "",
  "## Trips chosen outside their good months (most often)", "", ...(Object.keys(all.offSeason).length ? top(all.offSeason, 20).map(([k, v]) => `- ${k}: ${v.toLocaleString("en")}`) : ["None."]), "",
];
writeFileSync(join(out, "report.md"), lines.join("\n"));
writeFileSync(join(out, "report.json"), JSON.stringify(all, null, 1));
console.log(lines.slice(0, 8 + Object.values(all.fail).reduce((n, f) => n + 1 + f.eg.length, 0)).join("\n"));
process.exit(Object.keys(all.fail).length ? 1 : 0);
