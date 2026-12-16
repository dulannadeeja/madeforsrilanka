// The full Kotiya test, Steps 1 and 2 (research/kotiya-testing/full-test-plan-2026-12-15.md; Dulan, 2026-12-15). Scripts only, no AI.
//   node scripts/kotiya-full.mjs run [A C HP B B2 TP home sample act]   run the parts (4 side by side, each under about 3 minutes), then the reports
//   node scripts/kotiya-full.mjs report                              the reports again from the saved answers
//   --out DIR (default ../research/kotiya-testing/full-2026-12-16), --workers N (default 4)
// Answers go to DIR/answers/ (gzip, one file per part); reports to DIR: groups.md, flags.md, coverage.md, step1-summary.md and the lists they link.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("out", "../research/kotiya-testing/full-2026-12-16"), ANS = join(OUT, "answers"), workers = Number(arg("workers", 4));
const mode = process.argv[2] ?? "report";
/** Parts per layer: each part runs well under 3 minutes on this machine (timed 2026-12-16). */
const PARTS = { A: 16, C: 32, HP: 1, B: 1, B2: 2, TP: 1 };
mkdirSync(ANS, { recursive: true });

const vitest = (file, env) => new Promise((ok, bad) => {
  const t0 = Date.now(), p = spawn("npx", ["vitest", "run", "-c", "vitest.sweep.config.ts", file], { env: { ...process.env, VITE_CONFIG_NATIVE_IGNORE_WARNING: "true", ...env }, stdio: ["ignore", "ignore", "inherit"] });
  p.on("exit", (code) => (code === 0 ? ok(Date.now() - t0) : bad(new Error(`${file} ${JSON.stringify(env)} stopped with code ${code}`))));
});

if (mode === "run") {
  const want = process.argv.slice(3).filter((x) => !x.startsWith("--") && !/^\d+$/.test(x) && x !== arg("out", "\0"));
  const layers = want.length ? want : ["home", "sample", "act", "TP", "HP", "B", "B2", "A", "C"];
  const jobs = [];
  for (const L of layers) {
    if (L === "home") jobs.push({ name: "1a-home", run: async () => { const ms = await vitest("src/sweep/home.sweep.ts", { HOME_OUT: join(OUT, "home") }); renameSync(join(OUT, "home", "answers.txt.gz"), join(ANS, "1a-home.txt.gz")); return ms; } });
    else if (L === "act") jobs.push({ name: "1d-activities", run: () => vitest("src/sweep/activities", { ACT_OUT: OUT }) });
    else if (L === "sample") jobs.push({ name: "1c-sample", run: () => vitest("src/sweep/baseline", { SWEEP_PART: "7", SWEEP_PARTS: "200", SWEEP_OUT: join(ANS, "1c-sample-part7of200.txt.gz") }) });
    else for (let i = 0; i < PARTS[L]; i++) jobs.push({ name: `${L}-part-${String(i).padStart(2, "0")}`, run: () => vitest("src/sweep/kotiya-full", { LAYER: L, SWEEP_PART: String(i), SWEEP_PARTS: String(PARTS[L]), FULL_OUT: ANS }) });
  }
  const timesFile = join(ANS, "run-times.json"), times = existsSync(timesFile) ? JSON.parse(readFileSync(timesFile, "utf8")) : {};
  let next = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < jobs.length) {
      const j = jobs[next++], ms = await j.run();
      times[j.name] = { ms, at: new Date().toISOString(), sideBySide: workers };
      console.log(`${j.name}: ${(ms / 1000).toFixed(0)} s`);
    }
  }));
  writeFileSync(timesFile, JSON.stringify(times, null, 1));
  console.log(`all ${jobs.length} parts in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}

// ---------- reports (from the saved answers only) ----------
const read = (f) => gunzipSync(readFileSync(join(ANS, f))).toString().split("\n").filter((l) => l && !l.startsWith("#"));
const partsOf = (L) => readdirSync(ANS).filter((f) => f.startsWith(`${L}-part-`) && f.endsWith(".txt.gz")).sort();
const statsOf = (L) => readdirSync(ANS).filter((f) => f.startsWith(`${L}-part-`) && f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(ANS, f), "utf8")));
const lines = (L) => partsOf(L).flatMap(read);
const CAT = JSON.parse(readFileSync(join(ANS, "catalog.json"), "utf8")), TRIPS = CAT.trips, GROUPS = CAT.groups;
const name = (s) => TRIPS[s]?.name ?? s;
const MONTHS = ["none", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FEEL = { wild: "Wildlife", beach: "Beach", hist: "History", tea: "Tea hills", adv: "Adventure", loc: "Local life", ayur: "Ayurveda" };
const fmt = (n) => n.toLocaleString("en");
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(a && a < b / 1000 ? 2 : 1)}%` : "-");
const inc = (o, k, by = 1) => { o[k] = (o[k] ?? 0) + by; return o; };
const top = (o, n = 99) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
const write = (f, md) => { writeFileSync(join(OUT, f), md.join("\n") + "\n"); console.log(`wrote ${join(OUT, f)}`); };
/** 5 examples spread over the group types (the first answer of 5 different group types, then any). */
const spread = (eg) => { const by = new Map(); for (const e of eg) { const g = e.split("|")[0]; if (!by.has(g)) by.set(g, e); } const out = [...by.values()].slice(0, 5); for (const e of eg) if (out.length < 5 && !out.includes(e)) out.push(e); return out; };

