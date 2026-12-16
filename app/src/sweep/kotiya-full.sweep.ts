/**
 * The full Kotiya test, Step 1 (research/kotiya-testing/full-test-plan-2026-12-15.md; Dulan, 2026-12-15). Not in `npm test`.
 * One layer and one part per run, each under about 3 minutes (Dulan: "no long runs", "split them"):
 *   LAYER=A|B|B2|C|HP|TP SWEEP_PART=i SWEEP_PARTS=n FULL_OUT=<dir> npx vitest run -c vitest.sweep.config.ts src/sweep/kotiya-full
 * `node scripts/kotiya-full.mjs` runs every part (4 side by side) and writes the reports. Each part writes <dir>/<LAYER>-part-<i>.txt.gz
 * (one line per answer; the first line names the fields) and <dir>/<LAYER>-part-<i>.json (counts and run time).
 *   A   every group type × 7 tiles + 42 ordered pairs × month (or none) × 3–35 nights
 *   C   the same answers at one other group size and one other hotel level: the trip and nights must not change (Dulan's rule)
 *   HP  home vs the planner: same group, tiles and month; the planner at the home Best fit's own nights should give that trip
 *   B   a pairwise (all-pairs) set: group type, tiles, month, nights, pace, hotel level, "Anything special?" chip, need chip
 *   B2  every live thing to do ticked alone, with its own feeling as the first tile, every group type, every month, 7/10/14 nights
 *   TP  every trip × route × month on the trip page: long days, price above 0, included things closed, add-ons out of season
 */
import { it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { getDb } from "@/lib/data/db";
import * as S from "@/db/schema";
import { chipAdds, chooseTrip, kotiyaNights, thingsFor, isOff, NEEDS, type Answers, type Feel } from "@/lib/planner";
import { matchTrips } from "@/lib/match";
import { FEEL_TAGS } from "@/lib/trips/tiles";
import { derive, planFromQuery } from "@/lib/trips/plan";
import { quote } from "@/lib/booking/quote";
import { CHIPS, chipLines, evaluate, FEELS, GROUP_TYPES, LEVELS, loadCtx, longDays, MATCH_WHO, monName, MONTHS, NEED_CHIPS, PACE_MIXES, pageCheck, seeded, TILESETS,
  type Ctx, type GroupType, type Result } from "./full-lib";

const LAYER = process.env.LAYER ?? "A", PART = Number(process.env.SWEEP_PART ?? 0), PARTS = Number(process.env.SWEEP_PARTS ?? 1);
const OUT = process.env.FULL_OUT ?? "full-answers";
const pad = (n: number) => String(n).padStart(2, "0");
const sum = (r: Record<string | number, number>) => Object.values(r).reduce((x, k) => x + k, 0);
const LENS = Array.from({ length: 33 }, (_, i) => i + 3);
const res = (r: Result) => `${r.trip}|${r.route}|${r.nights}|${r.own}|${r.note}|${r.stops}|${r.ones}|${r.hard}|${r.long.long}|${r.long.maxH.toFixed(1)}|${r.price}|${r.flags.join(",")}`;
const RES_FIELDS = "trip|route|nights|own nights|nights note|stops|1-night stops|hard days|long days|longest day h|price USD|flags";

/** The core grid, in the order every part splits it: group type × tiles × month. */
const grid = () => GROUP_TYPES.flatMap((gt) => TILESETS.flatMap((feel) => MONTHS.map((mon) => ({ gt, feel, mon }))));

/** Trip and nights only (Layer C): as evaluate, without the rest. */
function tripNights(c: Ctx, gt: GroupType, a0: Answers, extra: Partial<Answers>) {
  const a: Answers = { level: "Boutique", pace: [], ...gt.a, ...a0, ...extra }, t = chooseTrip(a, c.D.trips, c.D.match, c.D.things);
  const b = { ...a, do: chipAdds(a, t, c.D.things) }, k = kotiyaNights(b, t, c.D.things);
  return `${t.slug},${t.nights + k.nd + sum(k.xn) - sum(k.cut)}`;
}

/** All-pairs (pairwise) rows: every pair of values of any two parameters is in at least one row (greedy, AETG-like, seeded). */
function allPairs(sizes: number[], seed = 7) {
  const rnd = seeded(seed), P = sizes.length, key = (i: number, a: number, j: number, b: number) => `${i}:${a}|${j}:${b}`;
  const open = new Set<string>();
  for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) for (let a = 0; a < sizes[i]; a++) for (let b = 0; b < sizes[j]; b++) open.add(key(i, a, j, b));
  const required = open.size, rows: number[][] = [];
  const gain = (row: (number | null)[], i: number, v: number) => { let g = 0; for (let j = 0; j < P; j++) if (j !== i && row[j] !== null && open.has(i < j ? key(i, v, j, row[j]!) : key(j, row[j]!, i, v))) g++; return g; };
  while (open.size) {
    const [first] = open, [pi, pj] = first.split("|").map((s) => s.split(":").map(Number));
    let best: number[] | null = null, bestG = -1;
    for (let cand = 0; cand < 12; cand++) {
      const row: (number | null)[] = Array(P).fill(null);
      row[pi[0]] = pi[1]; row[pj[0]] = pj[1];
      const order = [...Array(P).keys()].filter((i) => row[i] === null).sort(() => rnd() - 0.5);
      for (const i of order) { let bv = 0, bg = -1; for (let v = 0; v < sizes[i]; v++) { const g = gain(row, i, v) + rnd() * 0.5; if (g > bg) { bg = g; bv = v; } } row[i] = bv; }
      let g = 0; for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) if (open.has(key(i, row[i]!, j, row[j]!))) g++;
      if (g > bestG) { bestG = g; best = row as number[]; }
    }
    for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) open.delete(key(i, best![i], j, best![j]));
    rows.push(best!);
  }
  // the proof: count every required pair again in the rows
  const seen = new Set<string>();
  for (const r of rows) for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) seen.add(key(i, r[i], j, r[j]));
  return { rows, required, covered: seen.size };
}

