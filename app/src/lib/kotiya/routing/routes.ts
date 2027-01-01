// Routing for the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 4; S08-02…09): route skeletons -> ordered bases
// (hotels), found by a bounded beam search (research §16). Pure and deterministic: no clock, no random, no time budget.
import { DRIVE_LIMIT } from "@/lib/trips/day-load";
import { plannable, type KLeg, type KThing, type Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { BASES_PREFERRED, SOFT } from "../rules/soft";

export type Base = { stop: string; stage: number; minN: number; maxN: number };
export type Route = {
  skeleton: string;
  direction: string;
  airportNight: boolean;
  airportLastNight: boolean;
  /** Hotels in route order; `stage` is the index in `stageNights`. An airport night is its own stage of 1 night. */
  bases: Base[];
  /**
   * Nights of each stage of this route, in route order (the skeleton's stage bounds met with its bases' own bounds).
   */
  stageNights: { min: number; max: number }[];
  preScore: number;
  inSeason: boolean;
};

const AIRPORT = "airport";
/**
 * Short trips with no tiles (or "surprise me"): 3-4 nights in one or two of these regions near the airport (Dulan
 * 2026-12-17 Q2, S08-08). A guest with tiles: see `interestRegions` (Dulan 2026-12-27, "Always, few stops").
 */
const SHORT_REGIONS = ["culture", "south-coast", "hills"];
const SHORT_MAX = 4;

// two: the stage may take a second base; cluster: for the region's two clusters (else only when the nights need it)
type Stage = {
  region: string;
  min: number;
  max: number;
  two: boolean;
  cluster: boolean;
  /** a short stage of a guest with tiles: only the stops in the area of a tile (Dulan 2026-12-27) */
  interest?: boolean;
};
type Variant = { skeleton: string; direction: string; stages: Stage[]; inSeason: boolean; needs: boolean };
type Partial = {
  v: Variant;
  i: number;
  bases: Base[];
  stageNights: { min: number; max: number }[];
  score: number;
  airportNight: boolean;
  seen: Set<string>;
  /** per stage: the max nights the route would lose without a second base taken only for the nights (Q2), else 0 */
  spare: number[];
};
type Ctx = {
  p: Profile;
  nights: number;
  k: Knowledge;
  legs: Map<string, KLeg>;
  near: Record<string, Near[]>;
  cand: Record<string, string[]>;
  reqs: string[][];
  shortest: Map<string, number>;
  /**
   * short routes (no route type, one or two stops): up to `max` nights, in these regions; `stops`: only these (a guest
   * with tiles)
   */
  short: { max: number; regions: string[]; stops?: Set<string> };
};
export type SearchOptions = { beamWidth: number; limit: number };
/**
 * Filled by the search when given: `found` = distinct routes before the cut to `limit` (found > limit: the list was
 * cut); `beamPruned` = partial routes the beam dropped (> 0: a route the full search finds may be missing; WP1-06,
 * audit A07).
 */
export type SearchStats = {
  found: number;
  beamPruned?: number;
  /** partial routes the search made (its work, counted by planTrips' work budget; audit C) */
  made?: number;
  /**
   * the index in ROUTE_FAMILIES of the family that gave the routes; -1 when no family from `from` on gave a route
   * (WP1-09)
   */
  family?: number;
};

/**
 * The route families, in the order the search tries them (S06-08; controller ruling 2026-12-18): in season, in season
 * stretched, out of season, out of season stretched. The search returns the routes of the first family, from `from` on,
 * that gives any route; planTrips asks for the next family when none of them passes the checker (WP1-09, audit A09).
 */
export const ROUTE_FAMILIES: readonly { season: boolean; stretch: boolean }[] = [
  { season: true, stretch: false },
  { season: true, stretch: true },
  { season: false, stretch: false },
  { season: false, stretch: true },
];

/**
 * Up to `candidateLimit` routes for the profile, best `preScore` first (ties by `skeleton|direction|stops`). `stats`
 * (optional) tells the caller whether the limit cut the list (planTrips' `searchComplete`); the routes do not change.
 * `need` (optional): one of these stops must be a base, as an asked stop must (planTrips' search for a first-tile stop
 * after a cut list; review I-1 of Dulan's answer 2).
 */
export function candidateRoutes(p: Profile, k: Knowledge, stats?: SearchStats, need?: string[], from = 0): Route[] {
  return searchRoutes(p, k, { beamWidth: SOFT.beamWidth.value, limit: SOFT.candidateLimit.value }, stats, need, from);
}

/**
 * The search itself; tests run it with `beamWidth: Infinity` as the full search. `from`: the first family of
 * ROUTE_FAMILIES to try (0 = all; the families before it gave routes that did not pass the checker; WP1-09).
 */
export function searchRoutes(
  p: Profile,
  k: Knowledge,
  o: SearchOptions,
  stats?: SearchStats,
  need?: string[],
  from = 0,
): Route[] {
  if (p.nights == null) throw new RangeError("candidateRoutes needs the trip's nights; set them first");
  const c = context(p, p.nights, k);
  if (need) c.reqs.push(need);
  // Skeletons out of season are used only when no in-season route is found (S06-08). A skeleton is stretched with
  // second bases (Q2) only when no route fits the nights without it: trips no route type covers, or a needed stop only
  // a shorter route type has (controller ruling 2026-12-18).
  let out: Route[] = [];
  let family = -1;
  for (let f = from; f < ROUTE_FAMILIES.length && !out.length; f++) {
    const { season, stretch } = ROUTE_FAMILIES[f];
    out = beam(
      c,
      variants(c, stretch).filter((v) => v.inSeason === season),
      o,
      stats,
    );
    if (out.length) family = f;
  }
  if (stats) stats.family = family;
  const text = (r: Route) => `${r.skeleton}|${r.direction}|${r.bases.map((b) => b.stop).join(",")}`;
  const seen = new Set<string>();
  const all = out
    .map((r) => ({ r, t: text(r) }))
    .sort((a, b) => b.r.preScore - a.r.preScore || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0))
    .filter(({ t }) => (seen.has(t) ? false : (seen.add(t), true)));
  if (stats) stats.found = all.length;
  return all.slice(0, o.limit).map(({ r }) => r);
}

