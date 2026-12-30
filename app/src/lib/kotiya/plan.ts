// planTrips: the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 9; research §13 result shape; S01-06/07, S03-05, S07-15,
// S08-19, S10-16, S10-21). answers -> profile -> routes -> built, checked and repaired trips -> score -> 3 roles -> reasons.
// Pure and deterministic: no random, no time budget. `trace.ms` is the only clock value and never changes a decision.
import { plannable, type Knowledge, type KThing } from "./knowledge/types";
import { MONTHS, chipName, reasons, type Diagnostic, type PlanOption, type PlanResult, type Reason, type Truncation } from "./explain/explain";
import { guestOf, toProfile, type Answers, type Profile } from "./profile/profile";
import { pickThree } from "./rank/pick";
import { scoreItinerary, type Score } from "./rank/score";
import { buildItinerary } from "./repair/repair";
import { ROUTE_FAMILIES, candidateRoutes, nearThings, type Route, type SearchStats } from "./routing/routes";
import { SOFT } from "./rules/soft";
import { DRIVE_LIMIT } from "@/lib/trips/day-load";
import type { Itinerary, MissReason, Unresolved } from "./types";
import { FIRST_TILE_STOPS, firstTileKey, hasFirstTileStop, stopKey } from "./validate/rules";
import { resultLines, validateResult, type SearchEvidence, type SearchRun } from "./validate/result";
import { validate } from "./validate/validate";
import { ALGO_VERSION, RULES_VERSION, dataVersion } from "./version";
import { metered, type Meter } from "./work";

export { CHIPS_SHOWN, chipsFor, reasons } from "./explain/explain";
export type { Diagnostic, PlanOption, PlanResult, PlanTrace, Reason, Truncation } from "./explain/explain";

const MIN_NIGHTS = 3, MAX_NIGHTS = 35;
/** The first tile's line when the search was cut before it could prove that no trip with its stop fits (audit C). */
const FIRST_NOT_CHECKED = "we did not get to check every trip with a stay near it; ask our crew";
type Cand = { it: Itinerary; route: Route; score: Score; extras: Record<string, string[]>; p: Profile };
type Acc = {
  routesTried: number; built: number; passed: number; searches: number; diagnostics: Diagnostic[];
  // the partial routes of every route search (reported), and the nights of every route built times the guest's tiles, at least 1
  // (its score's work; the work meter's plan side, audit C)
  searchSteps: number; routeNights: number;
  // the scheduler's and the checker's counts (work.ts)
  meter: Meter;
  // how often the work budget or the time limit stopped a part of the search (0: nothing was cut; audit C)
  cuts: number;
  // how many route searches were trimmed by their width (the found list cut to candidateLimit, partial routes dropped by the beam):
  // a trimmed search may have missed a trip, so it proves nothing (audit C review I1; Dulan 2026-12-28: "no trip fits" only when
  // proven); `firstTrimmed`: a search for a trip with a first-tile stop was trimmed or cut
  trims: number; firstTrimmed: boolean;
  truncation: Set<Truncation>;
  // performance.now() after which the search stops (planTrips' optional timeoutMs); Infinity = no time limit
  deadline: number;
};
/** Planner options. `timeoutMs`: a wall-clock limit, separate from the deterministic work budget (R12.17); off by default, so the
 * same answers always give the same result. */
export type PlanOptions = { timeoutMs?: number };

/**
 * The work spent so far, in units of about a millisecond on the machine the budget was set on (audit C, the part of audit F
 * needed for "Search longer"; builder, to confirm with Dulan): what really costs time is counted, never the clock, so the same
 * answers give the same trips on any machine. WORK weighs each count (measured 2026-12-28 on 1,745 answers, decisions.md):
 * a route search, a route built, each night of a built route for each tile the guest picked (its score), each try of the
 * scheduler (a thing tried on a day, a thing valued) and each night the checker reads. Over the limit (SOFT.workBudget, and for a search that
 * is cut there, up to SOFT.workLonger times it: Dulan 2026-12-28, "Search longer", "Up to 5 seconds"), or past the deadline, the
 * search stops; the truncation says why, once.
 */
export const WORK = { search: 1.5, route: 0.75, night: 0.023, schedule: 0.0012, check: 0.004 } as const;
const work = (acc: Acc) => Math.round(WORK.search * acc.searches + WORK.route * acc.routesTried + WORK.night * acc.routeNights
  + WORK.schedule * acc.meter.schedules + WORK.check * acc.meter.checks);
/** The most work of a plan: the budget, and the longer search for a guest whose search the budget cuts (Dulan 2026-12-28). */
const limit = () => SOFT.workBudget.value * SOFT.workLonger.value;
/** The search was cut by the work budget or the time limit (not by the search's width: beam, candidateLimit). */
const budgetCut = (acc: Acc) => acc.cuts > 0;
/** No route search so far was cut or trimmed: what it did not find, it proved (audit C review I1). */
const proven = (acc: Acc) => acc.cuts === 0 && acc.trims === 0;
/** The later route families of a search may use this share of the work budget (WP1-09 review; builder, to confirm with Dulan). */
const RESERVE = 0.5;
/** Options are shown in this order of roles. */
const ROLE_ORDER = { best: 0, slower: 1, alternative: 2 } as const;
/** The budget or the time is used up (a pure check: records nothing). */
const over = (acc: Acc) => work(acc) >= limit() || performance.now() > acc.deadline;
/** Called only where work would be skipped: records why the search stops. */
function spent(acc: Acc): boolean {
  if (work(acc) >= limit()) {
    if (!acc.truncation.has("workBudget")) acc.diagnostics.push({ stage: "routing", at: "work budget", detail: `stopped after ${acc.searches} searches and ${acc.routesTried} routes, ${work(acc)} work units (workBudget ${SOFT.workBudget.value} × workLonger ${SOFT.workLonger.value})` });
    acc.truncation.add("workBudget");
    acc.cuts++;
    return true;
  }
  if (performance.now() > acc.deadline) {
    if (!acc.truncation.has("timeout")) acc.diagnostics.push({ stage: "routing", at: "time limit", detail: `stopped after ${acc.searches} searches and ${acc.routesTried} routes` });
    acc.truncation.add("timeout");
    acc.cuts++;
    return true;
  }
  return false;
}
/**
 * One route search, counted, with its cuts recorded (the found list cut to candidateLimit; partial routes dropped by the beam).
 * `from`: the first route family to try; `family`: the family that gave the routes (-1: none, or the budget is spent).
 */
function search1(p: Profile, k: Knowledge, acc: Acc, need?: string[], from = 0): { routes: Route[]; family: number } {
  if (spent(acc)) return { routes: [], family: -1 };
  acc.searches++;

  const stats: SearchStats = { found: 0, beamPruned: 0 };
  const routes = candidateRoutes(p, k, stats, need, from);
  if (stats.found > SOFT.candidateLimit.value) acc.truncation.add("candidateLimit");
  if ((stats.beamPruned ?? 0) > 0) acc.truncation.add("beam");
  if (stats.found > SOFT.candidateLimit.value || (stats.beamPruned ?? 0) > 0) acc.trims++;
  acc.searchSteps += stats.made ?? 0;
  return { routes, family: stats.family ?? -1 };
}
/** The sets of `size` items of `xs`, in order (asked stops to drop, WP1-14). */
function subsets<T>(xs: T[], size: number, from = 0): T[][] {
  if (size === 0) return [[]];
  const out: T[][] = [];
  for (let i = from; i <= xs.length - size; i++) for (const rest of subsets(xs, size - 1, i + 1)) out.push([xs[i], ...rest]);
  return out;
}
const familyName = (f: number) => `${ROUTE_FAMILIES[f].season ? "in season" : "out of season"}${ROUTE_FAMILIES[f].stretch ? ", stretched" : ""}`;

const planned = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));
const routeText = (r: Route) => `${r.skeleton}|${r.direction}|${r.bases.map((b) => b.stop).join(",")}`;

/** A must-do is kept only by a real planned occurrence: itself, or its typed stand-in that is in the days (WP1-05, audit A04).
 * Every candidate here passed the checker, which tests the substitution's reason and alternative. */
