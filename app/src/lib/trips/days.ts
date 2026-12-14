/**
 * Day plan helpers for the trip page, ported from website/fresh-short.html (tDayPlaces, tStops, tStayNights, tShort, tFacts).
 * A day is stored as text ("Day 4–5", "Kandy to Ella"); these turn it into place ids, nights and drive facts.
 */
import type { SayDrive } from "@/i18n/say";
import { RULES } from "@/lib/kotiya-rules";
export type Day = { dayLabel: string; placeText: string; title: string; effort: "Easy" | "Moderate" | "Hard"; included: string[]; addOns: string[]; note?: string | null;
  /** Things swapped out of this day for the guest's month (Yala in Sep–Oct, swap.ts; Dulan 2026-12-13). */
  swapped?: string[];
  /** An optional treatment day the guest has not ticked (A Month in the Sun): a beach stay like any other, so it can be shortened (Dulan, 2026-12-13). */
  treatOff?: boolean };
export type Leg = { km: number; minutes: number; passBy?: string | null };
export type LatLng = [number, number];

/** Town names in day text → our stop ids (from the mockup's TPLACE). Order matters: the first match wins. */
export const PLACE_WORDS: [string, string][] = [
  ["Negombo", "airport"], ["Udawalawe", "udawalawe"], ["Hikkaduwa", "hikkaduwa"], ["Habarana", "sigiriya"], ["Minneriya", "sigiriya"],
  ["Dambulla", "sigiriya"], ["Sigiriya", "sigiriya"], ["Polonnaruwa", "polonnaruwa"], ["Anuradhapura", "anuradhapura"], ["Trincomalee", "trinco"],
  ["Kitulgala", "kandy"], ["Kandy", "kandy"], ["Nuwara Eliya", "nuwara"], ["Ella", "ella"], ["Arugam", "arugam"], ["Yala", "yala"],
  ["Mirissa", "mirissa"], ["Galle", "galle"], ["Bentota", "bentota"], ["Tangalle", "tangalle"], ["Sinharaja", "sinharaja"],
];
/** Places where a shorter trip takes a night off first. */
export const BEACH = ["mirissa", "trinco", "galle", "arugam", "hikkaduwa", "bentota", "tangalle"];

const word = (t: string) => PLACE_WORDS.find((x) => t.includes(x[0]))?.[1] ?? null;
export const placeOf = (t: string) => (/airport/i.test(t) ? "airport" : word(t));

/** Nights a day covers: "Day 4–5" = 2, "Day 3" = 1. */
export function dayLength(label: string) {
  const m = label.match(/Day (\d+)(?:–(\d+))?/);
  return m ? (m[2] ? +m[2] - +m[1] + 1 : 1) : 0;
}
/** Nights at a beach stop (mockup cmpBeach): the length of each day that ends at a beach place. */
export function beachDays(days: Pick<Day, "dayLabel" | "placeText">[]) {
  return days.reduce((a, d) => { const p = d.placeText.split(" to "), at = word(p[p.length - 1]); return a + (at && BEACH.includes(at) ? dayLength(d.dayLabel) : 0); }, 0);
}
/** Days marked Hard (mockup cmpSheet "Hard days"). */
export const hardDays = (days: Pick<Day, "effort">[]) => days.filter((d) => d.effort === "Hard").length;
export const isDeparture = (d: Pick<Day, "placeText">) => /to the airport/i.test(d.placeText);

/** [from, to] place for each day. Days with no known place stay where you were. */
export function dayPlaces(days: Pick<Day, "placeText">[]): [string, string][] {
  let at = "airport";
  return days.map((d) => {
    const p = d.placeText.split(" to "), to = placeOf(p[p.length - 1]) ?? at, from = p.length > 1 ? (placeOf(p[0]) ?? at) : at;
    const r: [string, string] = [from === to ? at : from, to];
    at = to;
    return r;
  });
}

