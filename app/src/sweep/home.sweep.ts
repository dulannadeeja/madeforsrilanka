/**
 * Every answer the home page "Plan your kind of trip" can get (Dulan, 2026-12-15: "testing all the possibilities kotiya can give for
 * feeling, who and season only like in home"). Not in `npm test`. Run:
 *   HOME_OUT=<dir> npx vitest run -c vitest.sweep.config.ts src/sweep/home.sweep.ts
 * Writes to <dir>: answers.txt.gz (one line per answer: `feel|who|season => best,shorter,longer`), groups.md (first tile × who × season),
 * flags.md (answers a rule says look odd) and catalog.md (each trip's facts), for the experts and for later compares.
 */
import { it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { getMatchData } from "@/lib/data/match";
import { matchTrips, SEASONS, honeymoonOnly, type MatchTrip, type Season } from "@/lib/match";
import type { Feel } from "@/lib/trips/tiles";
import D from "@/db/seed/mockup-data.json";

const OUT = process.env.HOME_OUT ?? "home-answers";
const FEELS: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
const WHO: (string | null)[] = [null, "couples", "honeymoon", "families", "friends", "slow", "solo"];
const PILLS = [null, ...Object.keys(SEASONS)] as (Season | null)[];
const feelSets: Feel[][] = [[]];
for (const a of FEELS) { feelSets.push([a]); for (const b of FEELS) if (b !== a) { feelSets.push([a, b]); for (const c of FEELS) if (c !== a && c !== b) feelSets.push([a, b, c]); } }

const NAME: Record<string, string> = Object.fromEntries((D.TRIPS as { slug: string; name: string }[]).map((t) => [t.slug, t.name]));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const months = (m: readonly number[]) => m.map((x) => MON[x]).join(" ");
const tally = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((o, x) => ((o[x] = (o[x] ?? 0) + 1), o), {})).sort((a, b) => b[1] - a[1]);

/** What a rule says looks odd in one answer (a flag is a question for the experts, not a proven fault). */
function flagsOf(feel: Feel[], who: string | null, pill: Season | null, res: { slug: string; role: string }[], T: Record<string, MatchTrip>) {
  const f: string[] = [], best = res.find((r) => r.role === "best"), m = pill ? [...SEASONS[pill]] : [];
  if (res.length < 3) f.push(`only ${res.length} trips`);
  if (new Set(res.map((r) => r.slug)).size < res.length) f.push("a trip shows twice");
  for (const r of res) {
    const t = T[r.slug], s = t.season, g = who === "honeymoon" ? "couples" : who;
    if (g && !t.whoFor.includes(g)) f.push(`${r.role} ${r.slug} is not listed for ${who}`);
    if (who !== "families" && t.flags?.includes("family-named")) f.push(`${r.role} ${r.slug} is a family trip for ${who ?? "no group"}`);
    if (who !== "honeymoon" && honeymoonOnly(t)) f.push(`${r.role} ${r.slug} is honeymoon-only`);
    if (s && m.length && !m.some((x) => s.great.includes(x) || s.ok.includes(x))) f.push(`${r.role} ${r.slug} is neither great nor OK in ${pill}`);
    if (s && m.length && r.role === "best" && !m.some((x) => s.great.includes(x))) f.push(`best ${r.slug} is only OK in ${pill}`);
  }
  if (best && feel[0] && T[best.slug].main !== feel[0]) f.push(`best ${best.slug} has main feeling ${T[best.slug].main ?? "none"}, first tile ${feel[0]}`);
  return f;
}

