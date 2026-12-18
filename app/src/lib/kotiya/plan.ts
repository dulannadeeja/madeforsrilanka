// planTrips: the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 9; research §13 result shape; S01-06/07, S03-05, S07-15,
// S08-19, S10-16, S10-21). answers -> profile -> routes -> built, checked and repaired trips -> score -> 3 roles -> reasons.
// Pure and deterministic: no random, no time budget. `trace.ms` is the only clock value and never changes a decision.
import type { Knowledge } from "./knowledge/types";
import { MONTHS, chipName, reasons, type Diagnostic, type PlanOption, type PlanResult, type Reason } from "./explain/explain";
import { guestOf, toProfile, type Answers, type Profile } from "./profile/profile";
import { pickThree } from "./rank/pick";
import { scoreItinerary, type Score } from "./rank/score";
import { buildItinerary } from "./repair/repair";
import { candidateRoutes, nearThings, type Route, type SearchStats } from "./routing/routes";
import { SOFT } from "./rules/soft";
import type { Itinerary } from "./types";
import { validate } from "./validate/validate";
import { ALGO_VERSION, RULES_VERSION, dataVersion } from "./version";

export { CHIPS_SHOWN, chipsFor, reasons } from "./explain/explain";
export type { Diagnostic, PlanOption, PlanResult, PlanTrace, Reason } from "./explain/explain";

const MIN_NIGHTS = 3, MAX_NIGHTS = 35;
type Cand = { it: Itinerary; route: Route; score: Score; extras: Record<string, string[]>; p: Profile };
type Acc = { routesTried: number; built: number; passed: number; cut: boolean; diagnostics: Diagnostic[] };

const planned = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));
const routeText = (r: Route) => `${r.skeleton}|${r.direction}|${r.bases.map((b) => b.stop).join(",")}`;

/** A must-do is kept when it is in the days, or its open alternative stands in for it ("<m>: closed …, <id> instead"). */
const mustKept = (it: Itinerary, m: string) =>
  planned(it).includes(m) || it.provisional.some((x) => x.startsWith(`${m}: `) && x.endsWith(" instead"));
/** A ticked chip ("chip-surf") is kept when one of its things is in the days. */
const chipKept = (it: Itinerary, c: string, k: Knowledge) => planned(it).some((id) => `chip-${k.things[id]?.chip}` === c);
/** Every mandatory thing the guest asked for (must-dos, ticked chips) is in the trip. */
const keepsAll = (c: Cand, k: Knowledge) => c.p.mustDo.every((m) => mustKept(c.it, m)) && c.p.chips.every((ch) => chipKept(c.it, ch, k));

/**
 * The checked trips of one night count: routes (only those of `only` skeletons when given) -> buildItinerary -> validate = [].
 * When no trip comes out and the guest has must-dos, the routes are searched again without needing a must-do's stop as a base;
 * the scheduler then still tries each must-do and says why when it does not fit (S03-05; builder reading, to confirm with Dulan).
 */
function attempt(p0: Profile, n: number, k: Knowledge, acc: Acc, only?: Set<string>): Cand[] {
  const p: Profile = { ...p0, nights: n };
  const g = guestOf(p);
  const run = (routeP: Profile, label: string): Cand[] => {
    const stats: SearchStats = { found: 0 };
    const routes = candidateRoutes(routeP, k, stats).filter((r) => !only || only.has(r.skeleton));
    // the search found more routes than candidateLimit and cut the list (S08-09)
    if (stats.found > SOFT.candidateLimit.value) acc.cut = true;
    if (!routes.length) { acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `no route${label}` }); return []; }
    const out: Cand[] = [];
    for (const route of routes) {
      acc.routesTried++;
      const b = buildItinerary(route, p, k);
      if (!b) { acc.diagnostics.push({ stage: "repair", at: routeText(route), detail: `no night split passes the checker after repair (${n} nights${label})` }); continue; }
      acc.built++;
      const v = validate(b.itinerary, k, g);
      if (v.length) { acc.diagnostics.push({ stage: "validate", at: routeText(route), detail: v.map((x) => `${x.rule} at ${x.at}`).join("; ") }); continue; }
      acc.passed++;
      out.push({ it: b.itinerary, route, score: scoreItinerary(b.itinerary, route, p, k), extras: b.extras, p });
    }
    return out;
  };
  const strict = run(p, "");
  return strict.length || !p.mustDo.length ? strict : run({ ...p, mustDo: [] }, ", must-do stops not required");
}

/**
 * No nights asked (home, Dulan 2026-12-17): per in-season skeleton, the sum of the ideal nights of its required stages' best
 * base stops (the stay stop of the region with the most tile value near it), kept in the skeleton's own range and 3-35.
 */
