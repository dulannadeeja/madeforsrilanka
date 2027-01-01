// Day scheduler of the Kotiya 2.0 planner (plan 2026-12-17 phase 3, task 6; S03-03…10, S05-07, S07-08…11): a route and
// its nights -> stays and days with things, extras per base and provisional notes. Pure and deterministic: no clock, no
// random. Day loads are counted only with thingLoad (schedule/load.ts: every thing counts its road, WP1-15) /
// spreadLoad (day-load.ts); the checker counts the same rules with its own code (validate/count.ts, WP1-07).
import { tick } from "../work";
import { DAY_LIMIT, DRIVE_LIMIT, REPLACES_DRIVE, labelMinutes, spreadLoad, type LoadData } from "@/lib/trips/day-load";
import { TRAIN_STATION } from "@/lib/trips/days";
import { legOf } from "../knowledge/load";
import { closedIn, kidsOk, plannable, shortSeason, type Knowledge, type KThing } from "../knowledge/types";
import { monthOfDay } from "../dates";
import { arrivalHour, assignSlots, firstSlotOn, SLOTS, type TimeItem } from "./timeline";
import { listedNear } from "./slot-day";
import { FEELINGS, type Profile } from "../profile/profile";
import { nearThings, type Route } from "../routing/routes";
import { SOFT, relaxedReserve } from "../rules/soft";
import { SAFARI_THINGS } from "../knowledge/safari";
import { loadData, thingLoad, withTravel } from "./load";
import type { DayItem, ItineraryDay, ItineraryStay, Substitution, Unresolved } from "../types";

export type Schedule = {
  stays: ItineraryStay[];
  days: ItineraryDay[];
  extras: Record<string, string[]>;
  provisional: string[];
  substitutions: Substitution[];
  unresolved: Unresolved[];
};

type Load = { total: number; drive: number };
/**
 * dest: done at the night's stop (after arriving, on a moving day); else on the road (the start stop, en route, the
 * train).
 */
type Placed = { id: string; cost: Load; enRoute: boolean; dest: boolean };
type Day = {
  n: number;
  stop: string;
  from: string;
  road: number;
  trainRoad: number;
  stay: number;
  move: boolean;
  full: boolean;
  free: boolean;
  airport: boolean;
  items: Placed[];
};

const AIRPORT = "airport";
/**
 * The Ella train goes only on the day into Ella; that day's road is the drive to the station near Nuwara Eliya (Kotiya
 * 1's dayDrive, Dulan 2026-12-11; controller ruling 2026-12-18).
 */
const TRAIN_TO = "ella";
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const FREE: DayItem = { thing: "free", slot: "any", minutes: 0, kind: "free" };
/**
 * A stay of this many nights keeps its last full day free (S03-10); Active keeps none (builder; to confirm with Dulan).
 */
const FREE_DAY_NIGHTS: Record<Profile["pace"], number> = { relaxed: 3, balanced: 4, active: Infinity };
/** No en-route stop when the day's road is already over this share of DRIVE_LIMIT (debate 2026-12-18). */
const EN_ROUTE_ROAD = 0.8;
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const tagSum = (t: KThing, p: Profile) =>
  Object.entries(t.tags).reduce((a, [g, s]) => a + (p.weights[g] ?? 0) * (s === "primary" ? 1 : 0.5), 0);
const ticked = (t: KThing, p: Profile) => !!t.chip && p.chips.includes(`chip-${t.chip}`);

/**
 * Value of a thing for the guest (S03-03, S07-10, S07-11, Q3): the tile weights of its tags (primary 1, secondary 0.5)
 * x thingIncluded, + tickedThing for a ticked chip's thing, + popularLiked x popularity / 100 when a tag matches, +
 * iconic, − repeatPenalty for each of its primary feeling tags that two things in `used` already have as primary
 * (builder reading).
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

/**
 * The guest may do it: plannable, open in the month, every age allowed, good with kids when a guest is under 12, not
 * ruled out by the needs (Q4), and no Ayurveda treatment (ayur primary) unless Ayurveda is a tile (carry-over row 37)
 * or the guest named that treatment as a must-do (Dulan 2026-12-19, WP0 question 4, "Plan it"; WP1-16, defect T7). A
 * stand-in for a closed must-do is not named by the guest: row 37 holds.
 */