const mustKept = (it: Itinerary, m: string) => {
  const ids = planned(it);
  return ids.includes(m) || it.substitutions.some((s) => s.ref === m && ids.includes(s.replacedBy));
};
/** The line of a must-do done as its stand-in, by the swap's reason (gate review I2; re-review: "no open day fits" is not "closed"). */
const swapKey = (r: string) => (r === "closed" ? "mustDoSwapped" : r === "noOpenDay" ? "mustDoSwappedNoDay" : "mustDoSwappedGroup");
/** The guest line of a must-do Best match leaves out, by its typed record (gate review I2, M5; wording: builder, to confirm with
 * Dulan): "does not fit" only for a true noFit; a stand-in that was tried for a closed must-do (`via`) says the must-do is closed. */
function mustKey(u: Unresolved | undefined, t: KThing | undefined, exclude: readonly string[]): string {
  if (!u) return "mustDoMissing";
  if (u.via != null || u.reason === "closed") return "mustDoClosed";
  if (u.reason === "age" || u.reason === "kids") return "mustDoKids";
  if (u.reason === "tooHard") return "mustDoTooHard";
  if (u.reason === "alreadyIn" && u.other) return "mustDoAlreadyIn";
  if (u.reason === "notOffered") return "mustDoNotOffered";
  return u.reason === "noFit" && t && onlyAt(t, exclude) ? "mustDoExcluded" : "mustDoMissing";
}
/** Every stop the thing is listed at is one the guest asked us to skip. */
const onlyAt = (t: KThing, exclude: readonly string[]) => {
  const at = [t.stop, t.driveStop, ...Object.keys(t.drives)].filter((x): x is string => !!x);
  return at.length > 0 && at.every((x) => exclude.includes(x));
};
/** A ticked chip ("chip-surf") is kept when one of its things is in the days. */
const chipKept = (it: Itinerary, c: string, k: Knowledge) => planned(it).some((id) => `chip-${k.things[id]?.chip}` === c);
/** The tiles the guest picked that the trip does not serve, as their typed records (WP1-12), in the guest's tile order. */
const tileMisses = (c: Cand) => c.p.tiles.flatMap((t) => c.it.unresolved.filter((u) => u.kind === "tile" && u.ref === t));
/** The guest text of each tile reason, under Kotiya2.reason in messages/en.json. */
const TILE_KEY: Partial<Record<Unresolved["reason"], string>> = { noStop: "tileNoStop", noneNear: "tileNoneNear", noFit: "tileNoFit" };
/** Every mandatory thing the guest asked for (must-dos, ticked chips) is in the trip. */
const keepsAll = (c: Cand, k: Knowledge) => c.p.mustDo.every((m) => mustKept(c.it, m)) && c.p.chips.every((ch) => chipKept(c.it, ch, k));

/**
 * The checked trips of one night count: routes (only those of `only` skeletons when given) -> buildItinerary -> validate = [].
 * When no trip comes out and the guest has must-dos, the routes are searched again without needing a must-do's stop as a base;
 * the scheduler then still tries each must-do and says why when it does not fit (S03-05; builder reading, to confirm with Dulan).
 */
