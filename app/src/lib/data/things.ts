import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog, type TripSummary } from "./catalog";
import { dayPlaces, leg, type Leg, type LatLng } from "@/lib/trips/days";
import { costModelOn, optionSelling } from "@/lib/pricing";
import { ROUTE_ORDER } from "@/lib/trips/tiles";

export type ExpOption = { name: string; detail: string | null; priceFor2Usd: number; extraPersonUsd: number };
export type ExpDetails = { hl?: string[]; inc?: string[]; exc?: string[]; st?: [string, string][]; br?: string; ac?: string; age?: string; tip?: string; pk?: string; sh?: string[];
  /** Real photos (Wikimedia Commons until our own exist; decisions.md 2026-12-05): photo 1 is the main photo; by + lic + url are the credit. */
  ph?: { src: string; cap: string; by: string; lic: string; url: string }[]; sample?: boolean; estimated?: boolean };
export type Thing = {
  id: string; name: string; placeLabel: string; region: string | null; timeText: string | null; fromPriceUsd: number; bestMonths: string | null;
  effort: "Easy" | "Moderate" | "Hard" | null; kids: boolean; older: boolean; feelings: string[]; image: string | null; isDayTrip: boolean; popularity: number;
  lat: number | null; lng: number | null; placePage: string | null; options: ExpOption[];
  /** Months it runs (0–11); null = all year. offNote says why it does not run in the other months. */
  months: number[] | null; offNote: string | null;
  /** Its best months (0–11), for Kotiya's picks; null = none known. */
  peakMonths: number[] | null;
};
export type Area = { slug: string; name: string; regions: string[]; image: string | null; line: string | null; tip: string | null };
export type PlaceCard = { id: string; name: string; sub: string; image: string | null };

/** Things to do, areas, place pages, and how each trip uses each place and activity. Read once per request. */
export const getThings = cache(async () => {
  const db = await getDb();
  const [exps, opts, areaRows, places, routes, days, legs, catalog] = await Promise.all([
    db.select().from(t.experiences).orderBy(asc(t.experiences.position)), db.select().from(t.experienceOptions).orderBy(asc(t.experienceOptions.position)),
    db.select().from(t.areas).orderBy(asc(t.areas.position)), db.select().from(t.places).orderBy(asc(t.places.position)), db.select().from(t.tripRoutes),
    db.select().from(t.tripDays).orderBy(asc(t.tripDays.position)), db.select().from(t.roadLegs), getCatalog(),
  ]);
  // An activity's place page: the place that lists it as its only thing to do (as in the mockup).
  const placeOf: Record<string, string> = {};
  for (const p of places) if (p.isPage && p.thingsToDo.length === 1) placeOf[p.thingsToDo[0]] = p.id;
  const costOn = costModelOn(catalog.settings);
  const optsOf = (id: string) => opts.filter((o) => o.experienceId === id && !o.onTrip).map((o) => optionSelling(o, catalog.settings)); // cost + margin when the cost model is on
  // Hidden things (experiences.status) are left out of every list, area, map, sitemap and new sale; `names` still knows them,
  // so a trip or a saved plan that has one shows its name (Dulan, 2026-12-05).
  const things: Thing[] = exps.filter((x) => x.status === "live").map((x) => ({
    id: x.id, name: x.name, placeLabel: x.placeLabel, region: x.region, timeText: x.timeText, fromPriceUsd: costOn && optsOf(x.id).length ? Math.min(...optsOf(x.id).map((o) => o.priceFor2Usd)) : x.fromPriceUsd ?? 0, bestMonths: x.bestMonths,
    effort: x.effort, kids: x.goodWithKids, older: x.goodForOlder, feelings: x.feelings, image: x.image, isDayTrip: x.isDayTrip, popularity: x.popularity, lat: x.lat, lng: x.lng, months: x.months, peakMonths: x.peakMonths, offNote: x.offNote,
    placePage: placeOf[x.id] ?? null,
    options: optsOf(x.id).map((o) => ({ name: o.name, detail: o.detail, priceFor2Usd: o.priceFor2Usd, extraPersonUsd: o.extraPersonUsd })),
  }));
  const details: Record<string, ExpDetails> = Object.fromEntries(exps.map((x) => [x.id, (x.details ?? {}) as ExpDetails]));
  const inArea = (a: Area) => things.filter((x) => x.region && a.regions.includes(x.region));
  const areas: Area[] = areaRows.filter((a) => inArea(a).length >= 4); // an area page needs 4+ things to do

  // How each visible trip uses places and activities: tickets included, can be added, or a night there.
  const use: Record<string, { included: Set<string>; adds: Set<string>; stays: Set<string> }> = {};
  for (const tr of catalog.trips) { // (all trips; lists below leave out trips shown only under one theme)
    const u = (use[tr.slug] = { included: new Set<string>(), adds: new Set<string>(), stays: new Set<string>() });
    const order = ROUTE_ORDER, R = routes.filter((x) => x.tripSlug === tr.slug).sort((a, b) => order.indexOf(a.variant) - order.indexOf(b.variant));
    for (const [ri, r] of R.entries()) {
      const D = days.filter((d) => d.tripSlug === tr.slug && d.variant === r.variant);
      // Tickets and extras from the route the trip page opens with; nights from every route (as in the mockup).
      if (ri === 0) D.forEach((d) => { d.included.forEach((i) => u.included.add(i)); d.addOns.forEach((i) => u.adds.add(i)); });
      r.placeIds.forEach((p) => u.stays.add(p));
      dayPlaces(D).forEach(([, to]) => u.stays.add(to));
    }
  }
  const P = Object.fromEntries(places.map((p) => [p.id, p]));
  const coords: Record<string, LatLng | null> = Object.fromEntries(places.map((p) => [p.id, p.lat != null && p.lng != null ? [p.lat, p.lng] as LatLng : null]));
  const L: Record<string, Leg> = {};
  for (const l of legs) if (l.km != null && l.minutes != null) L[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes, passBy: l.passBy };
  const card = (id: string): PlaceCard => { const p = P[id]; return { id, name: p.name, sub: p.parentId ? P[p.parentId]?.name ?? "" : p.area ?? "", image: p.images[0] ?? null }; };
  const pages = places.filter((p) => p.isPage);
  const names: Record<string, string> = Object.fromEntries(exps.map((x) => [x.id, x.name]));
  return { things, names, details, areas, inArea, use, places: P, pages, coords, legs: L, card, trips: catalog.trips.filter((x) => !x.listOnlyUnderTheme), settings: catalog.settings,
    leg: (a: string, b: string) => leg(a, b, L, coords) };
});

/** Trips that use an activity, shortest first: tickets included ("inc") first, then "you can add it" ("add"). The page picks the words. */
export function tripsWith(d: Awaited<ReturnType<typeof getThings>>, ids: string[]) {
  return d.trips.map((tr) => { const u = d.use[tr.slug]; const how = ids.some((i) => u.included.has(i)) ? "inc" as const : ids.some((i) => u.adds.has(i)) ? "add" as const : null;
    return { trip: tr, how }; }).filter((r): r is { trip: TripSummary; how: "inc" | "add" } => !!r.how).sort((a, b) => (a.how === b.how ? 0 : a.how === "inc" ? -1 : 1) || a.trip.nights - b.trip.nights);
}
export type TripUse = { trip: TripSummary; how: string };