function homeNights(p: Profile, k: Knowledge, inSeason: boolean): Map<number, Set<string>> {
  const near = nearThings(p, k);
  const value = (s: string) => (near[s] ?? []).reduce((a, x) => a + x.value, 0);
  const out = new Map<number, Set<string>>();
  for (const id of Object.keys(k.skeletons).sort()) {
    const sk = k.skeletons[id];
    if ((p.month == null || sk.months.includes(p.month)) !== inSeason) continue;
    let sum = 0;
    for (const g of sk.stages) {
      if (!g.required || g.region === "gateway") continue;
      const stops = Object.values(k.stops)
        .filter((s) => s.region === g.region && s.roles.includes("stay") && !p.exclude.includes(s.id) && !(p.month != null && s.months[p.month]?.closed))
        .sort((a, b) => value(b.id) - value(a.id) || (a.id < b.id ? -1 : 1));
      const best = stops[0];
      sum += best ? Math.max(1, best.idealNights ?? best.minNights ?? 1) : Math.max(1, g.minNights);
    }
    const n = Math.max(MIN_NIGHTS, sk.nights.min, Math.min(MAX_NIGHTS, sk.nights.max, sum));
    if (!out.has(n)) out.set(n, new Set());
    out.get(n)!.add(id);
  }
  return out;
}

export function planTrips(a: Answers, k: Knowledge): PlanResult {
  const t0 = performance.now();
  const p = toProfile(a); // bad input is refused, not changed (research §21)
  // Every trip starts and ends at the airport (the gateway): excluding it is bad input, refused (research §21). Found by the
  // Task 10 property test: every night count failed, so one call took 55-90 s and gave no trip.
  for (const s of p.exclude) if (k.stops[s]?.region === "gateway") throw new RangeError(`${s} is where every trip starts and ends; it cannot be excluded`);
  const acc: Acc = { routesTried: 0, built: 0, passed: 0, cut: false, diagnostics: [] };
  let cands: Cand[] = [];
  let closest: Reason | null = null;
  if (p.nights != null) {
    const asked = p.nights;
    cands = attempt(p, asked, k, acc);
    // the closest nights that work: -1, +1, -2, +2 … within 3-35 (S07-15)
    for (let d = 1; !cands.length && d <= MAX_NIGHTS - MIN_NIGHTS; d++) {
      for (const n of [asked - d, asked + d]) {
        if (cands.length || n < MIN_NIGHTS || n > MAX_NIGHTS) continue;
        cands = attempt(p, n, k, acc);
        if (cands.length) {
          closest = { key: "closestNights", params: { asked, nights: n } };
          acc.diagnostics.push({ stage: "nights", at: `nights ${asked}`, detail: `no trip; closest ${n}` });
        }
      }
    }
  } else {
    // in-season skeletons first; out of season only when none gives a trip (S06-08)
    for (const inSeason of [true, false]) {
      if (cands.length) break;
      for (const [n, only] of [...homeNights(p, k, inSeason)].sort((x, y) => x[0] - y[0])) cands.push(...attempt(p, n, k, acc, only));
    }
  }

  // one candidate per itinerary id (the first found); when some keep every must-do and chip, only those (research §13)
  const seen = new Set<string>();
  cands = cands.filter((c) => (seen.has(c.it.id) ? false : (seen.add(c.it.id), true)));
  const keep = cands.filter((c) => keepsAll(c, k));
  const pool = keep.length ? keep : cands;
  const byId = new Map(pool.map((c) => [c.it.id, c]));
  const options: PlanOption[] = pickThree(pool.map((c) => ({ it: c.it, route: c.route, score: c.score }))).map((x) => {
    const c = byId.get(x.it.id)!;
    return { role: x.role, itinerary: c.it, score: x.score.total, reasons: reasons(c.it, c.score, c.p, k), extras: c.extras };
  });

  const best = options.length ? byId.get(options[0].itinerary.id)! : null;
  const target = p.nights ?? best?.it.totalNights ?? null;
  const conflicts: Reason[] = [];
  if (best) {
    for (const m of p.mustDo) if (!mustKept(best.it, m)) conflicts.push({ key: "mustDoMissing", params: { thing: m } });
    for (const c of p.chips) {
      if (!chipKept(best.it, c, k)) conflicts.push({ key: "chipMissing", params: { chip: chipName(c.slice("chip-".length), k), month: p.month != null ? MONTHS[p.month] : "your month" } });
    }
    if (p.month == null) conflicts.push({ key: "provisionalMonth", params: {} });
  }
  const whole = options.map((o) => byId.get(o.itinerary.id)!).filter((c) => c.it.totalNights === target && keepsAll(c, k));
  const status: PlanResult["status"] = !options.length ? "needs-assistance"
    : whole.some((c) => !c.it.provisional.length) ? "exact"
    : whole.length ? "provisional"
    : "alternatives";

  return {
    status, options, asked: a.nights, nights: best?.it.totalNights ?? a.nights ?? 0, closest, conflicts,
    searchComplete: !acc.cut,
    versions: { algo: ALGO_VERSION, rules: RULES_VERSION, data: k.version },
    trace: {
      inputHash: dataVersion(a), who: p.who, tiles: p.tiles, month: p.month, nights: a.nights,
      routesTried: acc.routesTried, built: acc.built, passed: acc.passed, ms: performance.now() - t0,
    },
    diagnostics: acc.diagnostics,
  };
}