export function suitable(t: KThing | undefined, p: Profile, byMonth = true): t is KThing {
  if (!t || !plannable(t)) return false;
  // byMonth false: open or closed is judged per day by the caller (the scheduler, audit D)
  if (byMonth && p.month != null && closedIn(t, p.month)) return false;
  if (p.month == null && shortSeason(t)) return false; // a festival needs the month (WP3 finish check)
  const youngest = p.ages.length ? Math.min(...p.ages) : Infinity;
  if (t.minAge != null && youngest < t.minAge) return false;
  // a guest under 12: only things good with kids, or with a minimum age the youngest meets (checker kidsOnly; final
  // review I2)
  if (!kidsOk(t, p.ages)) return false;
  if (p.needs.includes("noclimb") && t.effort === "Hard") return false;
  if (p.needs.includes("easy") && t.effort === "Moderate") return false;
  return !(t.tags.ayur === "primary" && !p.tiles.includes("ayur") && !p.mustDo.includes(t.id));
}

/**
 * The first `openInstead` of `t` the guest may do and that is a side trip of at most sideTripMax from base `b`
 * (S03-09), and that `ok` allows. The scheduler and repair both use it, so they pick the same alternative.
 */
export function openAlternative(
  t: KThing,
  b: string,
  p: Profile,
  k: Knowledge,
  data: LoadData,
  ok: (id: string) => boolean = () => true,
): string | undefined {
  return t.openInstead.find(
    (id) => suitable(k.things[id], p) && thingLoad(id, b, data).drive <= 2 * SOFT.sideTripMax.value && ok(id),
  );
}

/** At or near a base: the stop itself, or a side trip of at most sideTripMax (routing's nearThings meaning). */
export const nearBase = (t: KThing, s: string) => {
  const max = SOFT.sideTripMax.value;
  return t.stop === s || (t.driveStop === s && (t.driveMinutes ?? Infinity) <= max) || (t.drives[s] ?? Infinity) <= max;
};
/**
 * Every stop the thing is listed at, whatever the distance (a must-do may be planned from any of them; the load
 * decides).
 */
export const listedAt = (t: KThing, s: string) => t.stop === s || t.driveStop === s || s in t.drives;

/**
 * The things the guest could do from base `b`: nearThings (open, plannable, a tile matches), plus a ticked chip's
 * things near it and the must-dos listed at it. Open or closed is judged on the days of the stay at `b` (each day by
 * its own date; with no start date, the arrival month: audit D, Dulan 2026-12-28, "Plan Yala on open day"): a thing
 * open on one of them stays a candidate (the scheduler plans it only on an open day); one closed on all of them is
 * replaced by its first `openInstead` that suits the guest, is open on one of them and is a side trip of at most
 * sideTripMax from the base (S03-09). A must-do is replaced only when it is closed on every day it could be done
 * (`shut`).
 */
function candidates(
  b: string,
  p: Profile,
  k: Knowledge,
  data: LoadData,
  near: ReturnType<typeof nearThings>,
  openAt: (t: KThing, b: string) => boolean,
  shut: (t: KThing) => boolean,
): string[] {
  const out = new Set<string>((near[b] ?? []).map((x) => x.id));
  for (const t of Object.values(k.things).sort((x, y) => cmp(x.id, y.id))) {
    if (!plannable(t)) continue;
    const must = p.mustDo.includes(t.id) && listedAt(t, b);
    const want = must || (nearBase(t, b) && (tagSum(t, p) > 0 || ticked(t, p)));
    if (!want) continue;
    if (must ? !shut(t) : openAt(t, b)) {
      out.add(t.id);
      continue;
    }
    const alt = t.openInstead.find(
      (id) =>
        suitable(k.things[id], p, false) &&
        openAt(k.things[id], b) &&
        thingLoad(id, b, data).drive <= 2 * SOFT.sideTripMax.value,
    );
    if (alt) out.add(alt);
  }
  return [...out]
    .filter((id) => suitable(k.things[id], p, false) && (p.mustDo.includes(id) || openAt(k.things[id], b)))
    .sort(cmp);
}