/** One thing near a base: its tile value for the guest and its month score (0-100; 100 when the month is unknown). */
export type Near = { id: string; value: number; score: number };

/**
 * The open, plannable things at each stop: at it, or a side trip from it (driveStop / drives) of at most sideTripMax
 * (S05-08). Value of a thing: the tile weights of its tags (primary 1, secondary 0.5). Routing and nights share this
 * meaning of "near".
 */
export function nearThings(p: Profile, k: Knowledge): Record<string, Near[]> {
  const near: Record<string, Near[]> = {};
  for (const id of Object.keys(k.stops)) near[id] = [];
  const max = SOFT.sideTripMax.value;
  for (const t of Object.values(k.things).sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (!plannable(t) || (p.month != null && closedThing(t, p.month))) continue;
    const value = Object.entries(t.tags).reduce(
      (a, [tag, s]) => a + (p.weights[tag] ?? 0) * (s === "primary" ? 1 : 0.5),
      0,
    );
    if (value <= 0) continue;
    // a month score we do not have is OK, never great (WP2-04, Dulan 2026-12-31); no month asked: every thing alike
    const score = p.month != null ? (t.monthScores[p.month]?.score ?? SOFT.unknownMonth.value) : 100;
    const at = new Set<string>();
    if (t.stop) at.add(t.stop);
    if (t.driveStop && (t.driveMinutes ?? 0) <= max) at.add(t.driveStop);
    for (const [s, m] of Object.entries(t.drives)) if (m <= max) at.add(s);
    for (const s of at) near[s]?.push({ id: t.id, value, score });
  }
  return near;
}

