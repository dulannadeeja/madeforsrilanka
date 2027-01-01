// The hard rules of the independent checker (plan 2026-12-17, task 4). Each rule reads only the
// Itinerary, the Knowledge and the Guest: it never calls the engine that built the trip (S10-06).
import type { CommitKind, Itinerary, ItineraryDay, MissReason, Substitution, Unresolved } from "../types";
import type { Knowledge, KStop, KThing } from "../knowledge/types";
import { YOUNG_CHILD, childFine, dayMonth, fewMonths, offered, shutIn } from "./facts";
import { SOFT } from "../rules/soft";
// The checker's own day counting and road lookup (WP1-07, audit A10): never the builder's day-load.ts or
// schedule/load.ts.
import {
  DAY_MAX,
  DRIVE_MAX,
  TRAIN,
  TRAIN_TO,
  dayCost,
  findLeg,
  legMinutes,
  roadLegs,
  roadMinutes,
  thingCost,
  trainMinutes,
} from "./count";

// ages: empty list = no age check, so planners must always send every guest's age The optional fields are the new
// answers (needs, stops, first tile, chips, early flight); old callers leave them out and no rule fires. chips: the
// chip tags as the Profile has them ("chip-surf"). tiles: every feeling tile the guest picked, in order (WP1-12).
export type Guest = {
  ages: number[];
  month: number | null;
  nights: number;
  mustDo: string[];
  // the start date the guest gave (left out: not checked; WP1-10 gaps, startMonth)
  start?: string | null;
  needs?: ("noclimb" | "easy")[];
  exclude?: string[];
  include?: string[];
  firstTile?: string | null;
  chips?: string[];
  earlyFlight?: boolean;
  tiles?: string[];
  // the guest's pace (Relaxed, Balanced, Active): the checker reads its day and drive caps from the registry (audit B:
  // a tile "does not fit" is judged at the guest's pace); left out, the checker takes the tightest (Relaxed), so it
  // never refuses more
  pace?: "relaxed" | "balanced" | "active";
  // a Hard thing is only an extra unless asked for (the Slow and easy group; WP3, Dulan 2026-12-31, "Offer as an
  // extra"); left out: no thing is extra-only
  hardAsExtra?: boolean;
};

export type HardRule = {
  id: string;
  kind: "hard" | "conditional";
  says: string;
  // a requirement id of research/kotiya-2/chatgpt-207-decisions-2026-12-16.md, or a dated decisions.md line
  decided: string;
  // its id in the research catalogue (H01-H18, C01-C09, S01-S06; master research §17), or "—" when none fits
  ref: string;
  // where it fails ("" lines are never returned): a stop, a thing or "day N"
  check: (it: Itinerary, k: Knowledge, g: Guest) => string[];
};

/**
 * The trip says why it does not keep a commitment only with a typed record (WP1-05; R10.05, Q12.5, audit A04): free
 * text in `provisional` never counts. Each kind takes only its own reason keys; a reason the checker can test from the
 * Knowledge and the Guest is tested (a thing called closed must be closed, one "already in the trip" must clash with a
 * planned thing). "noFit" (does not fit in the nights) and the route-level reasons are taken as given: proving them
 * needs the search.
 */
const MISS: Record<CommitKind, readonly MissReason[]> = {
  mustDo: ["notOffered", "closed", "age", "kids", "tooHard", "ayurTileOnly", "alreadyIn", "noFit"],
  chip: ["noFit", "noOpenPlace", "notForGroup", "noPlaceOnRoute"],
  // notWithOthers: some checked trip stays there, not with the other answers; notChecked: the search was cut before it
  // got there (audit C; the result check tests both against the search's evidence)
  include: ["noTripFits", "needsNights", "otherOption", "notWithOthers", "notChecked"],
  // otherOption: another shown option has a stop for the first tile (WP1-16, Dulan 2026-12-19 Q5)
  firstTile: ["noTripFits", "otherOption", "notWithOthers", "notChecked"],
  stopNights: ["longStay"], // no engine writes it yet: a stay over a not-strict maximum still fails (as before WP1-05)
  tile: ["noStop", "noneNear", "noFit"], // WP1-12: each picked tile
};
const plannedIds = (it: Itinerary) =>
  new Set(it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)));
/**
 * Closed on every day the thing could be done (audit D; Dulan 2026-12-28, "Plan Yala on open day"): the checker's own
 * count of the days: not the flight home, not the free day; the night's stop lists the thing (at any distance), or on a
 * move day after day 1 the stop left lists it; with no such day, every such day of the trip. Each day by its own date
 * (dayMonth); a day of unknown month is open. So a must-do closed on arrival but open on a later day at its stop is not
 * "closed": it must be planned there, and a stand-in for it is refused.
 */
const daysFor = (t: KThing, it: Itinerary) => {
  const last = it.days[it.days.length - 1];
  const usable = it.days.filter((d) => d !== last && !d.items.some((i) => i.kind === "free"));
  const listed = (s: string | undefined) => !!s && (t.stop === s || t.driveStop === s || s in t.drives);
  const at = usable.filter((d) => listed(d.stop) || (!!d.from && d.from !== d.stop && d.n > 1 && listed(d.from)));
  return at.length ? at : usable;
};
const closedOn = (t: KThing, it: Itinerary, d: ItineraryDay) => {
  const m = dayMonth(it.start, it.month, d.n);
  // with no month, a festival (3 months or fewer a year) counts as closed: the trip may be in any month
  return m != null ? shutIn(t, m) : fewMonths(t);
};
const shutOnTrip = (t: KThing, it: Itinerary) => {
  const ds = daysFor(t, it);
  return ds.length > 0 && ds.every((d) => closedOn(t, it, d));
};
/**
 * Closed on some day it could be done, and it fits on none of the others: the open days do not take it (audit D review,
 * minor 1; Dulan 2026-12-28, the alternative "only when no open day fits"). Proved on the trip's own days without the
 * stand-in (the place the stand-in took is not proof that the must-do had none); a necessary condition, as for "does
 * not fit".
 */