it(`full Kotiya test, layer ${LAYER}, part ${PART} of ${PARTS}`, async () => {
  const t0 = Date.now(), c = await loadCtx(), D = c.D, lines: string[] = [], stats: Record<string, unknown> = { layer: LAYER, part: PART, parts: PARTS };
  const fails: Record<string, { n: number; eg: string[] }> = {};
  const bad = (k: string, eg: string) => { const f = (fails[k] ??= { n: 0, eg: [] }); f.n++; if (f.eg.length < 5) f.eg.push(eg); };
  let n = 0, priced = 0;
  const loadMs = Date.now() - t0;

  if (LAYER === "A" || LAYER === "C") {
    lines.push(LAYER === "A" ? `# group type|tiles|month|nights asked => ${RES_FIELDS}` : "# group type|tiles|month|nights asked|other size|other level => base trip,nights | other size: = (same) or trip,nights | other level: = or trip,nights");
    grid().forEach(({ gt, feel, mon }, i) => {
      if (i % PARTS !== PART) return;
      for (const len of LENS) {
        n++;
        const ask = `${gt.id}|${feel.join("+")}|${monName(mon)}|${len}`, a: Answers = { feel, mon, len };
        try {
          if (LAYER === "A") {
            const r = evaluate(c, gt, a);
            lines.push(`${ask} => ${res(r)}`);
            if (n % 50 === 0) { priced++; const p = pageCheck(c, r); if (!p.ok) bad("Kotiya's price or nights are not the trip page's", `${ask} → ${r.trip} Kotiya ${r.price}/${r.nights}n, page ${p.price}/${p.nights}n`); }
            if (!(r.price > 0)) bad("price not above 0", `${ask} → ${r.trip}`);
          } else {
            const base = tripNights(c, gt, a, {}), level = len % 2 ? "Luxury" : "Simple";
            const s = gt.alt ? tripNights(c, gt, a, gt.alt) : null, l = tripNights(c, gt, a, { level });
            const altId = gt.alt ? (gt.alt.kids ?? gt.alt.size ?? gt.alt.ssize) : "-";
            lines.push(`${ask}|${altId}|${level} => ${base} | ${s === null ? "-" : s === base ? "=" : s} | ${l === base ? "=" : l}`);
            if (s !== null && s !== base) bad("group size changes the trip or nights", `${ask} → ${base}; size ${altId}: ${s}`);
            if (l !== base) bad("hotel level changes the trip or nights", `${ask} → ${base}; ${level}: ${l}`);
          }
        } catch (e) { bad("crash", `${ask} ${String(e).slice(0, 120)}`); lines.push(`${ask} => CRASH`); }
      }
    });
  }

  if (LAYER === "HP") {
    lines.push("# group type|tiles|month => home Best fit (its own nights) | planner at those nights: trip,nights | same or diff");
    grid().forEach(({ gt, feel, mon }, i) => {
      if (i % PARTS !== PART) return;
      n++;
      const home = matchTrips({ feel, who: MATCH_WHO[gt.a.who!], when: typeof mon === "number" ? [mon] : null }, D.match.trips, D.match.things).find((x) => x.role === "best");
      const ask = `${gt.id}|${feel.join("+")}|${monName(mon)}`;
      if (!home) { lines.push(`${ask} => - | - | nohome`); return; }
      const len = c.M[home.slug].nights, r = evaluate(c, gt, { feel, mon, len });
      lines.push(`${ask} => ${home.slug}@${len} | ${r.trip},${r.nights} | ${r.trip === home.slug ? "same" : "diff"}`);
    });
  }

  if (LAYER === "B") {
    const LENS_B = [5, 7, 10, 14, 21, 28];
    const params = { group: GROUP_TYPES.length, tiles: TILESETS.length, month: MONTHS.length, nights: LENS_B.length, pace: PACE_MIXES.length, level: LEVELS.length, chip: CHIPS.length, need: NEED_CHIPS.length };
    const ap = allPairs(Object.values(params));
    stats.pairwise = { params, required: ap.required, covered: ap.covered, rows: ap.rows.length };
    lines.push(`# row|group type|tiles|month|nights|pace|level|chip|need => ${RES_FIELDS}|page price|Book price|chips on the plan|chips "not on this trip"|chips no trip has|trip without the chips|trip without the need`);
    for (const [ri, row] of ap.rows.entries()) {
      if (ri % PARTS !== PART) continue;
      n++;
      const [g, ti, mi, li, pi, lv, ci, ni] = row, gt = GROUP_TYPES[g], chip = CHIPS[ci], need = NEED_CHIPS[ni];
      const a: Answers = { feel: TILESETS[ti], mon: MONTHS[mi], len: LENS_B[li], pace: PACE_MIXES[pi], level: LEVELS[lv], sp: [...(chip ? [chip] : []), ...(need ? [need] : [])] };
      const ask = `${ri}|${gt.id}|${TILESETS[ti].join("+")}|${monName(MONTHS[mi])}|${LENS_B[li]}|${PACE_MIXES[pi].join("+") || "-"}|${LEVELS[lv]}|${chip ?? "-"}|${need ?? "-"}`;
      try {
        const r = evaluate(c, gt, a), p = pageCheck(c, r); priced++;
        if (!p.ok) bad("Kotiya's price or nights are not the trip page's", `${ask} → ${r.trip} Kotiya ${r.price}/${r.nights}n, page ${p.price}/${p.nights}n`);
        const bq = ri % 10 === 0 ? (await quote(`trip=${r.trip}&${r.q}`))?.total ?? null : null;
        if (bq !== null && bq !== r.price) bad("Kotiya's price is not Book's", `${ask} → ${r.trip} Kotiya ${r.price}, Book ${bq}`);
        const L = chipLines(c, { ...gt.a, ...a, do: r.doIds } as Answers, r.t);
        const noChip = chip ? evaluate(c, gt, { ...a, sp: need ? [need] : [] }).trip : r.trip, noNeed = need ? evaluate(c, gt, { ...a, sp: chip ? [chip] : [] }).trip : r.trip;
        if (chip && chip !== "been" && noChip !== r.trip) bad("a chip changes the trip", `${ask} → ${r.trip}; without the chip ${noChip}`);
        if (need && noNeed !== r.trip) bad("a need chip changes the trip", `${ask} → ${r.trip}; without it ${noNeed}`);
        lines.push(`${ask} => ${res(r)}|${p.price}|${bq ?? "-"}|${L.has.join("+") || "-"}|${L.ask.join("+") || "-"}|${L.none.join("+") || "-"}|${noChip}|${noNeed}`);
      } catch (e) { bad("crash", `${ask} ${String(e).slice(0, 120)}`); lines.push(`${ask} => CRASH`); }
    }
  }

  if (LAYER === "B2") {
    const db = await getDb(), live = (await db.select().from(S.experiences)).filter((x) => x.status === "live").map((x) => x.id).sort();
    const tileOf = (id: string): Feel | null => {
      if (id === "ayurveda") return "ayur";
      for (const tag of D.things[id]?.feelings ?? []) { const f = FEELS.find((x) => FEEL_TAGS[x].includes(tag)); if (f) return f; }
      return null;
    };
    stats.things = live.length; stats.noTile = live.filter((id) => !tileOf(id));
    lines.push(`# thing|group type|first tile|month|nights asked => status (ticked, included, closed, notForGroup, notOnTrip)|trip|route|nights|nights note|thing that keeps the nights|long days|longest day h|price USD|page price|flags`);
    let i = 0;
    for (const id of live) for (const gt of GROUP_TYPES) for (const mon of MONTHS) for (const len of [7, 10, 14]) {
      if (i++ % PARTS !== PART) continue;
      n++;
      const tile = tileOf(id), a: Answers = { feel: tile ? [tile] : [], mon, len }, ask = `${id}|${gt.id}|${tile ?? "-"}|${monName(mon)}|${len}`;
      try {
        const full: Answers = { level: "Boutique", pace: [], ...gt.a, ...a }, t = chooseTrip(full, D.trips, D.match, D.things);
        const offered = thingsFor(full, t, D.things).list.some((x) => x.id === id), x = D.things[id];
        if (!offered) {
          const why = t.included.includes(id) ? "included" : !t.adds.includes(id) ? "notOnTrip" : isOff(x, mon) ? "closed" : "notForGroup";
          lines.push(`${ask} => ${why}|${t.slug}`);
          continue;
        }
        const r = evaluate(c, gt, { ...a, do: [id] }), p = pageCheck(c, r); priced++;
        if (!p.ok) bad("Kotiya's price or nights are not the trip page's", `${ask} → ${r.trip} Kotiya ${r.price}/${r.nights}n, page ${p.price}/${p.nights}n`);
        lines.push(`${ask} => ticked|${r.trip}|${r.route}|${r.nights}|${r.note}|${r.k.keep?.thing ?? "-"}|${r.long.long}|${r.long.maxH.toFixed(1)}|${r.price}|${p.price}|${r.flags.join(",")}`);
      } catch (e) { bad("crash", `${ask} ${String(e).slice(0, 120)}`); lines.push(`${ask} => CRASH`); }
    }
  }

  if (LAYER === "TP") {
    lines.push("# trip|route|month|route runs this month (planner) => days|long days|price USD (2 adults, Boutique)|included things closed this month|add-ons out of season this month|long day details");
    const hiddenOrMissing = (id: string) => !D.things[id];
    let i = 0;
    for (const [slug, td] of Object.entries(c.TD)) for (const route of td.routes) for (let mon = 0; mon < 12; mon++) {
      if (i++ % PARTS !== PART) continue;
      n++;
      const pt = route.variant === (td.routes[0]?.variant ?? "main") ? D.trips[slug] : D.trips[slug].routes?.find((r) => r.variant === route.variant)?.trip;
      const swap = pt?.swapped?.months.includes(mon) ? pt.swapped.ids : [];
      const runs = !pt?.months || pt.months.includes(mon) ? "yes" : "no";
      const q = new URLSearchParams({ adults: "2", level: "Boutique", mon: String(mon), ...(route.variant !== "main" ? { route: route.variant } : {}), ...(swap.length ? { swap: swap.join(",") } : {}) }).toString();
      const v = derive(td, planFromQuery(td, q)), L = longDays(td, q);
      const inc = [...new Set(v.rows.flatMap((r) => r.included))].filter((id) => !hiddenOrMissing(id) && isOff(D.things[id], mon));
      const add = [...new Set(v.rows.flatMap((r) => r.addOns))].filter((id) => !hiddenOrMissing(id) && isOff(D.things[id], mon));
      if (!(v.price.total > 0)) bad("trip page price not above 0", `${slug} ${route.variant} ${monName(mon)}`);
      lines.push(`${slug}|${route.variant}|${monName(mon)}|${runs}${swap.length ? "+swap" : ""} => ${v.rows.length}|${L.long}|${v.price.total}|${inc.join("+") || "-"}|${add.join("+") || "-"}|${L.days.join("; ") || "-"}`);
    }
  }

  // Facts of every trip, for the reports (the same in every part)
  if (PART === 0) {
    const cat = Object.fromEntries(D.match.trips.map((t) => [t.slug, { name: D.trips[t.slug]?.name ?? t.slug, nights: t.nights, main: t.main ?? null, whoFor: t.whoFor, flags: t.flags ?? [], season: t.season ?? null }]));
    mkdirSync(OUT, { recursive: true });
    writeFileSync(`${OUT}/catalog.json`, JSON.stringify({ trips: cat, groups: GROUP_TYPES.map((g) => ({ id: g.id, label: g.label, answers: g.a, otherSize: g.alt, young: g.young })), needs: NEEDS }, null, 1));
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/${LAYER}-part-${pad(PART)}.txt.gz`, gzipSync(lines.join("\n") + "\n"));
  writeFileSync(`${OUT}/${LAYER}-part-${pad(PART)}.json`, JSON.stringify({ ...stats, answers: n, priced, fails, loadMs, ms: Date.now() - t0 }, null, 1));
}, 3600_000);