/**
 * The areas of the guest's interests (Dulan 2026-12-27: "I think we can offer better trips for short time travelers by
 * limited stops to interested areas"; "Always, few stops"): the stay stops (open in the month, not excluded) with a
 * thing near them (at the stop or a side trip of at most sideTripMax) whose main tag is a picked tile, open in the
 * month; for Beaches also the beach stops. `regions`: their regions, first tile first, most such things first. Read
 * from the data, no list of our own.
 */
export function interestAreas(
  p: Profile,
  k: Knowledge,
  cand: Record<string, string[]>,
): { regions: string[]; stops: Set<string> } {
  const max = SOFT.sideTripMax.value;
  const regions: string[] = [];
  const stops = new Set<string>();
  for (const tile of p.surprise ? [] : p.tiles) {
    const count = new Map<string, number>();
    for (const [region, ids] of Object.entries(cand)) {
      for (const s of ids) {
        let n = tile === "beach" && k.stops[s].kind === "beach" ? 1 : 0;
        for (const t of Object.values(k.things)) {
          if (t.tags[tile] !== "primary" || !plannable(t) || (p.month != null && closedThing(t, p.month))) continue;
          if (
            t.stop === s ||
            (t.driveStop === s && (t.driveMinutes ?? Infinity) <= max) ||
            (t.drives[s] ?? Infinity) <= max
          )
            n++;
        }
        if (n) {
          stops.add(s);
          count.set(region, (count.get(region) ?? 0) + n);
        }
      }
    }
    for (const [r] of [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)))
      if (!regions.includes(r)) regions.push(r);
  }
  return { regions, stops };
}

const closedThing = (t: KThing, m: number) =>
  Object.keys(t.monthScores).length ? !!t.monthScores[m]?.closed : t.months != null && !t.months.includes(m);

function context(p: Profile, nights: number, k: Knowledge): Ctx {
  const legs = new Map<string, KLeg>();
  for (const l of k.legs) {
    legs.set(`${l.a}|${l.b}`, l);
    legs.set(`${l.b}|${l.a}`, l);
  }
  const near = nearThings(p, k);
  // Base candidates: stay stops of the region, not excluded, not closed in the month.
  const cand: Record<string, string[]> = {};
  for (const s of Object.values(k.stops).sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (s.id === AIRPORT || !s.region || !s.roles.includes("stay") || p.exclude.includes(s.id)) continue;
    if (p.month != null && s.months[p.month]?.closed) continue;
    (cand[s.region] ??= []).push(s.id);
  }
  // Every included stop, and a stop of every must-do (its stop, driveStop or a drives stop), must be a base.
  const reqs = [
    ...p.include.map((s) => [s]),
    // a must-do we do not plan (unknown, hidden, unchecked) needs no stop: the scheduler says "no longer offered"
    // (final review M2)
    ...p.mustDo
      .filter((id) => k.things[id] && plannable(k.things[id]))
      .map((id) => {
        const t = k.things[id];
        return [...new Set([t.stop, t.driveStop, ...Object.keys(t.drives)].filter((s): s is string => !!s))];
      }),
  ];
  // short trips: a guest with tiles gets one or two stops in the regions of the tiles, up to SOFT.shortTripMax nights
  // (Dulan 2026-12-27, "Always, few stops"); with no tile, 3-4 nights near the airport as before (Q2)
  const areas = interestAreas(p, k, cand);
  // the regions of the stops the guest asked for come after (an asked stop, a must-do's stop: they may be outside the
  // areas)
  for (const r of reqs.flat().map((s) => k.stops[s]?.region))
    if (areas.regions.length && r && cand[r] && !areas.regions.includes(r)) areas.regions.push(r);
  const short = areas.regions.length
    ? { max: SOFT.shortTripMax.value, ...areas }
    : { max: SHORT_MAX, regions: SHORT_REGIONS };
  return { p, nights, k, legs, near, cand, reqs, shortest: new Map(), short };
}