const noOpenDayFits = (t: KThing, it: Itinerary, k: Knowledge, g: Guest, standIn: string) => {
  if (!daysFor(t, it).some((d) => closedOn(t, it, d))) return false;
  const without = { ...it, days: it.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== standIn) })) };
  return !fitsSomeDay(without, t.id, k, g, true, true);
};
const youngestOf = (g: Guest) => (g.ages.length ? Math.min(...g.ages) : Infinity);
// Hard is too hard with any walking need, as noHardClimbs reads it ("easy" without "noclimb" too); Moderate only with
// "easy" (gate review M2)
const tooHardFor = (t: KThing, g: Guest) => {
  const n = g.needs ?? [];
  return (n.length > 0 && t.effort === "Hard") || (n.includes("easy") && t.effort === "Moderate");
};
/** A reason about the guest or the month, true for this thing. */
function reasonTrue(r: MissReason | Substitution["reason"], t: KThing, it: Itinerary, g: Guest): boolean {
  if (r === "closed") return shutOnTrip(t, it);
  if (r === "age") return t.minAge != null && youngestOf(g) < t.minAge;
  if (r === "kids") return !childFine(t, g.ages);
  if (r === "tooHard") return tooHardFor(t, g);
  return false;
}
/** The things reachable from `id` through openInstead (a stand-in of a stand-in, at most 3 steps). */
function standIns(id: string, k: Knowledge): Set<string> {
  const out = new Set<string>();
  let edge = [id];
  for (let i = 0; i < 3 && edge.length; i++) {
    edge = edge.flatMap((x) => k.things[x]?.openInstead ?? []).filter((x) => !out.has(x) && x !== id);
    edge.forEach((x) => out.add(x));
  }
  return out;
}
/**
 * A must-do is done as another thing: the stand-in is planned, is one of its open alternatives, and the reason is true
 * ("closed": closed on every day it could be done, or closed on some and no open day fits it). The stand-in is there
 * for this must-do only: not another of the guest's must-dos, and not claimed by a second substitution (Dulan
 * 2026-12-29, "No second safari": a closed must-do is never kept by a thing planned for another reason).
 */
export function swapKept(it: Itinerary, k: Knowledge, g: Guest, m: string): boolean {
  const t = k.things[m];
  if (!t) return false;
  const inTrip = plannedIds(it);
  const subs = (it.substitutions ?? []).filter((s) => s.kind === "mustDo");
  const own = (x: string) =>
    !g.mustDo.includes(x) && new Set(subs.filter((s) => s.replacedBy === x).map((s) => s.ref)).size === 1;
  return subs.some(
    (s) =>
      s.ref === m &&
      inTrip.has(s.replacedBy) &&
      own(s.replacedBy) &&
      standIns(m, k).has(s.replacedBy) &&
      // closed: on every day it could be done; noOpenDay: closed on some of them while no open day fits it (audit D
      // review, minor 1; its own reason since the gate re-review, so the guest line is true)
      (s.reason === "noOpenDay" ? noOpenDayFits(t, it, k, g, s.replacedBy) : reasonTrue(s.reason, t, it, g)),
  );
}
/**
 * A chip's other reasons, proved from the data and the trip's own days (WP1-10 gaps, 2026-12-29; they were taken as
 * given). The chip's places on this trip: offered things of the chip near a stay's stop (at the stop, or a side trip of
 * at most sideTripMax).
 * - noPlaceOnRoute: there are none.
 * - noOpenPlace: there are some, and each is closed on every day it could be done: a day (not the flight home, not the
 *   free day) whose night's stop has it near, or a move day after day 1 that leaves such a stop (with no such day,
 *   every such day of the trip); each day by its own date, a day of unknown month open.
 * - notForGroup: some are not closed so, and every open one is not for this guest (the youngest under its minimum age,
 *   not for young children, too hard for the walking asked, or an Ayurveda treatment without the Ayurveda tile).
 */
function chipReasonTrue(r: MissReason, chip: string, it: Itinerary, k: Knowledge, g: Guest): boolean {
  const stops = new Set(it.stays.map((s) => s.stop));
  const near = Object.values(k.things).filter(
    (t) => t.chip != null && `chip-${t.chip}` === chip && offered(t) && [...stops].some((s) => nearStay(t, s)),
  );
  if (r === "noPlaceOnRoute") return near.length === 0;
  const last = it.days[it.days.length - 1];
  const days = it.days.filter((d) => d !== last && !d.items.some((i) => i.kind === "free"));
  const shut = (t: KThing) => {
    const at = days.filter(
      (d) => nearStay(t, d.stop) || (!!d.from && d.from !== d.stop && d.n > 1 && nearStay(t, d.from)),
    );
    const ds = at.length ? at : days;
    return ds.length > 0 && ds.every((d) => closedOn(t, it, d));
  };
  const open = near.filter((t) => !shut(t));
  if (r === "noOpenPlace") return near.length > 0 && open.length === 0;
  const forGuest = (t: KThing) =>
    !(t.minAge != null && youngestOf(g) < t.minAge) &&
    childFine(t, g.ages) &&
    !tooHardFor(t, g) &&
    !(t.tags.ayur === "primary" && !(g.tiles ?? []).includes("ayur") && !g.mustDo.includes(t.id));
  if (r === "notForGroup") return open.length > 0 && !open.some(forGuest);
  return false;
}
/** The trip says, with a reason key of the right kind that holds, why it does not keep this commitment. */
export function missSaid(it: Itinerary, k: Knowledge, g: Guest, kind: CommitKind, ref: string): boolean {
  return (it.unresolved ?? []).some(
    (u) => u.kind === kind && u.ref === ref && MISS[kind].includes(u.reason) && missTrue(u, it, k, g),
  );
}
function missTrue(u: Unresolved, it: Itinerary, k: Knowledge, g: Guest): boolean {
  // audit B: a chip's "does not fit": no thing of the chip fits a day of the trip within the hard limits (its second
  // try)
  if (u.kind === "chip" && u.reason === "noFit")
    return !Object.values(k.things).some(
      (t) => t.chip != null && `chip-${t.chip}` === u.ref && fitsSomeDay(it, t.id, k, g, true),
    );
  if (u.kind === "chip") return chipReasonTrue(u.reason, u.ref, it, k, g);
  if (u.kind !== "mustDo") return true;
  const t = k.things[u.ref];
  if (u.reason === "notOffered") return !t || !offered(t);
  if (!t || !offered(t)) return false;
  if (u.reason === "closed") return shutOnTrip(t, it);
  // every reason is about the thing that was tried: the must-do, or its open alternative (`via`) when it is closed; a
  // `via` that is not a stand-in of the must-do, or with the must-do open on the trip, makes the record false (gate
  // review I1: checked first)
  if (u.via != null && !(standIns(u.ref, k).has(u.via) && shutOnTrip(t, it))) return false;
  // audit B: the must-do (or its stand-in, `via`) fits on no day of the trip within the hard limits (the scheduler's
  // last try)
  if (u.reason === "noFit")
    return u.via == null ? !fitsSomeDay(it, u.ref, k, g, true, true) : !fitsSomeDay(it, u.via, k, g, true);
  const x = k.things[u.via ?? u.ref];
  if (!x) return false;
  // a treatment the guest named as a must-do needs no Ayurveda tile (Dulan 2026-12-19, WP0 question 4; WP1-16): only a
  // stand-in can
  if (u.reason === "ayurTileOnly")
    return x.tags.ayur === "primary" && !(g.tiles ?? []).includes("ayur") && !g.mustDo.includes(x.id);
  if (u.reason === "alreadyIn") {
    const o = u.other;
    return o != null && plannedIds(it).has(o) && (o === x.parent || k.things[o]?.parent === x.id);
  }
  return reasonTrue(u.reason, x, it, g);
}
/** The key of a stop's why line. */
export const stopKey = (id: string) => `stop ${id}`;

