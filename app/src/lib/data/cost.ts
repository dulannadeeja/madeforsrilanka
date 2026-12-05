import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import type { CostData } from "@/lib/trips/cost-info";
import type { Leg, LatLng } from "@/lib/trips/days";

/** What the cost model reads (decisions.md 2026-12-04): roads, map points, activity km, ticket costs (locked ones too), vehicle costs. Read once per request. */
export const getCostData = cache(async (): Promise<CostData> => {
  const db = await getDb();
  const [legs, places, exps, cars] = await Promise.all([db.select().from(t.roadLegs), db.select().from(t.places), db.select().from(t.experiences), db.select().from(t.vehicles)]);
  const L: Record<string, Leg> = {};
  for (const l of legs) if (l.km != null && l.minutes != null) L[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes, passBy: l.passBy };
  const coords: Record<string, LatLng | null> = Object.fromEntries(places.map((p) => [p.id, p.lat != null && p.lng != null ? [p.lat, p.lng] : null]));
  const acts = Object.fromEntries(exps.map((x) => [x.id, { lat: x.lat, lng: x.lng, kmFromStay: x.kmFromStay }]));
  const tickets = Object.fromEntries(exps.filter((x) => (x.ticketAdultUsd ?? 0) + (x.ticketChildUsd ?? 0) + (x.ticketGroupUsd ?? 0) > 0)
    .map((x) => [x.id, { id: x.id, name: x.name, adultUsd: x.ticketAdultUsd ?? 0, childUsd: x.ticketChildUsd ?? 0, groupUsd: x.ticketGroupUsd ?? 0 }]));
  const vehicles = Object.fromEntries(cars.filter((c) => c.costDayUsd != null).map((c) => [c.id, { dayUsd: c.costDayUsd!, perKmUsd: c.costPerKmUsd ?? 0 }]));
  return { legs: L, coords, acts, tickets, vehicles };
});

/**
 * Our cost of each thing-to-do option, by activity, in option order (step 7.7). Server only: it never goes to the browser,
 * so pages don't show our costs. Used when a booking is priced, to save its cost.
 */
export const getOptionCosts = cache(async () => {
  const db = await getDb(), opts = await db.select().from(t.experienceOptions).orderBy(asc(t.experienceOptions.position));
  const m: Record<string, { costFor2Usd: number | null; costExtraPersonUsd: number | null }[]> = {}, trip: typeof m = {};
  // Day-trip options by index (as Things lists them); the "On your trip" option apart (Dulan, 2026-12-05)
  for (const o of opts) ((o.onTrip ? trip : m)[o.experienceId] ??= []).push({ costFor2Usd: o.costFor2Usd, costExtraPersonUsd: o.costExtraPersonUsd });
  return { dayTrip: m, onTrip: trip };
});
