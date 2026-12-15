import "server-only";
import { DAY_SWAPS, swapDays, swapIds } from "@/lib/trips/swap";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog } from "./catalog";
import { getMatchData } from "./match";
import { isEast, maxShorter, tripFacts, type Day, type Leg, type LatLng } from "@/lib/trips/days";
import { buildStays, slimStays, type SlimStay } from "@/lib/trips/liking";
import type { LoadData } from "@/lib/trips/day-load";
import { plannerCost, tripTickets } from "@/lib/trips/cost-info";
import { costModelOn } from "@/lib/pricing";
import type { PlannerThing, PlannerTrip } from "@/lib/planner";
import { ROUTE_ORDER } from "@/lib/trips/tiles";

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
  const order = ROUTE_ORDER;
  const info = Object.fromEntries(exps.map((x) => [x.id, x])), ld: LoadData = { legs, coords, things: info, points: catalog.costData?.acts };
  const allTickets = { ...catalog.tickets, ...catalog.lockedTickets };
  type Trip = PlannerTrip & { image: string | null; plainLine: string | null; from: number };
  const build = (tr: (typeof tripRows)[number], variant: string, first: boolean, swap?: string[]): Trip => {
    const D0: Day[] = days.filter((d) => d.tripSlug === tr.slug && d.variant === variant).map((d) => ({ dayLabel: d.dayLabel, placeText: d.placeText, title: d.title, effort: d.effort, included: d.included, addOns: d.addOns }));
    const D = swapDays(D0, swap); // the same days the trip page shows with `swap=` (swap.ts)
    const trip: Trip = { slug: tr.slug, name: tr.name, nights: tr.nights, flags: tr.flags, chip: tr.chip, maxShort: maxShorter(D), stays: buildStays(D.map((d) => ({ ...d, addOns: d.addOns.filter((id) => !hidden.has(id)) })), info, ld), east: isEast(tr.seasonType, variant), stops: tr.startStops.join(" · "),
      included: D.flatMap((d) => d.included), adds: D.flatMap((d) => d.addOns).filter((id) => !hidden.has(id)), hard: D.filter((d) => d.effort === "Hard").map((d) => d.title),
      // hardInc: also a Hard thing on an easier day (Dulan, 2026-12-14)
      hardInc: [...new Set(D.flatMap((d) => (d.effort === "Hard" ? d.included : d.included.filter((id) => info[id]?.effort === "Hard"))))].map((id) => exps.find((x) => x.id === id)).filter((x) => !!x)
        .map((x) => ({ id: x.id, name: x.name, adultUsd: x.ticketAdultUsd ?? 0, childUsd: x.ticketChildUsd ?? 0, groupUsd: x.ticketGroupUsd ?? 0 })),
      tickets: first ? catalog.tripTickets[tr.slug] ?? [] : tripTickets(D, allTickets), // another route: its own tickets (Dulan, 2026-12-12)
      treatment: tr.treatmentLabel ? { label: tr.treatmentLabel, perPersonUsd: tr.treatmentPerPersonUsd ?? 0 } : null,
      ...(({ longest: L, arrive, depart }) => ({ longest: L ? { from: names[L.from] ?? L.from, to: names[L.to] ?? L.to, minutes: L.leg.minutes } : null, airport: { arrive, depart } }))(tripFacts(D, legs, coords)),
      image: tr.image, plainLine: tr.plainLine, from: catalog.trips.find((x) => x.slug === tr.slug)?.from.Simple ?? 0 };
    if (costModelOn(catalog.settings)) { // the cost model's km and tickets for this trip, extras and beach nights (decisions.md 2026-12-04)
      trip.cost = plannerCost(D, { data: catalog.costData, east: isEast(tr.seasonType, variant), adds: D.flatMap((d) => d.addOns).filter((id) => !hidden.has(id)), hard: (id) => info[id]?.effort === "Hard" });
    }
    // Yala in Sep–Oct (Dulan, 2026-12-13): the same trip with Udawalawe on that day, ready for the guest's month (tripsFor).
    const sw = swap ? [] : swapIds(D);
    if (sw.length) trip.swapped = { months: [...new Set(sw.flatMap((id) => DAY_SWAPS[id].months))], ids: sw, trip: build(tr, variant, false, sw) };
    return trip;
  };
  const trips: Record<string, Trip> = {};
  for (const tr of tripRows) {
    if (tr.redirectTo || tr.isHidden) continue;
    const mine = routes.filter((r) => r.tripSlug === tr.slug).sort((a, b) => order.indexOf(a.variant) - order.indexOf(b.variant));
    trips[tr.slug] = build(tr, mine[0]?.variant ?? "main", true);
    // A route per season (Ride the Waves, Dulan 2026-12-12): the first route's months, and the other routes ready for the guest's month (tripsFor).
    const byMonth = mine.filter((r) => r.months?.length);
    if (byMonth.length > 1) Object.assign(trips[tr.slug], { months: mine[0].months ?? null,
      routes: byMonth.slice(1).map((r) => ({ variant: r.variant, months: r.months ?? null, trip: { ...build(tr, r.variant, false), route: r.variant } })) });
  }
  const things: Record<string, PlannerThing> = Object.fromEntries(exps.map((x) => [x.id, { id: x.id, name: x.name, place: x.placeLabel, kids: x.goodWithKids, effort: x.effort,
    feelings: x.feelings, months: x.months, offNote: x.offNote, image: x.image, timeText: x.timeText, popularity: x.popularity, chip: x.chip, chipRank: x.chipRank, openInstead: x.openInstead }]));
  const stayPlaces = Object.fromEntries(Object.values(trips).flatMap((x) => (x.stays ?? []).map((st) => [st.place, names[st.place] ?? st.place] as const))); // names for "more nights in …" (Dulan, 2026-12-11)
  return { trips, things, stayPlaces, match: { trips: match.trips, things: match.things }, settings: catalog.settings, prices: catalog.experiences, vehicles: costModelOn(catalog.settings) ? catalog.costData.vehicles : {} };
});

/** What the page sends to the browser (smaller): each stay's things without the feelings and popularity `things` already has. */
export type PlannerWire = Omit<PlannerData, "trips"> & { trips: Record<string, Omit<PlannerData["trips"][string], "stays"> & { stays?: SlimStay[] }> };
const slimTrip = <T extends PlannerTrip>(t: T): T => ({ ...t, stays: t.stays && slimStays(t.stays),
  ...(t.swapped ? { swapped: { ...t.swapped, trip: slimTrip(t.swapped.trip) } } : {}), // Yala in Sep–Oct (swap.ts)
  ...(t.routes ? { routes: t.routes.map((r) => ({ ...r, trip: slimTrip(r.trip) })) } : {}) });
export const plannerWire = (d: PlannerData): PlannerWire =>
  ({ ...d, trips: Object.fromEntries(Object.entries(d.trips).map(([k, t]) => [k, slimTrip(t)])) }) as PlannerWire;
