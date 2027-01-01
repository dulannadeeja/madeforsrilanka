// A ready trip's great / OK / poor months, calculated from the stop month scores (Dulan, 2026-12-31, WP3 Q3,
// decisions.md): no longer set by hand. research/kotiya-2/wp0/16-wp3-calculated-months.md shows every trip.
import { dayPlaces, isDeparture, type Day } from "./days";

export type MonthScore = { score: number; closed: boolean };
/** Month scores by month (0–11) of each stop, thing or event. */
export type Months = Record<number, MonthScore>;
export type SeasonRoute = { months: readonly number[] | null; seasonMain: string | null; days: Pick<Day, "placeText">[] };
export type SeasonData = { stops: Record<string, Months>; things: Record<string, Months>; events: Record<string, readonly number[]> };
export type TripSeason = { scores: (number | null)[]; greatMonths: number[]; okMonths: number[] };

/** The lines (Dulan, 2026-12-31, "Great 70+, OK 50+"): 70 or more is a great month, 50 to 69 an OK month, under 50 poor. */
export const GREAT_FROM = 70;
export const OK_FROM = 50;

const value = (m: MonthScore | undefined) => (m == null ? null : m.closed ? 0 : m.score);

/** The nights at each stop: each day sleeps at its place, except the flight home; the airport is not counted. */
export function stopNights(days: Pick<Day, "placeText">[]): Record<string, number> {
  const places = dayPlaces(days), n: Record<string, number> = {};
  days.forEach((d, i) => {
    const at = places[i][1];
    if (!isDeparture(d) && at !== "airport") n[at] = (n[at] ?? 0) + 1;
  });
  return n;
}

/** The cap of a route's main stop, thing or event in a month ("stop:trinco", "thing:minneriya", "event:christmas"); null = none. */
export function mainCap(main: string | null, month: number, data: SeasonData): number | null {
  if (!main) return null;
  const [kind, id] = main.split(":");
  if (kind === "event") return data.events[id] ? (data.events[id].includes(month) ? 100 : 0) : null;
  return value((kind === "stop" ? data.stops : data.things)[id]?.[month]);
}

/** A route's score in a month: the average of each night's stop score, never better than its main stop, thing or event. */
export function routeScore(r: SeasonRoute, month: number, data: SeasonData): number | null {
  let sum = 0, nights = 0;
  for (const [stop, n] of Object.entries(stopNights(r.days))) {
    const v = value(data.stops[stop]?.[month]);
    if (v == null) continue; // a stop with no score for the month is left out
    sum += v * n;
    nights += n;
  }
  if (!nights) return null;
  const avg = Math.round(sum / nights), cap = mainCap(r.seasonMain, month, data);
  // a trip for an event (Christmas) is a great trip in the event's months: the event is why guests go (Dulan, 2027-01-01,
  // "Show December as its month")
  if (r.seasonMain?.startsWith("event:") && cap === 100) return Math.max(avg, GREAT_FROM);
  return cap == null ? avg : Math.min(avg, cap);
}

/** A trip's months: each month uses the route that runs then (the best one if two do). */
export function tripSeason(routes: SeasonRoute[], data: SeasonData): TripSeason {
  const scores = Array.from({ length: 12 }, (_, m) => {
    const s = routes.filter((r) => !r.months || r.months.includes(m)).map((r) => routeScore(r, m, data)).filter((x) => x != null);
    return s.length ? Math.max(...s) : null;
  });
  const months = (ok: (s: number) => boolean) => scores.flatMap((s, m) => (s != null && ok(s) ? [m] : []));
  return { scores, greatMonths: months((s) => s >= GREAT_FROM), okMonths: months((s) => s >= OK_FROM && s < GREAT_FROM) };
}
