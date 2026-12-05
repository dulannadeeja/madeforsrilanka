import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog } from "./catalog";
import { hireDayRate, legKey, type LatLng, type LegTable, type Vehicle, type ExperiencePrice, type PriceSettings } from "@/lib/pricing";

export type Car = { id: string; name: string; seats: number; bigBags: number; image: string | null; line: string | null; onRequest: boolean; dayRateUsd: number | null; extraKmUsd: number | null };
export type Guide = { id: number; name: string; languages: string; years: number | null; home: string | null; line: string | null };
export type HireStop = { id: string; name: string; near: string[] };
export type HireData = {
  settings: PriceSettings; vehicles: Vehicle[]; cars: Car[];
  legs: [string, { km: number | null; minutes: number | null; tollUsd: number; passBy: string | null }][]; coords: Record<string, LatLng>;
  stops: HireStop[]; things: Record<string, { name: string }>; prices: Record<string, ExperiencePrice>;
};

/** Cars and driver-guides (sample cards until the owner sends real ones). */
export const getFleet = cache(async () => {
  const db = await getDb();
  const [cars, guides, { settings, costData }] = await Promise.all([db.select().from(t.vehicles), db.select().from(t.driverGuides).orderBy(asc(t.driverGuides.id)), getCatalog()]);
  // With the cost model on, a car's day rate is driver-guide + vehicle per day + the transport margin (decisions.md 2026-12-04).
  const dayRate = (c: typeof cars[number]) => (c.dayRateUsd != null && costData.vehicles[c.id] ? hireDayRate({ id: c.id, seats: c.seats, dayRateUsd: c.dayRateUsd, extraKmUsd: 0, cost: costData.vehicles[c.id] }, settings) : c.dayRateUsd);
  return {
    cars: cars.sort((a, b) => Number(a.onRequest) - Number(b.onRequest) || a.seats - b.seats).map((c): Car => ({ id: c.id, name: c.name, seats: c.seats, bigBags: c.bigBags, image: c.image, line: c.line, onRequest: c.onRequest, dayRateUsd: dayRate(c), extraKmUsd: c.extraKmUsd })),
    guides: guides.map((g): Guide => ({ id: g.id, name: g.firstName, languages: g.languages, years: g.yearsWithGuests, home: g.homeArea, line: g.line })),
  };
});

/** Everything the car hire planner needs, sent to the browser once. Stops are the places on our trip routes. */
export const getHireData = cache(async (): Promise<HireData> => {
  const db = await getDb();
  const [{ cars }, places, legs, routes, exps, catalog] = await Promise.all([getFleet(), db.select().from(t.places), db.select().from(t.roadLegs),
    db.select().from(t.tripRoutes), db.select().from(t.experiences).orderBy(asc(t.experiences.position)), getCatalog()]);
  const ids = new Set(routes.flatMap((r) => r.placeIds));
  const P = Object.fromEntries(places.map((p) => [p.id, p]));
  // Things to add on a day at a stop: its own list, its sights' lists, and things whose place names the stop (mockup hNear).
  const near = (id: string) => {
    const s = new Set<string>(P[id]?.thingsToDo ?? []);
    places.filter((p) => p.parentId === id).forEach((p) => p.thingsToDo.forEach((x) => s.add(x)));
    exps.filter((x) => P[id] && x.placeLabel.includes(P[id].name)).forEach((x) => s.add(x.id));
    return exps.filter((x) => x.status === "live").map((x) => x.id).filter((x) => s.has(x) && catalog.experiences[x]); // hidden things are not offered
  };
  const stops = [...ids].filter((id) => P[id]?.lat != null).map((id) => ({ id, name: P[id].name, near: near(id) }))
    .sort((a, b) => (a.id === "airport" ? -1 : b.id === "airport" ? 1 : a.name.localeCompare(b.name)));
  const L: LegTable = new Map();
  for (const l of legs) L.set(legKey(l.a, l.b), { km: l.km, minutes: l.minutes, tollUsd: l.tollUsd, passBy: l.passBy });
  return {
    settings: catalog.settings, cars,
    vehicles: cars.filter((c) => !c.onRequest && c.dayRateUsd != null).map((c) => ({ id: c.id, seats: c.seats, dayRateUsd: c.dayRateUsd!, extraKmUsd: c.extraKmUsd ?? 0,
      ...(catalog.costData.vehicles[c.id] ? { cost: catalog.costData.vehicles[c.id] } : {}) })),
    legs: [...L.entries()], coords: Object.fromEntries(places.filter((p) => p.lat != null && p.lng != null).map((p) => [p.id, [p.lat!, p.lng!] as LatLng])),
    stops, things: Object.fromEntries(exps.map((x) => [x.id, { name: x.name }])), prices: catalog.experiences,
  };
});