const FLAG_TEXT = {
  notListed: "The trip is not listed for the group (trips.who_for; honeymooners count as couples)",
  familyTrip: "A family-named trip for a group that is not a family",
  okMonth: "The month is only \"OK\" for the trip, while a trip with the first tile as main feeling, listed for the group and \"great\" that month exists",
  mainNotTile: "The trip's main feeling is not one of the guest's tiles",
  stretched: "The nights are stretched a lot (more than 1.5 × the trip's own nights)",
  cut: "The nights are cut a lot (under 0.7 × the trip's own nights)",
  manyOneNight: "Slow travellers or young families (a child under 12): more than half the stops are 1 night (the planner's own `tooFast` line)",
  hardDay: "Slow travellers or young families: a Hard day is still in the plan",
  longDay: "A long day (over 10 h, or over 6 h of driving) that is not an airport day, on the trip page's plan from Kotiya's link",
  homeDiff: "Home and the planner disagree: same group, tiles and month; the planner at the home Best fit's own nights gives another trip",
  rare: "A trip is almost never shown (under 1% of a group type's Layer A answers, while it is listed for that group)",
  often: "A trip is shown far too often (over 30% of a group type's Layer A answers)",
};
const FLAGS = Object.keys(FLAG_TEXT);

// Layer A
const A = lines("A").map((l) => { const [ask, r] = l.split(" => "), [gt, tiles, mon, len] = ask.split("|"), f = (r ?? "").split("|");
  return { l, gt, tiles, first: tiles.split("+")[0], mon, len: +len, trip: f[0], route: f[1], nights: +f[2], own: +f[3], note: f[4], stops: +f[5], ones: +f[6], hard: +f[7], long: +f[8], maxH: +f[9], price: +f[10], flags: f[11] ? f[11].split(",") : [], crash: r === "CRASH" }; });