/**
 * The stops that answer a first feeling tile (Dulan 2026-12-19, answer 2: "history first" needs a culture stop). Read
 * from the stop data, not a hand list: Temples and kings = a stop of region culture (the old cities and Kandy);
 * Wildlife = a stop with the safari-base role (Yala, Udawalawe, Wilpattu); Tea hills = a stop of region hills; Beach =
 * a beach stop. The other tiles have none (builder: tea and beach added because they are as natural and cheap; to
 * confirm with Dulan).
 */
export const FIRST_TILE_STOPS: Record<string, (s: KStop) => boolean> = {
  hist: (s) => s.region === "culture",
  wild: (s) => s.roles.includes("safari-base"),
  tea: (s) => s.region === "hills",
  beach: (s) => s.kind === "beach",
};
/** The key of the line that says why a trip has no stop for the first tile ("first hist: …"). */
export const firstTileKey = (tile: string) => `first ${tile}`;
/** The stays have a night at a stop for the tile (FIRST_TILE_STOPS). */
export const hasFirstTileStop = (stays: Itinerary["stays"], k: Knowledge, tile: string) =>
  stays.some((s) => s.nights > 0 && !!k.stops[s.stop] && !!FIRST_TILE_STOPS[tile]?.(k.stops[s.stop]));

/**
 * A picked tile is served by the trip (WP1-12, tourism panel F-16/F-17; builder, to confirm with Dulan): for Temples
 * and kings, Wildlife and Tea hills a night at a stop of its kind (FIRST_TILE_STOPS) and at least one planned thing
 * whose main tag is the tile; for Beaches a night at a beach stop (the beach is the thing); for the other tiles at
 * least one planned thing whose main tag is it.
 */
export const tileHasStop = (it: Itinerary, k: Knowledge, tile: string) =>
  !FIRST_TILE_STOPS[tile] || hasFirstTileStop(it.stays, k, tile);
export const tileMainPlanned = (it: Itinerary, k: Knowledge, tile: string) =>
  [...plannedIds(it)].some((id) => k.things[id]?.tags[tile] === "primary");
export const tileServed = (it: Itinerary, k: Knowledge, tile: string) =>
  tileHasStop(it, k, tile) && (tile === "beach" || tileMainPlanned(it, k, tile));
/**
 * The checker's own "near a stay": at the stop, or a side trip of at most sideTripMax (the scheduler's meaning, counted
 * here again).
 */
const nearStay = (t: KThing, s: string) => {
  const max = SOFT.sideTripMax.value;
  return t.stop === s || (t.driveStop === s && (t.driveMinutes ?? Infinity) <= max) || (t.drives[s] ?? Infinity) <= max;
};
/**
 * No thing whose main tag is the tile is near any stay and open for this guest on the trip (offered, age, kids,
 * walking). A thing whose main tag is Ayurveda counts only for a guest who picked Ayurveda (the checker's own copy of
 * the scheduler's rule; WP1-12 review: builder and checker agree). Open or closed per day (audit D review, minor 3): a
 * thing counts as near when it is near a stay's stop and open on some day of the trip at that stop (not the flight
 * home), each day by its own date; a day of unknown month is open.
 */
function tileNoneNear(it: Itinerary, k: Knowledge, g: Guest, tile: string): boolean {
  const stops = new Set(it.stays.filter((s) => s.nights > 0).map((s) => s.stop));
  const last = it.days[it.days.length - 1];
  const days = it.days.filter((d) => d !== last && stops.has(d.stop));
  return !Object.values(k.things).some(
    (t) =>
      t.tags[tile] === "primary" &&
      offered(t) &&
      !(t.minAge != null && youngestOf(g) < t.minAge) &&
      childFine(t, g.ages) &&
      !tooHardFor(t, g) &&
      !(t.tags.ayur === "primary" && !(g.tiles ?? []).includes("ayur")) &&
      days.some((d) => {
        const m = dayMonth(it.start, it.month, d.n);
        return nearStay(t, d.stop) && !(m != null ? shutIn(t, m) : fewMonths(t));
      }),
  );
}
/**
 * The tile's typed record is true: "noStop" only when the stop is missing; "noneNear" and "noFit" only with the stop
 * (or no stop kind) and no planned thing for it; "noneNear" also only when nothing for it is near. "noFit" is taken as
 * given (needs the search).
 */
function tileMissTrue(r: MissReason, it: Itinerary, k: Knowledge, g: Guest, tile: string): boolean {
  if (r === "noStop") return !tileHasStop(it, k, tile);
  if (!tileHasStop(it, k, tile) || tileMainPlanned(it, k, tile)) return false;
  // audit B: "noFit" only when no thing whose main tag is the tile fits a day of the trip at the guest's pace (no try
  // beyond it, Dulan 2026-12-27, "Keep Relaxed limits")
  // a Hard thing that is only an extra for this guest (not asked for) does not count: the scheduler never plans it
  const asExtra = (t: KThing) =>
    !!g.hardAsExtra && t.effort === "Hard" && !g.mustDo.includes(t.id) && !(g.chips ?? []).includes(`chip-${t.chip}`);
  if (r === "noFit")
    return !Object.values(k.things).some(
      (t) => t.tags[tile] === "primary" && !asExtra(t) && fitsSomeDay(it, t.id, k, g, false),
    );
  return r === "noneNear" && tileNoneNear(it, k, g, tile);
}

const nightsAt = (it: Itinerary) => {
  const n: Record<string, number> = {};
  for (const s of it.stays) n[s.stop] = (n[s.stop] ?? 0) + s.nights;
  return n;
};

const AIRPORT = "airport";
/** The free-time mark of a protected free day (the scheduler's FREE item). */
const FREE = "free";
const DECIDED_SHAPE = "decisions.md 2026-12-27 (WP1-07, audit A10, R12.04, Q12.2; builder, to confirm with Dulan)";

/**
 * The day's time line (decisions.md 2026-12-06, as day-order.ts): slots from 6, 9, 12, 15 and 18 o'clock; 180 minutes
 * each, the evening 240 (one outing up to 300); the drive leaves at 8 am. The checker's own copy of these facts
 * (WP1-04).
 */
const T_SLOTS = ["sunrise", "morning", "midday", "afternoon", "evening"],
  T_START = [6, 9, 12, 15, 18],
  T_MINUTES = [180, 180, 180, 180, 240],
  T_LEAVE = 8;
/**
 * The landing day plans nothing before the midday slot, 12 noon (Dulan 2026-12-29, "Nothing before afternoon", then
 * "From 12 noon"); the checker's own copy.
 */
const T_LANDING = 2;

const thingsOf = (it: Itinerary) =>
  it.days.flatMap((d) => d.items.map((i) => ({ id: i.thing, day: d.n, stop: d.stop })));

const moves = (it: Itinerary) => it.days.filter((d) => d.from && d.from !== d.stop);

/**
 * The checker's own reading of a day's written slots (WP1-04; the timeline rule): it does not reuse the scheduler's
 * slot choice. On a moving day a thing listed at the night's stop (within sideTripMax) is done there after arriving;
 * the others are on the road.
 */
