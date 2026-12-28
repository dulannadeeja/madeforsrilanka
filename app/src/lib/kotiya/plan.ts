// planTrips: the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 9; research §13 result shape; S01-06/07, S03-05, S07-15,
// S08-19, S10-16, S10-21). answers -> profile -> routes -> built, checked and repaired trips -> score -> 3 roles -> reasons.
// Pure and deterministic: no random, no time budget. `trace.ms` is the only clock value and never changes a decision.
import { plannable, type Knowledge } from "./knowledge/types";
import { MONTHS, chipName, reasons, type Diagnostic, type PlanOption, type PlanResult, type Reason, type Truncation } from "./explain/explain";
import { guestOf, toProfile, type Answers, type Profile } from "./profile/profile";
import { pickThree } from "./rank/pick";
import { scoreItinerary, type Score } from "./rank/score";
import { buildItinerary } from "./repair/repair";
import { ROUTE_FAMILIES, candidateRoutes, nearThings, type Route, type SearchStats } from "./routing/routes";
import { SOFT } from "./rules/soft";
import { DAY_LIMIT, DRIVE_LIMIT } from "@/lib/trips/day-load";
import { nearBase, suitable } from "./schedule/days";
import { loadData, thingLoad } from "./schedule/load";
import type { Itinerary, MissReason, Unresolved } from "./types";
import { FIRST_TILE_STOPS, hasFirstTileStop, stopKey } from "./validate/rules";
import { validate } from "./validate/validate";
import { ALGO_VERSION, RULES_VERSION, dataVersion } from "./version";

export { CHIPS_SHOWN, chipsFor, reasons } from "./explain/explain";
export type { Diagnostic, PlanOption, PlanResult, PlanTrace, Reason, Truncation } from "./explain/explain";

const MIN_NIGHTS = 3, MAX_NIGHTS = 35;
type Cand = { it: Itinerary; route: Route; score: Score; extras: Record<string, string[]>; p: Profile };
type Acc = {
  routesTried: number; built: number; passed: number; searches: number; diagnostics: Diagnostic[];
  truncation: Set<Truncation>;
  // performance.now() after which the search stops (planTrips' optional timeoutMs); Infinity = no time limit
  deadline: number;
};
/** Planner options. `timeoutMs`: a wall-clock limit, separate from the deterministic work budget (R12.17); off by default, so the
 * same answers always give the same result. */
export type PlanOptions = { timeoutMs?: number };

/**
 * The work spent so far: each route search and each route built counts 1 (WP1-06, audit A05). Over SOFT.workBudget, or past the
 * deadline, the search stops; the truncation says why, once.
 */