const flagKind = (x) => x.split(":")[0];
const gstat = {}, mstat = {}, byFlag = {}, byGroupTrip = {}, byGroupMonthTrip = {}, groups = {}, notes = {};
for (const x of A) {
  const g = (gstat[x.gt] ??= { n: 0, clean: 0 }), m = (mstat[x.mon] ??= { n: 0, clean: 0 });
  g.n++; m.n++; if (!x.flags.length) { g.clean++; m.clean++; }
  for (const f of x.flags) { const b = (byFlag[flagKind(f)] ??= { n: 0, eg: [], by: {} }); b.n++; inc(b.by, x.gt); if (b.eg.length < 400) b.eg.push(x.l); }
  inc((byGroupTrip[x.gt] ??= {}), x.trip);
  inc((byGroupMonthTrip[`${x.gt}|${x.mon}`] ??= {}), x.trip);
  inc((groups[`${x.first}|${x.gt}|${x.mon}`] ??= {}), x.trip);
  inc(notes, x.note);
}
// rare and often, per group type
const rareOften = [];
for (const [gt, trips] of Object.entries(byGroupTrip)) {
  const n = gstat[gt].n, who = GROUPS.find((g) => g.id === gt).answers.who, W = { couple: "couples", honeymoon: "couples", family: "families", friends: "friends", slow: "slow", solo: "solo" }[who];
  for (const [s, t] of Object.entries(TRIPS)) {
    const k = trips[s] ?? 0;
    if (t.whoFor.includes(W) && k < 0.01 * n) rareOften.push({ kind: "rare", gt, trip: s, n: k, of: n });
    if (k > 0.3 * n) rareOften.push({ kind: "often", gt, trip: s, n: k, of: n });
  }
}
// Home vs planner
const HP = lines("HP").map((l) => { const [ask, r] = l.split(" => "), [home, plan, same] = r.split(" | "); return { l, ask, home, plan, same }; });
const hpDiff = HP.filter((x) => x.same === "diff");
// Layer C
const C = lines("C"), cDiff = C.filter((l) => { const r = l.split(" => ")[1].split(" | "); return (r[1] !== "-" && r[1] !== "=") || r[2] !== "="; });
const cSize = C.filter((l) => { const r = l.split(" => ")[1].split(" | "); return r[1] !== "-" && r[1] !== "="; }), cLevel = C.filter((l) => l.split(" => ")[1].split(" | ")[2] !== "=");
// Layer B, B2, TP
const B = lines("B"), Bs = statsOf("B")[0] ?? {}, B2 = lines("B2"), TP = lines("TP");
const flagsOfLine = (l, i) => (l.split(" => ")[1]?.split("|")[i] ?? "").split(",").filter(Boolean).map(flagKind);
const bFlags = {}, b2Flags = {};
for (const l of B) for (const f of flagsOfLine(l, 11)) (bFlags[f] ??= []).push(l);
const b2 = B2.map((l) => { const [ask, r] = l.split(" => "), f = r.split("|"); return { l, ask, status: f[0], trip: f[1], note: f[4], keep: f[5], long: +f[6], price: +f[8], page: +f[9], flags: (f[10] ?? "").split(",").filter(Boolean).map(flagKind) }; });
for (const x of b2) for (const f of x.flags) (b2Flags[f] ??= []).push(x.l);

// ---- flags.md
{
  const md = ["# Flags, Step 2 (full Kotiya test, 2026-12-16)", "", "A flag is a question, not a fault. Made by `app/scripts/kotiya-full.mjs` from the saved answers; no AI.", "",
    "Counts are answers with the flag. Layer A: every group type × tiles × month × 3–35 nights. B: the pairwise set. B2: every thing ticked alone (ticked answers only). Home vs planner: one answer per group type × tiles × month.", "",
    "| Flag | What it asks | Layer A | B | B2 |", "| --- | --- | ---: | ---: | ---: |",
    ...FLAGS.map((f) => `| \`${f}\` | ${FLAG_TEXT[f]} | ${f === "homeDiff" ? `${fmt(hpDiff.length)} of ${fmt(HP.length)} (home vs planner)` : f === "rare" || f === "often" ? `${rareOften.filter((x) => x.kind === f).length} trip × group type pairs` : fmt(byFlag[f]?.n ?? 0)} | ${fmt(bFlags[f]?.length ?? 0)} | ${fmt(b2Flags[f]?.length ?? 0)} |`), ""];
  for (const f of FLAGS) {
    md.push(`## \`${f}\``, "", FLAG_TEXT[f] + ".", "");
    if (f === "homeDiff") {
      md.push(`${fmt(hpDiff.length)} of ${fmt(HP.length)} answers. Full list: \`home-vs-planner.md\`.`, "", "Examples (`group type|tiles|month => home Best fit@its nights | planner: trip,nights`):", "", ...spread(hpDiff.map((x) => x.l)).map((e) => `- \`${e}\``), "");
      continue;
    }
    if (f === "rare" || f === "often") {
      const L = rareOften.filter((x) => x.kind === f);
      md.push(`${L.length} trip × group type pairs. Count = Layer A answers of that group type with the trip, of all its answers.`, "", "| Group type | Trip | Answers | Share |", "| --- | --- | ---: | ---: |",
        ...L.sort((a, b) => a.gt.localeCompare(b.gt) || a.n - b.n).map((x) => `| ${x.gt} | ${name(x.trip)} (\`${x.trip}\`) | ${fmt(x.n)} | ${pct(x.n, x.of)} |`), "");
      continue;
    }
    const b = byFlag[f];
    md.push(`Layer A: ${fmt(b?.n ?? 0)} answers. By group type: ${b ? top(b.by).map(([g, k]) => `${g} ${fmt(k)}`).join(", ") : "-"}.`, "");
    if (b) md.push("Layer A examples (`group type|tiles|month|nights => trip|route|nights|own|note|stops|1-night|hard|long|longest h|price|flags`):", "", ...spread(b.eg).map((e) => `- \`${e}\``), "");
    if (bFlags[f]) md.push(`Layer B (${fmt(bFlags[f].length)}):`, "", ...spread(bFlags[f].map((l) => l.replace(/^\d+\|/, ""))).map((e) => `- \`${e}\``), "");
    if (b2Flags[f]) md.push(`Layer B2 (${fmt(b2Flags[f].length)}):`, "", ...b2Flags[f].slice(0, 5).map((e) => `- \`${e}\``), "");
  }
  write("flags.md", md);
}