const minN = (c: Ctx, s: string) => Math.max(1, c.k.stops[s].minNights ?? 1);
const maxN = (c: Ctx, s: string) => {
  const st = c.k.stops[s];
  // at most SOFT.beachStay nights at one beach, the checker's own number, in the rule registry (decisions.md
  // 2026-12-11; final review M5; WP1-11)
  return Math.min(st.maxNights ?? minN(c, s), st.kind === "beach" ? SOFT.beachStay.value : Infinity);
};
/** A move between bases (or to and from the airport) needs an allowed leg of at most DRIVE_LIMIT (S05-03, S05-14). */
const drive = (c: Ctx, a: string, b: string): number | null => {
  if (a === b) return 0;
  const l = c.legs.get(`${a}|${b}`);
  return l && l.allowed && l.minutes <= DRIVE_LIMIT ? l.minutes : null;
};
const clusterCount = (k: Knowledge, region: string) =>
  Object.values(k.clusters).filter((x) => x.region === region && x.stops.length > 0).length;

/** The guest asked for a stop in `region`: an asked stop, or the stop of a must-do (its stop, driveStop or drives). */
function askedIn(k: Knowledge, p: Profile, region: string): boolean {
  const stops = [
    ...p.include,
    ...p.mustDo.flatMap((id) => {
      const t = k.things[id];
      return t ? [t.stop, t.driveStop, ...Object.keys(t.drives)] : [];
    }),
  ];
  return stops.some((s) => s != null && k.stops[s]?.region === region);
}

/**
 * A route type for some guests only (N10, Dulan 2027-01-01): the east-coast short trips go to a guest whose first tile
 * is Beaches ("Beaches as first tile") or who asks for an east-coast stop ("Beaches or an asked east stop"), and to a
 * Relaxed guest only by the asked stop ("Not Relaxed unless asked": 4-5 long driving days). Neither field: every guest.
 */
function forGuest(k: Knowledge, p: Profile, sk: Knowledge["skeletons"][string]): boolean {
  if (!sk.forTile && !sk.forRegion) return true;
  if (sk.forRegion && askedIn(k, p, sk.forRegion)) return true;
  return !!sk.forTile && p.tiles[0] === sk.forTile && p.pace !== "relaxed";
}

function variants(c: Ctx, stretch: boolean): Variant[] {
  const { k, p, nights } = c;
  const out: Variant[] = [];
  for (const id of Object.keys(k.skeletons).sort()) {
    const sk = k.skeletons[id];
    if (!forGuest(k, p, sk)) continue;
    // a route type for some guests is a short trip: never stretched past its nights (builder, N10: at 18-21 nights its
    // stretched routes crowded out the usual ones; Dulan 2027-01-01, "Keep the 9-night cap")
    if (stretch && (sk.forTile || sk.forRegion) && nights > sk.nights.max) continue;
    const inSeason = p.month == null || sk.months.includes(p.month);
    const gateMax = sk.stages.filter((g) => g.region === "gateway").reduce((a, g) => a + g.maxNights, 0);
    const core = sk.stages.filter((g) => g.region !== "gateway");
    const optional = core.map((g, i) => (g.required ? -1 : i)).filter((i) => i >= 0);
    // each subset of the optional stages (S08-06)
    for (let mask = 0; mask < 1 << optional.length; mask++) {
      const chosen = core.filter((g, i) => g.required || (mask >> optional.indexOf(i)) & 1);
      const needs = stretch && nights > gateMax + chosen.reduce((a, g) => a + g.maxNights, 0);
      const stages = chosen.map((g) => ({
        region: g.region,
        min: g.minNights,
        max: g.maxNights,
        // a second base when the nights need it (Q2), or when the region has two clusters and the stage max is 5+
        two: needs || (clusterCount(k, g.region) >= 2 && g.maxNights >= 5),
        cluster: clusterCount(k, g.region) >= 2 && g.maxNights >= 5,
      }));
      for (const direction of sk.directions) {
        out.push({
          skeleton: id,
          direction,
          stages: direction === "anticlockwise" ? [...stages].reverse() : stages,
          inSeason,
          needs,
        });
      }
    }
  }
  if (nights <= c.short.max) {
    const one = (region: string): Stage => ({
      region,
      min: 1,
      max: nights,
      two: false,
      cluster: false,
      interest: !!c.short.stops,
    });
    for (const a of c.short.regions) {
      out.push({ skeleton: `short:${a}`, direction: "linear", stages: [one(a)], inSeason: true, needs: false });
      for (const b of c.short.regions)
        if (a !== b)
          out.push({
            skeleton: `short:${a}+${b}`,
            direction: "linear",
            stages: [one(a), one(b)],
            inSeason: true,
            needs: false,
          });
    }
  }
  return out;
}

