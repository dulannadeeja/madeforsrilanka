/**
 * How long a trip day is (step 2 of the drive-time plan, decisions.md 2026-12-06).
 * A day = the drive between stops + each thing's time + its side trip there and back from the stop.
 * A stay of several nights spreads its things over its days; the drive is on the first.
 * The counting rules are samples until the owner checks them.
 */
import { dayLength, leg, type LatLng, type Leg } from "./days";

/** A good day is up to 10 hours, with up to 6 hours of driving (Dulan, 2026-12-06). */
export const DAY_LIMIT = 600, DRIVE_LIMIT = 360;
/** A thing's own time when its label says nothing ("—"). */
const NO_LABEL = 120;
/** A label this long is a full-day outing: it already includes the road. */
const FULL_DAY = 360;
/** Things that replace the day's drive (the Ella train: we drive to Nanu Oya, the bags go by road). */
export const REPLACES_DRIVE = new Set(["train"]);
/** Where the label is for a day trip from elsewhere: the time from our stop there, road included (Yala says "12 h from the coast"; from a Yala hotel a safari is about 5 h). */
export const FROM_STOP: Record<string, { total: number; drive: number }> = { yala: { total: 300, drive: 60 } };

export type LoadThing = { timeText: string | null; driveStop: string | null; driveMinutes: number | null };
export type LoadData = { legs: Record<string, Leg>; coords: Record<string, LatLng | null>; things: Record<string, LoadThing | undefined>; points?: Record<string, { lat: number | null; lng: number | null } | undefined> };
export type DayLoad = { minutes: number; driving: number; over: boolean };

/** "2 h" → 120, "2½ h" → 150, "30 min" → 30, "1 night" → 0 (it is the stay), anything else → 2 h. */
export function labelMinutes(t: string | null | undefined) {
  if (!t) return NO_LABEL;
  if (/night/i.test(t)) return 0;
  const h = t.match(/^(\d+)(½)?\s*h/);
  if (h) return +h[1] * 60 + (h[2] ? 30 : 0);
  const m = t.match(/^(\d+)\s*min/);
  return m ? +m[1] : NO_LABEL;
}

/** One thing on a day at a stop: its time in all, and the driving in it. */
export function thingLoad(id: string, at: string, d: LoadData) {
  if (FROM_STOP[id] && d.things[id]?.driveStop === at) return FROM_STOP[id];
  const x = d.things[id], own = labelMinutes(x?.timeText);
  if (own >= FULL_DAY || REPLACES_DRIVE.has(id)) return { total: own, drive: 0 };
  let side = 0;
  if (x?.driveStop === at && x.driveMinutes != null) side = 2 * x.driveMinutes;
  else {
    const p = d.points?.[id];
    if (p?.lat != null && p.lng != null) side = 2 * (leg(at, "\u0000thing", {}, { ...d.coords, "\u0000thing": [p.lat, p.lng] })?.minutes ?? 0);
  }
  return { total: own + side, drive: side };
}

/** A day (or a stay of several nights): its longest day, after spreading the things over the nights. */
export function dayLoad(r: { dayLabel: string; from: string; to: string }, things: string[], d: LoadData): DayLoad {
  const n = dayLength(r.dayLabel) || 1, train = things.some((id) => REPLACES_DRIVE.has(id));
  const road = r.from !== r.to && !train ? (leg(r.from, r.to, d.legs, d.coords)?.minutes ?? 0) : 0;
  const days = Array.from({ length: n }, (_, i) => ({ total: i ? 0 : road, drive: i ? 0 : road }));
  const list = things.map((id) => thingLoad(id, r.to, d)).sort((a, b) => b.total - a.total);
  for (const a of list) {
    const fit = days.find((x) => x.total + a.total <= DAY_LIMIT && x.drive + a.drive <= DRIVE_LIMIT)
      ?? days.reduce((m, x) => (x.total < m.total ? x : m), days[0]);
    fit.total += a.total; fit.drive += a.drive;
  }
  const minutes = Math.max(...days.map((x) => x.total)), driving = Math.max(...days.map((x) => x.drive));
  return { minutes, driving, over: days.some((x) => x.total > DAY_LIMIT || x.drive > DRIVE_LIMIT) };
}

/** Warn only when the guest's changes made the day longer than we planned it, and it is now too long (Dulan, 2026-12-06). */
export const longer = (now: DayLoad, planned: DayLoad | undefined) =>
  now.over && (!planned || !planned.over || now.minutes > planned.minutes || now.driving > planned.driving);
