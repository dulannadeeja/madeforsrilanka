// Day scheduler of the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 6; S03-03…10, S05-07, S07-08…11): a route and its
// nights -> stays and days with things, extras per base and provisional notes. Pure and deterministic: no clock, no random.
// Day loads are counted only with thingLoad / spreadLoad (day-load.ts), the way the checker's dayLimit counts them.
import { DAY_LIMIT, DRIVE_LIMIT, REPLACES_DRIVE, labelMinutes, spreadLoad, thingLoad, type LoadData } from "@/lib/trips/day-load";
import { legOf } from "../knowledge/load";
import { plannable, type Knowledge, type KThing } from "../knowledge/types";
import { FEELINGS, type Profile } from "../profile/profile";
import { nearThings, type Route } from "../routing/routes";
import { SOFT } from "../rules/soft";
import { loadData } from "../validate/rules";
import type { DayItem, ItineraryDay, ItineraryStay } from "../types";

export type Schedule = { stays: ItineraryStay[]; days: ItineraryDay[]; extras: Record<string, string[]>; provisional: string[] };

type Load = { total: number; drive: number };
type Placed = { id: string; cost: Load; enRoute: boolean };
type Day = { n: number; stop: string; from: string; road: number; stay: number; move: boolean; full: boolean; free: boolean; airport: boolean; items: Placed[] };

const AIRPORT = "airport";
const FREE: DayItem = { thing: "free", slot: "any", minutes: 0, kind: "free" };
const SLOTS = ["sunrise", "morning", "midday", "afternoon", "evening"];
/** A stay of this many nights keeps its last full day free (S03-10); Active keeps none (builder; to confirm with Dulan). */
const FREE_DAY_NIGHTS: Record<Profile["pace"], number> = { relaxed: 3, balanced: 4, active: Infinity };
/** No en-route stop when the day's road is already over this share of DRIVE_LIMIT (debate 2026-12-18). */
const EN_ROUTE_ROAD = 0.8;
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Closed in month m: month rows win; with none, `months` (as openInMonth in validate/rules.ts). */
const closedIn = (t: KThing, m: number) => (Object.keys(t.monthScores).length ? !!t.monthScores[m]?.closed : t.months != null && !t.months.includes(m));
const tagSum = (t: KThing, p: Profile) => Object.entries(t.tags).reduce((a, [g, s]) => a + (p.weights[g] ?? 0) * (s === "primary" ? 1 : 0.5), 0);
const ticked = (t: KThing, p: Profile) => !!t.chip && p.chips.includes(`chip-${t.chip}`);

/**
 * Value of a thing for the guest (S03-03, S07-10, S07-11, Q3): the tile weights of its tags (primary 1, secondary 0.5) x
 * thingIncluded, + tickedThing for a ticked chip's thing, + popularLiked x popularity / 100 when a tag matches, + iconic, −
 * repeatPenalty for each of its primary feeling tags that two things in `used` already have as primary (builder reading).
 */
export function thingValue(id: string, p: Profile, k: Knowledge, used: string[]): number {
  const t = k.things[id];
  if (!t) return 0;
  const tags = tagSum(t, p);
  let v = tags * SOFT.thingIncluded.value;
  if (ticked(t, p)) v += SOFT.tickedThing.value;
  if (tags > 0) v += (SOFT.popularLiked.value * t.popularity) / 100;
  if (t.iconic) v += SOFT.iconic.value;
  for (const [g, s] of Object.entries(t.tags)) {
    if (s !== "primary" || !(FEELINGS as readonly string[]).includes(g)) continue;
    if (used.filter((u) => u !== id && k.things[u]?.tags[g] === "primary").length >= 2) v -= SOFT.repeatPenalty.value;
  }
  return v;
}

/** The guest may do it: plannable, open in the month, every age allowed, not ruled out by the needs (Q4), and no Ayurveda
 * treatment (ayur primary) unless Ayurveda is a tile (carry-over row 37). */
function suitable(t: KThing | undefined, p: Profile): t is KThing {
  if (!t || !plannable(t)) return false;
  if (p.month != null && closedIn(t, p.month)) return false;
  const youngest = p.ages.length ? Math.min(...p.ages) : Infinity;
  if (t.minAge != null && youngest < t.minAge) return false;
  if (p.needs.includes("noclimb") && t.effort === "Hard") return false;
  if (p.needs.includes("easy") && t.effort === "Moderate") return false;
  return !(t.tags.ayur === "primary" && !p.tiles.includes("ayur"));
}

/** At or near a base: the stop itself, or a side trip of at most sideTripMax (routing's nearThings meaning). */
const nearBase = (t: KThing, s: string) => {
  const max = SOFT.sideTripMax.value;
  return t.stop === s || (t.driveStop === s && (t.driveMinutes ?? Infinity) <= max) || (t.drives[s] ?? Infinity) <= max;
};
/** Every stop the thing is listed at, whatever the distance (a must-do may be planned from any of them; the load decides). */
const listedAt = (t: KThing, s: string) => t.stop === s || t.driveStop === s || s in t.drives;

