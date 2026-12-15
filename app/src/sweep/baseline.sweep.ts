/**
 * Kotiya's answers, saved and compared (the rules clean-up, Dulan 2026-12-14: "Whole plan now"). Not in `npm test`: run with
 * `node scripts/baseline.mjs write DIR` (save today's trip and nights for every answer of the sweep grid) and
 * `node scripts/baseline.mjs compare DIR` (list every answer that changed since, in groups). This part writes one gzip file:
 * one line per answer, in grid order: `feel|who|mon|len|pace => trip|nights|xn|cut|nd`.
 */
import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { getPlannerData } from "@/lib/data/planner";
import { chooseTrip, kotiyaNights, PACES, type Answers, type Feel, type Pace, type Who } from "@/lib/planner";

const PART = Number(process.env.SWEEP_PART ?? 0), PARTS = Number(process.env.SWEEP_PARTS ?? 1);
const OUT = process.env.SWEEP_OUT ?? `baseline-part-${PART}.txt.gz`;
const FEELS: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
const WHO: (Who | undefined)[] = [undefined, "couple", "honeymoon", "family", "friends", "slow", "solo"];
const MONTHS: Answers["mon"][] = ["none", 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const subsets = <T,>(xs: readonly T[]) => xs.reduce<T[][]>((all, x) => all.concat(all.map((s) => [...s, x])), [[]]);
const feelSets: Feel[][] = [[]];
for (const a of FEELS) { feelSets.push([a]); for (const b of FEELS) if (b !== a) { feelSets.push([a, b]); for (const c of FEELS) if (c !== a && c !== b) feelSets.push([a, b, c]); } }
const paceSets = subsets(PACES);
const flat = (r: Record<string | number, number>) => Object.entries(r).filter(([, v]) => v).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, v]) => `${k}:${v}`).join(",");

it("saves Kotiya's answer for every answer in the grid", async () => {
  const D = await getPlannerData(), lines: string[] = [];
  let i = 0;
  for (const feel of feelSets) for (const who of WHO) for (const mon of MONTHS) {
    if (i++ % PARTS !== PART) continue; // the same split as the answer sweep
    for (let len = 3; len <= 35; len++) for (const pace of paceSets) {
      const a: Answers = { feel, mon, len, level: "Boutique", pace: pace as Pace[], do: [] };
      if (who) a.who = who;
      if (who === "family") { a.kids = "2,1"; a.ages = "5-12"; }
      let out: string;
      try {
        const t = chooseTrip(a, D.trips, D.match, D.things), k = kotiyaNights(a, t, D.things);
        const nn = t.nights + k.nd + Object.values(k.xn).reduce((x, y) => x + y, 0) - Object.values(k.cut).reduce((x, y) => x + y, 0);
        out = `${t.slug}|${nn}|${flat(k.xn)}|${flat(k.cut)}|${k.nd}`;
      } catch (e) { out = `CRASH ${String(e).slice(0, 60)}`; }
      lines.push(`${feel.join("+")}|${who ?? "-"}|${mon}|${len}|${pace.join("+")} => ${out}`);
    }
  }
  writeFileSync(OUT, gzipSync(lines.join("\n")));
}, 24 * 3600_000);