/**
 * The frame as adapters/ready-trip.ts builds days: each base's first day is its move day; the last day drives to the
 * airport.
 */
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
      const from = j === 0 ? at : b.stop,
        num = days.length + 1;
      days.push({
        n: num,
        stop: b.stop,
        from,
        road: road(from, b.stop),
        trainRoad: road(from, TRAIN_STATION),
        stay: i,
        move: from !== b.stop,
        full: j > 0,
        free: j === freeDay,
        airport: num === 1,
        items: [],
      });
    }
    at = b.stop;
  });
  days.push({
    n: days.length + 1,
    stop: AIRPORT,
    from: at,
    road: road(at, AIRPORT),
    trainRoad: 0,
    stay: -1,
    move: at !== AIRPORT,
    full: false,
    free: false,
    airport: true,
    items: [],
  });
  return { stays, days };
}

/**
 * The day's load as the checker counts it: road (on the day into Ella with the train, only the drive to the station) +
 * every thing, one day (spreadLoad over 1 night).
 */
function dayLoad(d: Day, extra?: Placed) {
  const items = extra ? [...d.items, extra] : d.items;
  const road = d.stop === TRAIN_TO && d.move && items.some((x) => REPLACES_DRIVE.has(x.id)) ? d.trainRoad : d.road;
  return spreadLoad(
    road,
    items.map((x) => x.cost),
    1,
  );
}

/** The day's things as the time line sees them, and the hour the guest is free at the night's stop (WP1-04). */
function timeOf(d: Day, k: Knowledge, extra?: Placed): { items: TimeItem[]; arrive: number } {
  const items = extra ? [...d.items, extra] : d.items;
  const road = d.stop === TRAIN_TO && d.move && items.some((x) => REPLACES_DRIVE.has(x.id)) ? d.trainRoad : d.road;
  const onRoad = items.filter((x) => !x.dest).reduce((a, x) => a + x.cost.total, 0);
  return {
    items: items.map((x) => ({
      id: x.id,
      minutes: x.cost.total,
      slot: k.things[x.id]?.slot ?? null,
      alt: k.things[x.id]?.slotAlt ?? null,
      fixed: !!k.things[x.id]?.slotFixed,
      dest: x.dest,
    })),
    arrive: arrivalHour(d.move, road, onRoad),
  };
}
const slotsOf = (d: Day, k: Knowledge, extra?: Placed) => {
  const t = timeOf(d, k, extra);
  return assignSlots(t.items, t.arrive, firstSlotOn(d.n));
};

/**
 * Stays and days for a route with its nights (one number per base, as splitNights gives them). Must-dos first (S03-05),
 * then the best thing by value; each goes on the first day it fits within the pace caps (p.dayCap, p.driveCap, and
 * relaxedFreeMinutes left on a Relaxed full day with 2 or more things: one thing alone may use the whole Relaxed day,
 * WP3 2026-12-31), never over DAY_LIMIT / DRIVE_LIMIT. Only when no day of the trip
 * (travel days included) keeps those, a must-do or a ticked chip's thing may use the hard limits and the Relaxed
 * reserve, as the last resort. On a move day things of the origin count too (S05-07, S07-08), costed as a detour;
 * en-route stops come from `legStops`. The arrival day (day 1) and the departure day stay light: no en-route stop, no
 * origin things, nothing on the last.
 */
export function scheduleDays(r: Route, nights: number[], p: Profile, k: Knowledge): Schedule {
  if (nights.length !== r.bases.length || nights.some((n) => !Number.isInteger(n) || n < 1)) {
    throw new RangeError(
      `scheduleDays needs one whole number of nights (1 or more) per base: ${r.bases.length} bases, got [${nights.join(", ")}]`,
    );
  }
  const data = loadData(k);
  const near = nearThings(p, k);
  const { stays, days } = frame(r, nights, p, k);
  const open = openDays(r, days, p);
  const cand: Record<string, Set<string>> = {};
  for (const b of r.bases) cand[b.stop] ??= new Set(candidates(b.stop, p, k, data, near, open.openAt, open.shut));
  const { pool, trainWanted } = wantedPool(p, k, days, cand, open);
  const used: string[] = [];
  const run: Run = {
    r,
    p,
    k,
    data,
    days,
    cand,
    open,
    used,
    pool,
    ...placer(r, p, k, data, days, cand, used, trainWanted),
    provisional: [],
    substitutions: [],
    unresolved: [],
    totalNights: nights.reduce((a, n) => a + n, 0),
    month: p.month != null ? MONTHS[p.month] : "",
  };
  // must-dos first (S03-05), then each ticked chip, then the best thing by value
  for (const m of p.mustDo) planMustDo(run, m);
  for (const c of p.chips) planChip(run, c);
  // A picked tile with nothing planned for it gets no second try beyond the guest's pace (Dulan 2026-12-27, "Keep
  // Relaxed limits"): every thing for it near the stays is tried here within the pace's day and drive caps and the
  // relaxed free time, so the trip says so instead (repair's tile records: "noFit" when one is near but none fits,
  // WP1-12).
  fillByValue(run);
  fillEmptyDays(run);
  const out = itineraryDays(days, k);
  for (const d of out)
    for (const i of d.items)
      if (k.things[i.thing]?.needsBooking) run.provisional.push(`${i.thing}: tickets to confirm`);
  return {
    stays,
    days: out,
    extras: extrasOf(run),
    provisional: [...new Set(run.provisional)],
    substitutions: run.substitutions,
    unresolved: run.unresolved,
  };
}