/** The map stop number for each day (0 = none): only the first day at a stop shows it. */
export function stopNumbers(route: string[], days: Pick<Day, "placeText">[]) {
  const seen = new Set<string>();
  return days.map((d) => {
    const p = d.placeText.split(" to "), t = p.length > 1 && !/airport/i.test(p[p.length - 1]) ? p[p.length - 1] : p[0];
    const id = placeOf(t), n = id ? route.indexOf(id) : -1;
    if (!id || n < 0 || seen.has(id)) return 0;
    seen.add(id);
    return n + 1;
  });
}

/** The most nights in one beach hotel; more go to a second beach (Dulan, 2026-12-11). */
export const MAX_BEACH_STAY = RULES.beachStay.value;
/** Beaches for extra nights, in order: the south coast, or the east coast in its season. */
export const BEACH_ORDER = { south: ["mirissa", "galle", "hikkaduwa"], east: ["trinco", "arugam"] } as const;
/** The trip sleeps on the east coast: a trip of season type S, or the "s" (summer) route of a trip with a route per season.
 * The one rule for the trip page, Kotiya and home (beach nights, the beaches' order). */
export const isEast = (seasonType: string | null | undefined, variant?: string | null) => seasonType === "S" || variant === "s";

/**
 * Where extra beach nights go (Dulan, 2026-12-11): the first beach fills up to 6 nights, counting the trip's own nights there,
 * then the next beach (one the trip has not slept at first). A new beach gets at least 2 nights (one moves over from the beach before).
 * At most 6 nights in each (Dulan, 2026-12-14: a third beach, then a longer trip): Kotiya and the nights stepper never ask more than
 * `beachRoom`, and the trip page cuts a link with more to it (derive). Called with more, the last beach takes the rest.
 */
export function beachPlan(own: Record<string, number>, extra: number, east = false): [string, number][] {
  // A second beach the trip has not slept at comes first (no going back to a beach already left).
  const all = east ? BEACH_ORDER.east : BEACH_ORDER.south, rest = all.slice(1), parts: [string, number][] = [];
  const order = [all[0], ...rest.filter((b) => !own[b]), ...rest.filter((b) => own[b])];
  let left = extra;
  for (const [i, b] of order.entries()) {
    if (left <= 0) break;
    const n = i === order.length - 1 ? left : Math.min(left, Math.max(0, MAX_BEACH_STAY - (own[b] ?? 0)));
    if (n > 0) parts.push([b, n]);
    left -= n;
  }
  const L = parts.length;
  if (L > 1 && parts[L - 1][1] === 1) { parts[L - 2][1]--; parts[L - 1][1]++; }
  return parts.filter((x) => x[1] > 0);
}

/** How many beach nights the beaches can still take at 6 nights each (Dulan, 2026-12-14). */
export const beachRoom = (own: Record<string, number>, east = false) =>
  (east ? BEACH_ORDER.east : BEACH_ORDER.south).reduce((t, b) => t + Math.max(0, MAX_BEACH_STAY - (own[b] ?? 0)), 0);

/** How many days are stays: all but a last "to the airport" day. */
export const stayDays = (days: Pick<Day, "placeText">[]) => (days.length && isDeparture(days[days.length - 1]) ? days.length - 1 : days.length);
/** Number the days again from Day 1, day i lasting len[i] nights ("Day 4–6"). Changes `d` in place. */
function relabel(d: Day[], len: number[]) {
  let day = 1;
  d.forEach((x, i) => { const l = len[i]; x.dayLabel = l > 1 ? `Day ${day}–${day + l - 1}` : `Day ${day}`; day += l; });
}

/** Nights at each stop, in trip order. Beach nights go to the south (or the east coast), 6 at most in one place; "flying on" moves the last night to the airport. */
export function stayNights(days: Day[], o: { beachNights?: number; east?: boolean; flyOn?: boolean } = {}) {
  const m: Record<string, number> = {}, add = (p: string, n: number) => { if (p && n > 0) m[p] = (m[p] ?? 0) + n; };
  const st = days.slice(0, stayDays(days)), P = dayPlaces(days);
  st.forEach((d, j) => add(P[j][1], dayLength(d.dayLabel)));
  const parts = o.beachNights ? beachPlan(m, o.beachNights, o.east) : [];
  for (const [b, n] of parts) add(b, n);
  // Flying on: the last night moves from the last place slept, the last beach when there are beach nights (they come at the end).
  if (o.flyOn) { const k = Object.keys(m), l = parts.length ? parts[parts.length - 1][0] : k[k.length - 1]; if (l) { m[l]--; if (!m[l]) delete m[l]; } add("airport", 1); }
  return m;
}