function beam(c: Ctx, vs: Variant[], o: SearchOptions, stats?: SearchStats): Route[] {
  const done: Route[] = [];
  let open: Partial[] = vs.map((v) => ({
    v,
    i: 0,
    bases: [],
    stageNights: [],
    score: 0,
    airportNight: false,
    seen: new Set<string>(),
    spare: [],
  }));
  while (open.length) {
    const next: Partial[] = [];
    for (const q of open) {
      for (const ch of expand(c, q)) {
        if (stats) stats.made = (stats.made ?? 0) + 1;
        if (ch.i < ch.v.stages.length) next.push(ch);
        else {
          const r = finish(c, ch);
          if (r) done.push(r);
        }
      }
    }
    open = select(next, o.beamWidth);
    // summed over every season and stretch pass, also those that gave no route (a dropped partial there might have): it
    // may over-report, never under-report
    if (stats) stats.beamPruned = (stats.beamPruned ?? 0) + next.length - open.length;
  }
  return done;
}

/**
 * Keep the best `width` partial routes of every skeleton by preScore (ties by the joined stop ids), so special routes
 * are not lost. Per skeleton, not one beam of `width` for all (builder; controller ruling 2026-12-18): one shared beam
 * filled with the south-coast pairs (about 44 options a stage) and lost the best route on the seeded data (8 nights:
 * 7.7 against 9.2). For the same reason the search does not stop at `candidateLimit` found routes (that favoured
 * skeletons with fewer stages): the work is bounded by the beam, and the list is cut to `candidateLimit` after sorting.
 */