/** What the scheduler of one route knows and has planned so far (scheduleDays builds it, its parts fill it). */
type Run = {
  r: Route;
  p: Profile;
  k: Knowledge;
  data: LoadData;
  days: Day[];
  /** The things each stop's days may take (candidates()). */
  cand: Record<string, Set<string>>;
  open: Open;
  /** The things planned, in order. */
  used: string[];
  /** The things still to try. */
  pool: Set<string>;
  provisional: string[];
  substitutions: Substitution[];
  unresolved: Unresolved[];
  /** The trip's nights, all stays together. */
  totalNights: number;
  /** The arrival month's name ("" with no month). */
  month: string;
} & Placer;

type Open = ReturnType<typeof openDays>;

/**
 * Open or closed per day (audit D; Dulan 2026-12-28, "Plan Yala on open day"): each day by its own date (monthOfDay;
 * with no start date every day is in the arrival month, so this is the month-level reading as before). A day "could
 * take" a thing when it is not the free day or the flight home and its night's stop lists it, or, on a move day after
 * day 1, the stop left lists it (as slot() and the checker's dayTakes read it); with no such day, every such day of the
 * trip.
 */
function openDays(r: Route, days: Day[], p: Profile) {
  const monthAt = (d: Day) => monthOfDay(p.start, p.month, d.n);
  const usable = days.filter((d) => d.stay >= 0 && !d.free);
  const doable = (t: KThing) => {
    const ds = usable.filter(
      (d) => listedAt(t, d.stop) || (d.move && !d.airport && d.stay > 0 && listedAt(t, r.bases[d.stay - 1].stop)),
    );
    return ds.length ? ds : usable;
  };
  const openOn = (t: KThing, ds: Day[]) =>
    ds.some((d) => {
      const m = monthAt(d);
      return m == null || !closedIn(t, m);
    });
  /** Closed on every day it could be done: only then a must-do is done as its open alternative, or said closed. */
  const shut = (t: KThing) => usable.length > 0 && !openOn(t, doable(t));
  /** Open on a day of the stay at `b` (its days and the move day that leaves it). */
  const openAt = (t: KThing, b: string) =>
    openOn(
      t,
      usable.filter((d) => d.stop === b || (d.move && d.stay > 0 && r.bases[d.stay - 1].stop === b)),
    );
  /**
   * Closed on every day it could be done near (a day whose stop has it near, or a move day leaving such a stop; with no
   * such day, every usable day): a chip's "no open place" (WP1-10 gaps).
   */
  const shutNear = (t: KThing) => {
    const at = usable.filter(
      (d) => nearBase(t, d.stop) || (d.move && d.stay > 0 && nearBase(t, r.bases[d.stay - 1].stop)),
    );
    const ds = at.length ? at : usable;
    return ds.length > 0 && !openOn(t, ds);
  };
  return { monthAt, usable, doable, openOn, shut, openAt, shutNear };
}

/**
 * A Hard climb for the Slow and easy group is not planned in the days, only offered as an extra the guest can add
 * (WP3; Dulan 2026-12-31, "Offer as an extra"). Planned all the same when the guest asked for it (a must-do or a ticked
 * chip). With "no climbing" it is not even a candidate (suitable).
 */