const work = (acc: Acc) => acc.searches + acc.routesTried;
/** The later route families of a search may use this share of the work budget (WP1-09 review; builder, to confirm with Dulan). */
const RESERVE = 0.5;
/** Options are shown in this order of roles. */
const ROLE_ORDER = { best: 0, slower: 1, alternative: 2 } as const;
/** The budget or the time is used up (a pure check: records nothing). */
const over = (acc: Acc) => acc.searches + acc.routesTried >= SOFT.workBudget.value || performance.now() > acc.deadline;
/** Called only where work would be skipped: records why the search stops. */
function spent(acc: Acc): boolean {
  if (acc.searches + acc.routesTried >= SOFT.workBudget.value) {
    if (!acc.truncation.has("workBudget")) acc.diagnostics.push({ stage: "routing", at: "work budget", detail: `stopped after ${acc.searches} searches and ${acc.routesTried} routes (workBudget ${SOFT.workBudget.value})` });
    acc.truncation.add("workBudget");
    return true;
  }
  if (performance.now() > acc.deadline) {
    if (!acc.truncation.has("timeout")) acc.diagnostics.push({ stage: "routing", at: "time limit", detail: `stopped after ${acc.searches} searches and ${acc.routesTried} routes` });
    acc.truncation.add("timeout");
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
function attempt(p0: Profile, n: number, k: Knowledge, acc: Acc, only?: Set<string>): Cand[] {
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
      // counted and its cuts recorded like any search (WP1-06, audit A07: this search passed no stats)
      out.push(...families(routeP, `${label}, first-tile stop needed`, firstStops));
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
    const half = SOFT.workBudget.value * RESERVE;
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
        acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `no checked trip from the route family "${familyName(family)}"; "${familyName(next)}" not tried: the later route families used their half of the work budget (${work(acc)} of ${SOFT.workBudget.value})${label}` });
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

export function planTrips(a: Answers, k: Knowledge, opts: PlanOptions = {}): PlanResult {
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
  const acc: Acc = { routesTried: 0, built: 0, passed: 0, searches: 0, diagnostics: [], truncation: new Set(), deadline: opts.timeoutMs != null ? t0 + opts.timeoutMs : Infinity };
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
  const idleFar = (it: Itinerary) => it.source.kind === "built" && it.source.skeleton.startsWith("short:") &&
    it.stays.some(({ stop, nights }, i) => nights > 0 && stop !== "airport" && !asked.has(stop) && fromAirport(stop) > SOFT.airportDrive.value &&
      !(p.tiles.includes("beach") && k.stops[stop]?.kind === "beach") && !stopover(it, i) &&
      !it.days.some((d) => (d.stop === stop || d.from === stop) && d.items.some((i) => i.kind !== "free" && p.tiles.some((t) => k.things[i.thing]?.tags[t] === "primary"))));
  const thin = (c: Cand) => !!tile && c.it.totalNights <= SOFT.shortTripMax.value &&
    (c.it.unresolved.some((u) => u.kind === "tile" && u.ref === tile && u.reason !== "noStop") || idleFar(c.it));
  // A stop chosen for the guest's feelings where nothing for them fits the guest's pace (Dulan 2026-12-28, "Skip such stops"; the
  // same idea as "Park only if activity"): the stop has things near it whose main tag is one of the tiles and that suit the guest,
  // but none fits an empty full day at the pace, counted as the scheduler counts it (thingLoad; the pace's day and drive caps, the
  // Relaxed free time), and the trip's days there plan nothing for the tiles. Example: Sinharaja for a Relaxed Local life guest,
  // whose gem mines (6 h) are over a Relaxed day (5 h).
  // Allowed all the same: the airport and stops near it (road at most SOFT.airportDrive), asked and must-do stops, stopovers, and
  // beach stops (a beach stay is a rest, not only there for the feelings; builder, to confirm with Dulan). A trip with such a stop comes after the trips without one (paceOk, in narrow below).
  const data = loadData(k);
  const capT = Math.min(p.dayCap, DAY_LIMIT) - (p.pace === "relaxed" ? SOFT.relaxedFreeMinutes.value : 0), capD = Math.min(p.driveCap, DRIVE_LIMIT);
  const idleMemo = new Map<string, boolean>();
  const paceIdle = (stop: string) => {
    if (!idleMemo.has(stop)) {
      const near = Object.values(k.things).filter((t) => suitable(t, p) && p.tiles.some((g) => t.tags?.[g] === "primary") && !!t.drives && nearBase(t, stop));
      idleMemo.set(stop, near.length > 0 && !near.some((t) => { const l = thingLoad(t.id, stop, data); return l.total <= capT && l.drive <= capD; }));
    }
    return idleMemo.get(stop)!;
  };
  const idleForPace = (it: Itinerary) => !p.surprise && it.stays.some(({ stop, nights }, i) => nights > 0 && stop !== "airport" && !asked.has(stop) &&
    fromAirport(stop) > SOFT.airportDrive.value && k.stops[stop]?.kind !== "beach" && !stopover(it, i) && paceIdle(stop) &&
    // and the trip's own days plan nothing for the tiles there (the scheduler may still fit one on the day it arrives or leaves)
    !it.days.some((d) => (d.stop === stop || d.from === stop) && d.items.some((x) => x.kind !== "free" && p.tiles.some((g) => k.things[x.thing]?.tags[g] === "primary"))));
  /** Among the trips that keep as many asked stops and serve the same tiles, those without such a stop when there are any: no
   * asked stop and no tile is lost for it. */
  const paceOk = (cs: Cand[]): Cand[] => {
    const levels = new Map<string, Cand[]>();
    const level = (c: Cand) => `${count(c)}|${c.it.unresolved.filter((u) => u.kind === "tile" || u.kind === "firstTile").map((u) => u.ref).sort().join(",")}`;
    for (const c of cs) levels.set(level(c), [...(levels.get(level(c)) ?? []), c]);
    const keep = new Set<Cand>();
    for (const g of levels.values()) { const ok = g.filter((c) => !idleForPace(c.it)); for (const c of ok.length ? ok : g) keep.add(c); }
    return cs.filter((c) => keep.has(c));
  };
  // the same order for the trips at the asked nights and for the longer trips with every asked stop (WP1-14)
  const narrow = (cands: Cand[], label: string): Cand[] => paceOk(narrowFirst(cands, label));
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
  const stays = (c: Cand, s: string) => c.it.stays.some((x) => x.stop === s && x.nights > 0);
  const missingAt = (c: Cand) => p.include.filter((s) => !stays(c, s));
  /** An asked stop that can have a night: a stay stop we know, not closed in the month. An unknown or closed stop never fits. */
  const canStay = (s: string) => !!k.stops[s]?.roles.includes("stay") && !(p.month != null && k.stops[s].months[p.month]?.closed);
  /** A search share: stop at `until` work units, and say the search was cut (workBudget), as the later route families do. */
  const cutAt = (until: number, what: string) => () => {
    if (spent(acc)) return true;
    if (work(acc) < until) return false;
    if (!acc.truncation.has("workBudget")) acc.diagnostics.push({ stage: "routing", at: `include ${p.include.join(",")}`, detail: `${what} stopped at its share of the work budget (${work(acc)} of ${SOFT.workBudget.value})` });
    acc.truncation.add("workBudget");
    return true;
  };
  // the asked stops a trip stays at
  const count = (c: Cand) => p.include.length - missingAt(c).length;
  // The asked-stop search after the plain one (below) may use half the work left (RESERVE; builder, to confirm with Dulan): the
  // trip without asked stops and the longer trip always get the other half. A normal answer of 3-4 asked stops needs far less.
  const share = () => work(acc) + (SOFT.workBudget.value - work(acc)) * RESERVE;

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
  /** Asked stops some trip at the asked nights stays at; asked stops tried alone at the asked nights. */
  const fitsAsked = new Set<string>(), triedAlone = new Set<string>();
  const find = (keep: string[]) => { const q: Profile = { ...p, include: keep }; return p.nights != null ? attempt(q, p.nights, k, acc) : search(q, k, acc).cands; };
  const note = (got: Cand[]) => { for (const c of got) for (const s of p.include) if (stays(c, s)) fitsAsked.add(s); found.push(...got); return got; };
  const askedRan = !cands.length && p.include.length > 0 && !over(acc);
  if (askedRan) {
    // one asked stop was already tried alone, with every asked stop
    if (p.include.length === 1) triedAlone.add(p.include[0]);
    const known = p.include.filter(canStay);
    const tried = new Set<string>([[...p.include].sort().join(",")]);
    const tryKeep = (keep: string[]) => { const key = [...keep].sort().join(","); if (tried.has(key)) return; tried.add(key); if (keep.length === 1) triedAlone.add(keep[0]); note(find(keep)); };
    const top = known.length < p.include.length ? known.length : known.length - 1;
    if (top >= 1) for (const keep of subsets(known, top)) { if (spent(acc)) break; tryKeep(keep); }
    const firstWith = (size: number) => found.some((c) => keepsFirst(c) && count(c) >= size);
    if (!firstWith(1) && top >= 2) {
      const cut = cutAt(share(), "the search for the asked stops that fit");
      const fit: string[] = [];
      for (const s of known) {
        if (fitsAsked.has(s)) { fit.push(s); continue; }
        if (triedAlone.has(s)) continue;
        if (cut()) break;
        triedAlone.add(s);
        if (note(find([s])).length) fit.push(s);
      }
      outer: for (let size = Math.min(fit.length, top - 1); size >= 2 && !firstWith(size); size--) {
        for (const keep of subsets(fit, size)) { if (cut()) break outer; tryKeep(keep); }
      }
    }
    // the first choice wins over asked stops (Dulan 2026-12-28): the trip without them, when no trip with them keeps it
    const plain = !found.some(keepsFirst) && !spent(acc) ? find([]) : [];
    cands = [...found, ...plain];
    if (cands.length) acc.diagnostics.push({ stage: "routing", at: `include ${p.include.join(",")}`, detail: `no trip with every asked stop; planned with ${found.length ? `at most ${Math.max(...found.map(count))} of them` : "none of them"}${plain.length ? ", and without them" : ""}` });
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
  /** Stop names in a guest line: "Ella", "Ella and Yala", "Ella, Kitulgala and Yala" (by name). */
  const names = (ss: string[]) => {
    const n = ss.map((s) => k.stops[s]?.name ?? s).sort();
    return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
  };

  // Does a stop Best match lacks fit at the asked nights at all? Each one not yet known is tried alone, so "needs more nights" is
  // said only of a stop that does not fit at the asked nights (WP1-14 review 2).
  const lackKnown = lacks.filter(canStay);
  if (first && p.nights != null && !closest && askedRan) {
    for (const s of lackKnown) if (!fitsAsked.has(s) && !triedAlone.has(s) && !spent(acc)) { triedAlone.add(s); note(find([s])); }
  }
  const needsMore = (s: string) => p.nights != null && triedAlone.has(s) && !fitsAsked.has(s);

  // The longer trip (Dulan 2026-12-19, "Offer a longer option": "another option adds the nights the stop needs"; the cap "Up to 2 ×
  // nights", Dulan 2026-12-28): Best match's trip plus the asked stops it lacks, at the fewest extra nights up to
  // SOFT.askedStopFactor × the asked nights (an unknown or closed stop never blocks the others). It keeps the asked stops Best match
  // keeps and the first interest (WP1-14 review 3). Only when no such trip fits: (1) the asked stops Best match keeps are let go,
  // the fewest first; (2) then each lacking stop that does not fit at the asked nights, on its own, again with the kept stops first;
  // (3) the first interest is let go only when no trip keeps it, and the trip says so (longerForStopNoFirst).
  const longer: Cand[] = [];
  let longerFirst = true;
  if (first && p.nights != null && !closest && lackKnown.length) {
    const cut = cutAt(SOFT.workBudget.value, "the search for a longer trip");
    const top = Math.min(MAX_NIGHTS, Math.floor(p.nights * SOFT.askedStopFactor.value));
    const kept = p.include.filter((s) => stays(first, s));
    const needFirst = keepsFirst(first);
    const alone = lackKnown.filter(needsMore);
    const groups: string[][] = [lackKnown, ...(lackKnown.length > 1 ? alone.map((s) => [s]) : [])];
    let fallback: Cand[] = [];
    search: for (const add of groups) {
      for (let drop = 0; drop <= kept.length; drop++) {
        const sets = subsets(kept, kept.length - drop).map((ks) => [...ks, ...add]);
        for (let n = p.nights + 1; n <= top; n++) {
          const got: Cand[] = [];
          for (const set of sets) { if (cut()) break search; got.push(...attempt({ ...p, include: set }, n, k, acc)); }
          const good = needFirst ? got.filter(keepsFirst) : got;
          if (good.length) { longer.push(...good); acc.diagnostics.push({ stage: "nights", at: `include ${p.include.join(",")}`, detail: `a longer trip at ${n} nights${drop ? `, without ${drop} of the asked stops Best match keeps` : ""}` }); break search; }
          if (got.length && !fallback.length) fallback = got;
        }
      }
    }
    if (!longer.length && fallback.length) {
      longer.push(...fallback);
      longerFirst = false;
      acc.diagnostics.push({ stage: "nights", at: `include ${p.include.join(",")}`, detail: "a longer trip only without the first interest" });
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
  const shown = lc && lacks.some((s) => stays(lc, s) && !(most && stays(most, s))) ? lc : null;
  // The options (Dulan 2026-12-28, "Drop Slower pace"): Best match, then the "most places" trip, then the longer trip, in the
  // Alternative's place; Slower pace keeps its place only while one is free.
  const extra: PlanOption[] = [];
  if (most && !options.some((o) => o.itinerary.id === most.it.id)) {
    byId.set(most.it.id, most);
    extra.push({ ...option("alternative", most), keeps: { key: "keepsAskedStops", params: { stops: names(lacks.filter((s) => stays(most, s))) } } });
  }
  if (shown && p.nights != null) {
    byId.set(shown.it.id, shown);
    const params = { nights: shown.it.totalNights, extra: shown.it.totalNights - p.nights, stops: names(lacks.filter((s) => stays(shown, s))) };
    // without the first interest only when no longer trip keeps it, and then it says so (WP1-14 review 3)
    extra.push({ ...option("alternative", shown), longer: longerFirst ? { key: "longerForStop", params } : { key: "longerForStopNoFirst", params: { ...params, tile: k.tags[tile!]?.name ?? tile! } } });
  }
  if (extra.length) {
    const rest = options.filter((o) => o.role === "slower" && !extra.some((x) => x.itinerary.id === o.itinerary.id));
    options = [options[0], ...rest.slice(0, Math.max(0, 2 - extra.length)), ...extra].sort((x, y) => ROLE_ORDER[x.role] - ROLE_ORDER[y.role]);
  }
  // Each shown trip says why it lacks an asked stop ("stop <id>: …" and a typed record, as includedStops reads it): needsNights only
  // for a stop that does not fit at the asked nights and that the shown longer trip has (WP1-14 review 2).
  const needs = (s: string) => !!shown && stays(shown, s) && needsMore(s);
  const elsewhere = (s: string) => fitsAsked.has(s) || options.some((o) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0));
  options = options.map((o) => {
    const c = byId.get(o.itinerary.id)!;
    const miss = missingAt(c);
    if (!miss.length) return o;
    // the reason of each missing stop: needsNights; otherOption (another shown option stays there, WP1-14 review 3); noTripFits
    const why = (s: string): MissReason => needs(s) && c !== shown ? "needsNights"
      : options.some((x) => x.itinerary.id !== o.itinerary.id && x.itinerary.stays.some((y) => y.stop === s && y.nights > 0)) ? "otherOption" : "noTripFits";
    const it = {
      ...c.it,
      provisional: [...c.it.provisional, ...miss.map((s) => `${stopKey(s)}: ${why(s) === "needsNights" ? "needs more nights than asked; the longer trip has it"
        : why(s) === "otherOption" ? "does not fit in this trip with your other answers; another option has it"
        : elsewhere(s) ? "does not fit in this trip with your other answers" : "no trip with a night here fits your answers"}`)],
      unresolved: [...c.it.unresolved, ...miss.map((s): Unresolved => ({ kind: "include", ref: s, reason: why(s) }))],
    };
    byId.set(it.id, { ...c, it });
    return { ...o, itinerary: it };
  });

  const best = options.length ? byId.get(options[0].itinerary.id)! : null;
  const target = p.nights ?? best?.it.totalNights ?? null;
  const conflicts: Reason[] = [];
  if (best) {
    for (const m of p.mustDo) {
      if (mustKept(best.it, m)) continue;
      // a thing we do not plan is "no longer offered", not "does not fit" (final review M2)
      const offered = !!k.things[m] && plannable(k.things[m]);
      // the guest sees its name; a thing we do not know has only its id (Dulan 2026-12-19, answer 4)
      conflicts.push({ key: offered ? "mustDoMissing" : "mustDoNotOffered", params: { thing: k.things[m]?.name ?? m } });
    }
    for (const c of p.chips) {
      if (!chipKept(best.it, c, k)) {
        const chip = chipName(c.slice("chip-".length), k);
        // no month known: the line names none (WP1-12 review)
        conflicts.push(p.month != null ? { key: "chipMissing", params: { chip, month: MONTHS[p.month] } } : { key: "chipMissingNoMonth", params: { chip } });
      }
    }
    // from Best match's own stays (target T2: a stop that is in the trip is never said to be missing)
    for (const s of missingAt(best)) {
      const stop = k.stops[s]?.name ?? s;
      conflicts.push(needs(s) ? { key: "includeNeedsNights", params: { stop, asked: p.nights!, nights: shown!.it.totalNights } }
        : options.some((o) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0)) ? { key: "includeOtherTrip", params: { stop } }
        : { key: "includeMissing", params: { stop } });
    }
    if (tile && noFirst(best)) conflicts.push({ key: "firstTileMissing", params: { tile: k.tags[tile]?.name ?? tile } });
    // every other tile the guest picked that Best match does not serve, with its typed reason (WP1-12, tourism panel F-16/F-17);
    // the first tile's missing stop is already said by firstTileMissing
    for (const u of tileMisses(best)) {
      if (u.ref === tile && noFirst(best)) continue;
      // no month in these lines: "noneNear" may come from the month, the children's ages or walking (WP1-12 review)
      conflicts.push({ key: TILE_KEY[u.reason] ?? "tileNoFit", params: { tile: k.tags[u.ref]?.name ?? u.ref } });
    }
    if (p.month == null) conflicts.push({ key: "provisionalMonth", params: {} });
  }
  const whole = options.map((o) => byId.get(o.itinerary.id)!).filter((c) => c.it.totalNights === target && keepsAll(c, k));
  const status: PlanResult["status"] = !options.length ? "needs-assistance"
    // a picked tile Best match does not serve costs "exact" (WP1-12, F-17; builder, to confirm with Dulan)
    : (best != null && missingAt(best).length > 0) || (best != null && (noFirst(best) || tileMisses(best).length > 0)) ? "alternatives"
    : whole.some((c) => !c.it.provisional.length) ? "exact"
    : whole.length ? "provisional"
    : "alternatives";

  return {
    status, options, asked: a.nights, nights: best?.it.totalNights ?? a.nights ?? 0, closest, conflicts,
    searchComplete: acc.truncation.size === 0,
    truncation: [...acc.truncation].sort(),
    versions: { algo: ALGO_VERSION, rules: RULES_VERSION, data: k.version },
    trace: {
      inputHash: dataVersion(a), who: p.who, tiles: p.tiles, month: p.month, nights: a.nights,
      routesTried: acc.routesTried, built: acc.built, passed: acc.passed, ms: performance.now() - t0,
      searches: acc.searches, work: acc.searches + acc.routesTried,
    },
    diagnostics: acc.diagnostics,
  };
}