export function timelineOk(d: ItineraryDay, k: Knowledge, atStop?: ReadonlySet<string>): boolean {
  const side = SOFT.sideTripMax.value;
  const items = d.items.filter((i) => i.kind !== "free");
  if (!items.length) return true;
  // one dawn a day, on the road or at the stop (WP3 finish check, F-02; the checker's own copy)
  if (items.filter((i) => i.slot === "sunrise").length > 1) return false;
  const move = !!d.from && d.from !== d.stop;
  const near = (t: KThing) =>
    t.stop === d.stop ||
    (t.driveStop === d.stop && (t.driveMinutes ?? Infinity) <= side) ||
    (t.drives[d.stop] ?? Infinity) <= side;
  // `atStop`: things the guest does at the night's stop although listed there from further away (a named must-do taken
  // there on a moving day, as the scheduler counts it: after arriving, with room in its slot; audit B review)
  const dest = (id: string) => {
    const t = k.things[id];
    return !move || !!atStop?.has(id) || (!!t && id !== TRAIN && near(t));
  };
  const load = (id: string) => thingCost(id, d.stop, k, move ? d.from : undefined).total;
  const onRoad = items.filter((i) => !dest(i.thing)).reduce((a, i) => a + load(i.thing), 0);
  const arrive = move ? T_LEAVE + ((roadMinutes(d, k) ?? 0) + onRoad) / 60 : 0;
  const used = T_MINUTES.map(() => 0),
    alone = T_MINUTES.map(() => 0),
    count = T_MINUTES.map(() => 0),
    road = T_MINUTES.map(() => 0);
  for (const i of items) {
    const t = k.things[i.thing];
    const s = T_SLOTS.indexOf(i.slot);
    if (!t || s < 0) return false;
    if (!slotsFor(t).includes(s)) return false;
    const m = load(i.thing);
    const span = s === 4 && m <= 300 ? 1 : m <= T_MINUTES[s] ? 1 : Math.ceil(m / 180);
    // on the road a fixed time must start before the guest arrives, and fixed times on the road are counted too: two
    // never share a slot or overlap (audit E, 2026-12-28); at the stop nothing starts before
    if (!dest(i.thing)) {
      if (!t.slotFixed) continue;
      if (T_START[s] >= arrive) return false;
      for (let j = s; j < Math.min(s + span, T_SLOTS.length); j++) if (road[j]++) return false;
      continue;
    }
    if (T_START[s] < arrive) return false;
    if (s + span > T_SLOTS.length) return false;
    for (let j = s; j < s + span; j++) {
      used[j] += span === 1 ? m : T_MINUTES[j];
      count[j]++;
      if (t.slotFixed) alone[j]++;
    }
  }
  for (let j = 0; j < T_SLOTS.length; j++) {
    if (alone[j] && count[j] > 1) return false;
    if (used[j] > T_MINUTES[j] && !(j === 4 && count[j] === 1 && used[j] <= 300)) return false;
  }
  return true;
}
/**
 * The slots a thing may take: its slot or its other slot (a fixed time is one of the two); without a fixed time, later
 * in the day from a morning, midday or afternoon wish.
 */
function slotsFor(t: KThing): number[] {
  const own = T_SLOTS.indexOf(t.slot ?? "morning");
  const first = own < 0 ? 1 : own;
  const alt = t.slotAlt != null ? T_SLOTS.indexOf(t.slotAlt) : -1;
  return T_SLOTS.map((_, s) => s).filter(
    (s) => s === first || s === alt || (!t.slotFixed && first >= 1 && first <= 3 && s > first && s <= 3),
  );
}

/**
 * Audit B (2026-12-28): "does not fit" (noFit) is tested on the trip's own days, with the checker's own counts. A thing
 * fits a day when the guest may do it (offered, open in the trip's month and on that day, ages, children, walking, the
 * Ayurveda tile), it is not in the trip and no variant of it is, and the day takes it: not the free day and not the
 * flight home; listed at the night's stop (a must-do at any distance, else at most sideTripMax), or, on a moving day
 * after day 1, at the stop the day leaves (the train: only on the day into Ella); the day stays within the caps (the
 * hard limits, or the guest's pace: its day and drive caps, and on Relaxed a full day at a stop, not a move and not the
 * stay's first day, keeps relaxedFreeMinutes free) and its time line holds with the thing in one of its slots (the
 * day's other things may take another of their slots; on a moving day a thing listed at the night's stop, a named
 * must-do at any distance, is done there after arriving with room in its slot, as the scheduler counts it, else on the
 * road: audit B review). This is a necessary condition only: the scheduler's choices (things on the road between stops,
 * the order it places things in) are not proved here, so the checker refuses "does not fit" only when a day of the trip
 * clearly takes the thing.
 */
const PACE_NAME = { relaxed: "Relaxed", balanced: "Balanced", active: "Active" } as const;
type Caps = { day: number; drive: number; free: number };
const capsOf = (g: Guest, hard: boolean): Caps => {
  if (hard) return { day: DAY_MAX, drive: DRIVE_MAX, free: 0 };
  const pace = g.pace ?? "relaxed";
  const name = PACE_NAME[pace];
  return {
    day: Math.min(SOFT[`paceDay${name}`].value, DAY_MAX),
    drive: Math.min(SOFT[`paceDrive${name}`].value, DRIVE_MAX),
    free: pace === "relaxed" ? SOFT.relaxedFreeMinutes.value : 0,
  };
};
/** The guest may do the thing (the checker's own reading of the guest's answers). */
// open or closed is judged per day (dayTakes), not by the arrival month (audit B review, minor 2; audit D)
const mayDo = (t: KThing, g: Guest) =>
  offered(t) &&
  !(t.minAge != null && youngestOf(g) < t.minAge) &&
  childFine(t, g.ages) &&
  !tooHardFor(t, g) &&
  !(t.tags.ayur === "primary" && !(g.tiles ?? []).includes("ayur") && !g.mustDo.includes(t.id));