export const extraOnly = (t: KThing | undefined, p: Profile) =>
  p.who === "slow" && t?.effort === "Hard" && !p.mustDo.includes(t.id) && !ticked(t, p);

/** The things to try: every stop's candidates, the en-route things the guest would like, and the Ella train. */
function wantedPool(p: Profile, k: Knowledge, days: Day[], cand: Record<string, Set<string>>, open: Open) {
  const wanted = (id: string) =>
    suitable(k.things[id], p, false) &&
    open.openOn(k.things[id], open.usable) &&
    (tagSum(k.things[id], p) > 0 || ticked(k.things[id], p) || p.mustDo.includes(id));
  // the en-route things of this route's legs that suit the guest and that they would like
  const enRoute = k.legStops
    .filter((x) =>
      days.some(
        (d) => d.move && !d.airport && ((x.a === d.from && x.b === d.stop) || (x.b === d.from && x.a === d.stop)),
      ),
    )
    .map((x) => x.thing)
    .filter((id) => wanted(id));
  const trainWanted =
    [...REPLACES_DRIVE].some((id) => wanted(id)) && days.some((d) => d.move && !d.airport && d.stop === TRAIN_TO);
  const trains = trainWanted ? [...REPLACES_DRIVE].filter(wanted) : [];
  const pool = new Set<string>(
    [...Object.values(cand).flatMap((s) => [...s]), ...enRoute, ...trains].filter((id) => !extraOnly(k.things[id], p)),
  );
  return { pool, trainWanted };
}

type Placer = ReturnType<typeof placer>;

/** Putting a thing on a day: clash (it or a part of it is planned), slot (the ways it can go on a day), place. */
function placer(
  r: Route,
  p: Profile,
  k: Knowledge,
  data: LoadData,
  days: Day[],
  cand: Record<string, Set<string>>,
  used: string[],
  trainWanted: boolean,
) {
  const clash = (id: string) => {
    const par = k.things[id]?.parent;
    return used.includes(id) || (par != null && used.includes(par)) || used.some((u) => k.things[u]?.parent === id);
  };
  const legStopOf = (d: Day, id: string) =>
    k.legStops.find(
      (x) => x.thing === id && ((x.a === d.from && x.b === d.stop) || (x.b === d.from && x.a === d.stop)),
    );

  /** The ways a thing can go on a day, or null. */
  function slot(d: Day, id: string): Placed | null {
    tick("schedules", 1);
    if (d.stay < 0 || d.free) return null;
    // WP1-02 (A01): a trip over a month end judges each day by its own date, not only the arrival month
    const dm = monthOfDay(p.start, p.month, d.n);
    const th = k.things[id];
    if (dm != null && th && closedIn(th, dm)) return null;
    const cost = thingLoad(id, d.stop, data, d.move ? d.from : undefined);
    // the Ella train is the way to move into Ella, never a day out and never on an airport day
    if (REPLACES_DRIVE.has(id))
      return d.move && !d.airport && d.stop === TRAIN_TO && trainWanted
        ? timed(d, { id, cost, enRoute: false, dest: false })
        : null;
    const prev = d.stay > 0 ? r.bases[d.stay - 1].stop : null;
    const atStop = cand[d.stop].has(id);
    const here = atStop || (d.move && !d.airport && prev != null && cand[prev].has(id));
    // at the night's stop when the scheduler took it from there, or when it is listed there anyway (as the checker
    // reads it)
    if (here)
      return timed(d, { id, cost, enRoute: false, dest: !d.move || atStop || listedNear(k.things[id], d.stop) });
    const ls = d.move && !d.airport ? legStopOf(d, id) : undefined;
    if (
      !ls ||
      d.road > EN_ROUTE_ROAD * DRIVE_LIMIT ||
      d.items.filter((x) => x.enRoute).length >= SOFT.legStopsMax.value
    )
      return null;
    const own = k.things[id]?.minutes ?? labelMinutes(k.things[id]?.timeText);
    // its hand-entered detour, and never less than the checker counts for it
    return timed(d, {
      id,
      cost: { total: Math.max(own + ls.extra, cost.total), drive: Math.max(ls.extra, cost.drive) },
      enRoute: true,
      dest: false,
    });
  }

  /**
   * The placement, when the day's time line still works with it (WP1-04: no clash, nothing at the stop before
   * arriving).
   */
  function timed(d: Day, x: Placed): Placed | null {
    return slotsOf(d, k, x) ? x : null;
  }

  /** On day `d` when it fits there: within the pace caps, or with `hard` within the hard limits. */
  function placeOn(d: Day, id: string, hard: boolean): boolean {
    const x = slot(d, id);
    if (!x) return false;
    const l = dayLoad(d, x);
    const capT = hard
      ? DAY_LIMIT
      : Math.min(p.dayCap, DAY_LIMIT) - (p.pace === "relaxed" && d.full ? relaxedReserve(d.items.length + 1) : 0);
    const capD = hard ? DRIVE_LIMIT : Math.min(p.driveCap, DRIVE_LIMIT);
    if (l.minutes > capT || l.driving > capD) return false;
    d.items.push(x);
    used.push(id);
    return true;
  }

  /** On the first day it fits: within the pace caps, or with `hard` within the hard limits. */
  function place(id: string, hard: boolean): boolean {
    return days.some((d) => placeOn(d, id, hard));
  }
  return { clash, slot, place, placeOn };
}