function attempt(p0: Profile, n: number, k: Knowledge, acc: Acc, only?: Set<string>, freeMust = false): Cand[] {
  const p: Profile = { ...p0, nights: n };
  const g = guestOf(p);
  // the stay stops that answer the first tile (Dulan 2026-12-19, answer 2)
  const tile = p.surprise ? null : (p.tiles[0] ?? null);
  const firstStops = tile && FIRST_TILE_STOPS[tile] ? Object.values(k.stops).filter((s) => s.roles.includes("stay") && FIRST_TILE_STOPS[tile](s)).map((s) => s.id).sort() : [];
  const run = (routeP: Profile, label: string): Cand[] => {
    const out = families(routeP, label);
    // No built trip has a stop for the first choice: search again with one of those stops needed as a base, before any trip says
    // "no trip that stays near it fits". The cut ranks by preScore, which gives those stops no priority (review I-1); and the
    // first choice wins over the season (Dulan 2026-12-19, N-1): this search may use route types out of season or stretched, as a
    // needed stop allows, and the trip's season reason says honestly when the month is not the best.
    if (firstStops.length && !out.some((c) => hasFirstTileStop(c.it.stays, k, tile!))) {
      acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `no trip with a first-tile stop; searched again with one needed${label}` });
      // counted and its cuts recorded like any search (WP1-06, audit A07: this search passed no stats); trimmed or cut, it proves
      // no "no trip that stays near it fits" (audit C review I1)
      const before = acc.cuts + acc.trims;
      out.push(...families(routeP, `${label}, first-tile stop needed`, firstStops));
      if (acc.cuts + acc.trims !== before) acc.firstTrimmed = true;
    }
    return out;
  };
  // The routes of the first route family that gives any; when none of them passes the checker (after repair), the next family's
  // routes, until a checked trip or the work budget ends (WP1-09, audit A09: the search used to stop at the first family that gave
  // any route, so a trip at the asked nights from a later family was never tried). A route already tried is not built again (a
  // stretched family repeats the routes that need no stretching). With `only` (home nights), a family with none of those route types
  // in its season is skipped.
  // The later families share half the work budget (RESERVE): the other half stays for what comes after them (the must-do stops
  // let go, the nights near the asked ones), most of what they had before WP1-09 (review: up to 4 families could use the whole budget at the
  // asked nights, so a trip at other nights the planner found before was no longer reached).
  const families = (routeP: Profile, label: string, need?: string[]): Cand[] => {
    const tried = new Set<string>();
    const fits = (f: number) => !only || [...only].some((id) => (p.month == null || !!k.skeletons[id]?.months.includes(p.month)) === ROUTE_FAMILIES[f].season);
    const half = limit() * RESERVE;
    for (let from = 0; ;) {
      const { routes, family } = search1(routeP, k, acc, need, from);
      // the first search is as it always was (its "no route" diagnostic too); a later family that gives no route ends the search
      if (from > 0 && family < 0) return [];
      const fresh = routes.filter((r) => !tried.has(routeText(r)));
      for (const r of routes) tried.add(routeText(r));
      const ofType = fresh.filter((r) => !only || only.has(r.skeleton)).length;
      const out = from === 0 || ofType ? build(fresh, label, from > 0 ? half : Infinity) : [];
      if (out.length || family < 0) return out;
      // the budget cut the build: spent() says so (workBudget), no "passes the checker" line
      if (spent(acc)) return out;
      let next = family + 1;
      while (next < ROUTE_FAMILIES.length && !fits(next)) next++;
      if (next >= ROUTE_FAMILIES.length) return out;
      const why = work(acc) >= half ? ""
        : !fresh.length ? "gave only routes already tried"
        : !ofType ? `gave no route of this night's route types (${[...(only ?? [])].sort().join(", ")})`
        : `gave ${ofType} new route${ofType === 1 ? "" : "s"}; none passes the checker`;
      if (!why) {
        // the share of the later families is used up: the rest of the budget is kept
        acc.truncation.add("workBudget");
        acc.cuts++;
        acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `no checked trip from the route family "${familyName(family)}"; "${familyName(next)}" not tried: the later route families used their half of the work budget (${work(acc)} of ${limit()})${label}` });
        return out;
      }
      acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `the route family "${familyName(family)}" ${why}; trying "${familyName(next)}"${label}` });
      from = next;
    }
  };
  // stopAt: a later family's routes are built only while the work is under the later families' share (see families)
  const build = (all: Route[], label: string, stopAt = Infinity): Cand[] => {
    const routes = all.filter((r) => !only || only.has(r.skeleton));
    if (!routes.length) { if (!over(acc)) acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `no route${label}` }); return []; }
    const out: Cand[] = [];
    for (const route of routes) {
      if (spent(acc) || work(acc) >= stopAt) break;
      acc.routesTried++;
      acc.routeNights += n * Math.max(1, p.tiles.length);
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
  // freeMust: the routes need no must-do stop (the search for the first-choice trip, WP1-16 review I1); the trips still try each
  // must-do and say why when it does not fit
  if (freeMust && p.mustDo.length) return run({ ...p, mustDo: [] }, ", must-do stops not required");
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

/**
 * The candidates for the profile: fixed nights (the asked nights, else the closest that work: -1, +1, -2, +2 … within 3-35;
 * S07-15; with asked stops only when `moveNights`: WP1-14), or home (no nights): the in-season route types at their own nights, then out of season, then the nights near those
 * (the same closest search; final review I4).
 */
function search(p: Profile, k: Knowledge, acc: Acc, moveNights = false): { cands: Cand[]; closest: Reason | null } {
  const near = (from: number[], label: string, asked: number | null): { cands: Cand[]; closest: Reason | null } => {
    for (let d = 1; d <= MAX_NIGHTS - MIN_NIGHTS; d++) {
      for (const base of from) {
        for (const n of [base - d, base + d]) {
          if (n < MIN_NIGHTS || n > MAX_NIGHTS) continue;
          if (spent(acc)) return { cands: [], closest: null };
          const cands = attempt(p, n, k, acc);
          if (!cands.length) continue;
          acc.diagnostics.push({ stage: "nights", at: label, detail: `no trip; closest ${n}` });
          return { cands, closest: asked != null ? { key: "closestNights", params: { asked, nights: n } } : null };
        }
      }
    }
    return { cands: [], closest: null };
  };
  if (p.nights != null) {
    const cands = attempt(p, p.nights, k, acc);
    // With asked stops, the asked nights are not moved here: planTrips first drops only the stops that block, at the asked nights
    // (Dulan 2026-12-19, "Offer a longer option"; WP1-14, defect N2: 3 nights + Trincomalee became 16 nights here).
    return cands.length || (p.include.length && !moveNights) ? { cands, closest: null } : near([p.nights], `nights ${p.nights}`, p.nights);
  }
  const cands: Cand[] = [];
  const tried = new Set<number>();
  // in-season skeletons first; out of season only when none gives a trip (S06-08)
  for (const inSeason of [true, false]) {
    if (cands.length) break;
    for (const [n, only] of [...homeNights(p, k, inSeason)].sort((x, y) => x[0] - y[0])) { tried.add(n); cands.push(...attempt(p, n, k, acc, only)); }
  }
  if (cands.length || !tried.size) return { cands, closest: null };
  // home: the computed nights gave nothing (an asked stop, for example): the nights near them, every route type (final review I4)
  return near([...tried].sort((x, y) => x - y), "home nights", null);
}

/**
 * The final check over the options as they ship (audit G): `validateResult` with the guest's full answers. A failing option is
 * dropped with a diagnostic, and the rest checked again until none fails; a failing Best match drops every option. Exported for the
 * regression test (audit-g-final-gate.test.ts).
 */
export function finalGate(options: PlanOption[], k: Knowledge, p: Profile, acc: Pick<Acc, "diagnostics">, ev: SearchEvidence, run: SearchRun): PlanOption[] {
  let dropped = false;
  for (;;) {
    if (!options.length) return options;
    // after a drop, a record that pointed at the dropped option is said again from what is shown (reviewer M1): Best match is not
    // thrown away for a line about another trip
    if (dropped) options = options.map((o) => repoint(o, options, k, ev));
    const v = validateResult(options, k, guestOf({ ...p, nights: options[0].itinerary.totalNights }), ev, run);
    if (!v.length) return options;
    const bad = new Set(v.map((x) => x.option));
    for (const i of [...bad].sort((x, y) => x - y)) {
      const o = options[i];
      acc.diagnostics.push({ stage: "validate", at: `final check, ${o.role} ${o.itinerary.id}`, detail: `dropped: ${v.filter((x) => x.option === i).map((x) => `${x.rule} at ${x.at}`).join("; ")}` });
    }
    if (bad.has(0)) {
      acc.diagnostics.push({ stage: "validate", at: "final check", detail: "Best match failed the final check: no option is shown" });
      return [];
    }
    options = options.filter((_, i) => !bad.has(i));
    dropped = true;
  }
}

/**
 * A shown option's records that point at another option ("another option has it", "the longer trip has it"), said again when no
 * shown option has it any more (a dropped option had it), from the search's evidence (audit C): notWithOthers ("does not fit in this
 * trip with your other answers": a trip that had it failed the final check), noTripFits only for a stop tried alone in a search
 * that was not cut, notChecked when the search was cut.
 */
function repoint(o: PlanOption, os: PlanOption[], k: Knowledge, ev: SearchEvidence): PlanOption {
  const others = os.filter((x) => x !== o);
  const stayAt = (x: PlanOption, s: string) => x.itinerary.stays.some((y) => y.stop === s && y.nights > 0);
  const gone = (u: Unresolved) =>
    (u.kind === "include" && u.reason === "otherOption" && !others.some((x) => stayAt(x, u.ref)))
    || (u.kind === "include" && u.reason === "needsNights" && !others.some((x) => x.longer != null && x.itinerary.totalNights > o.itinerary.totalNights && stayAt(x, u.ref)))
    || (u.kind === "firstTile" && u.reason === "otherOption" && !others.some((x) => hasFirstTileStop(x.itinerary.stays, k, u.ref)));
  const moved = o.itinerary.unresolved.filter(gone);
  if (!moved.length) return o;
  const keyOf = (u: Unresolved) => (u.kind === "include" ? stopKey(u.ref) : firstTileKey(u.ref));
  const reasonOf = (u: Unresolved): MissReason => u.kind === "firstTile" ? (ev.firstFits ? "notWithOthers" : ev.cut || !ev.firstChecked ? "notChecked" : "noTripFits")
    : ev.fits.includes(u.ref) ? "notWithOthers" : ev.alone.includes(u.ref) ? "noTripFits" : "notChecked";
  const lines = new Map(moved.map((u) => [keyOf(u), reasonOf(u) === "notChecked" ? (u.kind === "include" ? "we did not get to check a night here; ask our crew" : FIRST_NOT_CHECKED) : "does not fit in this trip with your other answers"]));
  const it = {
    ...o.itinerary,
    unresolved: o.itinerary.unresolved.map((u): Unresolved => (gone(u) ? { ...u, reason: reasonOf(u) } : u)),
    provisional: o.itinerary.provisional.map((x) => { const key = x.slice(0, x.indexOf(":")); return lines.has(key) ? `${key}: ${lines.get(key)}` : x; }),
  };
  return { ...o, itinerary: it };
}

export function planTrips(a: Answers, k: Knowledge, opts: PlanOptions = {}): PlanResult {
  const meter: Meter = { schedules: 0, checks: 0 };
  return metered(meter, () => plan(a, k, opts, meter));
}

function plan(a: Answers, k: Knowledge, opts: PlanOptions, meter: Meter): PlanResult {
  const t0 = performance.now();
  const p = toProfile(a); // bad input is refused, not changed (research §21)
  // A chip comes from a fixed list on the page, so an unknown chip is bad input, refused (S01-02; WP1-01, audit A06); a chip is known
  // when some thing carries its chip tag. An unknown must-do or asked stop is NOT refused: an old link may name one we no longer
  // offer, and the trip says so (Dulan 2026-12-19, answer 4: "no longer offered; ask our crew").
  for (const c of p.chips) if (!Object.values(k.things).some((t) => t.tags?.[c])) throw new RangeError(`unknown chip ${c.replace(/^chip-/, "")}`);
  // Every trip starts and ends at the airport (the gateway): excluding it is bad input, refused (research §21). Found by the
  // Task 10 property test: every night count failed, so one call took 55-90 s and gave no trip.
  for (const s of p.exclude) if (k.stops[s]?.region === "gateway") throw new RangeError(`${s} is where every trip starts and ends; it cannot be excluded`);
  // a stop both asked for and excluded is bad input, refused (final review I4)
  for (const s of p.include) if (p.exclude.includes(s)) throw new RangeError(`${s} is both asked for and excluded`);
  const acc: Acc = { routesTried: 0, built: 0, passed: 0, searches: 0, searchSteps: 0, routeNights: 0, meter, cuts: 0, trims: 0, firstTrimmed: false, diagnostics: [], truncation: new Set(), deadline: opts.timeoutMs != null ? t0 + opts.timeoutMs : Infinity };
  let { cands, closest } = search(p, k, acc);

  // The first tile's stop (Dulan 2026-12-19, answer 2): when some trips have a night at a stop for the first tile, only those.
  // The others carry "first <tile>: …" (repair's assemble) and are shown only when no trip has one.
  // A trip of up to SOFT.shortTripMax nights (a short route or a route type) is "thin" when it plans nothing for the first tile:
  // its stop for the tile has no planned thing whose main tag is the tile (the tile's typed record noFit or noneNear), or, for a
  // tile with no stop kind (Adventure, Local life …), nothing is planned for it. Days are planned at the guest's pace, so for a
  // Relaxed guest this means nothing there fits the Relaxed limits. A thin trip does not keep the first choice (Dulan 2026-12-27,
  // "Always, few stops" and "Park only if activity": a far stop such as a park only with an activity there): trips that keep it
  // come first; then the trips without the stop (nearer, and honest: "first <tile>: …", firstTileMissing) that plan a thing for the
  // first tile; then the other trips without the stop that are not thin; then, when every trip is thin, the ones without the stop;
  // a thin trip with the stop and nothing planned for the tile only when nothing else is left (WP1-13 review 4).
  const tile = p.surprise ? null : (p.tiles[0] ?? null);
  const noFirst = (c: Cand) => !!tile && c.it.unresolved.some((u) => u.kind === "firstTile" && u.ref === tile);
  // A far interest stop with nothing planned for it (Dulan 2026-12-27, "Park only if activity"; WP1-13 review 3): in a short route
  // (`short:`), a stop is an interest stop when the guest did not ask for it (not an asked stop, not a stop of a must-do); it is far
  // when its road from the airport is longer than SOFT.airportDrive (180 min, a light airport day). Such a stop is in the trip only
  // for the guest's tiles, so it must plan, on its own days, at least one thing whose main tag is one of the tiles (Beaches: a beach
  // stop is enough; its days are the days that end there or leave from it). Otherwise the trip is thin. Nearer stops and asked
  // stops are not checked here.
  const asked = new Set([...p.include, ...p.mustDo.flatMap((id) => { const t = k.things[id]; return t ? [t.stop, t.driveStop, ...Object.keys(t.drives)] : []; })]);
  const leg = (a: string, b: string) => k.legs.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  const fromAirport = (s: string) => leg("airport", s)?.minutes ?? Infinity;
  // A stopover (WP1-13 review 4) is not an idle interest stop: a stop of 1 night where going straight from the stop before it to the
  // stop after it would pass the day's road limit: SOFT.airportDrive (180 min) when that drive starts or ends at the airport, else
  // DRIVE_LIMIT (360 min), or no allowed road. The stop before the first stay and after the last is the airport. Example: airport >
  // Kandy 1 > Nuwara Eliya: airport to Nuwara Eliya is 330 min, over 180, so Kandy breaks the drive. Polonnaruwa 2 nights is not.
  // It must also be on the way (below).
  const stopover = (it: Itinerary, i: number) => {
    if (it.stays[i].nights !== 1) return false;
    const prev = it.stays[i - 1]?.stop ?? "airport", next = it.stays[i + 1]?.stop ?? "airport";
    if (prev === next) return false;
    const l = leg(prev, next);
    if (l?.allowed && l.minutes <= (prev === "airport" || next === "airport" ? SOFT.airportDrive.value : DRIVE_LIMIT)) return false;
    // on the way: through the stop at most SOFT.stopoverDetour longer than straight (Kandy to Nuwara Eliya: 210 + 190 = 400 against
    // 330, 70 more; Wilpattu to Sigiriya: 400 against 230, 170 more, a detour) (WP1-13 review 5)
    const via = (leg(prev, it.stays[i].stop)?.minutes ?? Infinity) + (leg(it.stays[i].stop, next)?.minutes ?? Infinity);
    return !l || !l.allowed || via <= l.minutes + SOFT.stopoverDetour.value;
  };
  // a stay at a stop the guest did not ask for, far from the airport, not a stopover, where the trip's days (those that end there or
  // leave from it) plan nothing whose main tag is one of the tiles; a beach stop is allowed for a beach guest only (Dulan 2026-12-28,
  // "Only for beach guests")
  const idleStay = (it: Itinerary) => p.tiles.length > 0 &&
    it.stays.some(({ stop, nights }, i) => nights > 0 && stop !== "airport" && !asked.has(stop) && fromAirport(stop) > SOFT.airportDrive.value &&
      !(p.tiles.includes("beach") && k.stops[stop]?.kind === "beach") && !stopover(it, i) &&
      !it.days.some((d) => (d.stop === stop || d.from === stop) && d.items.some((i) => i.kind !== "free" && p.tiles.some((t) => k.things[i.thing]?.tags[t] === "primary"))));
  const idleFar = (it: Itinerary) => it.source.kind === "built" && it.source.skeleton.startsWith("short:") && idleStay(it);
  const thin = (c: Cand) => !!tile && c.it.totalNights <= SOFT.shortTripMax.value &&
    (c.it.unresolved.some((u) => u.kind === "tile" && u.ref === tile && u.reason !== "noStop") || idleFar(c.it));
  // A stop chosen for the guest's feelings where the trip plans nothing for them (Dulan 2026-12-28, "Skip such stops"; the same idea
  // as "Park only if activity"): idleStay above, for any trip. Example: Sinharaja for a Relaxed Local life guest, whose gem mines
  // (6 h) are over a Relaxed day (5 h); or a stop with nothing for the feelings near it at all (WP1-15 review).
  // Such a trip gives way to a trip without such a stop that serves as much (paceOk): every asked stop it stays at, every tile it
  // serves, every must-do and chip it keeps, no open item when it has none. When no such trip exists it stays (the honest last resort).
  const idleTrip = (it: Itinerary) => !p.surprise && idleStay(it);
  const byScore = (x: Cand, y: Cand) => y.score.total - x.score.total || (x.it.id < y.it.id ? -1 : x.it.id > y.it.id ? 1 : 0);
  const paceOk = (cs: Cand[]): Cand[] => {
    const miss = new Map(cs.map((c) => [c, new Set(c.it.unresolved.filter((u) => u.kind === "tile" || u.kind === "firstTile").map((u) => u.ref))]));
    // the must-dos and chips each trip keeps, by name (WP1-15 review 2: "keeps all or not" let a trip with a must-do give way to one
    // with none)
    const kept = new Map(cs.map((c) => [c, new Set([...p.mustDo.filter((m) => mustKept(c.it, m)), ...p.chips.filter((ch) => chipKept(c.it, ch, k))])]));
    /** d serves at least what c serves (and has no open item when c has none: the result's "exact" may rest on any option). */
    const atLeast = (d: Cand, c: Cand) => p.include.every((s) => stays(d, s) || !stays(c, s)) && [...kept.get(c)!].every((x) => kept.get(d)!.has(x)) &&
      (!d.it.provisional.length || !!c.it.provisional.length) && [...miss.get(d)!].every((r) => miss.get(c)!.has(r));
    const idle = new Set(cs.filter((c) => idleTrip(c.it)));
    if (!idle.size) return cs;
    const clean = cs.filter((c) => !idle.has(c));
    let keep = cs.filter((c) => !idle.has(c) || !clean.some((d) => atLeast(d, c)));
    // Best match (pickThree: the top score) never loses what the old one served: when the old one gives way, the best trip without
    // such a stop that serves at least as much is Best match, so the trips scoring above it go too.
    const b0 = [...cs].sort(byScore)[0];
    if (b0 && !keep.includes(b0)) {
      const d = clean.filter((x) => atLeast(x, b0)).sort(byScore)[0];
      keep = keep.filter((c) => byScore(d, c) <= 0);
    }
    return keep;
  };
  // The must-dos come before the first choice (Dulan 2026-12-19, WP0 question 2, "Show both as options"; WP1-16, defect T1): when
  // some trips keep more of the guest's must-dos than others, only those go on to the first-choice order below, so Best match keeps
  // the must-do; another option keeps the first choice (firstChoice, below). The must-dos are counted by name (a typed stand-in
  // counts, as in mustKept). Ticked chips keep their place after the first choice (poolOf).
  const mustCount = (c: Cand) => p.mustDo.filter((m) => mustKept(c.it, m)).length;
  /** The must-dos planned as themselves (not as an open alternative). */
  const mustOwn = (c: Cand) => { const ids = planned(c.it); return p.mustDo.filter((m) => ids.includes(m)).length; };
  // the trips that keep the most must-dos; among them, those that plan the most must-dos as themselves: a must-do closed on some
  // days is planned on an open day first, its open alternative only when no trip has an open day for it (audit D, Dulan
  // 2026-12-28, "Plan Yala on open day"; builder reading for the choice between trips, to confirm with Dulan)
  const mustFirst = (cs: Cand[]): Cand[] => {
    const top = Math.max(0, ...cs.map(mustCount));
    const most = top ? cs.filter((c) => mustCount(c) === top) : cs;
    const own = Math.max(0, ...most.map(mustOwn));
    return own ? most.filter((c) => mustOwn(c) === own) : most;
  };
  // the same order for the trips at the asked nights and for the longer trips with every asked stop (WP1-14)
  const narrow = (cands: Cand[], label: string): Cand[] => paceOk(narrowFirst(mustFirst(cands), label));
  const narrowFirst = (cands: Cand[], label: string): Cand[] => {
    if (cands.some((c) => !noFirst(c) && !thin(c))) return cands.filter((c) => !noFirst(c) && !thin(c));
    if (cands.length && tile) acc.diagnostics.push({ stage: "routing", at: `first ${tile}`, detail: `no trip with a stop for the first tile and a planned thing for it; planned without it${label}` });
    // order: trips without the stop that plan a thing for the first tile (Beaches: a beach stop), then other trips without the stop,
    // then a thin trip, only when nothing else is left
    const serves = (c: Cand) => !thin(c) && (tile === "beach" ? !noFirst(c) : c.it.days.some((d) => d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.tags[tile!] === "primary")));
    if (cands.some(serves)) return cands.filter(serves);
    if (cands.some((c) => !thin(c))) return cands.filter((c) => !thin(c));
    // every trip is thin: the trips without the stop (they say so) before a trip with the stop and nothing planned for the tile
    if (cands.some(noFirst)) return cands.filter(noFirst);
    return cands;
  };
  // one candidate per itinerary id (the first found); when some keep every must-do and chip, only those (research §13)
  const poolOf = (cs: Cand[]): Cand[] => {
    const seen = new Set<string>();
    const one = cs.filter((c) => (seen.has(c.it.id) ? false : (seen.add(c.it.id), true)));
    const keep = one.filter((c) => keepsAll(c, k));
    return keep.length ? keep : one;
  };
  /** The trip keeps the first choice: a night at its stop and a planned thing for it. */
  const keepsFirst = (c: Cand) => !noFirst(c) && !thin(c);
  /** What the asked-stop search looks for: a trip that keeps every must-do (Q5, WP1-16) and the first choice. */
  const goal = (c: Cand) => keepsFirst(c) && mustCount(c) === p.mustDo.length;
  const stays = (c: Cand, s: string) => c.it.stays.some((x) => x.stop === s && x.nights > 0);
  const missingAt = (c: Cand) => p.include.filter((s) => !stays(c, s));
  /** An asked stop that can have a night: a stay stop we know, not closed in the month. An unknown or closed stop never fits. */
  const canStay = (s: string) => !!k.stops[s]?.roles.includes("stay") && !(p.month != null && k.stops[s].months[p.month]?.closed);
  /** A search share: stop at `until` work units, and say the search was cut (workBudget), as the later route families do. */
  const cutAt = (until: number, what: string) => () => {
    if (spent(acc)) return true;
    if (work(acc) < until) return false;
    if (!acc.truncation.has("workBudget")) acc.diagnostics.push({ stage: "routing", at: `include ${p.include.join(",")}`, detail: `${what} stopped at its share of the work budget (${work(acc)} of ${limit()})` });
    acc.truncation.add("workBudget");
    acc.cuts++;
    return true;
  };
  // the asked stops a trip stays at
  const count = (c: Cand) => p.include.length - missingAt(c).length;
  // The asked-stop search after the plain one (below) may use half the work left (RESERVE; builder, to confirm with Dulan): the
  // trip without asked stops and the longer trip always get the other half. A normal answer of 3-4 asked stops needs far less.
  const share = () => work(acc) + (limit() - work(acc)) * RESERVE;

  // Nothing builds with every asked stop (WP1-14, defects N2 and T2; Dulan 2026-12-19, "Plan without it" and "Offer a longer
  // option"; Dulan 2026-12-28, "First interest wins"): the nights stay the asked ones.
  // (1) As before (bfae7ce): every asked stop we know but one, each in turn (a stop we do not know, or closed, never fits), with the
  //     whole budget: a few searches for 3-4 stops.
  // (2) While no trip found keeps the first choice: each asked stop not yet seen in a trip is tried alone, so a stop that never fits
  //     is left out at once; then the stops that fit, one fewer at a time, until a trip keeps the first choice. Trips found before a
  //     cut are kept. At most half the work left (share); a cut says so.
  // (3) Still no trip that keeps the first choice: the trip without asked stops too.
  // Best match is the trip that keeps the first choice with the most asked stops (below); the "most places" trip keeps the most.
  let found: Cand[] = [];
  /** Asked stops some trip at the asked nights stays at; asked stops tried alone at the asked nights in a search that was not cut
   * (audit C: only that proves "no trip fits"); asked stops tried alone at all (each is tried once). */
  const fitsAsked = new Set<string>(), triedAlone = new Set<string>(), aloneRan = new Set<string>();
  /** The trips with only `keep` of the asked stops; one stop alone counts as tried only when no part of its search was cut or
   * trimmed (beam, candidateLimit: audit C review I1). */
  const tryAlone = (keep: string[]): Cand[] => {
    const before = acc.cuts + acc.trims;
    const got = note(find(keep));
    if (keep.length === 1) { aloneRan.add(keep[0]); if (acc.cuts + acc.trims === before) triedAlone.add(keep[0]); }
    return got;
  };
  const find = (keep: string[]) => { const q: Profile = { ...p, include: keep }; return p.nights != null ? attempt(q, p.nights, k, acc) : search(q, k, acc).cands; };
  const note = (got: Cand[]) => { for (const c of got) for (const s of p.include) if (stays(c, s)) fitsAsked.add(s); found.push(...got); return got; };
  // "Must-do wins" (Dulan 2026-12-28): when every trip with all the asked stops leaves out a must-do, the asked-stop search runs
  // too, so Best match keeps the must-do with as many asked stops as fit (WP1-16 review I2); the trips with every asked stop stay
  // in the pool (for the other options).
  const all = cands;
  const mustLostAll = p.mustDo.length > 0 && cands.length > 0 && !cands.some((c) => mustCount(c) === p.mustDo.length);
  const askedRan = (!cands.length || mustLostAll) && p.include.length > 0 && !over(acc);
  if (askedRan) {
    note(all);
    // one asked stop was already tried alone, with every asked stop (proved only when no search so far was cut or trimmed)
    if (p.include.length === 1) { aloneRan.add(p.include[0]); if (proven(acc)) triedAlone.add(p.include[0]); }
    const known = p.include.filter(canStay);
    const tried = new Set<string>([[...p.include].sort().join(",")]);
    const tryKeep = (keep: string[]) => { const key = [...keep].sort().join(","); if (tried.has(key)) return; tried.add(key); tryAlone(keep); };
    const top = known.length < p.include.length ? known.length : known.length - 1;
    if (top >= 1) for (const keep of subsets(known, top)) { if (spent(acc)) break; tryKeep(keep); }
    const firstWith = (size: number) => found.some((c) => goal(c) && count(c) >= size);
    if (!firstWith(1) && top >= 2) {
      const cut = cutAt(share(), "the search for the asked stops that fit");
      const fit: string[] = [];
      for (const s of known) {
        if (fitsAsked.has(s)) { fit.push(s); continue; }
        if (aloneRan.has(s)) continue;
        if (cut()) break;
        if (tryAlone([s]).length) fit.push(s);
      }
      outer: for (let size = Math.min(fit.length, top - 1); size >= 2 && !firstWith(size); size--) {
        for (const keep of subsets(fit, size)) { if (cut()) break outer; tryKeep(keep); }
      }
    }
    // the first choice wins over asked stops (Dulan 2026-12-28), and the must-dos over the first choice (Q5, WP1-16): the trip
    // without them, when no trip with them keeps both
    const plain = !found.some(goal) && !spent(acc) ? find([]) : [];
    cands = [...found, ...plain];
    if (cands.length && !all.length) acc.diagnostics.push({ stage: "routing", at: `include ${p.include.join(",")}`, detail: `no trip with every asked stop; planned with ${found.length ? `at most ${Math.max(...found.map(count))} of them` : "none of them"}${plain.length ? ", and without them" : ""}` });
    // no trip at the asked nights even without the asked stops: the nights near them, as before (with the stops, then without)
    if (!cands.length && p.nights != null && !over(acc)) {
      ({ cands, closest } = search(p, k, acc, true));
      if (!cands.length && !over(acc)) {
        ({ cands, closest } = search({ ...p, include: [] }, k, acc));
        if (cands.length) acc.diagnostics.push({ stage: "routing", at: `include ${p.include.join(",")}`, detail: "no trip with the asked stops; planned without them" });
      }
      found = [];
    }
  }

  // "First interest wins" (Dulan 2026-12-28): among the trips that keep the first choice, only those with the most asked stops
  const narrowed = poolOf(narrow(cands, ""));
  const topCount = Math.max(0, ...narrowed.map(count));
  const pool = found.length && narrowed.every(keepsFirst) ? narrowed.filter((c) => count(c) === topCount) : narrowed;
  const byId = new Map(pool.map((c) => [c.it.id, c]));
  const option = (role: PlanOption["role"], c: Cand): PlanOption => ({ role, itinerary: c.it, score: c.score.total, reasons: reasons(c.it, c.score, c.p, k), extras: c.extras });
  let options: PlanOption[] = pickThree(pool.map((c) => ({ it: c.it, route: c.route, score: c.score }))).map((x) => option(x.role, byId.get(x.it.id)!));
  const first = options.length ? byId.get(options[0].itinerary.id)! : null;
  const lacks = first ? missingAt(first) : [];
  /** Names in a guest line: "Ella", "Ella and Yala", "Ella, Kitulgala and Yala" (sorted). */
  const join = (n: string[]) => { n = [...n].sort(); return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`; };
  const names = (ss: string[]) => join(ss.map((s) => k.stops[s]?.name ?? s));

  // "Show both as options" (Dulan 2026-12-19, WP0 question 2; WP1-16, defect T1): Best match keeps the must-do; when it does not
  // keep the first choice because of a must-do, another option keeps the first choice: the best trip at Best match's nights that
  // keeps it (in the usual order), shown with what it leaves out ("keepsFirstChoice"). Best match says the first choice is in
  // another option (firstTileOtherTrip; its typed record otherOption).
  let firstChoice: Cand | null = null;
  if (first && tile && p.mustDo.length && !keepsFirst(first)) {
    const cs = poolOf(paceOk(cands.filter((c) => keepsFirst(c) && c.it.totalNights === first.it.totalNights && mustCount(c) < mustCount(first))));
    const pick = (cs: Cand[]) => { const x = pickThree(cs.map((c) => ({ it: c.it, route: c.route, score: c.score })))[0]; return x ? cs.find((c) => c.it.id === x.it.id)! : null; };
    firstChoice = pick(cs);
    // none among the trips found: Best match's nights are searched again with routes that need no must-do stop, first with the asked
    // stops Best match keeps, then without asked stops (WP1-16 review I1: "show both" needs the first-choice trip when one fits)
    const n0 = first.it.totalNights;
    for (const keep of [p.include.filter((s) => stays(first, s)), []]) {
      if (firstChoice || spent(acc)) break;
      const got = attempt({ ...p, include: keep }, n0, k, acc, undefined, true);
      firstChoice = pick(poolOf(paceOk(got.filter((c) => keepsFirst(c) && c.it.totalNights === n0 && mustCount(c) < mustCount(first)))));
      if (!keep.length) break;
    }
  }
  /** The must-dos Best match keeps that the first-choice option leaves out, by name. */
  const mustLost = firstChoice && first ? join(p.mustDo.filter((m) => mustKept(first.it, m) && !mustKept(firstChoice!.it, m)).map((m) => k.things[m]?.name ?? m)) : "";

  // Does a stop Best match lacks fit at the asked nights at all? Each one not yet known is tried alone, so "needs more nights" is
  // said only of a stop that does not fit at the asked nights (WP1-14 review 2), and "no trip fits" only of a stop tried alone in
  // a search that was not cut (audit C); a stop the budget did not reach is "not checked".
  const lackKnown = lacks.filter(canStay);
  if (first && askedRan) {
    for (const s of lackKnown) if (!fitsAsked.has(s) && !aloneRan.has(s) && !spent(acc)) tryAlone([s]);
  }
  const needsMore = (s: string) => p.nights != null && triedAlone.has(s) && !fitsAsked.has(s);

  // The longer trip (Dulan 2026-12-19, "Offer a longer option": "another option adds the nights the stop needs"; the cap "Up to 2 ×
  // nights", Dulan 2026-12-28): Best match's trip plus the asked stops it lacks, at the fewest extra nights up to
  // SOFT.askedStopFactor × the asked nights (an unknown or closed stop never blocks the others). It keeps the asked stops Best match
  // keeps and the first interest (WP1-14 review 3). Only when no such trip fits: (1) the asked stops Best match keeps are let go,
  // the fewest first; (2) then each lacking stop that does not fit at the asked nights, on its own, again with the kept stops first;
  // (3) the first interest is let go only when no trip keeps it, and the trip says so (longerForStopNoFirst).
  const longer: Cand[] = [];
  if (first && p.nights != null && !closest && lackKnown.length) {
    const cut = cutAt(limit(), "the search for a longer trip");
    const top = Math.min(MAX_NIGHTS, Math.floor(p.nights * SOFT.askedStopFactor.value));
    const kept = p.include.filter((s) => stays(first, s));
    const needFirst = keepsFirst(first);
    // the longer trip keeps the must-dos Best match keeps ("Must-do wins", Dulan 2026-12-28; WP1-16 review M2)
    const needMust = mustCount(first);
    const alone = lackKnown.filter(needsMore);
    const groups: string[][] = [lackKnown, ...(lackKnown.length > 1 ? alone.map((s) => [s]) : [])];
    let fallback: Cand[] = [], fallbackAny: Cand[] = [];
    search: for (const add of groups) {
      for (let drop = 0; drop <= kept.length; drop++) {
        const sets = subsets(kept, kept.length - drop).map((ks) => [...ks, ...add]);
        for (let n = p.nights + 1; n <= top; n++) {
          const got: Cand[] = [];
          for (const set of sets) { if (cut()) break search; got.push(...attempt({ ...p, include: set }, n, k, acc)); }
          const good = got.filter((c) => (!needFirst || keepsFirst(c)) && mustCount(c) >= needMust);
          if (good.length) { longer.push(...good); acc.diagnostics.push({ stage: "nights", at: `include ${p.include.join(",")}`, detail: `a longer trip at ${n} nights${drop ? `, without ${drop} of the asked stops Best match keeps` : ""}` }); break search; }
          const withMust = got.filter((c) => mustCount(c) >= needMust);
          if (withMust.length && !fallback.length) fallback = withMust;
          if (got.length && !fallbackAny.length) fallbackAny = got;
        }
      }
    }
    if (!longer.length && fallback.length) {
      longer.push(...fallback);
      acc.diagnostics.push({ stage: "nights", at: `include ${p.include.join(",")}`, detail: "a longer trip only without the first interest" });
    }
    // last: a longer trip without a must-do Best match keeps; it says so (longerForStopNoMust; WP1-16 review M2)
    if (!longer.length && fallbackAny.length) {
      longer.push(...fallbackAny);
      acc.diagnostics.push({ stage: "nights", at: `include ${p.include.join(",")}`, detail: "a longer trip only without a must-do Best match keeps" });
    }
    if (!longer.length && !over(acc)) acc.diagnostics.push({ stage: "nights", at: `include ${p.include.join(",")}`, detail: `no longer trip with an asked stop Best match lacks, up to ${top} nights` });
  }
  // the most asked stops first, then the usual order
  const lmax = Math.max(0, ...longer.map(count));
  const lpool = poolOf(narrow(longer.filter((c) => count(c) === lmax), ", longer trip"));
  const lbest = pickThree(lpool.map((c) => ({ it: c.it, route: c.route, score: c.score })))[0];
  const lc = lbest ? lpool.find((c) => c.it.id === lbest.it.id)! : null;
  // The "most places" trip: at the asked nights, more asked stops than Best match (Dulan 2026-12-28, "First interest wins": another
  // option keeps as many asked stops as fit); the best score among them. When Best match says the first tile's stop does not fit,
  // no trip with that stop at the same nights is shown (the line stays true).
  const most = first && lacks.length ? poolOf(found).filter((c) => count(c) > count(first) && c.it.totalNights === first.it.totalNights &&
    !(tile && noFirst(first) && hasFirstTileStop(c.it.stays, k, tile)))
    .sort((x, y) => count(y) - count(x) || y.score.total - x.score.total || (x.it.id < y.it.id ? -1 : 1))[0] ?? null : null;
  // the longer trip only when it stays at an asked stop that no trip shown at the asked nights has
  // Dulan 2026-12-28 ("Drop 'most places'"): when the first-choice trip is shown (a must-do clashes with the first choice) and a longer
  // trip has asked stops Best match lacks, the 3 trips are Best match, the first-choice trip and the longer trip: the "most places"
  // trip is dropped in this case only. Never more than 3 trips.
  const dropMost = !!firstChoice && !!most && !!lc && lacks.some((s) => stays(lc, s));
  if (dropMost) acc.diagnostics.push({ stage: "routing", at: `include ${p.include.join(",")}`, detail: "the first-choice trip and the longer trip are shown; the trip with the most asked stops is not (Dulan 2026-12-28)" });
  const shown = lc && lacks.some((s) => stays(lc, s) && !(most && !dropMost && stays(most, s))) ? lc : null;
  // The options (Dulan 2026-12-28, "Drop Slower pace"): Best match, then the "most places" trip, then the longer trip, in the
  // Alternative's place; Slower pace keeps its place only while one is free.
  const extra: PlanOption[] = [];
  if (firstChoice && !options.some((o) => o.itinerary.id === firstChoice!.it.id)) {
    byId.set(firstChoice.it.id, firstChoice);
    extra.push({ ...option("alternative", firstChoice), keeps: { key: "keepsFirstChoice", params: { tile: k.tags[tile!]?.name ?? tile!, things: mustLost } } });
  }
  if (most && !dropMost && !options.some((o) => o.itinerary.id === most.it.id) && !extra.some((x) => x.itinerary.id === most.it.id)) {
    byId.set(most.it.id, most);
    extra.push({ ...option("alternative", most), keeps: { key: "keepsAskedStops", params: { stops: names(lacks.filter((s) => stays(most, s))) } } });
  }
  if (shown && p.nights != null && !extra.some((x) => x.itinerary.id === shown.it.id)) {
    byId.set(shown.it.id, shown);
    const params = { nights: shown.it.totalNights, extra: shown.it.totalNights - p.nights, stops: names(lacks.filter((s) => stays(shown, s))) };
    // without the first interest only when no longer trip keeps it, and then it says so (WP1-14 review 3)
    // it says what it lacks: a must-do Best match keeps (longerForStopNoMust), the first choice (longerForStopNoFirst), also when Best
    // match lacks the first choice (WP1-16 review M2)
    const lostMust = first ? p.mustDo.filter((m) => mustKept(first.it, m) && !mustKept(shown.it, m)).map((m) => k.things[m]?.name ?? m) : [];
    const noFirst1 = !!tile && !keepsFirst(shown);
    const tname = tile ? (k.tags[tile]?.name ?? tile) : "";
    const lkey: Reason = lostMust.length ? (noFirst1 && tile ? { key: "longerForStopNoMustFirst", params: { ...params, things: join(lostMust), tile: tname } } : { key: "longerForStopNoMust", params: { ...params, things: join(lostMust) } })
      : noFirst1 && tile ? { key: "longerForStopNoFirst", params: { ...params, tile: tname } } : { key: "longerForStop", params };
    extra.push({ ...option("alternative", shown), longer: lkey });
  }
  if (extra.length) {
    const rest = options.filter((o) => o.role === "slower" && !extra.some((x) => x.itinerary.id === o.itinerary.id));
    options = [options[0], ...rest.slice(0, Math.max(0, 2 - extra.length)), ...extra.slice(0, 2)].sort((x, y) => ROLE_ORDER[x.role] - ROLE_ORDER[y.role]);
  }
  // A shown trip without a stop for the first tile says the truth when another shown option has one: its typed record is
  // otherOption, not "no trip … fits" (WP1-16: Best match that keeps a must-do in place of the first choice; also the "most places"
  // and longer trips of WP1-14, whose record said no trip fits while Best match had the stop).
  if (tile && FIRST_TILE_STOPS[tile]) {
    const fk = firstTileKey(tile);
    const hasStop = (o: PlanOption) => hasFirstTileStop(o.itinerary.stays, k, tile);
    options = options.map((o) => {
      if (hasStop(o) || !options.some((x) => x !== o && hasStop(x))) return o;
      if (!o.itinerary.unresolved.some((u) => u.kind === "firstTile" && u.ref === tile && u.reason === "noTripFits")) return o;
      const c = byId.get(o.itinerary.id)!;
      const it = {
        ...c.it,
        provisional: c.it.provisional.map((x) => (x.startsWith(`${fk}:`) ? `${fk}: does not fit in this trip with your other answers; another option has it` : x)),
        unresolved: c.it.unresolved.map((u): Unresolved => (u.kind === "firstTile" && u.ref === tile ? { ...u, reason: "otherOption" } : u)),
      };
      byId.set(it.id, { ...c, it });
      return { ...o, itinerary: it };
    });
  }
  // "No trip that stays near it fits" only when proven (audit C; Dulan 2026-12-28, "Search longer"): a checked trip with a stop for
  // it makes it notWithOthers ("does not fit in this trip with your other answers"); a search for it that was cut or trimmed (audit C
  // review I1) makes it notChecked, and its line says we did not get to check
  // (a thin trip, with the stop and nothing planned for the tile, does not keep the first choice: Dulan 2026-12-27, "Park only if
  // activity"; so it is no trip that fits)
  const firstFits = !!tile && cands.some((c) => hasFirstTileStop(c.it.stays, k, tile) && !thin(c));
  if (tile && (firstFits || budgetCut(acc) || acc.firstTrimmed)) {
    const fk = firstTileKey(tile);
    const why: MissReason = firstFits ? "notWithOthers" : "notChecked";
    const line = firstFits ? "does not fit in this trip with your other answers" : FIRST_NOT_CHECKED;
    options = options.map((o) => {
      if (!o.itinerary.unresolved.some((u) => u.kind === "firstTile" && u.ref === tile && u.reason === "noTripFits")) return o;
      const c = byId.get(o.itinerary.id)!;
      const it = {
        ...c.it,
        provisional: c.it.provisional.map((x) => (x.startsWith(`${fk}:`) ? `${fk}: ${line}` : x)),
        unresolved: c.it.unresolved.map((u): Unresolved => (u.kind === "firstTile" && u.ref === tile && u.reason === "noTripFits" ? { ...u, reason: why } : u)),
      };
      byId.set(it.id, { ...c, it });
      return { ...o, itinerary: it };
    });
  }
  // Each shown trip says why it lacks an asked stop ("stop <id>: …" and a typed record, as includedStops reads it): needsNights only
  // for a stop that does not fit at the asked nights and that the shown longer trip has (WP1-14 review 2).
  const needs = (s: string) => !!shown && stays(shown, s) && needsMore(s);
  /** needsNights in a guest line only while the longer trip is still shown (a dropped one is not; reviewer M1, M4). */
  const needsShown = (s: string) => needs(s) && options.some((o) => o.itinerary.id === shown!.it.id);
  options = options.map((o) => {
    const c = byId.get(o.itinerary.id)!;
    const miss = missingAt(c);
    if (!miss.length) return o;
    // the reason of each missing stop: needsNights; otherOption (another shown option stays there, WP1-14 review 3); then, with
    // proof only (audit C): noTripFits for a stop no one can stay at, or tried alone in a search that was not cut, with no trip;
    // notWithOthers for a stop some trip at the asked nights stays at; else notChecked (the search did not get to it)
    const why = (s: string): MissReason => needs(s) && c !== shown ? "needsNights"
      : options.some((x) => x.itinerary.id !== o.itinerary.id && x.itinerary.stays.some((y) => y.stop === s && y.nights > 0)) ? "otherOption"
      : fitsAsked.has(s) ? "notWithOthers"
      : !canStay(s) || triedAlone.has(s) ? "noTripFits" : "notChecked";
    const LINE: Partial<Record<MissReason, string>> = {
      needsNights: "needs more nights than asked; the longer trip has it", otherOption: "does not fit in this trip with your other answers; another option has it",
      notWithOthers: "does not fit in this trip with your other answers", noTripFits: "no trip with a night here fits your answers",
      notChecked: "we did not get to check a night here; ask our crew",
    };
    const it = {
      ...c.it,
      provisional: [...c.it.provisional, ...miss.map((s) => `${stopKey(s)}: ${LINE[why(s)]}`)],
      unresolved: [...c.it.unresolved, ...miss.map((s): Unresolved => ({ kind: "include", ref: s, reason: why(s) }))],
    };
    byId.set(it.id, { ...c, it });
    return { ...o, itinerary: it };
  });

  // The final check (audit G, 2026-12-28; builder, to confirm with Dulan): the options above were changed after the checker passed
  // them (records and lines added, checked then against a sub-search's asked stops). Every shipped option is checked again as it
  // ships, with the guest's full answers at its own nights, and the records that point at the other options are tested
  // (validateResult). An option that fails is dropped, never shipped (its earlier form was checked against other answers, so it is
  // no safe fallback); the others are checked again, since their records may point at it. When Best match fails, nothing ships:
  // "needs-assistance" (the other options' records and roles rest on it).
  // The search's evidence, carried in the result for the result check (audit C): it reads these flags, never runs the search.
  const evidence: SearchEvidence = {
    cut: budgetCut(acc),
    firstChecked: !acc.firstTrimmed,
    nights: p.nights,
    alone: [...triedAlone].filter((s) => !fitsAsked.has(s)).sort(),
    fits: [...new Set([...fitsAsked, ...options.flatMap((o) => o.itinerary.stays.filter((x) => x.nights > 0 && p.include.includes(x.stop)).map((x) => x.stop))])].sort(),
    firstFits: !!tile && (options.some((o) => hasFirstTileStop(o.itinerary.stays, k, tile)) || firstFits),
  };
  options = finalGate(options, k, p, acc, evidence, { truncation: [...acc.truncation], searchComplete: acc.truncation.size === 0 });
  // the options as they ship (a record said again after a drop: reviewer M1); the lines below read only shown options
  for (const o of options) byId.set(o.itinerary.id, { ...byId.get(o.itinerary.id)!, it: o.itinerary });

  const best = options.length ? byId.get(options[0].itinerary.id)! : null;
  const target = p.nights ?? best?.it.totalNights ?? null;
  const conflicts: Reason[] = [];
  if (best) {
    for (const m of p.mustDo) {
      // the guest sees its name; a thing we do not know has only its id (Dulan 2026-12-19, answer 4)
      const thing = k.things[m]?.name ?? m;
      if (planned(best.it).includes(m)) continue;
      // done as its stand-in: the guest is told, with the true cause (gate review I2; wording: builder, to confirm with Dulan)
      const swap = best.it.substitutions.find((x) => x.kind === "mustDo" && x.ref === m && planned(best.it).includes(x.replacedBy));
      if (swap) {
        conflicts.push({ key: swapKey(swap.reason), params: { thing, other: k.things[swap.replacedBy]?.name ?? swap.replacedBy } });
        continue;
      }
      // a thing we do not plan is "no longer offered", not "does not fit" (final review M2); else the line names the typed reason
      const offered = !!k.things[m] && plannable(k.things[m]);
      const u = best.it.unresolved.find((x) => x.kind === "mustDo" && x.ref === m);
      const key = !offered ? "mustDoNotOffered" : mustKey(u, k.things[m], p.exclude);
      conflicts.push(u?.reason === "alreadyIn" && u.other ? { key, params: { thing, other: k.things[u.other]?.name ?? u.other } } : { key, params: { thing } });
    }
    for (const c of p.chips) {
      if (!chipKept(best.it, c, k)) {
        const chip = chipName(c.slice("chip-".length), k);
        // no month known: the line names none (WP1-12 review)
        conflicts.push(p.month != null ? { key: "chipMissing", params: { chip, month: MONTHS[p.month] } } : { key: "chipMissingNoMonth", params: { chip } });
      }
    }
    const mustNames = join(p.mustDo.filter((m) => mustKept(best.it, m)).map((m) => k.things[m]?.name ?? m));
    const mustBlocks = (s: string) => mustCount(best) > 0 && found.some((c) => stays(c, s) && c.it.totalNights === best.it.totalNights && mustCount(c) < mustCount(best));
    // the first choice is what blocks it only when a checked trip at Best match's nights stays there without the first choice
    // (audit C re-review: else the line names no cause, "another option has a stay there")
    const firstBlocks = (s: string) => !!tile && keepsFirst(best) && found.some((c) => stays(c, s) && c.it.totalNights === best.it.totalNights && !keepsFirst(c));
    // from Best match's own stays (target T2: a stop that is in the trip is never said to be missing)
    for (const s of missingAt(best)) {
      const stop = k.stops[s]?.name ?? s;
      conflicts.push(needsShown(s) ? { key: "includeNeedsNights", params: { stop, asked: p.nights!, nights: shown!.it.totalNights } }
        // the must-do is what blocks it: a trip at Best match's nights stays there with fewer must-dos ("Must-do wins", WP1-16 review)
        : options.some((o) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0)) ? (mustBlocks(s) ? { key: "includeOtherTripMust", params: { stop, things: mustNames } } : (firstBlocks(s) ? { key: "includeOtherTrip", params: { stop } } : { key: "includeOtherOptionStay", params: { stop } }))
        : best.it.unresolved.some((u) => u.kind === "include" && u.ref === s && u.reason === "notChecked") ? { key: "includeNotChecked", params: { stop } }
        : { key: "includeMissing", params: { stop } });
    }
    // the first choice is in another option (WP1-16): said once, in place of the first tile's own line
    const shownFirst = !!firstChoice && options.some((o) => o.itinerary.id === firstChoice!.it.id);
    if (tile && shownFirst) conflicts.push({ key: "firstTileOtherTrip", params: { tile: k.tags[tile]?.name ?? tile, things: mustLost } });
    // Best match's own record says another option has a stop for it: the line says so, not "no trip … fits" (WP1-16 review)
    else if (tile && noFirst(best)) {
      // the line follows Best match's own record: another option has it; a trip with it was dropped by the final check (audit B
      // review, minor 3); the search was cut (audit C); else no trip fits
      const r = best.it.unresolved.find((u) => u.kind === "firstTile" && u.ref === tile)?.reason;
      const key = r === "otherOption" ? "firstTileOtherOption" : r === "notWithOthers" ? "firstTileNotThisTrip" : r === "notChecked" ? "firstTileNotChecked" : "firstTileMissing";
      conflicts.push({ key, params: { tile: k.tags[tile]?.name ?? tile } });
    }
    // every other tile the guest picked that Best match does not serve, with its typed reason (WP1-12, tourism panel F-16/F-17);
    // the first tile's missing stop is already said by firstTileMissing
    for (const u of tileMisses(best)) {
      if (u.ref === tile && (noFirst(best) || shownFirst)) continue;
      // no month in these lines: "noneNear" may come from the month, the children's ages or walking (WP1-12 review)
      conflicts.push({ key: TILE_KEY[u.reason] ?? "tileNoFit", params: { tile: k.tags[u.ref]?.name ?? u.ref } });
    }
    if (p.month == null) conflicts.push({ key: "provisionalMonth", params: {} });
  }
  const whole = options.map((o) => byId.get(o.itinerary.id)!).filter((c) => c.it.totalNights === target && keepsAll(c, k));
  let status: PlanResult["status"] = !options.length ? "needs-assistance"
    // a picked tile Best match does not serve costs "exact" (WP1-12, F-17; builder, to confirm with Dulan)
    : (best != null && missingAt(best).length > 0) || (best != null && (noFirst(best) || tileMisses(best).length > 0)) ? "alternatives"
    : whole.some((c) => !c.it.provisional.length) ? "exact"
    : whole.length ? "provisional"
    : "alternatives";

  // the guest lines and the status, checked against the trips as they ship (gate review I2, M1): a result whose lines or status do
  // not hold ships no option ("needs-assistance"), as when Best match fails the final check
  const lineFaults = options.length ? resultLines(options, k, guestOf({ ...p, nights: options[0].itinerary.totalNights }), evidence,
    { truncation: [...acc.truncation], searchComplete: acc.truncation.size === 0, status, asked: a.nights, closest, conflicts }) : [];
  for (const v of lineFaults) acc.diagnostics.push({ stage: "validate", at: `result option ${v.option}`, detail: `${v.rule} at ${v.at}` });
  if (lineFaults.length) { options = []; status = "needs-assistance"; conflicts.length = 0; }

  return {
    status, options, asked: a.nights, nights: best?.it.totalNights ?? a.nights ?? 0, closest, conflicts,
    searchComplete: acc.truncation.size === 0, evidence,
    truncation: [...acc.truncation].sort(),
    versions: { algo: ALGO_VERSION, rules: RULES_VERSION, data: k.version },
    trace: {
      inputHash: dataVersion(a), who: p.who, tiles: p.tiles, month: p.month, nights: a.nights,
      routesTried: acc.routesTried, built: acc.built, passed: acc.passed, ms: performance.now() - t0,
      searches: acc.searches, work: work(acc), longer: work(acc) > SOFT.workBudget.value,
      schedules: meter.schedules, checks: meter.checks, searchSteps: acc.searchSteps, routeNights: acc.routeNights,
    },
    diagnostics: acc.diagnostics,
  };
}