/** The day takes the thing (see above). `far`: listed at any distance (a must-do the guest named). */
function dayTakes(
  it: Itinerary,
  d: ItineraryDay,
  t: KThing,
  k: Knowledge,
  caps: Caps,
  far: boolean,
  must: ReadonlySet<string>,
): boolean {
  const last = it.days[it.days.length - 1];
  if (d === last || d.items.some((i) => i.kind === "free")) return false;
  const m = dayMonth(it.start, it.month, d.n);
  if (m != null ? shutIn(t, m) : fewMonths(t)) return false;
  const move = !!d.from && d.from !== d.stop;
  const at = (s: string) => t.stop === s || (far ? t.driveStop === s || s in t.drives : nearStay(t, s));
  if (
    t.id === TRAIN
      ? !(move && d.n > 1 && d.stop === TRAIN_TO)
      : !(at(d.stop) || (move && d.n > 1 && !!d.from && at(d.from)))
  )
    return false;
  const items = d.items.filter((i) => i.kind !== "free");
  const day = { ...d, items: [...items, { thing: t.id, slot: "", minutes: 0, kind: "included" as const }] };
  const c = dayCost(day, k);
  // Relaxed keeps its free hour on a full day at a stop: a day without a move that is not the stay's first day (day 1
  // at an airport stay is its first day; audit B review, minor 1), as the scheduler keeps it
  const full = !move && d.n > 1;
  // one thing alone keeps no free hour (WP3; Dulan 2026-12-31, "Yes, let the safari go over")
  if (c.total > caps.day - (full && items.length > 0 ? caps.free : 0) || c.drive > caps.drive) return false;
  // on a moving day the thing is done at the night's stop when it is listed there (as the scheduler counts it), else on
  // the road (a named must-do listed at any distance, anything else within sideTripMax); the day's own must-dos the
  // same way
  const listedAny = (x: KThing | undefined, s: string) => !!x && (x.stop === s || x.driveStop === s || s in x.drives);
  const here = new Set<string>();
  if (move) {
    if (t.id !== TRAIN && at(d.stop)) here.add(t.id);
    for (const i of items) if (must.has(i.thing) && listedAny(k.things[i.thing], d.stop)) here.add(i.thing);
  }
  // the time line: every slot choice of the day's things (a day holds a few, so at most a few thousand tries)
  // the landing day takes nothing before 12 noon (Dulan 2026-12-29, "From 12 noon")
  const options = day.items.map((i) => {
    const x = k.things[i.thing];
    return x ? slotsFor(x).filter((s) => d.n !== 1 || s >= T_LANDING) : [];
  });
  if (options.some((o) => !o.length) || options.reduce((a, o) => a * o.length, 1) > 4096) return false;
  const pick = new Array<number>(options.length).fill(0);
  for (;;) {
    if (timelineOk({ ...day, items: day.items.map((i, j) => ({ ...i, slot: T_SLOTS[options[j][pick[j]]] })) }, k, here))
      return true;
    let j = 0;
    while (j < pick.length && ++pick[j] === options[j].length) pick[j++] = 0;
    if (j === pick.length) return false;
  }
}
/** Some day of the trip takes the thing; never a thing in the trip, or a variant or main thing of one in it. */
export function fitsSomeDay(it: Itinerary, id: string, k: Knowledge, g: Guest, hard: boolean, far = false): boolean {
  const t = k.things[id];
  if (!t || !mayDo(t, g)) return false;
  const inTrip = plannedIds(it);
  if (
    inTrip.has(id) ||
    (t.parent != null && inTrip.has(t.parent)) ||
    [...inTrip].some((x) => k.things[x]?.parent === id)
  )
    return false;
  const caps = capsOf(g, hard);
  const must = new Set(g.mustDo);
  return it.days.some((d) => dayTakes(it, d, t, k, caps, far, must));
}