// ---- groups.md
{
  const md = ["# Planner answers by first tile × group type × month (Layer A)", "",
    `Each row: the Layer A answers that start with this tile (alone or with any second tile), for this group type and month, at every length from 3 to 35 nights (${fmt(A.length)} answers). The trips Kotiya gives, with counts.`, "",
    "| First tile | Group type | Month | Answers | Trips (count) |", "| --- | --- | --- | ---: | --- |"];
  for (const f of Object.keys(FEEL)) for (const g of GROUPS) for (const m of MONTHS) {
    const o = groups[`${f}|${g.id}|${m}`]; if (!o) continue;
    md.push(`| ${FEEL[f]} | ${g.id} | ${m} | ${sum(o)} | ${top(o).map(([s, k]) => `${name(s)} ${k}`).join(", ")} |`);
  }
  write("groups.md", md);
}
function sum(o) { return Object.values(o).reduce((a, b) => a + b, 0); }

// ---- coverage.md
{
  const all = {}; for (const x of A) inc(all, x.trip);
  const md = ["# Coverage: which trips each group type gets, by month (Layer A)", "",
    `${fmt(A.length)} answers: 23 group types × 49 tile choices × 13 months × 33 lengths. Each cell is out of ${49 * 33} answers.`, "",
    "## Trips in all Layer A answers", "", "| Trip | Own nights | Listed for | Answers | Share |", "| --- | ---: | --- | ---: | ---: |",
    ...Object.keys(TRIPS).map((s) => [s, all[s] ?? 0]).sort((a, b) => b[1] - a[1]).map(([s, k]) => `| ${name(s)} (\`${s}\`) | ${TRIPS[s].nights} | ${TRIPS[s].whoFor.join(", ")} | ${fmt(k)} | ${pct(k, A.length)} |`), "",
    "## Trips never or almost never shown (under 1% of a group type's answers, while listed for it)", "", "| Group type | Trips (answers) |", "| --- | --- |",
    ...GROUPS.map((g) => `| ${g.id} | ${rareOften.filter((x) => x.kind === "rare" && x.gt === g.id).map((x) => `${name(x.trip)} ${x.n}`).join(", ") || "none"} |`), "",
    "## Each group type × month", ""];
  for (const g of GROUPS) {
    md.push(`### ${g.id} (${g.label})`, "", "| Month | Trips (answers) |", "| --- | --- |");
    for (const m of MONTHS) { const o = byGroupMonthTrip[`${g.id}|${m}`] ?? {}; md.push(`| ${m} | ${top(o).map(([s, k]) => `${name(s)} ${k}`).join(", ")} |`); }
    const never = Object.keys(TRIPS).filter((s) => !byGroupTrip[g.id]?.[s]);
    md.push("", `Never shown to ${g.id}: ${never.map(name).join(", ") || "none"}.`, "");
  }
  write("coverage.md", md);
}

