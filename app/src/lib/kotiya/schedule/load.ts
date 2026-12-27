// The builder's day counting data (scheduler, repair, the ready-trip adapter). The checker in validate/ never uses this file: it
// counts days and looks up roads on its own (validate/count.ts; WP1-07, audit A10), so a shared bug cannot pass both.
import { REPLACES_DRIVE, type LoadData } from "@/lib/trips/day-load";
import { TRAIN_STATION, type Leg } from "@/lib/trips/days";
import { legOf } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import type { ItineraryDay } from "../types";

/** The Ella train replaces the road only on the day into Ella. */
export const TRAIN_TO = "ella";

/** The day's data in the shape the trip page counts with (day-load.ts): legs both ways, the stops' coordinates, the things' own
 * time and map points. */
export function loadData(k: Knowledge): LoadData {
  const legs: Record<string, Leg> = {};
  for (const l of k.legs) { legs[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes }; legs[l.b + "|" + l.a] = { km: l.km, minutes: l.minutes }; }
  const things: LoadData["things"] = {};
  // a thing's own minutes (Kotiya 2.0 data) win over its label: the Ella train is 210 minutes, its "7 h" label stays for
  // today's site (Dulan 2026-12-19, answer 5); the day-load rule reads "<n> min" as n minutes
  for (const x of Object.values(k.things)) things[x.id] = { timeText: x.minutes != null ? `${x.minutes} min` : x.timeText, driveStop: x.driveStop, driveMinutes: x.driveMinutes };
  const coords: LoadData["coords"] = {}, points: NonNullable<LoadData["points"]> = {};
  for (const s of Object.values(k.stops)) coords[s.id] = s.lat != null && s.lng != null ? [s.lat, s.lng] : null;
  for (const x of Object.values(k.things)) points[x.id] = { lat: x.lat, lng: x.lng };
  return { legs, coords, things, points };
}

/** The minutes of road of a day. On the day into Ella with the train, the road is only the drive to the station near Nuwara Eliya
 * (Kotiya 1's dayDrive; controller ruling 2026-12-18); a train on any other day replaces nothing. A missing leg counts 0 here; the
 * checker fails it (roadKnown). */
export const roadOf = (d: ItineraryDay, k: Knowledge) => {
  if (!d.from || d.from === d.stop) return 0;
  const train = d.stop === TRAIN_TO && d.items.some((i) => i.kind !== "free" && REPLACES_DRIVE.has(i.thing));
  if (train) return d.from === TRAIN_STATION ? 0 : (legOf(k, d.from, TRAIN_STATION)?.minutes ?? 0);
  return legOf(k, d.from, d.stop)?.minutes ?? 0;
};