export const HARD: HardRule[] = [
  {
    id: "nightsAddUp",
    kind: "hard",
    ref: "H01",
    decided: "S07-15",
    says: "The nights of all stays add up to the trip's nights.",
    check: (it) => (it.stays.reduce((a, s) => a + s.nights, 0) === it.totalNights ? [] : ["totalNights"]),
  },
  {
    id: "askedNights",
    kind: "hard",
    ref: "H01",
    decided: "S07-15",
    says: "The trip has the nights the guest asked for.",
    check: (it, _k, g) => (it.totalNights === g.nights ? [] : ["totalNights"]),
  },
  {
    id: "knownStops",
    kind: "hard",
    ref: "H02",
    decided: "S10-10",
    says: "Every stop in the trip is a stop we know.",
    check: (it, k) =>
      [
        ...new Set([...it.stays.map((s) => s.stop), ...it.days.flatMap((d) => [d.stop, ...(d.from ? [d.from] : [])])]),
      ].filter((s) => !k.stops[s]),
  },
  // The trip's shape (WP1-07, audit A10, N5; R12.04, Q12.2): the checker counts the days itself and never trusts a
  // number the builder wrote. decisions.md 2026-12-27 (builder, to confirm with Dulan).
  {
    id: "dayCount",
    kind: "hard",
    ref: "H01",
    decided: DECIDED_SHAPE,
    says: "A trip of N nights has N + 1 days: one day per night and the departure day.",
    check: (it) => (it.days.length === it.totalNights + 1 ? [] : ["days"]),
  },
  {
    id: "dayNumbers",
    kind: "hard",
    ref: "—",
    decided: DECIDED_SHAPE,
    says: "The days are numbered 1, 2, 3 … in order, with no gap and no number twice.",
    check: (it) => [...new Set(it.days.filter((d, i) => d.n !== i + 1).map((d) => `day ${d.n}`))],
  },
  {
    id: "daysFollowStays",
    kind: "hard",
    ref: "H01",
    decided: DECIDED_SHAPE,
    says: "Every stay has a whole number of nights, at least 1, and the days follow the stays in order: each night's day sleeps at its stay's stop, and the last day ends at the airport.",
    check: (it) => {
      const bad = it.stays.filter((s) => !Number.isInteger(s.nights) || s.nights < 1).map((s) => `stay ${s.stop}`);
      const want = [
        ...it.stays.flatMap((s) =>
          Array.from({ length: Number.isInteger(s.nights) && s.nights > 0 ? s.nights : 0 }, () => s.stop),
        ),
        AIRPORT,
      ];
      for (let i = 0; i < Math.max(want.length, it.days.length); i++)
        if (it.days[i]?.stop !== want[i]) bad.push(`day ${i + 1}`);
      return [...new Set(bad)];
    },
  },
  {
    id: "continuity",
    kind: "hard",
    ref: "—",
    decided: DECIDED_SHAPE,
    says: "Each day starts where the day before slept (day 1 at the airport): no day jumps to another place. A day with no start stays where it slept.",
    check: (it) =>
      it.days
        .filter((d, i) => (d.from ?? d.stop) !== (i === 0 ? AIRPORT : it.days[i - 1].stop))
        .map((d) => `day ${d.n}`),
  },
  {
    id: "oneEachDay",
    kind: "hard",
    ref: "—",
    decided: DECIDED_SHAPE + "; audit N5",
    says: "No thing is planned twice on one day.",
    check: (it) =>
      it.days
        .filter((d) => {
          const ids = d.items.filter((i) => i.kind !== "free").map((i) => i.thing);
          return new Set(ids).size !== ids.length;
        })
        .map((d) => `day ${d.n}`),
  },
  {
    id: "onceATrip",
    kind: "hard",
    ref: "—",
    decided: DECIDED_SHAPE + '; WP1-10 gaps, 2026-12-29; Dulan 2026-12-29 ("No second safari")',
    says: "No thing is planned on two days of one trip (free time is not a thing).",
    check: (it) => {
      const seen = new Map<string, number>(),
        twice = new Set<string>();
      for (const d of it.days)
        for (const i of d.items)
          if (i.kind !== "free") {
            const n = seen.get(i.thing);
            if (n != null && n !== d.n) twice.add(i.thing);
            seen.set(i.thing, n ?? d.n);
          }
      return [...twice].sort();
    },
  },
  {
    id: "freeDayFree",
    kind: "hard",
    ref: "—",
    decided:
      DECIDED_SHAPE +
      "; the free day: S03-10, decisions.md 2026-12-18 (Task 6) and 2026-12-20 (WP1-05: the free day stays free); the free mark: decisions.md 2026-12-27 (WP1-10; builder, to confirm with Dulan)",
    says: "A protected free day holds nothing else: no thing is planned on it. The free mark is only the free mark: a thing marked as free time is a thing on a free day.",
    // WP1-10 (corruption suite): the other rules skip free time, so a thing marked "free" would pass them all (on the
    // departure day too)
    check: (it) =>
      it.days
        .filter(
          (d) => d.items.some((i) => i.kind === "free") && d.items.some((i) => i.kind !== "free" || i.thing !== FREE),
        )
        .map((d) => `day ${d.n}`),
  },
  {
    id: "departureDayEmpty",
    kind: "hard",
    ref: "H14",
    decided:
      DECIDED_SHAPE +
      "; the flight home: decisions.md 2026-12-18 (Task 6: nothing on the last day) and 2026-12-20 (WP1-05: the flight home is never used)",
    says: "Nothing is planned on the departure day (the last day, the drive to the flight home).",
    check: (it) => {
      const d = it.days[it.days.length - 1];
      return d && d.items.some((i) => i.kind !== "free") ? [`day ${d.n}`] : [];
    },
  },
  {
    id: "knownHotel",
    kind: "hard",
    ref: "H02",
    decided: DECIDED_SHAPE,
    says: "A stay's hotel is not chosen yet (none) or is a hotel we know at that stop.",
    check: (it, k) => [
      ...new Set(
        it.stays.filter((s) => s.hotel != null && k.hotels?.[s.hotel]?.stop !== s.stop).map((s) => s.hotel as string),
      ),
    ],
  },
  {
    id: "monthRange",
    kind: "hard",
    ref: "—",
    decided: DECIDED_SHAPE + "; months 0–11: decisions.md 2026-12-19 (WP1-01)",
    says: "The trip's month is not set, or a whole number from 0 (January) to 11 (December).",
    check: (it) =>
      it.month == null || (Number.isInteger(it.month) && it.month >= 0 && it.month <= 11) ? [] : ["month"],
  },
  {
    id: "startMonth",
    kind: "hard",
    ref: "—",
    decided:
      DECIDED_SHAPE +
      "; the start date gives the month: decisions.md 2026-12-19 (WP1-01, S06-05); WP1-10 gaps, 2026-12-29",
    says: "A trip with a start date has a real date (YYYY-MM-DD) and the month of that date; it starts on the date the guest gave and is in the guest's month.",
    check: (it, _k, g) => {
      const out: string[] = [];
      if (it.start != null) {
        const ok =
          /^\d{4}-\d{2}-\d{2}$/.test(it.start) &&
          !Number.isNaN(Date.parse(`${it.start}T00:00:00Z`)) &&
          new Date(`${it.start}T00:00:00Z`).toISOString().slice(0, 10) === it.start;
        if (!ok) out.push("start");
        else if (it.month !== Number(it.start.slice(5, 7)) - 1) out.push("month");
      }
      if (g.start !== undefined && (g.start ?? null) !== (it.start ?? null)) out.push("start date");
      if (g.month != null && it.month !== g.month && !out.includes("month")) out.push("month");
      return out;
    },
  },
  {
    id: "roadKnown",
    kind: "hard",
    ref: "H03",
    decided: DECIDED_SHAPE,
    says: "Every road a day drives is a measured road leg (on the train day into Ella, the drive to the station). An unknown road is a fault, never 0 minutes.",
    check: (it, k) =>
      it.days.filter((d) => roadLegs(d).some(([a, b]) => legMinutes(k, a, b) == null)).map((d) => `day ${d.n}`),
  },
  {
    id: "driveMinTrue",
    kind: "hard",
    ref: "—",
    decided: DECIDED_SHAPE + "; the train day: decisions.md 2026-12-27 (WP1-08, audit A08)",
    says: "Each day's drive minutes are the minutes of road the checker counts for it: on the train day into Ella, only the drive to the station near Nuwara Eliya (never the whole road to Ella).",
    // an unknown road is roadKnown's
    check: (it, k) =>
      it.days
        .filter((d) => {
          const own = roadMinutes(d, k);
          return own != null && d.driveMin !== own;
        })
        .map((d) => `day ${d.n}`),
  },
  {
    id: "trainMinTrue",
    kind: "hard",
    ref: "—",
    decided: "decisions.md 2026-12-27 (WP1-08, audit A08); the train's 210 minutes: decisions.md 2026-12-19 (answer 5)",
    says: "Each day's train minutes are the checker's own count: the Ella train's minutes on the train day into Ella, none on every other day.",
    check: (it, k) => it.days.filter((d) => (d.trainMin ?? 0) !== trainMinutes(d, k)).map((d) => `day ${d.n}`),
  },
  {
    id: "stopNights",
    kind: "conditional",
    ref: "C01, C02",
    decided: "S02-04, S02-05, S07-02; airport per stay: controller ruling 2026-12-18, to confirm with Dulan",
    says: "Nights at a stop stay between its minimum and maximum. Over the maximum only when the maximum is not strict and the trip gives the typed reason (longStay). The airport is a gateway visited at both ends: each airport stay is checked on its own.",
    check: (it, k, g) => {
      // the airport stays one by one (arrival and departure nights are two visits); every other stop by its total
      // nights
      const counts: [string, number][] = [
        ...Object.entries(nightsAt(it)).filter(([id]) => id !== AIRPORT),
        ...it.stays.filter((s) => s.stop === AIRPORT).map((s): [string, number] => [s.stop, s.nights]),
      ];
      return [
        ...new Set(
          counts
            .filter(([id, n]) => {
              const s = k.stops[id];
              if (!s) return false;
              if (s.minNights != null && n < s.minNights) return true;
              return s.maxNights != null && n > s.maxNights && (s.maxStrict || !missSaid(it, k, g, "stopNights", id));
            })
            .map(([id]) => id),
        ),
      ];
    },
  },
  {
    id: "legAllowed",
    kind: "hard",
    ref: "H03",
    decided: "S05-02",
    says: "Every move between stops uses a road leg that is allowed.",
    check: (it, k) =>
      moves(it)
        .filter((d) => !findLeg(k, d.from as string, d.stop)?.allowed)
        .map((d) => `day ${d.n}`),
  },
  {
    id: "dayLimit",
    kind: "hard",
    ref: "H04, H05",
    decided: "S05-03, S05-05, decisions.md 2026-12-17 point 5; WP1-15 (defect N3), decisions.md 2026-12-28",
    says: `A day is at most ${DAY_MAX / 60} hours and has at most ${DRIVE_MAX / 60} hours of driving (an airport day is judged too; airportDays asks less of it). Every thing counts its own time and its road there and back from the night's stop, a long one (6 hours or more) too; only Yala away from its stop, and a thing whose data says its label is the whole day trip from the pickup town (road_included: 4 day trips, interim until Dulan gives their time at the place), count the label alone. On the day into Ella with the train, the road is the drive to the station near Nuwara Eliya; a train on any other day replaces no road.`,
    check: (it, k) => {
      // the checker's own count (count.ts): the road (on the day into Ella with the train, only the drive to the
      // station) + each thing; "free" is protected free time, not a thing. An unknown road adds nothing here: roadKnown
      // fails that day.
      return it.days
        .filter((d) => {
          const c = dayCost(d, k);
          return c.total > DAY_MAX || c.drive > DRIVE_MAX;
        })
        .map((d) => `day ${d.n}`);
    },
  },
  {
    id: "timeline",
    kind: "hard",
    ref: "H04",
    decided:
      "decisions.md 2026-12-19 (WP0 approved; WP1-04, audit A02, R03.06, Q08.2); slots and the 8 am start: decisions.md 2026-12-06 (day-order.ts); fixed times on the road: audit E, 2026-12-28; one dawn a day: WP3 finish check 2027-01-01 (panel fault F-02)",
    says: "Each day's things fit its time line: a fixed time is kept (its slot or its other slot) and has that slot alone, a slot never holds more than its minutes, nothing at the night's stop starts before the guest arrives (8 am + the road), and a fixed-time thing on the road starts before then and has its slot alone among the fixed times on the road (audit E, 2026-12-28), and a day has at most one sunrise thing (WP3 finish check, F-02) (a thing twice on one day: oneEachDay).",
    check: (it, k) => it.days.filter((d) => !timelineOk(d, k)).map((d) => `day ${d.n}`),
  },
  {
    id: "landingAfternoon",
    kind: "hard",
    ref: "—",
    decided:
      'decisions.md 2026-12-29 (Dulan, "Nothing before afternoon", gate review M3; refined by Dulan 2026-12-29, "From 12 noon")',
    says: "On the landing day (day 1) the first thing starts from 12 noon (the midday slot): no sunrise or morning thing, at the stop or on the road.",
    check: (it) =>
      it.days
        .filter((d) => d.n === 1)
        .flatMap((d) =>
          d.items
            .filter((i) => i.kind !== "free" && T_SLOTS.indexOf(i.slot) < T_LANDING)
            .map((i) => `day 1 ${i.thing}`),
        ),
  },
  {
    id: "openInMonth",
    kind: "hard",
    ref: "H07",
    decided: "S06-07",
    says: "No thing is planned in a month it is closed, and no stop in a month it is closed. With no month, no thing that runs in 3 months or fewer a year (a festival; WP3 finish check, 2027-01-01).",
    check: (it, k) => {
      // WP1-02 (A01): each day is judged by its own month (from the start date); with no start date every day is
      // it.month
      const bad = new Set<string>();
      for (const d of it.days) {
        const m = dayMonth(it.start, it.month, d.n);
        if (m == null) {
          for (const x of d.items) if (k.things[x.thing] && fewMonths(k.things[x.thing])) bad.add(x.thing);
          continue;
        }
        for (const x of d.items) {
          const t = k.things[x.thing];
          // Kotiya 2 month rows win (rafting is open all year, Dulan 2026-12-17); Kotiya 1 months are the fallback
          if (t && shutIn(t, m)) bad.add(x.thing);
        }
        if (k.stops[d.stop]?.months[m]?.closed) bad.add(d.stop);
      }
      // a stay with no day rows (only hand-made data) is still checked by the trip's month
      const m0 = it.month;
      if (m0 != null)
        for (const s of it.stays)
          if (!it.days.some((d) => d.stop === s.stop) && k.stops[s.stop]?.months[m0]?.closed) bad.add(s.stop);
      return [...bad];
    },
  },
  {
    id: "ageLimit",
    kind: "hard",
    ref: "H08",
    decided: "S09-07",
    says: "No guest is younger than the minimum age of a thing in the trip.",
    check: (it, k, g) => {
      const youngest = g.ages.length ? Math.min(...g.ages) : Infinity;
      return [...new Set(thingsOf(it).map((x) => x.id))].filter((id) => {
        const a = k.things[id]?.minAge;
        return a != null && youngest < a;
      });
    },
  },
  {
    id: "kidsOnly",
    kind: "hard",
    ref: "H08",
    decided:
      "S09-07; carry-over row 90 (Kotiya 1 planner addOk); decisions.md 2026-12-18 (final review I2; builder, to confirm with Dulan)",
    says: `With a guest under ${YOUNG_CHILD}, every thing in the trip is good with kids, or has a minimum age the youngest guest meets. Unknown is not safe.`,
    check: (it, k, g) =>
      [
        ...new Set(
          thingsOf(it)
            .filter((x) => x.id !== "free")
            .map((x) => x.id),
        ),
      ]
        // only with a guest under YOUNG_CHILD; a minimum age over it is ageLimit's alone (WP3 fix 8)
        .filter(() => g.ages.some((a) => !(a >= YOUNG_CHILD)))
        .filter((id) => k.things[id] && !childFine(k.things[id], g.ages)),
  },
  {
    id: "beachStay",
    kind: "hard",
    ref: "C02",
    decided: "decisions.md 2026-12-11",
    says: `At most ${SOFT.beachStay.value} nights in one beach stop.`,
    check: (it, k) =>
      Object.entries(nightsAt(it))
        .filter(([id, n]) => k.stops[id]?.kind === "beach" && n > SOFT.beachStay.value)
        .map(([id]) => id),
  },
  {
    id: "mustDoKept",
    kind: "hard",
    ref: "H12",
    decided:
      'S09-12; decisions.md 2026-12-19 (Dulan, WP0 question 4: an Ayurveda treatment named as a must-do needs no Ayurveda tile); decisions.md 2026-12-28 (Dulan, audit D, "Plan Yala on open day"); decisions.md 2026-12-29 (Dulan, "No second safari")',
    says: 'Every must-do thing is planned in the days, or done as one of its open alternatives (a typed substitution, its stand-in planned, its reason true; the stand-in is not another of the guest\'s must-dos and stands in for this must-do only), or the trip gives a typed reason that holds (a stay at a stop of the same id does not count; free text never counts). "Closed" holds only when the must-do is closed on every day it could be done, each day by its own date (audit D), or, for a stand-in, closed on some of them while no open day of the trip takes it within the hard limits (audit D review: the alternative only when no open day fits). "Only with the Ayurveda tile" holds only for a stand-in treatment, never for the treatment the guest named. "Does not fit" holds only when no day of the trip takes the thing within the hard limits (audit B, 2026-12-28).',
    check: (it, k, g) => {
      // a must-do is a thing: planned in the days, never "kept" by a stay at a stop of the same id (final review M1);
      // else a typed substitution whose stand-in is planned, or a typed reason that holds (WP1-05, audit A04)
      const inTrip = plannedIds(it);
      return g.mustDo.filter((id) => !inTrip.has(id) && !swapKept(it, k, g, id) && !missSaid(it, k, g, "mustDo", id));
    },
  },
  {
    id: "noHardClimbs",
    kind: "hard",
    ref: "H10",
    decided:
      'S09-16, decisions.md 2026-12-14, decisions.md 2026-12-17; unknown effort: decisions.md 2026-12-29 (Dulan, "Treat as easy")',
    says: 'With "No hard climbs" no Hard thing is planned; with "Easy walking" no Hard and no Moderate thing. A thing with no effort level counts as easy (Dulan 2026-12-29, "Treat as easy").',
    check: (it, k, g) => {
      const needs = g.needs ?? [];
      if (!needs.length) return [];
      const bad = (e: KThing["effort"]) => e === "Hard" || (needs.includes("easy") && e === "Moderate");
      return [...new Set(thingsOf(it).map((x) => x.id))].filter((id) => k.things[id] && bad(k.things[id].effort));
    },
  },
  {
    id: "excludedStops",
    kind: "hard",
    ref: "H11",
    decided: "S09-11",
    says: "A stop the guest excluded is not in the trip.",
    check: (it, _k, g) => {
      const ex = new Set(g.exclude ?? []);
      return [
        ...new Set([...it.stays.map((s) => s.stop), ...it.days.flatMap((d) => [d.stop, ...(d.from ? [d.from] : [])])]),
      ].filter((s) => ex.has(s));
    },
  },
  {
    id: "includedStops",
    kind: "hard",
    ref: "H11",
    decided: "S09-11",
    says: "Every stop the guest asked for has a night in the trip, or the trip gives the typed reason (noTripFits; needsNights: it fits only at more nights, WP1-14; otherOption: another option stays there, WP1-14 review 3).",
    check: (it, k, g) => (g.include ?? []).filter((id) => !nightsAt(it)[id] && !missSaid(it, k, g, "include", id)),
  },
  {
    id: "firstTileStop",
    kind: "conditional",
    ref: "S02",
    decided:
      "decisions.md 2026-12-19 (Dulan, answer 2: the first choice needs a real stop; WP0 question 2: a must-do comes first, another option keeps the first choice)",
    says: "When the first feeling tile is Temples and kings, Wildlife, Tea hills or Beaches, the trip has a night in the old cities (region culture), at a safari base, in the hills (region hills) or at a beach stop. Only when no trip with one fits the answers, the trip goes without it and gives the typed reason (noTripFits); when another shown option has one, the reason is otherOption.",
    check: (it, k, g) => {
      const tile = g.firstTile;
      if (
        !tile ||
        !FIRST_TILE_STOPS[tile] ||
        hasFirstTileStop(it.stays, k, tile) ||
        missSaid(it, k, g, "firstTile", tile)
      )
        return [];
      return [tile];
    },
  },
  {
    id: "tileServed",
    kind: "conditional",
    ref: "S02",
    decided: "decisions.md 2026-12-27 (WP1-12, tourism panel F-16/F-17; builder, to confirm with Dulan)",
    says: "Every feeling tile the guest picked is served: a night at a stop of its kind (old cities, safari base, hills, beach) where it has one, and, except for Beaches, a planned thing whose main tag is the tile. Otherwise the trip gives a true typed reason (noStop, noneNear, noFit), and never one for a tile it serves; noFit only when no thing for the tile fits a day of the trip at the guest's pace (audit B, 2026-12-28); noneNear only when no thing for it near a stay is open on a day of the trip at that stop (audit D review).",
    check: (it, k, g) =>
      (g.tiles ?? []).filter((tile) => {
        const recs = (it.unresolved ?? []).filter((u) => u.kind === "tile" && u.ref === tile);
        if (tileServed(it, k, tile)) return recs.length > 0;
        return !recs.some((u) => MISS.tile.includes(u.reason) && tileMissTrue(u.reason, it, k, g, tile));
      }),
  },
  {
    id: "chipKept",
    kind: "conditional",
    ref: "H12",
    decided:
      "decisions.md 2026-12-17 (Q3); the reasons proved: WP1-10 gaps, 2026-12-29 (builder, to confirm with Dulan)",
    says: 'Each chip the guest tapped has its thing in the trip, or the trip gives a typed reason of a chip; "does not fit" only when no thing of the chip fits a day of the trip within the hard limits (audit B, 2026-12-28); "no place on this route" only when no place of the chip is near a stay, "no open place" only when each is closed on every day it could be done, "not for this group" only when every open one is not for the guest (WP1-10 gaps, 2026-12-29).',
    // g.chips holds the tags as the Profile has them ("chip-surf"); a thing's `chip` is the bare name ("surf")
    // (controller ruling 2026-12-18)
    check: (it, k, g) => {
      const inTrip = new Set(thingsOf(it).map((x) => x.id));
      return (g.chips ?? []).filter(
        (c) =>
          !Object.values(k.things).some((t) => t.chip != null && `chip-${t.chip}` === c && inTrip.has(t.id)) &&
          !missSaid(it, k, g, "chip", c),
      );
    },
  },
  {
    id: "airportDays",
    kind: "hard",
    ref: "H14",
    decided: "decisions.md 2026-12-18",
    // "Arrival day and departure day" (Dulan 2026-12-18 point 3; controller ruling 2026-12-18): only the first and the
    // last day. After a night at the airport the next drive is a normal travel day (dayLimit), and so is the drive into
    // a last airport night.
    says: `The arrival day (day 1) and the departure day (the last day) have at most ${SOFT.airportDrive.value} minutes of road. With an early flight the last night is at the airport.`,
    check: (it, k, g) => {
      const ends = it.days.length ? [...new Set([it.days[0], it.days[it.days.length - 1]])] : [];
      const long = ends.filter((d) => (roadMinutes(d, k) ?? 0) > SOFT.airportDrive.value).map((d) => `day ${d.n}`);
      const last = it.stays[it.stays.length - 1];
      return g.earlyFlight && last?.stop !== "airport" ? [...long, "last night"] : long;
    },
  },
  {
    id: "plannableOnly",
    kind: "hard",
    ref: "H17",
    decided: "decisions.md 2026-12-18 (unknown is never free, open or safe; builder, to confirm with Dulan)",
    says: "Every thing in the trip is live, has checked facts and is offered as paid or discovery.",
    check: (it, k) =>
      [...new Set(it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)))].filter(
        (id) => !k.things[id] || !offered(k.things[id]),
      ),
  },
  {
    id: "variantOnce",
    kind: "hard",
    ref: "C08",
    decided: "decisions.md 2026-12-18 (variants; builder, to confirm with Dulan)",
    says: "A thing and the main thing it is a variant of are never both in one trip.",
    check: (it, k) => {
      const ids = new Set(thingsOf(it).map((x) => x.id));
      return [...ids].filter((id) => {
        const p = k.things[id]?.parent;
        return p != null && ids.has(p);
      });
    },
  },
];