// ---- home-vs-planner.md and layer-c.md
{
  const grp = {}; for (const x of hpDiff) { const [gt, tiles, mon] = x.ask.split("|"), k = `${gt} · ${tiles.split("+")[0]} first · ${mon}: home ${x.home} → planner ${x.plan.split(",")[0]}`; (grp[k] ??= []).push(x.l); }
  const byG = {}; for (const x of hpDiff) inc(byG, x.ask.split("|")[0]);
  write("home-vs-planner.md", ["# Home vs the planner (every difference)", "",
    `Same group, tiles and month; the planner is asked for the home Best fit's own nights. ${fmt(hpDiff.length)} of ${fmt(HP.length)} answers differ.`,
    "Home has no group sizes or children's ages: home's group is the group type's (families → families, friends of any size → friends).", "",
    "| Group type | Differences |", "| --- | ---: |", ...top(byG).map(([g, k]) => `| ${g} | ${k} |`), "",
    "## Every difference", "", "`group type|tiles|month => home Best fit@its nights | planner: trip,nights | diff`", "", ...hpDiff.map((x) => `- \`${x.l}\``)]);
  const cg = {}; for (const l of cDiff) { const [ask, r] = l.split(" => "), [gt] = ask.split("|"), p = r.split(" | "); inc(cg, `${gt}: ${p[1] !== "-" && p[1] !== "=" ? "size" : ""}${p[2] !== "=" ? " level" : ""}`); }
  write("layer-c.md", ["# Layer C: group size and hotel level must not change the trip (every case that does)", "",
    "Rule (Dulan, 2026-12-15): group size and hotel level never change the trip, only the price. Each Layer A answer was run again at one other group size (where the planner has one) and at one other hotel level (Simple for even nights, Luxury for odd; Layer A is Boutique). Trip and nights are compared.", "",
    `- answers: ${fmt(C.length)}`, `- other size gives another trip or nights: ${fmt(cSize.length)}`, `- other level gives another trip or nights: ${fmt(cLevel.length)}`, "",
    "| Group type: what changed it | Answers |", "| --- | ---: |", ...top(cg).map(([k, v]) => `| ${k} | ${fmt(v)} |`), "",
    "## Every case", "", "`group type|tiles|month|nights|other size|other level => base trip,nights | other size | other level` (`=` same, `-` no other size)", "", ...cDiff.map((l) => `- \`${l}\``)]);
}

// ---- trip-pages.md (1d)
{
  const rows = TP.map((l) => { const [ask, r] = l.split(" => "), [trip, route, mon, runs] = ask.split("|"), f = r.split("|"); return { trip, route, mon, runs, days: +f[0], long: +f[1], price: +f[2], inc: f[3], add: f[4], detail: f[5] }; });
  const by = {}; for (const r of rows) (by[`${r.trip}|${r.route}`] ??= []).push(r);
  const md = ["# Trip pages: every trip × route × month (1d)", "", `${rows.length} pages (2 adults, Boutique, the month's \`mon=\` and Yala swap as Kotiya's link sets them). Long day: over 10 h, or over 6 h driving, not an airport day.`, "",
    `- long days: ${rows.filter((r) => r.long).length} pages`, `- price not above 0: ${rows.filter((r) => !(r.price > 0)).length} pages`,
    `- an included thing closed in the month: ${rows.filter((r) => r.inc !== "-").length} pages`, `- an add-on out of season in the month: ${rows.filter((r) => r.add !== "-").length} pages`, "",
    "| Trip | Route (months it runs in the planner) | Long days (months) | Price (USD, Jan) | Included things closed (months) | Add-ons out of season (months) |", "| --- | --- | --- | ---: | --- | --- |"];
  for (const [k, rs] of Object.entries(by)) {
    const [trip, route] = k.split("|"), runs = rs.filter((r) => r.runs.startsWith("yes")).map((r) => r.mon);
    const per = (key) => { const o = {}; for (const r of rs) if (r[key] !== "-") for (const id of r[key].split("+")) (o[id] ??= []).push(r.mon); return Object.entries(o).map(([id, ms]) => `${id} (${ms.join(" ")})`).join("; ") || "-"; };
    md.push(`| ${name(trip)} | ${route} (${runs.length === 12 ? "all" : runs.join(" ")}) | ${rs.filter((r) => r.long).map((r) => `${r.mon}: ${r.detail}`).join("; ") || "-"} | ${rs[0].price} | ${per("inc")} | ${per("add")} |`);
  }
  write("trip-pages.md", md);
}

