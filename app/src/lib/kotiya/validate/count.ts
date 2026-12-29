// The checker's own day counting and road lookup (WP1-07, audit A10; R12.04, Q12.2). The builder counts days with
// lib/trips/day-load.ts and schedule/load.ts; the checker never imports them, so a bug in one count cannot pass both.
// The two counts are compared thing by thing in regression/wp1-07-validator.test.ts. It reads only the Knowledge and
// the Itinerary day.
import type { Knowledge, KLeg, KThing } from "../knowledge/types";
import type { ItineraryDay } from "../types";

/** A day is at most 10 hours with at most 6 hours of driving (Dulan, 2026-12-06; S05-03, S05-05). */
export const DAY_MAX = 600,
  DRIVE_MAX = 360;
/** A thing with no time and no label counts 2 hours (decisions.md 2026-12-06, the day-length check). */
const NO_TIME = 120;
/** The Ella train: the guests ride from the station near Nuwara Eliya to Ella and the car takes the bags by road (Dulan
 * 2026-12-11); it replaces the road only on the day into Ella (controller ruling 2026-12-18). */
export const TRAIN = "train",
  TRAIN_FROM = "nuwara",
  TRAIN_TO = "ella";
/**
 * A Yala safari from a Yala hotel: about 5 hours, 1 hour of it driving. From anywhere else its label is the whole day
 * trip, road included ("12 h from the coast"): the one label that names its road.
 */
const YALA = "yala",
  YALA_FROM_STOP = { total: 300, drive: 60 };

export type Cost = { total: number; drive: number };

/** The measured road leg between two stops, either way round; undefined when none is known. */
export function findLeg(k: Knowledge, a: string, b: string): KLeg | undefined {
  for (const l of k.legs) if ((l.a === a && l.b === b) || (l.a === b && l.b === a)) return l;
  return undefined;
}
/** The road minutes between two stops; undefined when no leg is known. */
export const legMinutes = (k: Knowledge, a: string, b: string): number | undefined => findLeg(k, a, b)?.minutes;

/** The day takes the Ella train: it moves into Ella and the train is one of its things. */
export const trainDay = (d: ItineraryDay) =>
  !!d.from && d.from !== d.stop && d.stop === TRAIN_TO && d.items.some((i) => i.kind !== "free" && i.thing === TRAIN);

/** The legs the day drives, as [from, to] pairs: none without a move; on the train day the drive to the station. */
export function roadLegs(d: ItineraryDay): [string, string][] {
  if (!d.from || d.from === d.stop) return [];
  if (trainDay(d)) return d.from === TRAIN_FROM ? [] : [[d.from, TRAIN_FROM]];
  return [[d.from, d.stop]];
}

/** The minutes of road of a day, or null when a leg it drives is not known (never counted as 0: rule roadKnown). */
export function roadMinutes(d: ItineraryDay, k: Knowledge): number | null {
  let m = 0;
  for (const [a, b] of roadLegs(d)) {
    const x = legMinutes(k, a, b);
    if (x == null) return null;
    m += x;
  }
  return m;
}

/**
 * The minutes on the Ella train the day takes: the train's own minutes on the train day into Ella, else 0 (WP1-08,
 * audit A08).
 */
export const trainMinutes = (d: ItineraryDay, k: Knowledge): number => (trainDay(d) ? ownMinutes(k.things[TRAIN]) : 0);

/**
 * A thing's own minutes: its Kotiya 2.0 minutes, else its label ("2 h", "2½ h", "30 min"; "1 night" is the stay = 0).
 */
export function ownMinutes(t: KThing | undefined): number {
  if (!t) return NO_TIME;
  if (t.minutes != null) return t.minutes;
  const s = t.timeText;
  if (!s) return NO_TIME;
  if (/night/i.test(s)) return 0;
  const h = /^(\d+)(½)?\s*h/.exec(s);
  if (h) return Number(h[1]) * 60 + (h[2] ? 30 : 0);
  const m = /^(\d+)\s*min/.exec(s);
  return m ? Number(m[1]) : NO_TIME;
}

type Point = [number, number];
/** Minutes by a straight line × 1.35 at 45 km/h (the map estimate the trip page uses when no leg is measured). */
function lineMinutes(p: Point | null, q: Point | null): number | undefined {
  if (!p || !q) return undefined;
  const r = Math.PI / 180;
  const s =
    Math.sin(((q[0] - p[0]) * r) / 2) ** 2 +
    Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin(((q[1] - p[1]) * r) / 2) ** 2;
  const km = Math.round(2 * 6371 * Math.asin(Math.sqrt(s)) * 1.35);
  return Math.round((km / 45) * 60);
}
const stopPoint = (k: Knowledge, id: string): Point | null => {
  const s = k.stops[id];
  return s && s.lat != null && s.lng != null ? [s.lat, s.lng] : null;
};

/**
 * One thing on a day that sleeps at `at`: its time in all and the driving in it (decisions.md 2026-12-06). Its own time
 * + the side trip there and back (its drive stop's minutes, else the map estimate). On a day that moves from `from`, a
 * thing costs only its detour from the road when that is less (second audit, 2026-12-14). A long label (6 h or more)
 * counts its road too (WP1-15, defect N3: Kotiya 1 counted it as a full day "road included", so Delft, 9 h from
 * Anuradhapura, had no driving). A thing whose data says roadIncluded counts its label as the whole day trip, with no
 * road (interim, WP1-15 review).
 */
export function thingCost(id: string, at: string, k: Knowledge, from?: string | null): Cost {
  const t = k.things[id];
  if (id === YALA && t?.driveStop === at) return { ...YALA_FROM_STOP };
  const own = ownMinutes(t);
  // the label is the whole day trip from the pickup town, road included (experiences.road_included; interim, WP1-15
  // review)
  if (id === TRAIN || id === YALA || t?.roadIncluded) return { total: own, drive: 0 };
  const pt: Point | null = t && t.lat != null && t.lng != null ? [t.lat, t.lng] : null;
  let side = 0;
  if (t?.driveStop === at && t.driveMinutes != null) side = 2 * t.driveMinutes;
  else if (pt) side = 2 * (lineMinutes(stopPoint(k, at), pt) ?? 0);
  if (from && from !== at) {
    if (pt) {
      const a = lineMinutes(stopPoint(k, from), pt),
        b = lineMinutes(pt, stopPoint(k, at)),
        ab = lineMinutes(stopPoint(k, from), stopPoint(k, at));
      if (a != null && b != null && ab != null) side = Math.min(side, Math.max(0, a + b - ab));
    } else if (t?.driveStop === from && t.driveMinutes != null) side = Math.min(side, 2 * t.driveMinutes);
  }
  return { total: own + side, drive: side };
}

/**
 * The whole day: its road (unknown counts as nothing here; roadKnown fails it) + every planned thing ("free" is not a
 * thing).
 */
export function dayCost(d: ItineraryDay, k: Knowledge): Cost {
  const road = roadMinutes(d, k) ?? 0;
  const out = { total: road, drive: road };
  for (const i of d.items) {
    if (i.kind === "free") continue;
    const c = thingCost(i.thing, d.stop, k, d.from);
    out.total += c.total;
    out.drive += c.drive;
  }
  return out;
}