/**
 * The things the guest could do from base `b`: nearThings (open, plannable, a tile matches), plus a ticked chip's things near it
 * and the must-dos listed at it. A closed one is replaced by its first open `openInstead` that suits the guest and is a side trip
 * of at most sideTripMax from the base (S03-09).
 */
function candidates(b: string, p: Profile, k: Knowledge, data: LoadData, near: ReturnType<typeof nearThings>): string[] {
  const out = new Set<string>((near[b] ?? []).map((x) => x.id));
  for (const t of Object.values(k.things).sort((x, y) => cmp(x.id, y.id))) {
    if (!plannable(t)) continue;
    const must = p.mustDo.includes(t.id) && listedAt(t, b);
    const want = must || (nearBase(t, b) && (tagSum(t, p) > 0 || ticked(t, p)));
    if (!want) continue;
    if (p.month == null || !closedIn(t, p.month)) { out.add(t.id); continue; }
    const alt = t.openInstead.find((id) => suitable(k.things[id], p) && thingLoad(id, b, data).drive <= 2 * SOFT.sideTripMax.value);
    if (alt) out.add(alt);
  }
  return [...out].filter((id) => suitable(k.things[id], p)).sort(cmp);
}

/** The frame as adapters/ready-trip.ts builds days: each base's first day is its move day; the last day drives to the airport. */
function frame(r: Route, nights: number[], p: Profile, k: Knowledge): { stays: ItineraryStay[]; days: Day[] } {
  const stays: ItineraryStay[] = [];
  const days: Day[] = [];
  const road = (a: string, b: string) => (a === b ? 0 : (legOf(k, a, b)?.minutes ?? 0));
  let at = AIRPORT;
  r.bases.forEach((b, i) => {
    const n = nights[i];
    stays.push({ stop: b.stop, nights: n, transport: "driver", hotel: null });
    const freeDay = n >= FREE_DAY_NIGHTS[p.pace] ? n - 1 : -1;
    for (let j = 0; j < n; j++) {
      const from = j === 0 ? at : b.stop, num = days.length + 1;
      days.push({ n: num, stop: b.stop, from, road: road(from, b.stop), stay: i, move: from !== b.stop, full: j > 0, free: j === freeDay, airport: num === 1, items: [] });
    }
    at = b.stop;
  });
  days.push({ n: days.length + 1, stop: AIRPORT, from: at, road: road(at, AIRPORT), stay: -1, move: at !== AIRPORT, full: false, free: false, airport: true, items: [] });
  return { stays, days };
}

/** The day's load as the checker counts it: road (none with the Ella train) + every thing, one day (spreadLoad over 1 night). */
function dayLoad(d: Day, extra?: Placed) {
  const items = extra ? [...d.items, extra] : d.items;
  const road = items.some((x) => REPLACES_DRIVE.has(x.id)) ? 0 : d.road;
  return spreadLoad(road, items.map((x) => x.cost), 1);
}

/**
 * Stays and days for a route with its nights (one number per base, as splitNights gives them). Must-dos first (S03-05), then the
 * best thing by value; each goes on the first day it fits within the pace caps (p.dayCap, p.driveCap, and relaxedFreeMinutes
 * left on a Relaxed full day), never over DAY_LIMIT / DRIVE_LIMIT. A must-do that does not fit within the pace caps may use the
 * hard limits. On a move day things of the origin count too (S05-07, S07-08), costed as a detour; en-route stops come from
 * `legStops`. The arrival day (day 1) and the departure day stay light: no en-route stop, no origin things, nothing on the last.
 */