function select(ps: Partial[], width: number): Partial[] {
  const key = (q: Partial) =>
    `${q.bases.map((b) => b.stop).join(",")}|${q.v.direction}|${q.v.stages.map((g) => g.region).join(",")}`;
  const by = new Map<string, { q: Partial; t: string }[]>();
  for (const q of ps) {
    const l = by.get(q.v.skeleton) ?? [];
    l.push({ q, t: key(q) });
    by.set(q.v.skeleton, l);
  }
  const kept: Partial[] = [];
  for (const id of [...by.keys()].sort()) {
    const l = by.get(id)!;
    if (l.length > width) l.sort((a, b) => b.q.score - a.q.score || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
    for (const x of l.slice(0, width)) kept.push(x.q);
  }
  return kept;
}

function expand(c: Ctx, q: Partial): Partial[] {
  const g = q.v.stages[q.i];
  const used = new Set(q.bases.map((b) => b.stop));
  // a short stage of a guest with tiles: a stop in the area of a tile, or one the guest asked for (an asked stop, a
  // must-do's stop)
  const free = (c.cand[g.region] ?? []).filter(
    (s) => !used.has(s) && (!g.interest || !!c.short.stops?.has(s) || c.reqs.some((r) => r.includes(s))),
  );
  const options: string[][] = free.map((s) => [s]);
  if (g.two) {
    const cl = (s: string) => c.k.stops[s].cluster;
    // two bases of one stage are never in the same cluster: one of them would visit the other as a day trip
    for (const a of free) for (const b of free) if (a !== b && !(cl(a) && cl(a) === cl(b))) options.push([a, b]);
  }
  const out: Partial[] = [];
  for (const opt of options) {
    const mins = opt.reduce((a, s) => a + minN(c, s), 0),
      maxs = opt.reduce((a, s) => a + maxN(c, s), 0);
    const nights = { min: Math.max(g.min, mins), max: opt.length === 2 && q.v.needs ? maxs : Math.min(g.max, maxs) };
    if (nights.min > nights.max) continue;
    const bases = [...q.bases];
    const stageNights = [...q.stageNights];
    let score = q.score,
      airportNight = q.airportNight;
    const seen = new Set(q.seen);
    const visit = (s: string) => {
      for (const x of c.near[s])
        if (!seen.has(x.id)) {
          seen.add(x.id);
          score += x.value;
        }
    };
    if (q.i === 0) {
      const first = drive(c, AIRPORT, opt[0]);
      if (first == null) continue;
      // Light airport days (Dulan 2026-12-18): a first stop over 180 minutes away gets a night at the airport first.
      if (first > SOFT.airportDrive.value) {
        airportNight = true;
        score -= 1;
        bases.push({ stop: AIRPORT, stage: stageNights.length, minN: 1, maxN: 1 });
        stageNights.push({ min: 1, max: 1 });
        visit(AIRPORT);
      }
    }
    let prev = bases.length ? bases[bases.length - 1].stop : AIRPORT,
      ok = true;
    for (const s of opt) {
      if (drive(c, prev, s) == null) {
        ok = false;
        break;
      }
      bases.push({ stop: s, stage: stageNights.length, minN: minN(c, s), maxN: maxN(c, s) });
      visit(s);
      prev = s;
    }
    if (!ok) continue;
    stageNights.push(nights);
    const one = Math.min(g.max, Math.max(...opt.map((s) => maxN(c, s))));
    const spare = [...q.spare, opt.length === 2 && !g.cluster ? nights.max - one : 0];
    const ch: Partial = { v: q.v, i: q.i + 1, bases, stageNights, score, airportNight, seen, spare };
    if (alive(c, ch)) out.push(ch);
  }
  return out;
}

/** Cut early: the nights can no longer add up, or a needed stop can no longer be a base. */
function alive(c: Ctx, q: Partial): boolean {
  const rest = q.v.stages.slice(q.i);
  const lo = q.stageNights.reduce((a, s) => a + s.min, 0) + rest.reduce((a, g) => a + Math.max(1, g.min), 0);
  const top2 = (r: string) =>
    (c.cand[r] ?? [])
      .map((s) => maxN(c, s))
      .sort((a, b) => b - a)
      .slice(0, 2)
      .reduce((a, x) => a + x, 0);
  const hi =
    q.stageNights.reduce((a, s) => a + s.max, 0) +
    rest.reduce((a, g) => a + (g.two && q.v.needs ? Math.max(g.max, top2(g.region)) : g.max), 0) +
    1;
  if (lo > c.nights || hi < c.nights) return false;
  const used = new Set(q.bases.map((b) => b.stop));
  const regions = new Set(rest.map((g) => g.region));
  return c.reqs.every((ss) =>
    ss.some(
      (s) =>
        used.has(s) ||
        (!!c.k.stops[s]?.region &&
          regions.has(c.k.stops[s].region!) &&
          (c.cand[c.k.stops[s].region!] ?? []).includes(s)),
    ),
  );
}

function finish(c: Ctx, q: Partial): Route | null {
  const bases = [...q.bases],
    stageNights = [...q.stageNights];
  const last = bases[bases.length - 1].stop;
  const home = drive(c, last, AIRPORT);
  if (home == null) return null;
  let score = q.score;
  // Light airport days: a last stop over 180 minutes away, or an early flight, gets the last night at the airport.
  const airportLastNight = c.p.earlyFlight || home > SOFT.airportDrive.value;
  if (airportLastNight && last !== AIRPORT) {
    score -= 1;
    bases.push({ stop: AIRPORT, stage: stageNights.length, minN: 1, maxN: 1 });
    stageNights.push({ min: 1, max: 1 });
    for (const x of c.near[AIRPORT]) if (!q.seen.has(x.id)) score += x.value;
  }
  const lo = stageNights.reduce((a, s) => a + s.min, 0),
    hi = stageNights.reduce((a, s) => a + s.max, 0);
  if (lo > c.nights || hi < c.nights) return null;
  // A second base taken for the nights only (Q2) must be needed: without it the nights could not add up.
  if (q.spare.some((x) => x > 0 && hi - x >= c.nights)) return null;
  const stops = bases.map((b) => b.stop);
  if (!c.reqs.every((ss) => ss.some((s) => stops.includes(s)))) return null;
  // Going back along the road costs `backtrack` per extra hour over the shortest order of the same bases (S05-09; per
  // hour, controller ruling 2026-12-18: per minute, one extra hour cost 18 and outweighed every tile).
  const best = shortest(c, stops);
  if (Number.isFinite(best)) score -= (SOFT.backtrack.value * (pathMinutes(c, stops) - best)) / 60;
  // Hotels per trip length, soft (Dulan 2026-12-18). Airport nights are not counted: they have their own cost of 1 each
  // above (builder reading, to confirm with Dulan; counted, most 21-night routes would be "8 hotels" only because of
  // two airport nights).
  const pref = BASES_PREFERRED.find((x) => c.nights <= x.maxNights) ?? BASES_PREFERRED[BASES_PREFERRED.length - 1];
  const hotels = stops.filter((s) => s !== AIRPORT).length;
  if (hotels < pref.min || hotels > pref.max) score -= 0.5;
  return {
    skeleton: q.v.skeleton,
    direction: q.v.direction,
    airportNight: q.airportNight,
    airportLastNight,
    bases,
    stageNights,
    preScore: score,
    inSeason: q.v.inSeason,
  };
}

/**
 * Road minutes of a route (airport -> bases in order -> airport) and of the shortest order of the same hotels
 * (`shortest` is Infinity when no allowed order exists). Rank uses it for efficiency (Task 8); same numbers as the
 * search.
 */
export function routeMinutes(r: Route, p: Profile, k: Knowledge, nights: number): { path: number; shortest: number } {
  const c = context(p, nights, k);
  const stops = r.bases.map((b) => b.stop);
  return { path: pathMinutes(c, stops), shortest: shortest(c, stops) };
}

/** Road minutes airport -> bases -> airport. */
function pathMinutes(c: Ctx, stops: string[]): number {
  const s = [AIRPORT, ...stops, AIRPORT];
  let m = 0;
  for (let i = 1; i < s.length; i++) m += c.legs.get(`${s[i - 1]}|${s[i]}`)?.minutes ?? 0;
  return m;
}

/** Shortest airport -> all bases -> airport order (Held-Karp), cached by the set of bases. */
function shortest(c: Ctx, stops: string[]): number {
  const set = [...new Set(stops.filter((s) => s !== AIRPORT))].sort();
  const key = set.join(",");
  const hit = c.shortest.get(key);
  if (hit != null) return hit;
  const n = set.length;
  // a missing or disallowed leg, or one over DRIVE_LIMIT, is no order at all
  const d = (a: string, b: string) => drive(c, a, b) ?? Infinity;
  const full = (1 << n) - 1;
  const dp: number[][] = Array.from({ length: 1 << n }, () => new Array<number>(n).fill(Infinity));
  for (let j = 0; j < n; j++) dp[1 << j][j] = d(AIRPORT, set[j]);
  for (let m = 1; m <= full; m++) {
    for (let j = 0; j < n; j++) {
      if (!(m & (1 << j)) || dp[m][j] === Infinity) continue;
      for (let x = 0; x < n; x++)
        if (!(m & (1 << x))) dp[m | (1 << x)][x] = Math.min(dp[m | (1 << x)][x], dp[m][j] + d(set[j], set[x]));
    }
  }
  let best = n === 0 ? 0 : Infinity;
  for (let j = 0; j < n; j++) best = Math.min(best, dp[full][j] + d(set[j], AIRPORT));
  c.shortest.set(key, best);
  return best;
}
