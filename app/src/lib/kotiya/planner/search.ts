// The route search of one plan: route searches (counted), the checked trips of one night count, the home nights and the
// nights near the asked ones. Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Reason } from "../explain/explain";
import type { Knowledge } from "../knowledge/types";
import { guestOf, type Profile } from "../profile/profile";
import { scoreItinerary } from "../rank/score";
import { buildItinerary } from "../repair/repair";
import { ROUTE_FAMILIES, candidateRoutes, nearThings, type Route, type SearchStats } from "../routing/routes";
import { SOFT } from "../rules/soft";
import { FIRST_TILE_STOPS, hasFirstTileStop } from "../validate/rules";
import { validate } from "../validate/validate";
import { RESERVE, limit, over, spent, work, type Acc, type Cand } from "./budget";

export const MIN_NIGHTS = 3,
  MAX_NIGHTS = 35;
/**
 * One route search, counted, with its cuts recorded (the found list cut to candidateLimit; partial routes dropped by
 * the beam). `from`: the first route family to try; `family`: the family that gave the routes (-1: none, or the budget
 * is spent).
 */
export function search1(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  need?: string[],
  from = 0,
): { routes: Route[]; family: number } {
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
export function subsets<T>(xs: T[], size: number, from = 0): T[][] {
  if (size === 0) return [[]];
  const out: T[][] = [];
  for (let i = from; i <= xs.length - size; i++)
    for (const rest of subsets(xs, size - 1, i + 1)) out.push([xs[i], ...rest]);
  return out;
}
const familyName = (f: number) =>
  `${ROUTE_FAMILIES[f].season ? "in season" : "out of season"}${ROUTE_FAMILIES[f].stretch ? ", stretched" : ""}`;
export const routeText = (r: Route) => `${r.skeleton}|${r.direction}|${r.bases.map((b) => b.stop).join(",")}`;

/**
 * The checked trips of one night count: routes (only those of `only` skeletons when given) -> buildItinerary ->
 * validate = []. When no trip comes out and the guest has must-dos, the routes are searched again without needing a
 * must-do's stop as a base; the scheduler then still tries each must-do and says why when it does not fit (S03-05;
 * builder reading, to confirm with Dulan).
 */
export function attempt(p0: Profile, n: number, k: Knowledge, acc: Acc, only?: Set<string>, freeMust = false): Cand[] {
  const p: Profile = { ...p0, nights: n };
  // the stay stops that answer the first tile (Dulan 2026-12-19, answer 2)
  const tile = p.surprise ? null : (p.tiles[0] ?? null);
  const firstStops =
    tile && FIRST_TILE_STOPS[tile]
      ? Object.values(k.stops)
          .filter((s) => s.roles.includes("stay") && FIRST_TILE_STOPS[tile](s))
          .map((s) => s.id)
          .sort()
      : [];
  const t: Try = { p, n, k, acc, only, g: guestOf(p), tile, firstStops };
  // freeMust: the routes need no must-do stop (the search for the first-choice trip, WP1-16 review I1); the trips still
  // try each must-do and say why when it does not fit
  if (freeMust && p.mustDo.length) return run(t, { ...p, mustDo: [] }, ", must-do stops not required");
  const strict = run(t, p, "");
  return strict.length || !p.mustDo.length ? strict : run(t, { ...p, mustDo: [] }, ", must-do stops not required");
}

/** One attempt: the guest at one night count and what it needs (attempt builds it; run, families, build read it). */
type Try = {
  p: Profile;
  n: number;
  k: Knowledge;
  acc: Acc;
  /** Only routes of these skeletons (home nights). */
  only?: Set<string>;
  g: ReturnType<typeof guestOf>;
  tile: string | null;
  firstStops: string[];
};

/** The checked trips of the route families for `routeP`; searched again needing a first-tile stop if none has one. */
function run(t: Try, routeP: Profile, label: string): Cand[] {
  const { k, acc, n } = t;
  const out = families(t, routeP, label);
  // No built trip has a stop for the first choice: search again with one of those stops needed as a base, before any
  // trip says "no trip that stays near it fits". The cut ranks by preScore, which gives those stops no priority
  // (review I-1); and the first choice wins over the season (Dulan 2026-12-19, N-1): this search may use route types
  // out of season or stretched, as a needed stop allows, and the trip's season reason says honestly when the month is
  // not the best.
  if (t.firstStops.length && !out.some((c) => hasFirstTileStop(c.it.stays, k, t.tile!))) {
    acc.diagnostics.push({
      stage: "routing",
      at: `nights ${n}`,
      detail: `no trip with a first-tile stop; searched again with one needed${label}`,
    });
    // counted and its cuts recorded like any search (WP1-06, audit A07: this search passed no stats); trimmed or cut,
    // it proves no "no trip that stays near it fits" (audit C review I1)
    const before = acc.cuts + acc.trims;
    out.push(...families(t, routeP, `${label}, first-tile stop needed`, t.firstStops));
    if (acc.cuts + acc.trims !== before) acc.firstTrimmed = true;
    acc.tries.push({ of: "firstTile", keep: [], nights: n, cut: acc.cuts + acc.trims !== before, stays: [] });
  }
  return out;
}

/**
 * The routes of the first route family that gives any; when none of them passes the checker (after repair), the next
 * family's routes, until a checked trip or the work budget ends (WP1-09, audit A09: the search used to stop at the
 * first family that gave any route, so a trip at the asked nights from a later family was never tried). A route
 * already tried is not built again (a stretched family repeats the routes that need no stretching). With `only` (home
 * nights), a family with none of those route types in its season is skipped. The later families share half the work
 * budget (RESERVE): the other half stays for what comes after them (the must-do stops let go, the nights near the
 * asked ones), most of what they had before WP1-09 (review: up to 4 families could use the whole budget at the asked
 * nights, so a trip at other nights the planner found before was no longer reached).
 */
function families(t: Try, routeP: Profile, label: string, need?: string[]): Cand[] {
  const { p, k, acc, n, only } = t;
  const tried = new Set<string>();
  const fits = (f: number) =>
    !only ||
    [...only].some(
      (id) => (p.month == null || !!k.skeletons[id]?.months.includes(p.month)) === ROUTE_FAMILIES[f].season,
    );
  const half = limit() * RESERVE;
  for (let from = 0; ;) {
    const { routes, family } = search1(routeP, k, acc, need, from);
    // the first search is as it always was (its "no route" diagnostic too); a later family that gives no route ends
    // the search
    if (from > 0 && family < 0) return [];
    const fresh = routes.filter((r) => !tried.has(routeText(r)));
    for (const r of routes) tried.add(routeText(r));
    const ofType = fresh.filter((r) => !only || only.has(r.skeleton)).length;
    const out = from === 0 || ofType ? build(t, fresh, label, from > 0 ? half : Infinity) : [];
    if (out.length || family < 0) return out;
    // the budget cut the build: spent() says so (workBudget), no "passes the checker" line
    if (spent(acc)) return out;
    let next = family + 1;
    while (next < ROUTE_FAMILIES.length && !fits(next)) next++;
    if (next >= ROUTE_FAMILIES.length) return out;
    const why =
      work(acc) >= half
        ? ""
        : !fresh.length
          ? "gave only routes already tried"
          : !ofType
            ? `gave no route of this night's route types (${[...(only ?? [])].sort().join(", ")})`
            : `gave ${ofType} new route${ofType === 1 ? "" : "s"}; none passes the checker`;
    if (!why) {
      // the share of the later families is used up: the rest of the budget is kept
      acc.truncation.add("workBudget");
      acc.cuts++;
      acc.diagnostics.push({
        stage: "routing",
        at: `nights ${n}`,
        detail: `no checked trip from the route family "${familyName(family)}"; "${familyName(next)}" not tried: the later route families used their half of the work budget (${work(acc)} of ${limit()})${label}`,
      });
      return out;
    }
    acc.diagnostics.push({
      stage: "routing",
      at: `nights ${n}`,
      detail: `the route family "${familyName(family)}" ${why}; trying "${familyName(next)}"${label}`,
    });
    from = next;
  }
}

/**
 * The checked trips of some routes: built (repair included), then checked. `stopAt`: a later family's routes are built
 * only while the work is under the later families' share (see families).
 */
function build(t: Try, all: Route[], label: string, stopAt = Infinity): Cand[] {
  const { p, k, acc, n, only, g } = t;
  const routes = all.filter((r) => !only || only.has(r.skeleton));
  if (!routes.length) {
    if (!over(acc)) acc.diagnostics.push({ stage: "routing", at: `nights ${n}`, detail: `no route${label}` });
    return [];
  }
  const out: Cand[] = [];
  for (const route of routes) {
    if (spent(acc) || work(acc) >= stopAt) break;
    acc.routesTried++;
    acc.routeNights += n * Math.max(1, p.tiles.length);
    const b = buildItinerary(route, p, k);
    if (!b) {
      acc.diagnostics.push({
        stage: "repair",
        at: routeText(route),
        detail: `no night split passes the checker after repair (${n} nights${label})`,
      });
      continue;
    }
    acc.built++;
    const v = validate(b.itinerary, k, g);
    if (v.length) {
      acc.diagnostics.push({
        stage: "validate",
        at: routeText(route),
        detail: v.map((x) => `${x.rule} at ${x.at}`).join("; "),
      });
      continue;
    }
    acc.passed++;
    out.push({ it: b.itinerary, route, score: scoreItinerary(b.itinerary, route, p, k), extras: b.extras, p });
  }
  return out;
}

/**
 * No nights asked (home, Dulan 2026-12-17): per in-season skeleton, the sum of the ideal nights of its required stages'
 * best base stops (the stay stop of the region with the most tile value near it), kept in the skeleton's own range and
 * 3-35.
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
        .filter(
          (s) =>
            s.region === g.region &&
            s.roles.includes("stay") &&
            !p.exclude.includes(s.id) &&
            !(p.month != null && s.months[p.month]?.closed),
        )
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
 * The candidates for the profile: fixed nights (the asked nights, else the closest that work: -1, +1, -2, +2 … within
 * 3-35; S07-15; with asked stops only when `moveNights`: WP1-14), or home (no nights): the in-season route types at
 * their own nights, then out of season, then the nights near those (the same closest search; final review I4).
 */
export function search(
  p: Profile,
  k: Knowledge,
  acc: Acc,
  moveNights = false,
): { cands: Cand[]; closest: Reason | null } {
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
    // With asked stops, the asked nights are not moved here: planTrips first drops only the stops that block, at the
    // asked nights (Dulan 2026-12-19, "Offer a longer option"; WP1-14, defect N2: 3 nights + Trincomalee became 16
    // nights here).
    return cands.length || (p.include.length && !moveNights)
      ? { cands, closest: null }
      : near([p.nights], `nights ${p.nights}`, p.nights);
  }
  const cands: Cand[] = [];
  const tried = new Set<number>();
  // in-season skeletons first; out of season only when none gives a trip (S06-08)
  for (const inSeason of [true, false]) {
    if (cands.length) break;
    for (const [n, only] of [...homeNights(p, k, inSeason)].sort((x, y) => x[0] - y[0])) {
      tried.add(n);
      cands.push(...attempt(p, n, k, acc, only));
    }
  }
  if (cands.length || !tried.size) return { cands, closest: null };
  // home: the computed nights gave nothing (an asked stop, for example): the nights near them, every route type (final
  // review I4)
  return near(
    [...tried].sort((x, y) => x - y),
    "home nights",
    null,
  );
}
