// Nights for the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 5; S07-03…07): how many nights each base of a route
// gets, by dynamic programming over bases and nights used. Pure and deterministic: no clock, no random.
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { nearThings, type Route } from "../routing/routes";
import { SOFT } from "../rules/soft";

const AIRPORT = "airport";
/** A one-night stop is not penalised at these (S07-07: a safari base or the gateway is one night by nature). */
const ONE_NIGHT_OK = ["safari-base", "gateway"];
/** Tiles that make a beach night worth `relaxNight` (S07-06). */
const BEACH_TILES = ["beach", "coastal", "ayur"];
const EPS = 1e-9;

// Cached per call site by the profile and knowledge objects: the near map is the costly part.
const nearCache = new WeakMap<Profile, WeakMap<Knowledge, ReturnType<typeof nearThings>>>();
function near(p: Profile, k: Knowledge) {
  let byK = nearCache.get(p);
  if (!byK) nearCache.set(p, (byK = new WeakMap()));
  let n = byK.get(k);
  if (!n) byK.set(k, (n = nearThings(p, k)));
  return n;
}

/**
 * Value of one night 1 at `stop` before decay: open things at or near it (tile weights x month score / 100), plus a
 * rest night at a beach.
 */
function baseValue(stop: string, p: Profile, k: Knowledge): number {
  const things = near(p, k)[stop] ?? [];
  let v = things.reduce((a, t) => a + (t.value * t.score) / 100, 0);
  const wantsBeach = p.tiles.some((t) => BEACH_TILES.includes(t)) || p.pace === "relaxed";
  if (k.stops[stop]?.kind === "beach" && wantsBeach) v += SOFT.relaxNight.value;
  return v;
}

/**
 * Value of staying `n` nights at `stop` (S07-03…07). Night j adds v x decayToIdeal^(j-1) up to the stop's ideal nights,
 * then decayAfterIdeal per night after that; one night at a stop that is not a safari base or gateway costs
 * oneNightPenalty (oneNightPenaltyRelaxed on Relaxed).
 */
export function nightValue(stop: string, n: number, p: Profile, k: Knowledge): number {
  const s = k.stops[stop];
  if (!s || n <= 0) return 0;
  const ideal = Math.max(1, s.idealNights ?? s.minNights ?? 1);
  const v = baseValue(stop, p, k);
  let total = 0,
    f = 1;
  for (let j = 1; j <= n; j++) {
    if (j > 1) f *= j <= ideal ? SOFT.decayToIdeal.value : SOFT.decayAfterIdeal.value;
    total += v * f;
  }
  if (n === 1 && !s.roles.some((r) => ONE_NIGHT_OK.includes(r))) {
    total -= p.pace === "relaxed" ? SOFT.oneNightPenaltyRelaxed.value : SOFT.oneNightPenalty.value;
  }
  return total;
}

type Entry = { v: number; list: number[] };
const cmpList = (a: number[], b: number[]) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
};
/** Best first; ties (within EPS) by the smaller list, compared left to right. */
const better = (a: Entry, b: Entry) => (Math.abs(a.v - b.v) > EPS ? b.v - a.v : cmpList(a.list, b.list));
function keep(m: Map<number, Entry[]>, total: number, e: Entry, top: number) {
  const l = m.get(total) ?? [];
  l.push(e);
  l.sort(better);
  m.set(total, l.slice(0, top));
}

/** Combine two tables of "best entries by nights used" (a sum of nights over the bases so far). */
function combine(a: Map<number, Entry[]>, b: Map<number, Entry[]>, top: number, limit: number): Map<number, Entry[]> {
  const out = new Map<number, Entry[]>();
  for (const [na, la] of a)
    for (const [nb, lb] of b) {
      if (na + nb > limit) continue;
      for (const x of la) for (const y of lb) keep(out, na + nb, { v: x.v + y.v, list: [...x.list, ...y.list] }, top);
    }
  return out;
}

/**
 * Up to `nightSplits` best splits of the trip's nights over the route's bases, best first, nights per base in route
 * order; `[]` when no split fits (research §16: several splits, so a split the scheduler cannot fill has a fallback).
 * An airport base always gets 1 night and is left out of the value. Each stage's nights stay within its min and max; so
 * does each base.
 */
export function splitNights(r: Route, p: Profile, k: Knowledge): number[][] {
  if (p.nights == null) throw new RangeError("splitNights needs the trip's nights; set them first");
  const top = SOFT.nightSplits.value,
    total = p.nights;
  // Per stage: best entries by the nights of the stage (DP over its bases), then across stages by nights used.
  let acc = new Map<number, Entry[]>([[0, [{ v: 0, list: [] }]]]);
  const stages = [...new Set(r.bases.map((b) => b.stage))].sort((a, b) => a - b);
  for (const g of stages) {
    let st = new Map<number, Entry[]>([[0, [{ v: 0, list: [] }]]]);
    for (const b of r.bases.filter((x) => x.stage === g)) {
      const opts = new Map<number, Entry[]>();
      const [lo, hi] = b.stop === AIRPORT ? [1, 1] : [b.minN, b.maxN];
      for (let n = lo; n <= hi; n++)
        opts.set(n, [{ v: b.stop === AIRPORT ? 0 : nightValue(b.stop, n, p, k), list: [n] }]);
      st = combine(st, opts, top, total);
    }
    const { min, max } = r.stageNights[g] ?? { min: 0, max: total };
    const bounded = new Map([...st].filter(([n]) => n >= min && n <= max));
    acc = combine(acc, bounded, top, total);
  }
  return (acc.get(total) ?? []).map((e) => e.list);
}
