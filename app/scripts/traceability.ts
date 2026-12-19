// Writes research/kotiya-2/traceability.md: research rule id (H01-H18, C01-C09, S01-S06, research §17) -> our rule id -> test
// title (plan 2026-12-17 phase 3 task 10, step 2c). Our rules come from the registry (each has `ref`); tests are the Kotiya 2.0
// test titles that start with a rule id ("dayLimit: ..."). Run: npm run traceability (in app/). The output has no date, so it
// changes only when the rules or the tests change.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { REGISTRY, RULES_VERSION } from "../src/lib/kotiya/rules/registry";

const ROOT = join(__dirname, "..");
const KOTIYA = join(ROOT, "src/lib/kotiya");
const OUT = join(ROOT, "../research/kotiya-2/traceability.md");

// research/kotiya-2/master-discussion-2026-12-18.md §17, in short words
const RESEARCH: [string, string][] = [
  ["H01", "Nights = asked nights (3-35); stays add up"], ["H02", "Each night has a real base"], ["H03", "Every move is possible"],
  ["H04", "At most 360 minutes of driving a day"], ["H05", "At most 600 minutes a day"], ["H06", "Events do not overlap"],
  ["H07", "Closed or unsafe things left out"], ["H08", "Age and ability limits met"], ["H09", "Rooms, seats and luggage fit the group"],
  ["H10", "Accessibility needs met"], ["H11", "Excluded places absent; asked places present"], ["H12", "Must-dos included"],
  ["H13", "Strict budget kept"], ["H14", "Flight times and airport days fit"], ["H15", "Time slots and opening hours fit"],
  ["H16", "Booked transport works"], ["H17", "Nothing unchecked shown as confirmed"], ["H18", "Payment and booking integrity"],
  ["C01", "Minimum stay at a place"], ["C02", "Maximum stay at a place"], ["C03", "One-night stops only when needed"],
  ["C04", "One base per cluster"], ["C05", "Backtracking only when needed"], ["C06", "Hotel swaps stay in the area"],
  ["C07", "Transfer-only transport only when approved"], ["C08", "Repeats only on purpose"], ["C09", "Margin exceptions need approval"],
  ["S01", "Preferred driving by pace (180 / 240 / 300)"], ["S02", "Interest match"], ["S03", "Season fit"],
  ["S04", "Efficient route"], ["S05", "Free time, night value, variety"], ["S06", "Iconic things, quality, value"],
];
// Rooms, budget, flights and payments come with prices and booking (plan 2026-12-17, step 2c)
const LATER: Record<string, string> = {
  H09: "Phase 4/5 (rooms and seats)", H13: "Phase 4/5 (budget)", H14: "Phase 4/5 (flight times); light airport days now",
  H16: "Phase 4/5 (booked transport)", H17: "Phase 4/5 (availability); only checked things planned now", H18: "Phase 4/5 (payments)",
};
// What covers a research id that has no registry rule (read from the code, plan 2026-12-17 phase 3)
const NOTE: Record<string, string> = {
  H06: "no registry rule; the scheduler gives each thing its own slot and the day limit counts them one after another",
  H15: "no registry rule; the scheduler uses each thing's time slot; opening hours are not in the data yet",
  C04: "no registry rule; routing takes one base per region stage, a second only for a second cluster or the nights (Q2)",
  C06: "Phase 4/5 (hotels)", C07: "Phase 4 (transfer-only stays come with their price; decisions.md 2026-12-17 point 6)",
  C09: "Phase 4/5 (margins)",
};

type Rule = { id: string; kind: string; ref: string };
const rules: Rule[] = [
  ...REGISTRY.hard.map((r) => ({ id: r.id, kind: r.kind, ref: r.ref })),
  ...Object.values(REGISTRY.soft).map((r) => ({ id: r.id, kind: "soft", ref: r.ref })),
];
const refsOf = (r: Rule) => r.ref.split(/\s*,\s*/).filter((x) => /^[HCS]\d\d$/.test(x));

/** Every Kotiya 2.0 test title (it / describe), with its file. */
function titles(dir: string): { file: string; title: string }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" ? [] : titles(p);
    if (!e.name.endsWith(".test.ts")) return [];
    const src = readFileSync(p, "utf8");
    return [...src.matchAll(/\b(?:it|describe|test)\(\s*(["'`])((?:(?!\1).)*)\1/g)].map((m) => ({ file: relative(KOTIYA, p), title: m[2] }));
  });
}
const all = titles(KOTIYA).sort((a, b) => (a.file + a.title < b.file + b.title ? -1 : 1));
const testsOf = (id: string) => all.filter((t) => t.title.startsWith(`${id}:`) || t.title.startsWith(`${id} `));
const cell = (s: string) => s.replace(/\|/g, "\\|");

const lines: string[] = [
  "# Kotiya 2.0 traceability: research rules → our rules → tests",
  "",
  `Made by \`app/scripts/traceability.ts\` (\`npm run traceability\` in \`app/\`); do not edit by hand. Rules version ${RULES_VERSION}.`,
  "Research ids: `research/kotiya-2/master-discussion-2026-12-18.md` §17. Our rules: `app/src/lib/kotiya/rules/registry.ts`.",
  "Tests: Kotiya 2.0 test titles that start with the rule id (file under `app/src/lib/kotiya/`).",
  "",
  "| Research id | What it asks | Our rule (kind) | Tests | Note |",
  "| --- | --- | --- | --- | --- |",
];
for (const [rid, says] of RESEARCH) {
  const ours = rules.filter((r) => refsOf(r).includes(rid));
  const ruleCell = ours.map((r) => `\`${r.id}\` (${r.kind})`).join("<br>") || "—";
  const tests = ours.flatMap((r) => testsOf(r.id).map((t) => `${t.file}: ${cell(t.title)}`));
  const note = LATER[rid] ?? NOTE[rid] ?? (ours.length ? (tests.length ? "" : "no test named after the rule yet") : "no rule yet");
  lines.push(`| ${rid} | ${says} | ${ruleCell} | ${tests.join("<br>") || "—"} | ${note} |`);
}
const loose = rules.filter((r) => !refsOf(r).length);
lines.push("", "## Our rules with no research id", "", "| Our rule (kind) | Tests |", "| --- | --- |");
for (const r of loose) lines.push(`| \`${r.id}\` (${r.kind}) | ${testsOf(r.id).map((t) => `${t.file}: ${cell(t.title)}`).join("<br>") || "—"} |`);
lines.push("");
writeFileSync(OUT, lines.join("\n"));
console.log(`traceability: ${RESEARCH.length} research ids, ${rules.length} rules, ${all.length} test titles -> ${relative(process.cwd(), OUT)}`);