/** An Ayurveda treatment day (its title says so), unless it is an optional one the guest has not ticked (`treatOff`). */
export const isTreatment = (d: Pick<Day, "title"> & { treatOff?: boolean }) => !d.treatOff && /treatment|Ayurveda/i.test(d.title);
/** Treatment days marked as not ticked (`treatOff`): for an optional treatment the guest has not ticked (Dulan, 2026-12-13). */
export const untreated = <D extends Day>(days: D[]): D[] => days.map((d) => (isTreatment(d) ? { ...d, treatOff: true } : d));
/** How many nights a trip can lose: one from each stop with 2+ nights (not treatment days). */
export function maxShorter(days: Day[]) {
  return days.slice(0, stayDays(days)).filter((d) => !isTreatment(d)).reduce((a, d) => a + Math.max(0, dayLength(d.dayLabel) - 1), 0);
}

/**
 * Take k nights off: beach stops first, then the longest stays. Key sights stay. Returns the new days and what changed.
 * keepBeach (kb=1 in an old Kotiya link, PR #103; Kotiya now cuts by liking, Dulan 2026-12-11): beach nights go last.
 */
export function shorten(days: Day[], k: number, { keepBeach = false } = {}) {
  const d = days.map((x) => ({ ...x })), st = stayDays(d);
  const changes: { place: string; from: number; to: number; i: number }[] = [];
  const at = (i: number) => { const p = d[i].placeText.split(" to "); return word(p[p.length - 1]) ?? ""; };
  const score = (i: number) => (BEACH.includes(at(i)) ? (keepBeach ? -100 : 100) : 0) + dayLength(d[i].dayLabel);
  let left = k;
  while (left > 0) {
    let best = -1;
    for (let i = 0; i < st; i++) {
      if (dayLength(d[i].dayLabel) < 2 || isTreatment(d[i])) continue;
      if (best < 0 || score(i) > score(best)) best = i;
    }
    if (best < 0) break;
    const len = dayLength(d[best].dayLabel), m = d[best].dayLabel.match(/Day (\d+)–(\d+)/)!;
    d[best].dayLabel = +m[2] - 1 === +m[1] ? `Day ${m[1]}` : `Day ${m[1]}–${+m[2] - 1}`;
    const c = changes.find((x) => x.i === best);
    if (c) c.to--; else changes.push({ i: best, place: d[best].placeText, from: len, to: len - 1 });
    left--;
  }
  relabel(d, d.map((x, i) => (i < st ? dayLength(x.dayLabel) : 1)));
  return { days: d, changes: changes.map(({ place, from, to }) => ({ place, from, to })), done: k - left };
}

/**
 * Take nights off named days (Kotiya, nights by liking; Dulan, 2026-12-11): `cut[i]` nights off route day `i`, never below 1 night,
 * never a treatment day or the airport drive. Days are relabelled as `shorten` does. `done` = nights taken off.
 */
export function cutNights(days: Day[], cut: Record<number, number>) {
  const d = days.map((x) => ({ ...x })), st = stayDays(d);
  const len = d.map((x) => dayLength(x.dayLabel)), changes: { place: string; from: number; to: number }[] = [];
  let done = 0;
  for (let i = 0; i < st; i++) {
    const n = Math.min(cut[i] ?? 0, len[i] - 1);
    if (n <= 0 || isTreatment(d[i])) continue;
    changes.push({ place: d[i].placeText, from: len[i], to: len[i] - n });
    len[i] -= n; done += n;
  }
  relabel(d, len.map((l, i) => (i < st ? l : 1)));
  return { days: d, changes, done };
}

