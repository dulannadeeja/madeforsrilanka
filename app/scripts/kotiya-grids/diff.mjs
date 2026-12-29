// Compare two digest files of the same grid (from run.mjs) and print the changed answers, grouped by cause.
//   npm run grid:diff -- before.json after.json [--show 5]
// Each changed answer is put under its most serious cause, in this order:
//   checker failure  (an option the checker refuses, a result-rule finding or a planner error, where there was none)
//   must-do lost     (Best match keeps fewer must-dos, as itself or as a typed stand-in)
//   nights           (the result's nights or an option's nights)
//   status           (exact / provisional / alternatives / needs-assistance)
//   route            (the options' roles and stays)
//   days only        (the same stays; a thing or a slot moved)
//   lines only       (reasons, conflicts, records, names, evidence: what the trip says, not what it is)
// It also counts each cause over all answers ("any"), so one answer can show under several. Exit code 1 when any answer changed.
import { readFileSync } from "node:fs";

const [a, b] = process.argv.slice(2).filter((x) => !x.startsWith("--") && !/^\d+$/.test(x));
const i = process.argv.indexOf("--show");
const show = i > 0 ? Number(process.argv[i + 1]) : 5;
if (!a || !b) { console.error("usage: grid:diff -- before.json after.json [--show N]"); process.exit(2); }
const A = JSON.parse(readFileSync(a, "utf8")).digests, B = JSON.parse(readFileSync(b, "utf8")).digests;

const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const bad = (d) => !d.options || String(d.status).startsWith("error") || d.gate?.length > 0 || d.options.some((o) => o.checker.length > 0);
/** The must-dos Best match keeps: planned, or done as a stand-in that is planned. */
const kept = (key, d) => {
  const o = d.options?.[0];
  if (!o) return 0;
  const things = new Set(o.days.flatMap((x) => (x.split(": ")[1] ?? "").split(", ").filter(Boolean).map((t) => t.split("@")[0])));
  const subs = o.substitutions.map((s) => s.split(" ")[0].split(">"));
  return (JSON.parse(key).mustDo ?? []).filter((m) => things.has(m) || subs.some(([r, x]) => r === m && things.has(x))).length;
};
const nights = (d) => [d.nights, ...(d.options ?? []).map((o) => o.nights)];
const route = (d) => (d.options ?? []).map((o) => `${o.role} ${o.stays.join(" ")}`);
const days = (d) => (d.options ?? []).map((o) => o.days);
const CAUSES = [
  ["checker failure", (x, y) => bad(y) && !bad(x)],
  ["must-do lost", (x, y, k) => kept(k, y) < kept(k, x)],
  ["nights", (x, y) => !same(nights(x), nights(y))],
  ["status", (x, y) => x.status !== y.status],
  ["route", (x, y) => !same(route(x), route(y))],
  ["days only", (x, y) => !same(days(x), days(y))],
  ["lines only", (x, y) => !same(x, y)],
];
const first = Object.fromEntries(CAUSES.map(([c]) => [c, []])), any = Object.fromEntries(CAUSES.map(([c]) => [c, 0]));
const onlyA = Object.keys(A).filter((k) => !(k in B)), onlyB = Object.keys(B).filter((k) => !(k in A));
let changed = 0;
for (const k of Object.keys(B).filter((x) => x in A).sort()) {
  const x = A[k], y = B[k];
  if (same(x, y)) continue;
  changed++;
  const hit = CAUSES.filter(([, f]) => f(x, y, k)).map(([c]) => c);
  for (const c of hit) any[c]++;
  first[hit[0] ?? "lines only"].push(k);
}
/** The first fields that differ, as "path: before -> after". */
function fields(x, y, path = "", out = []) {
  if (out.length >= 4 || same(x, y)) return out;
  if (x && y && typeof x === "object" && typeof y === "object" && Array.isArray(x) === Array.isArray(y)) {
    for (const k of [...new Set([...Object.keys(x), ...Object.keys(y)])]) fields(x[k], y[k], `${path}${Array.isArray(x) ? `[${k}]` : `.${k}`}`, out);
    return out;
  }
  const cut = (v) => { const s = JSON.stringify(v) ?? "undefined"; return s.length > 140 ? `${s.slice(0, 140)}…` : s; };
  out.push(`${path || "."}: ${cut(x)} -> ${cut(y)}`);
  return out;
}
console.log(`${a} -> ${b}: ${Object.keys(B).length} answers, ${changed} changed${onlyA.length ? `, ${onlyA.length} only before` : ""}${onlyB.length ? `, ${onlyB.length} only after` : ""}`);
for (const [c] of CAUSES) {
  if (!first[c].length && !any[c]) continue;
  console.log(`\n${c}: ${first[c].length} (any: ${any[c]})`);
  for (const k of first[c].slice(0, show)) {
    console.log(`  ${k}`);
    for (const f of fields(A[k], B[k])) console.log(`    ${f}`);
  }
}
process.exit(changed || onlyA.length || onlyB.length ? 1 : 0);
