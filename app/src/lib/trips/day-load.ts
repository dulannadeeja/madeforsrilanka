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

/** One thing on a day at a stop: its time in all, and the driving in it.
 * On a moving day (`from` set), a thing at the start or on the way costs only its detour from the road, not a trip there and back
 * from the night's stop (the Dambulla caves between Anuradhapura and Kandy, a dawn safari before leaving; second audit, 2026-12-14). */
export function thingLoad(id: string, at: string, d: LoadData, from?: string) {
  if (FROM_STOP[id] && d.things[id]?.driveStop === at) return FROM_STOP[id];
  const x = d.things[id], own = labelMinutes(x?.timeText);
  if (own >= FULL_DAY || REPLACES_DRIVE.has(id)) return { total: own, drive: 0 };
  const p = d.points?.[id], pt = p?.lat != null && p.lng != null ? ([p.lat, p.lng] as LatLng) : null;
  const est = (a: string, b: string) => leg(a, b, {}, { ...d.coords, "\u0000thing": pt })?.minutes;
  let side = 0;
  if (x?.driveStop === at && x.driveMinutes != null) side = 2 * x.driveMinutes;
  else if (pt) side = 2 * (est(at, "\u0000thing") ?? 0);
  if (from && from !== at) {
    // the detour on the way, all three legs by the same map estimate so they compare fairly
    const a = pt ? est(from, "\u0000thing") : x?.driveStop === from ? x.driveMinutes ?? undefined : undefined;
    const b = pt ? est("\u0000thing", at) : undefined, ab = est(from, at);
    if (pt && a != null && b != null && ab != null) side = Math.min(side, Math.max(0, a + b - ab));
    else if (!pt && a != null) side = Math.min(side, 2 * a);
  }
  return { total: own + side, drive: side };
}

/** A day (or a stay of several nights): its longest day, after spreading the things over the nights. */
export function dayLoad(r: { dayLabel: string; from: string; to: string }, things: string[], d: LoadData): DayLoad {
  const n = dayLength(r.dayLabel) || 1, train = things.some((id) => REPLACES_DRIVE.has(id));
  const road = r.from !== r.to && !train ? (leg(r.from, r.to, d.legs, d.coords)?.minutes ?? 0) : 0;
  return spreadLoad(road, things.map((id) => thingLoad(id, r.to, d, r.from)), n);
}

/** Spread things over `nights` days, the road on day 1: biggest first, each to the first day with room, else the least loaded.
 * The one rule for the trip page (dayLoad) and Kotiya (liking.ts fitsWith). */
export function spreadLoad(road: number, loads: { total: number; drive: number }[], nights: number): DayLoad {
  const days = Array.from({ length: Math.max(1, nights) }, (_, i) => ({ total: i ? 0 : road, drive: i ? 0 : road }));
  for (const a of [...loads].sort((p, q) => q.total - p.total)) {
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
