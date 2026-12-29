// The builder's day counting data (scheduler, repair, the ready-trip adapter). The checker in validate/ never uses this
// file: it counts days and looks up roads on its own (validate/count.ts; WP1-07, audit A10), so a shared bug cannot
// pass both.
import {
  FROM_STOP,
  REPLACES_DRIVE,
  labelMinutes,
  thingLoad as pageThingLoad,
  type LoadData,
} from "@/lib/trips/day-load";
import { TRAIN_STATION, type Leg } from "@/lib/trips/days";
import { legOf } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import type { ItineraryDay } from "../types";

/** The Ella train replaces the road only on the day into Ella. */
export const TRAIN_TO = "ella";

/**
 * Kotiya 2.0's day data: the trip page's (day-load.ts) and the things whose label already includes the road (WP1-15
 * review).
 */
export type KLoadData = LoadData & { roadIncluded?: ReadonlySet<string> };

/**
 * The day's data in the shape the trip page counts with (day-load.ts): legs both ways, the stops' coordinates, the
 * things' own time and map points; and the things whose label is the whole day trip, road included.
 */
export function loadData(k: Knowledge): KLoadData {
  const legs: Record<string, Leg> = {};
  for (const l of k.legs) {
    legs[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes };
    legs[l.b + "|" + l.a] = { km: l.km, minutes: l.minutes };
  }
  const things: LoadData["things"] = {};
  // a thing's own minutes (Kotiya 2.0 data) win over its label: the Ella train is 210 minutes, its "7 h" label stays
  // for today's site (Dulan 2026-12-19, answer 5); the day-load rule reads "<n> min" as n minutes
  for (const x of Object.values(k.things))
    things[x.id] = {
      timeText: x.minutes != null ? `${x.minutes} min` : x.timeText,
      driveStop: x.driveStop,
      driveMinutes: x.driveMinutes,
    };
  const coords: LoadData["coords"] = {},
    points: NonNullable<LoadData["points"]> = {};
  for (const s of Object.values(k.stops)) coords[s.id] = s.lat != null && s.lng != null ? [s.lat, s.lng] : null;
  for (const x of Object.values(k.things)) points[x.id] = { lat: x.lat, lng: x.lng };
  return {
    legs,
    coords,
    things,
    points,
    roadIncluded: new Set(
      Object.values(k.things)
        .filter((x) => x.roadIncluded)
        .map((x) => x.id),
    ),
  };
}

/**
 * The same data with every thing's own time set to 0, so the trip page's count gives only the road to the thing and
 * back.
 */
const roadOnly = new WeakMap<LoadData, LoadData>();
function roadOnlyOf(d: KLoadData): LoadData {
  let r = roadOnly.get(d);
  if (!r) {
    const things: LoadData["things"] = {};
    for (const [id, x] of Object.entries(d.things)) things[id] = x && { ...x, timeText: "0 min" };
    r = { ...d, things };
    roadOnly.set(d, r);
  }
  return r;
}

/**
 * One thing on a Kotiya 2.0 day: its own time + its road there and back from the night's stop (on a moving day the
 * detour when that is less), and the driving in it. The trip page (day-load.ts thingLoad, Kotiya 1) counts a label of 6
 * h or more as a full day "road included", with 0 driving; Kotiya 2.0 counts the road for every thing (WP1-15, defect
 * N3: Delft "9 h" was planned from Anuradhapura, 540 minutes away, with no driving). Kept: the Ella train (it replaces
 * the day's road) and Yala from a Yala hotel (FROM_STOP). Yala from elsewhere keeps its label as the whole day trip
 * ("12 h from the coast": the label names the road). A thing marked roadIncluded (its label is the whole day from the
 * pickup town) counts its label and no road (interim, WP1-15 review, until Dulan gives its time at the place).
 */
export function thingLoad(id: string, at: string, d: KLoadData, from?: string): { total: number; drive: number } {
  if (REPLACES_DRIVE.has(id) || FROM_STOP[id]) return pageThingLoad(id, at, d, from);
  const own = labelMinutes(d.things[id]?.timeText);
  if (d.roadIncluded?.has(id)) return { total: own, drive: 0 };
  const road = pageThingLoad(id, at, roadOnlyOf(d), from);
  return { total: own + road.drive, drive: road.drive };
}

/**
 * The day takes the Ella train: it moves into Ella and the train is one of its things (the only day the train replaces
 * the road).
 */
const trainDay = (d: ItineraryDay) =>
  !!d.from &&
  d.from !== d.stop &&
  d.stop === TRAIN_TO &&
  d.items.some((i) => i.kind !== "free" && REPLACES_DRIVE.has(i.thing));

/**
 * The minutes of road of a day. On the day into Ella with the train, the road is only the drive to the station near
 * Nuwara Eliya (Kotiya 1's dayDrive; controller ruling 2026-12-18); a train on any other day replaces nothing. A
 * missing leg counts 0 here; the checker fails it (roadKnown).
 */
export const roadOf = (d: ItineraryDay, k: Knowledge) => {
  if (!d.from || d.from === d.stop) return 0;
  if (trainDay(d)) return d.from === TRAIN_STATION ? 0 : (legOf(k, d.from, TRAIN_STATION)?.minutes ?? 0);
  return legOf(k, d.from, d.stop)?.minutes ?? 0;
};

/**
 * The minutes on the Ella train on the train day into Ella (its own minutes, as the day load counts it), else
 * undefined: the day has no train time (WP1-08, audit A08).
 */
export function trainOf(d: ItineraryDay, k: Knowledge): number | undefined {
  if (!trainDay(d)) return undefined;
  const id = d.items.find((i) => i.kind !== "free" && REPLACES_DRIVE.has(i.thing))!.thing;
  const t = k.things[id];
  return t?.minutes ?? labelMinutes(t?.timeText);
}

/**
 * The day with its travel written as it is counted: driveMin = the road actually driven (roadOf), trainMin = the train
 * (trainOf), left out on a day without the train. Every finished day goes through this (scheduler, repair, the
 * ready-trip adapter; WP1-08).
 */
export function withTravel(d: ItineraryDay, k: Knowledge): ItineraryDay {
  const out: ItineraryDay = { ...d, driveMin: roadOf(d, k) };
  delete out.trainMin;
  const train = trainOf(d, k);
  if (train != null) out.trainMin = train;
  return out;
}
