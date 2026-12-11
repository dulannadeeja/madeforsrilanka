import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog } from "./catalog";
import { getMatchData } from "./match";
import { maxShorter, tripFacts, type Day, type Leg, type LatLng } from "@/lib/trips/days";
import { buildStays } from "@/lib/trips/liking";
import type { LoadData } from "@/lib/trips/day-load";
import { tripCost, tripKm } from "@/lib/trips/cost-info";
import { costModelOn } from "@/lib/pricing";
import type { PlannerThing, PlannerTrip } from "@/lib/planner";

export type PlannerData = Awaited<ReturnType<typeof getPlannerData>>;

/** What Kotiya needs, sent to the browser once (each trip's stays only in `trips`; the match reads them from there): the trip match's data (the planner ranks trips with it), every ready trip (nights, how much shorter it can be, tickets and extras), things to do, prices. */
export const getPlannerData = cache(async () => {
  const db = await getDb();
  const [tripRows, routes, days, exps, catalog, match, places, roadLegs] = await Promise.all([db.select().from(t.trips), db.select().from(t.tripRoutes),
    db.select().from(t.tripDays).orderBy(asc(t.tripDays.position)), db.select().from(t.experiences).orderBy(asc(t.experiences.position)), getCatalog(), getMatchData(), db.select().from(t.places), db.select().from(t.roadLegs)]);
  const names: Record<string, string> = {}, coords: Record<string, LatLng | null> = {}, legs: Record<string, Leg> = {};
  for (const p of places) { names[p.id] = p.name; coords[p.id] = p.lat != null && p.lng != null ? [p.lat, p.lng] : null; }
  for (const l of roadLegs) if (l.km != null && l.minutes != null) legs[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes, passBy: l.passBy };
  const hidden = new Set(exps.filter((x) => x.status !== "live").map((x) => x.id)); // never offered as a new extra (tickets included still show)
  const order = ["main", "w", "s"];
  const info = Object.fromEntries(exps.map((x) => [x.id, x])), ld: LoadData = { legs, coords, things: info, points: catalog.costData?.acts };
  const trips: Record<string, PlannerTrip & { image: string | null; plainLine: string | null; from: number }> = {};
  for (const tr of tripRows) {
    if (tr.redirectTo || tr.isHidden) continue;
    const variant = routes.filter((r) => r.tripSlug === tr.slug).sort((a, b) => order.indexOf(a.variant) - order.indexOf(b.variant))[0]?.variant ?? "main";
    const D: Day[] = days.filter((d) => d.tripSlug === tr.slug && d.variant === variant).map((d) => ({ dayLabel: d.dayLabel, placeText: d.placeText, title: d.title, effort: d.effort, included: d.included, addOns: d.addOns }));
    trips[tr.slug] = { slug: tr.slug, name: tr.name, nights: tr.nights, maxShort: maxShorter(D), stays: buildStays(D.map((d) => ({ ...d, addOns: d.addOns.filter((id) => !hidden.has(id)) })), info, ld), east: tr.seasonType === "S", stops: tr.startStops.join(" · "),
      included: D.flatMap((d) => d.included), adds: D.flatMap((d) => d.addOns).filter((id) => !hidden.has(id)), hard: D.filter((d) => d.effort === "Hard").map((d) => d.title),
      hardInc: [...new Set(D.filter((d) => d.effort === "Hard").flatMap((d) => d.included))].map((id) => exps.find((x) => x.id === id)).filter((x) => !!x)
        .map((x) => ({ id: x.id, name: x.name, adultUsd: x.ticketAdultUsd ?? 0, childUsd: x.ticketChildUsd ?? 0, groupUsd: x.ticketGroupUsd ?? 0 })),
      tickets: catalog.tripTickets[tr.slug] ?? [],
      treatment: tr.treatmentLabel ? { label: tr.treatmentLabel, perPersonUsd: tr.treatmentPerPersonUsd ?? 0 } : null,
      ...(({ longest: L, arrive, depart }) => ({ longest: L ? { from: names[L.from] ?? L.from, to: names[L.to] ?? L.to, minutes: L.leg.minutes } : null, airport: { arrive, depart } }))(tripFacts(D, legs, coords)),
      image: tr.image, plainLine: tr.plainLine, from: catalog.trips.find((x) => x.slug === tr.slug)?.from.Simple ?? 0 };
    if (costModelOn(catalog.settings)) { // the cost model's km and tickets for this trip, extras and beach nights (decisions.md 2026-12-04)
      const data = catalog.costData, east = tr.seasonType === "S", base = tripCost(D, { data, east });
      trips[tr.slug].cost = { km: base.km, tickets: base.tickets, beachKm: tripKm(D, { data, east, beachNights: 1 }) - base.km,
        addKm: Object.fromEntries([...new Set(D.flatMap((d) => d.addOns).filter((id) => !hidden.has(id)))].map((id) => [id, tripKm(D, { data, east, adds: [id] }) - base.km])) };
    }
  }
  const things: Record<string, PlannerThing> = Object.fromEntries(exps.map((x) => [x.id, { id: x.id, name: x.name, place: x.placeLabel, kids: x.goodWithKids, effort: x.effort,
    feelings: x.feelings, months: x.months, offNote: x.offNote, image: x.image, timeText: x.timeText, popularity: x.popularity }]));
  return { trips, things, match, settings: catalog.settings, prices: catalog.experiences, vehicles: costModelOn(catalog.settings) ? catalog.costData.vehicles : {} };
});