// ---- step1-summary.md
{
  const times = existsSync(join(ANS, "run-times.json")) ? JSON.parse(readFileSync(join(ANS, "run-times.json"), "utf8")) : {};
  const st = Object.fromEntries(["A", "C", "HP", "B", "B2", "TP"].map((L) => [L, statsOf(L)]));
  const failsOf = (L) => { const o = {}; for (const s of st[L]) for (const [k, v] of Object.entries(s.fails ?? {})) { o[k] ??= { n: 0, eg: [] }; o[k].n += v.n; o[k].eg.push(...v.eg); } return o; };
  const home = existsSync(join(ANS, "1a-home.txt.gz")) ? read("1a-home.txt.gz").length : 0, sample = existsSync(join(ANS, "1c-sample-part7of200.txt.gz")) ? read("1c-sample-part7of200.txt.gz").length : 0;
  const b2s = {}; for (const x of b2) inc(b2s, x.status);
  const ticked = b2.filter((x) => x.status === "ticked");
  const sizes = Object.fromEntries(readdirSync(ANS).filter((f) => f.endsWith(".gz")).map((f) => [f, readFileSync(join(ANS, f)).length]));
  const layerSize = (p) => Object.entries(sizes).filter(([f]) => f.startsWith(p)).reduce((a, [, b]) => a + b, 0);
  const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;
  const pw = Bs.pairwise ?? {};
  const md = ["# Step 1 summary: the full Kotiya test (2026-12-16)", "",
    "Plan: `../full-test-plan-2026-12-15.md` (Dulan's answers of 2026-12-15). Scripts only, no AI: `app/src/sweep/kotiya-full.sweep.ts` (layers), `app/src/sweep/full-lib.ts`, `app/scripts/kotiya-full.mjs` (runs the parts, writes these reports), `app/src/sweep/kotiya-groups.sweep.ts` (the Layer D runner). Kotiya is frozen: no engine file was changed.", "",
    "## What was run", "", "| Part | What | Answers | Saved (gzip) |", "| --- | --- | ---: | ---: |",
    `| 1a Home | every home answer (\`home.sweep.ts\`; reports in \`home/\`) | ${fmt(home)} | ${mb(layerSize("1a-"))} |`,
    `| 1c Planner sample | the existing grid sample, part 7 of 200 (\`baseline.sweep.ts\`) | ${fmt(sample)} | ${mb(layerSize("1c-"))} |`,
    `| 1d Trip pages | every trip × route × month (\`trip-pages.md\`) | ${fmt(TP.length)} | ${mb(layerSize("TP-"))} |`,
    `| 1d extra | thin days and missing popular things (Dulan, 2026-12-16; \`activities.md\`, \`activities.sweep.ts\`) | ${existsSync(join(ANS, "ACT.txt.gz")) ? fmt(read("ACT.txt.gz").length) : 0} stay days | ${mb(layerSize("ACT"))} |`,
    `| 1e Layer A | 23 group types × 49 tile choices (7 single + 42 ordered pairs) × 13 months (none + 12) × 33 lengths (3–35) | ${fmt(A.length)} | ${mb(layerSize("A-"))} |`,
    `| 1e Layer B | pairwise set (below) | ${fmt(B.length)} | ${mb(layerSize("B-"))} |`,
    `| 1e Layer B2 | ${statsOf("B2")[0]?.things ?? "?"} live things × 23 group types × 13 months × 7/10/14 nights | ${fmt(B2.length)} (${fmt(ticked.length)} could be ticked) | ${mb(layerSize("B2-"))} |`,
    `| 1e Layer C | every Layer A answer at one other size and one other level | ${fmt(C.length)} | ${mb(layerSize("C-"))} |`,
    `| Home vs planner | 23 group types × 49 tile choices × 13 months | ${fmt(HP.length)} | ${mb(layerSize("HP-"))} |`,
    "| 1e Layer D | 80 real-life groups: written later by the guest-panel expert; the runner is ready (below) | 0 | - |", "",
    "## Run times per part (4 parts side by side on 4 cores)", "", "| Part | Seconds |", "| --- | ---: |",
    ...Object.entries(times).sort().map(([k, v]) => `| ${k} | ${(v.ms / 1000).toFixed(0)} |`),
    "", `Longest part: ${Math.max(0, ...Object.values(times).map((v) => v.ms / 1000)).toFixed(0)} s. All parts: ${(Object.values(times).reduce((a, v) => a + v.ms, 0) / 60000).toFixed(1)} min of part time.`, "",
    "## Group types → the planner's real answers", "", "Layer A to C run with pace: none ticked, hotel level Boutique, no chips. The \"Anything you'd love to do?\" step keeps Kotiya's pre-ticks (`chipAdds`: a chip's thing, the honeymoon extra), as a guest who taps on does.", "",
    "| Group type | Planner answers (`Answers`) | Other size (Layer C) | Young (a child under 12) |", "| --- | --- | --- | --- |",
    ...GROUPS.map((g) => `| ${g.id} | \`${JSON.stringify(g.answers)}\` | ${g.otherSize ? `\`${JSON.stringify(g.otherSize)}\`` : "none in the planner"} | ${g.young ? "yes" : "no"} |`), "",
    "Notes on the mapping (from the code):", "",
    "- Couples, honeymooners and solo have one size in the planner (2, 2, 1), so Layer C checks only the hotel level for them.",
    "- **Slow travellers, 1 person is not a choice in the planner**: the size step starts at \"Two of us\" (`GROUP.ssize` 2–8; `cleanAnswers` drops `ssize: 1`). It is run as `ssize: 1` (what `people()` would read). Its trips equal slow-2's unless size moves the trip (Layer C).",
    "- Family sizes: \"1,1\" and \"2,2\" are quick choices; \"4,3\" is made with the counters (1–8 adults, 1–6 children). Ages are the planner's 4 choices; the price uses the planner's sample ages (`childAges`: under 5 = 4, 5–12 = 8, teens = 14, mixed = 5 and 12).",
    "- Honeymooners are checked against trips listed for couples (as the home review did).", "",
    "## Health (share of Layer A answers with no flag)", "", "Flags per answer: every flag in `flags.md` except home vs planner and rare/often (those are not per answer).", "",
    "| Group type | Answers | No flag | Health |", "| --- | ---: | ---: | ---: |", ...GROUPS.map((g) => { const s = gstat[g.id] ?? { n: 0, clean: 0 }; return `| ${g.id} | ${fmt(s.n)} | ${fmt(s.clean)} | ${pct(s.clean, s.n)} |`; }), "",
    "| Month | Answers | No flag | Health |", "| --- | ---: | ---: | ---: |", ...MONTHS.map((m) => { const s = mstat[m] ?? { n: 0, clean: 0 }; return `| ${m} | ${fmt(s.n)} | ${fmt(s.clean)} | ${pct(s.clean, s.n)} |`; }), "",
    "## Flags (Layer A; full list with examples in `flags.md`)", "", "| Flag | Answers | Share |", "| --- | ---: | ---: |",
    ...FLAGS.filter((f) => byFlag[f]).map((f) => `| \`${f}\` | ${fmt(byFlag[f].n)} | ${pct(byFlag[f].n, A.length)} |`),
    `| \`homeDiff\` | ${fmt(hpDiff.length)} of ${fmt(HP.length)} | ${pct(hpDiff.length, HP.length)} |`,
    `| \`rare\` / \`often\` | ${rareOften.filter((x) => x.kind === "rare").length} / ${rareOften.filter((x) => x.kind === "often").length} trip × group type pairs | |`, "",
    "Nights lines in Layer A (not flags): " + top(notes).map(([k, v]) => `${k} ${fmt(v)}`).join(", ") + ".", "",
    "## Layer B: the pairwise set and its proof", "",
    `Parameters: ${Object.entries(pw.params ?? {}).map(([k, v]) => `${k} ${v}`).join(", ")} (nights: 5, 7, 10, 14, 21, 28; pace: the 8 mixes of fewer / no climb / easy; chips: none + the 8, "north" included; needs: none + step-free, vegan, pool).`,
    `Every pair of values of any two parameters: **${fmt(pw.required ?? 0)} pairs needed, ${fmt(pw.covered ?? 0)} covered by ${fmt(pw.rows ?? 0)} answers** (the script counts every pair again in the rows; ${pw.required === pw.covered ? "all covered" : "NOT all covered"}). ${fmt(pw.rows ?? 0)} is the least possible: group type × tile choice alone has 23 × 49 = 1,127 pairs.`, "",
    `- Chip lines: ${(() => { const o = { has: 0, ask: 0, none: 0 }; for (const l of B) { const f = l.split(" => ")[1].split("|"); if (f[14] !== "-") o.has++; if (f[15] !== "-") o.ask++; if (f[16] !== "-") o.none++; } return `on the plan ${o.has}, "Not on this trip … ask your guide" ${o.ask}, no trip has it ${o.none}`; })()}.`,
    `- "north" chip (a finding, Dulan 2026-12-15): ${(() => { const nb = B.filter((l) => l.split("|")[7] === "north"); const o = { has: 0, ask: 0, none: 0 }; for (const l of nb) { const f = l.split(" => ")[1].split("|"); if (f[14].includes("north")) o.has++; if (f[15].includes("north")) o.ask++; if (f[16].includes("north")) o.none++; } return `${nb.length} answers: on the plan ${o.has}, "not on this trip" ${o.ask}, no trip has it ${o.none}`; })()}.`, ""];
  md.push("## Checks that must never fail (rules of the code and of Dulan)", "", "| Layer | Check | Failures | Examples |", "| --- | --- | ---: | --- |");
  let any = false;
  for (const L of ["A", "C", "HP", "B", "B2", "TP"]) for (const [k, v] of Object.entries(failsOf(L))) { any = true; md.push(`| ${L} | ${k} | ${fmt(v.n)} | ${v.eg.slice(0, 3).map((e) => `\`${e}\``).join("<br>")} |`); }
  if (!any) md.push("| all | crashes; Kotiya's price and nights = the trip page's (Layer A every 50th answer, B and B2 every answer); Kotiya = Book (B every 10th); chips and need chips never change the trip (except \"been\"); price above 0 | 0 | |");
  md.push("", `Layer C (size and level must not change the trip, Dulan): other size changed the trip or nights in **${fmt(cSize.length)}** answers, other level in **${fmt(cLevel.length)}** (every case in \`layer-c.md\`).`, "",
    `Home vs planner: **${fmt(hpDiff.length)}** of ${fmt(HP.length)} differ (every case in \`home-vs-planner.md\`).`, "",
    "## Layer B2: every thing ticked alone", "", "| Result | Answers |", "| --- | ---: |", ...top(b2s).map(([k, v]) => `| ${k} | ${fmt(v)} |`), "",
    `Ticked answers: nights not met ${fmt(ticked.filter((x) => x.note !== "set").length)} (the tick keeps the trip longer: ${fmt(ticked.filter((x) => x.keep !== "-").length)}), a long day ${fmt(ticked.filter((x) => x.long > 0).length)}, Kotiya's price ≠ page ${fmt(ticked.filter((x) => x.price !== x.page).length)}.`, "",
    (() => { const o = {}; for (const x of b2) { const id = x.ask.split("|")[0]; (o[id] ??= { ticked: 0, included: 0 }); if (x.status === "ticked") o[id].ticked++; if (x.status === "included") o[id].included++; }
      const inc = Object.entries(o).filter(([, v]) => !v.ticked && v.included).map(([k]) => k), never = Object.entries(o).filter(([, v]) => !v.ticked && !v.included).map(([k]) => k);
      return `With its own feeling as the first tile, Kotiya's trip never offers the thing as a tick, but includes it: ${inc.join(", ") || "none"}.\n\nNever on Kotiya's trip at all (neither a tick nor included, in any of its ${fmt(23 * 13 * 3)} answers): ${never.join(", ") || "none"}.`; })(), "",
    "## Layer D (real-life groups): the runner", "", "The guest-panel expert writes the 80 groups later. Run them with:", "",
    "```bash", "GROUPS_IN=groups.json GROUPS_OUT=<dir> npx vitest run -c vitest.sweep.config.ts src/sweep/kotiya-groups   # in app/", "```", "",
    "`groups.json`: a list of `{ \"id\", \"label\", \"answers\" }`, where `answers` are the planner's full answers (`Answers` in `planner.ts`). For each group it writes the trip, nights, nights line, stays and hotel changes, Hard days, long days, the price for the group, \"Also good\", the chip lines, the \"Good to know\" lines, and Kotiya = trip page = Book. A 3-group example run is in `layer-d-example/`.");
  write("step1-summary.md", md);
}