/**
 * Why a must-do is not in the trip: the typed reason the checker tests (WP1-05) and its plain words (the real cause
 * first).
 */
function whyNot(run: Run, m: string, id: string | undefined): { u: Unresolved; text: string } {
  const { p, k } = run;
  const u = (reason: Unresolved["reason"], text: string, more: Partial<Unresolved> = {}) => ({
    u: { kind: "mustDo" as const, ref: m, reason, ...(id && id !== m ? { via: id } : {}), ...more },
    text,
  });
  const t = k.things[m];
  if (!t || !plannable(t)) return u("notOffered", "no longer offered");
  if (run.open.shut(t) && !id)
    return u("closed", p.start ? "closed on the trip's days there" : `closed in ${run.month}`);
  const x = k.things[id ?? m];
  const youngest = p.ages.length ? Math.min(...p.ages) : Infinity;
  if (x.minAge != null && youngest < x.minAge) return u("age", `from age ${x.minAge}`);
  if (!kidsOk(x, p.ages)) return u("kids", "not for young children");
  if ((p.needs.includes("noclimb") && x.effort === "Hard") || (p.needs.includes("easy") && x.effort === "Moderate"))
    return u("tooHard", "too hard for the walking you chose");
  if (x.tags.ayur === "primary" && !p.tiles.includes("ayur") && !p.mustDo.includes(x.id))
    return u("ayurTileOnly", "an Ayurveda treatment, only with the Ayurveda tile");
  if (run.clash(x.id)) {
    const other = run.used.find((u) => u === x.parent || k.things[u]?.parent === x.id) ?? x.parent;
    return u("alreadyIn", `${other} is already in the trip`, other ? { other } : {});
  }
  return u("noFit", `does not fit in ${run.totalNights} nights`);
}

/** One must-do (S03-05): as asked or as its open alternative, else a typed record of why not. */
function planMustDo(run: Run, m: string): void {
  const { p, k, pool, used } = run;
  const t: KThing | undefined = k.things[m];
  // closed on every day it could be done: its open alternative; open on one: the must-do itself, on an open day
  // (slot() judges each day by its own date), never the alternative (audit D, Dulan 2026-12-28, "Plan Yala on open
  // day")
  const closed = !!t && plannable(t) && run.open.shut(t);
  const alts: string[] = t?.openInstead ?? [];
  // a stand-in is never a thing already planned, nor another of the guest's must-dos (it is planned for itself): a
  // closed must-do is not kept by a thing that is in the trip for another reason (Dulan 2026-12-29, "No second
  // safari")
  const free = (x: string) => !used.includes(x) && !p.mustDo.includes(x);
  const id = suitable(t, p, false) && !closed ? m : closed ? alts.find((x) => pool.has(x) && free(x)) : undefined;
  pool.delete(m);
  if (id) pool.delete(id);
  if (id && ((id === m && used.includes(id)) || (!run.clash(id) && (run.place(id, false) || run.place(id, true))))) {
    // the checker's mustDoKept reads the typed record (WP1-05); the line is for people
    if (id !== m) {
      run.substitutions.push({ kind: "mustDo", ref: m, replacedBy: id, reason: "closed", authority: "rule" });
      run.provisional.push(
        p.start
          ? `${m}: closed on the trip's days there, ${id} instead`
          : `${m}: closed in the trip's month, ${id} instead`,
      );
    }
    return;
  }
  if (id === m && t && planNoOpenDayStandIn(run, m, t, alts, free)) return;
  const w = whyNot(run, m, id);
  run.unresolved.push(w.u);
  run.provisional.push(`${m}: ${w.text}`);
}

