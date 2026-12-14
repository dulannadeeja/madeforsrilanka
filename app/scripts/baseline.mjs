// Kotiya's answers, saved and compared (the rules clean-up, Dulan 2026-12-14). Runs src/sweep/baseline.sweep.ts in parallel parts.
//   node scripts/baseline.mjs write DIR      save the trip and nights of every grid answer (6,246,240) to DIR
//   node scripts/baseline.mjs compare DIR    run again and list every changed answer against DIR, in groups (DIR/compare.md)
//   --workers N (default: CPU count)
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const [mode, dir] = process.argv.slice(2);
if (!["write", "compare"].includes(mode) || !dir) { console.error("use: node scripts/baseline.mjs write|compare DIR"); process.exit(2); }
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const workers = Number(arg("workers", availableParallelism())), out = mode === "write" ? dir : join(dir, "now"), t0 = Date.now();
mkdirSync(out, { recursive: true });
const file = (d, w) => join(d, `part-${w}.txt.gz`);
const run = (w) => new Promise((ok, bad) => {
  const env = { ...process.env, SWEEP_PART: String(w), SWEEP_PARTS: String(workers), SWEEP_OUT: file(out, w) };
  const p = spawn("npx", ["vitest", "run", "-c", "vitest.sweep.config.ts", "src/sweep/baseline"], { env, stdio: ["ignore", "ignore", "inherit"] });
  p.on("exit", (code) => (code === 0 ? ok() : bad(new Error(`part ${w} stopped with code ${code}`))));
});
await Promise.all(Array.from({ length: workers }, (_, w) => run(w)));
const mins = Math.round((Date.now() - t0) / 60000);
if (mode === "write") { writeFileSync(join(dir, "meta.json"), JSON.stringify({ workers, at: new Date().toISOString() })); console.log(`saved in ${mins} min`); process.exit(0); }

const read = (d, w) => gunzipSync(readFileSync(file(d, w))).toString().split("\n");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const groups = new Map(), nightsOnly = new Map();
let total = 0, trip = 0, nights = 0, plan = 0;
for (let w = 0; w < workers; w++) {
  const A = read(dir, w), B = read(out, w);
  if (A.length !== B.length) throw new Error(`part ${w}: ${A.length} answers saved, ${B.length} now (run compare with the same --workers)`);
  for (let i = 0; i < A.length; i++) {
    total++;
    if (A[i] === B[i]) continue;
    const [ask, was] = A[i].split(" => "), now = B[i].split(" => ")[1], [feel, who, mon] = ask.split("|");
    const [t1, n1] = was.split("|"), [t2, n2] = now.split("|"), first = feel.split("+")[0] || "no tile", m = mon === "none" ? "no month" : MON[+mon];
    if (t1 !== t2) { trip++; const k = `${first} first · ${who} · ${m}: ${t1} → ${t2}`; const g = groups.get(k) ?? { n: 0, eg: ask }; g.n++; groups.set(k, g); }
    else if (n1 !== n2) { nights++; const k = `${t1}: ${n1} → ${n2} nights`; nightsOnly.set(k, (nightsOnly.get(k) ?? 0) + 1); }
    else plan++;
  }
}
const top = [...groups.entries()].sort((a, b) => b[1].n - a[1].n), topN = [...nightsOnly.entries()].sort((a, b) => b[1] - a[1]);
const md = [`# Kotiya answers compared with the saved baseline`, "", `${total.toLocaleString("en")} answers in ${mins} min.`, "",
  `- another trip: ${trip.toLocaleString("en")}`, `- the same trip, other nights: ${nights.toLocaleString("en")}`, `- the same trip and nights, nights placed elsewhere: ${plan.toLocaleString("en")}`, "",
  "## Another trip, by group (first tile · group · month: was → now)", "", "| Group | Answers | Example |", "| --- | ---: | --- |",
  ...top.slice(0, 300).map(([k, g]) => `| ${k} | ${g.n.toLocaleString("en")} | ${g.eg} |`), top.length > 300 ? `\n…and ${top.length - 300} more groups.` : "", "",
  "## The same trip, other nights", "", ...topN.slice(0, 50).map(([k, v]) => `- ${k}: ${v.toLocaleString("en")}`)].join("\n");
writeFileSync(join(dir, "compare.md"), md);
console.log(`${trip + nights + plan} of ${total} answers changed (${trip} another trip, ${nights} other nights, ${plan} nights placed elsewhere); report: ${join(dir, "compare.md")}`);