it("saves every home answer, grouped and flagged", async () => {
  const M = await getMatchData(), T = Object.fromEntries(M.trips.map((t) => [t.slug, t]));
  const lines: string[] = [], groups = new Map<string, { n: number; best: string[]; shorter: string[]; longer: string[] }>(), flagged: string[] = [], kinds: string[] = [];
  let n = 0;
  for (const feel of feelSets) for (const who of WHO) for (const pill of PILLS) {
    if (!feel.length && !who && !pill) continue; // home shows nothing before an answer
    n++;
    const res = matchTrips({ feel, who, when: pill }, M.trips, M.things), also = res.filter((r) => r.role === "also").map((r) => `also:${r.slug}`);
    // a missing shorter or longer card shows an "Also good" trip in its place ("also:slug"); "-" only when there is no third card at all
    const slot = Object.fromEntries(["best", "shorter", "longer"].map((role) => [role, res.find((r) => r.role === role)?.slug ?? (role === "best" ? "-" : also.shift() ?? "-")]));
    const by = (role: string) => slot[role];
    const key = `${feel.join("+") || "-"}|${who ?? "-"}|${pill ?? "-"}`;
    lines.push(`${key} => ${by("best")},${by("shorter")},${by("longer")}`);
    const gk = `${feel[0] ?? "-"}|${who ?? "-"}|${pill ?? "-"}`, g = groups.get(gk) ?? { n: 0, best: [], shorter: [], longer: [] };
    g.n++; g.best.push(by("best")); g.shorter.push(by("shorter")); g.longer.push(by("longer")); groups.set(gk, g);
    const f = flagsOf(feel, who, pill, res, T);
    if (f.length) { flagged.push(`| ${key} | ${by("best")}, ${by("shorter")}, ${by("longer")} | ${f.join("; ")} |`); kinds.push(...f.map((x) => x.replace(/^(best|shorter|longer) [a-z-]+ /, "$1 <trip> ").replace(/in [a-z-]+$/, "in <season>").replace(/tile [a-z]+$/, "tile <x>").replace(/feeling [a-z]+,/, "feeling <y>,").replace(/for [a-z ]+$/, "for <group>"))); }
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/answers.txt.gz`, gzipSync(lines.join("\n") + "\n"));
  const top = (xs: string[], k = 3) => tally(xs).slice(0, k).map(([s, c]) => `${NAME[s] ?? s} ${Math.round((100 * c) / xs.length)}%`).join(", ");
  const G = [`# Home answers by first tile × who × season (${n} answers in ${groups.size} groups)`, "",
    "Each row: every answer that starts with this tile, for this group and season pill (any 2nd and 3rd tiles). The share of answers that get each trip.", "",
    "| First tile | Who | Season | Answers | Best fit | Shorter | Longer |", "| --- | --- | --- | --- | --- | --- | --- |",
    ...[...groups.entries()].map(([k, g]) => { const [a, b, c] = k.split("|"); return `| ${a} | ${b} | ${c} | ${g.n} | ${top(g.best)} | ${top(g.shorter, 2)} | ${top(g.longer, 2)} |`; })];
  writeFileSync(`${OUT}/groups.md`, G.join("\n") + "\n");
  writeFileSync(`${OUT}/flags.md`, [`# Flagged home answers (${flagged.length} of ${n})`, "", "A flag is a question for the experts, not a proven fault.", "",
    "## Flag kinds", "", "| Kind | Answers |", "| --- | --- |", ...tally(kinds).map(([k, c]) => `| ${k} | ${c} |`), "",
    "## Answers (first 400)", "", "| Answer (feel\\|who\\|season) | Best, shorter, longer | Flags |", "| --- | --- | --- |", ...flagged.slice(0, 400)].join("\n") + "\n");
  const C = ["# The trips home can show", "", `Season pills: ${Object.entries(SEASONS).map(([k, v]) => `${k} = ${months(v)}`).join("; ")}.`, "",
    "| Trip | Slug | Nights | Main feeling | Who for | Great months | OK months | Flags |", "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...M.trips.map((t) => `| ${NAME[t.slug] ?? t.slug} | ${t.slug} | ${t.nights} | ${t.main ?? "-"} | ${t.whoFor.join(", ")} | ${t.season ? months(t.season.great) : "all year"} | ${t.season ? months(t.season.ok) : "-"} | ${(t.flags ?? []).join(", ")} |`)];
  writeFileSync(`${OUT}/catalog.md`, C.join("\n") + "\n");
}, 3600_000);