/**
 * Open on some days it could be done but closed on others, and no open day fits it: its open alternative, as when it
 * is closed on all of them (audit D review, minor 1; Dulan 2026-12-28, the alternative "only when no open day fits").
 * The alternative is tried at the stops where the must-do is listed, as candidates() takes one; it joins those stops'
 * candidates only here, so it never enters the general pool. True when the alternative was planned.
 */
function planNoOpenDayStandIn(run: Run, m: string, t: KThing, alts: string[], free: (x: string) => boolean): boolean {
  const { p, k, cand, pool } = run;
  const someShut = run.open.doable(t).some((d) => {
    const mo = run.open.monthAt(d);
    return mo != null && closedIn(t, mo);
  });
  if (!someShut) return false;
  const stops = run.r.bases.map((b) => b.stop).filter((b) => listedAt(t, b));
  const ok = (x: string, b: string) =>
    suitable(k.things[x], p, false) &&
    run.open.openAt(k.things[x], b) &&
    thingLoad(x, b, run.data).drive <= 2 * SOFT.sideTripMax.value;
  const alt = alts.find((x) => !run.clash(x) && free(x) && stops.some((b) => ok(x, b)));
  if (!alt) return false;
  const added = stops.filter((b) => ok(alt, b) && !cand[b].has(alt));
  added.forEach((b) => cand[b].add(alt));
  const had = pool.delete(alt);
  if (run.place(alt, false) || run.place(alt, true)) {
    run.substitutions.push({ kind: "mustDo", ref: m, replacedBy: alt, reason: "noOpenDay", authority: "rule" });
    run.provisional.push(`${m}: no open day fits, ${alt} instead`);
    return true;
  }
  added.forEach((b) => cand[b].delete(alt));
  if (had) pool.add(alt);
  return false;
}

/**
 * One ticked chip (Q3): the guest asked for it, so its best thing gets the must-do's second try within the hard limits
 * when no thing of the chip fits the pace caps; it comes after the must-dos, so it never takes their place (controller
 * ruling 2026-12-18). Nothing of the chip in the trip: a typed record of why, as chipKept asks.
 */
function planChip(run: Run, c: string): void {
  const { p, k, pool, used } = run;
  if (used.some((u) => ticked(k.things[u], p) && `chip-${k.things[u].chip}` === c)) return;
  const ids = [...pool]
    .filter((id) => `chip-${k.things[id]?.chip}` === c)
    .sort((a, b) => thingValue(b, p, k, used) - thingValue(a, p, k, used) || cmp(a, b));
  const got =
    ids.find((id) => !run.clash(id) && run.place(id, false)) ?? ids.find((id) => !run.clash(id) && run.place(id, true));
  if (got) {
    pool.delete(got);
    return;
  }
  const atRoute = Object.values(k.things).filter(
    (t) => `chip-${t.chip}` === c && plannable(t) && run.r.bases.some((b) => nearBase(t, b.stop)),
  );
  const [reason, why]: [Unresolved["reason"], string] = ids.length
    ? ["noFit", `does not fit in ${run.totalNights} nights`]
    : // open or closed per day, as for the must-dos (audit D): no place of the chip is open on a day of a stay it is
      // near (WP1-10 gaps; with no start date every day is in the arrival month, as before; with no month nothing is
      // closed)
      atRoute.length && atRoute.every(run.open.shutNear)
      ? ["noOpenPlace", p.start ? "no open place on the trip's days" : `no open place in ${run.month}`]
      : atRoute.length
        ? ["notForGroup", "not for this group"]
        : ["noPlaceOnRoute", "no place on this route"];
  run.unresolved.push({ kind: "chip", ref: c, reason });
  run.provisional.push(`${c}: ${why}`);
}