export function scheduleDays(r: Route, nights: number[], p: Profile, k: Knowledge): Schedule {
  if (nights.length !== r.bases.length || nights.some((n) => !Number.isInteger(n) || n < 1)) {
    throw new RangeError(`scheduleDays needs one whole number of nights (1 or more) per base: ${r.bases.length} bases, got [${nights.join(", ")}]`);
  }
  const data = loadData(k);
  const near = nearThings(p, k);
  const { stays, days } = frame(r, nights, p, k);
  const cand: Record<string, Set<string>> = {};
  for (const b of r.bases) cand[b.stop] ??= new Set(candidates(b.stop, p, k, data, near));

  const used: string[] = [];
  const clash = (id: string) => {
    const par = k.things[id]?.parent;
    return used.includes(id) || (par != null && used.includes(par)) || used.some((u) => k.things[u]?.parent === id);
  };
  const legStopOf = (d: Day, id: string) => k.legStops.find((x) => x.thing === id && ((x.a === d.from && x.b === d.stop) || (x.b === d.from && x.a === d.stop)));

  /** The ways a thing can go on a day, or null. */
  function slot(d: Day, id: string): Placed | null {
    if (d.stay < 0 || d.free) return null;
    const train = REPLACES_DRIVE.has(id);
    if (train && (!d.move || d.airport)) return null; // the Ella train is a way to move, not a day out
    const prev = d.stay > 0 ? r.bases[d.stay - 1].stop : null;
    const here = cand[d.stop].has(id) || (d.move && !d.airport && prev != null && cand[prev].has(id));
    const cost = thingLoad(id, d.stop, data, d.move ? d.from : undefined);
    if (here) return { id, cost, enRoute: false };
    const ls = d.move && !d.airport ? legStopOf(d, id) : undefined;
    if (!ls || d.road > EN_ROUTE_ROAD * DRIVE_LIMIT || d.items.filter((x) => x.enRoute).length >= SOFT.legStopsMax.value) return null;
    const own = labelMinutes(k.things[id]?.timeText);
    // its hand-entered detour, and never less than the checker counts for it
    return { id, cost: { total: Math.max(own + ls.extra, cost.total), drive: Math.max(ls.extra, cost.drive) }, enRoute: true };
  }

  function place(id: string, hard: boolean): boolean {
    for (const d of days) {
      const x = slot(d, id);
      if (!x) continue;
      const l = dayLoad(d, x);
      const capT = hard ? DAY_LIMIT : Math.min(p.dayCap, DAY_LIMIT) - (p.pace === "relaxed" && d.full ? SOFT.relaxedFreeMinutes.value : 0);
      const capD = hard ? DRIVE_LIMIT : Math.min(p.driveCap, DRIVE_LIMIT);
      if (l.minutes <= capT && l.driving <= capD) { d.items.push(x); used.push(id); return true; }
    }
    return false;
  }

  // the en-route things of this route's legs that suit the guest and that they would like
  const enRoute = k.legStops
    .filter((x) => days.some((d) => d.move && !d.airport && ((x.a === d.from && x.b === d.stop) || (x.b === d.from && x.a === d.stop))))
    .map((x) => x.thing)
    .filter((id) => suitable(k.things[id], p) && (tagSum(k.things[id], p) > 0 || ticked(k.things[id], p) || p.mustDo.includes(id)));
  const pool = new Set<string>([...Object.values(cand).flatMap((s) => [...s]), ...enRoute]);
  const provisional: string[] = [];
  const total = nights.reduce((a, n) => a + n, 0);

  // must-dos first (S03-05), as asked or as their open alternative
  for (const m of p.mustDo) {
    const t: KThing | undefined = k.things[m];
    const closed = !!t && plannable(t) && p.month != null && closedIn(t, p.month);
    const alts: string[] = t?.openInstead ?? [];
    const id = suitable(t, p) ? m : closed ? alts.find((x) => pool.has(x)) : undefined;
    pool.delete(m);
    if (id) pool.delete(id);
    if (id && (used.includes(id) || (!clash(id) && (place(id, false) || place(id, true))))) {
      // the checker's mustDoKept needs the reason when the alternative stands in for it
      if (id !== m) provisional.push(`${m}: closed in the trip's month, ${id} instead`);
      continue;
    }
    provisional.push(`${m}: does not fit in ${total} nights`);
  }
  // then each ticked chip (Q3): the guest asked for it, so its best thing gets the must-do's second try within the hard limits
  // when no thing of the chip fits the pace caps; it comes after the must-dos, so it never takes their place (controller ruling 2026-12-18)
  for (const c of p.chips) {
    if (used.some((u) => ticked(k.things[u], p) && `chip-${k.things[u].chip}` === c)) continue;
    const ids = [...pool].filter((id) => `chip-${k.things[id]?.chip}` === c)
      .sort((a, b) => thingValue(b, p, k, used) - thingValue(a, p, k, used) || cmp(a, b));
    const got = ids.find((id) => !clash(id) && place(id, false)) ?? ids.find((id) => !clash(id) && place(id, true));
    if (got) pool.delete(got);
  }
  // then the best thing by value, highest first (ties by id)
  while (pool.size) {
    let best = "", bv = -Infinity;
    for (const id of [...pool].sort(cmp)) { const v = thingValue(id, p, k, used); if (v > bv) { bv = v; best = id; } }
    pool.delete(best);
    if (!clash(best)) place(best, false);
  }

  const item = (id: string): DayItem => {
    const t = k.things[id];
    return { thing: id, slot: t?.slot ?? "any", minutes: t?.minutes ?? labelMinutes(t?.timeText), kind: "included" };
  };
  const rank = (s: string) => { const i = SLOTS.indexOf(s); return i < 0 ? SLOTS.length : i; };
  const out: ItineraryDay[] = days.map((d) => ({
    n: d.n, stop: d.stop, from: d.from, driveMin: d.road,
    items: d.free ? [FREE] : d.items.map((x) => item(x.id)).sort((a, b) => rank(a.slot) - rank(b.slot) || cmp(a.thing, b.thing)),
  }));
  for (const d of out) for (const i of d.items) if (k.things[i.thing]?.needsBooking) provisional.push(`${i.thing}: tickets to confirm`);

  // extras: per base, the next 2 suitable things by value that are not in the days (S03-04)
  const extras: Record<string, string[]> = {};
  for (const b of Object.keys(cand)) {
    extras[b] = [...cand[b]].filter((id) => !clash(id))
      .map((id) => ({ id, v: thingValue(id, p, k, used) }))
      .sort((a, c) => c.v - a.v || cmp(a.id, c.id))
      .slice(0, 2).map((x) => x.id);
  }
  return { stays, days: out, extras, provisional: [...new Set(provisional)] };
}