/** The road part of a day (Dulan, 2026-12-11: the Ella train): on a train day we drive to Nanu Oya, near Nuwara Eliya, and the train goes on. */
export const TRAIN_STATION = "nuwara";
export function dayDrive(from: string, to: string, things: string[], legs: Record<string, Leg>, coords: Record<string, LatLng | null>): { leg: Leg | null; train: boolean } {
  if (from === to) return { leg: null, train: false };
  if (!things.includes("train")) return { leg: leg(from, to, legs, coords), train: false };
  return { leg: from === TRAIN_STATION ? null : leg(from, TRAIN_STATION, legs, coords), train: true };
}
/** Road leg between two stops: stored km and minutes, or a straight line × 1.35 at 45 km/h when we have none. */
export function leg(a: string, b: string, legs: Record<string, Leg>, coords: Record<string, LatLng | null>): Leg | null {
  const L = legs[a + "|" + b] ?? legs[b + "|" + a];
  if (L) return L;
  const p = coords[a], q = coords[b];
  if (!p || !q) return null;
  const r = Math.PI / 180, d = 2 * 6371 * Math.asin(Math.sqrt(Math.sin(((q[0] - p[0]) * r) / 2) ** 2 + Math.cos(p[0] * r) * Math.cos(q[0] * r) * Math.sin(((q[1] - p[1]) * r) / 2) ** 2));
  const km = Math.round(d * 1.35);
  return { km, minutes: Math.round((km / 45) * 60) };
}

/** "3 h", "2 h 50", "40 min" (rounded to 10 minutes). The words come from messages ("Drive"). */
export function driveTime(minutes: number, say: SayDrive) {
  const m = Math.round(minutes / 10) * 10;
  return say("time", { h: Math.floor(m / 60), m: m % 60 });
}

/** "Is this trip right for you?": hard days, total km, the longest drive between stops, and the airport drives on arrival and at the end, shown apart (Dulan, 2026-12-06). */
export function tripFacts(days: Day[], legs: Record<string, Leg>, coords: Record<string, LatLng | null>, { home = true } = {}) {
  let km = 0, longest: { leg: Leg; from: string; to: string } | null = null;
  const all: { leg: Leg; from: string; to: string }[] = [];
  for (const [i, [a, b]] of dayPlaces(days).entries()) {
    if (a === b) continue;
    const L = leg(a, b, legs, coords);
    if (!L) continue;
    km += L.km; // the car drives the whole road, also on a train day (it meets the guests at the end)
    all.push({ leg: L, from: a, to: b });
    if (a === "airport" || b === "airport") continue;
    // The guest's drive: on a train day only the road to the station (review 2026-12-14: not "Kandy to Ella, 5 h 30").
    const g = dayDrive(a, b, days[i].included ?? [], legs, coords), G = g.train ? g.leg : L, to = g.train ? TRAIN_STATION : b;
    if (G && (!longest || G.minutes > longest.leg.minutes)) longest = { leg: G, from: a, to };
  }
  const end = all[all.length - 1]?.to; // the guest always drives back: add it when the days stop before the airport
  if (home && end && end !== "airport") { const L = leg(end, "airport", legs, coords); if (L) { km += L.km; all.push({ leg: L, from: end, to: "airport" }); } }
  const arrive = all[0]?.from === "airport" ? all[0].leg.minutes : null, last = all[all.length - 1], depart = last?.to === "airport" ? last.leg.minutes : null;
  return { hard: days.filter((d) => d.effort === "Hard").length, km, longest, arrive, depart };
}

/** The most nights a guest can add at one stop (Dulan, 2026-12-06). */
export const MAX_ADDED_NIGHTS = RULES.addedPerStop.value;
/** Add nights at stops ("Add a night in Ella", Dulan 2026-12-06): the first day that ends at each stop gets them; later day labels move on. */
export function addNights(days: Day[], xn: Record<string, number>) {
  if (!Object.values(xn).some((n) => n > 0)) return days;
  const d = days.map((x) => ({ ...x })), st = stayDays(d), P = dayPlaces(d);
  const len = d.map((x, i) => (i < st ? dayLength(x.dayLabel) || 1 : 1)), done = new Set<string>();
  for (let i = 0; i < st; i++) { const p = P[i][1]; if (xn[p] > 0 && !done.has(p)) { len[i] += Math.min(MAX_ADDED_NIGHTS, xn[p]); done.add(p); } }
  relabel(d, len);
  return d;
}