/** The rest of the pool, the best thing by value first (ties by id), each on the first day it fits the pace. */
function fillByValue(run: Run): void {
  const { p, k, pool, used } = run;
  while (pool.size) {
    let best = "",
      bv = -Infinity;
    tick("schedules", pool.size);
    for (const id of [...pool].sort(cmp)) {
      const v = thingValue(id, p, k, used);
      if (v > bv) {
        bv = v;
        best = id;
      }
    }
    pool.delete(best);
    if (!run.clash(best)) run.place(best, false);
  }
}

/**
 * An empty full day at a stop that is not a beach gets the stop's highlight (WP3; Dulan 2026-12-31, "Beach free is
 * fine", then "Add the place's highlight"): the most popular thing near the stop (at it, or a side trip of at most
 * sideTripMax) that suits the guest (age, children, walking, not only an extra), is not in the trip and fits the day
 * within the pace caps, even when it matches none of the guest's tiles; never a second safari ("No second safari").
 * Not the free day, the arrival or the flight home, and not a move day. A beach day may stay free.
 */
function fillEmptyDays(run: Run): void {
  const { p, k, cand, days, used } = run;
  // never a second safari as a highlight (Dulan 2026-12-31, "No second safari")
  const safari = (id: string) => SAFARI_THINGS.includes(id);
  const things = Object.values(k.things)
    .filter((t) => plannable(t) && suitable(t, p, false) && !extraOnly(t, p))
    .sort((a, b) => b.popularity - a.popularity || cmp(a.id, b.id));
  for (const d of days) {
    if (!d.full || d.free || d.airport || d.stay < 0 || d.items.length || k.stops[d.stop]?.kind === "beach") continue;
    for (const t of things) {
      if (!nearBase(t, d.stop) || run.clash(t.id) || (safari(t.id) && used.some(safari))) continue;
      const had = cand[d.stop].has(t.id);
      cand[d.stop].add(t.id); // slot() takes only a candidate of the night's stop
      if (run.placeOn(d, t.id, false)) break;
      if (!had) cand[d.stop].delete(t.id);
    }
  }
}

/** The planned days as the itinerary shows them: things in slot order (ties by id), the free day marked. */
function itineraryDays(days: Day[], k: Knowledge): ItineraryDay[] {
  const item = (id: string, at: Record<string, string> | null): DayItem => {
    const t = k.things[id];
    // the slot of the day's time line (WP1-04); every placement was checked with it, so it is never missing
    return {
      thing: id,
      slot: at?.[id] ?? t?.slot ?? "any",
      minutes: t?.minutes ?? labelMinutes(t?.timeText),
      kind: "included",
    };
  };
  const rank = (s: string) => {
    const i = (SLOTS as readonly string[]).indexOf(s);
    return i < 0 ? SLOTS.length : i;
  };
  return days.map((d) => {
    const at = slotsOf(d, k);
    // driveMin = the road actually driven (on the train day the drive to the station) and trainMin = the train, as
    // dayLoad counts them (WP1-08, audit A08: driveMin was the whole road on the train day)
    return withTravel(
      {
        n: d.n,
        stop: d.stop,
        from: d.from,
        driveMin: d.road,
        items: d.free
          ? [FREE]
          : d.items.map((x) => item(x.id, at)).sort((a, b) => rank(a.slot) - rank(b.slot) || cmp(a.thing, b.thing)),
      },
      k,
    );
  });
}

/**
 * Extras: per base, the next 2 suitable things by value that are not in the days (S03-04), and only those that one day
 * of the stay can take within the hard limits and the time line (WP1-05, audit A13: 38% fitted no day). Not the free
 * day (it stays free) and not the flight home.
 */
function extrasOf(run: Run): Record<string, string[]> {
  const { p, k, cand, used } = run;
  const fits = (b: string, id: string) =>
    run.days.some((d) => {
      if (d.stop !== b) return false;
      const x = run.slot(d, id); // null on the free day and the flight home
      if (!x) return false;
      const l = dayLoad(d, x);
      return l.minutes <= DAY_LIMIT && l.driving <= DRIVE_LIMIT;
    });
  const extras: Record<string, string[]> = {};
  for (const b of Object.keys(cand)) {
    extras[b] = [...cand[b]]
      .filter((id) => !run.clash(id) && fits(b, id))
      .map((id) => ({ id, v: thingValue(id, p, k, used) }))
      .sort((a, c) => c.v - a.v || cmp(a.id, c.id))
      .slice(0, 2)
      .map((x) => x.id);
  }
  return extras;
}
