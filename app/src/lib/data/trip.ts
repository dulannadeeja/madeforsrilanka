import "server-only";
import { cache } from "react";
import { asc, eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog, type TripSummary } from "./catalog";
import { tripMonths, tripSoldMonths } from "@/lib/seasons";
import type { CostData } from "@/lib/trips/cost-info";
import type { Day, Leg, LatLng } from "@/lib/trips/days";
import type { ExperiencePrice, HotelLevel, PriceSettings, TicketPrice } from "@/lib/pricing";
import { ROUTE_ORDER } from "@/lib/trips/tiles";

export type PlaceInfo = { id: string; name: string; area: string | null; what: string | null; howLong: string | null; howHard: string | null;
  bestTimeOfDay: string | null; image: string | null; isPage: boolean; parentId: string | null };
export type ExpInfo = { id: string; name: string; timeText: string | null; effort: string | null; image: string | null; tip: string | null;
  easierChoice: string | null; placeId: string | null; placeLabel: string;
  /** The months it runs (0–11); null = all year. */
  months: number[] | null;
  /** Hidden (experiences.status): still shown and priced on a day that has it, but no new "Add" and no link to its own page. */
  hidden: boolean;
  /** The side trip from its nearest stop: that stop and the one-way drive in minutes (OpenStreetMap, decisions.md 2026-12-06). */
  driveStop: string | null; driveMinutes: number | null;
  /** Its time slot in a day, another slot that works, and a fixed time (decisions.md 2026-12-06). */
  slot: string | null; slotAlt: string | null; slotFixed: boolean };
export type TripRoute = { variant: string; label: string | null; placeIds: string[]; days: Day[] };
export type TripDetail = {
  slug: string; name: string; plainName: string | null; plainLine: string | null; nights: number; image: string | null; lead: string | null; bestFor: string | null;
  pickThisIf: string | null; bestMonths: number[] | null; seasonType: string | null; isMostLoved: boolean;
  /** The trip's main feeling (one of the planner's tiles), sent to Kotiya by the trip page's "Build your own trip" link (switchover S7c). */
  mainFeel: string | null;
  /** The trip's best months (its season type's great months); null = all year. Extras outside them get "Only …" (decisions.md 2026-12-06). */
  months: number[] | null;
  treatment: { label: string; perPersonUsd: number } | null;
  /** The trip's flags (trips.flags: treatment-optional …; Dulan, 2026-12-15). */
  flags: string[];
  routes: TripRoute[];
  places: Record<string, PlaceInfo>; coords: Record<string, LatLng | null>; legs: Record<string, Leg>;
  hotels: Record<string, Partial<Record<HotelLevel, string>>>; experiences: Record<string, ExpInfo>;
  similar: TripSummary[];
  gentle: { slug: string; name: string } | null; // the trip with no climbs and short drives
  settings: PriceSettings; prices: Record<string, ExperiencePrice>;
  tickets: Record<string, TicketPrice>; // included activities a guest can remove, with their ticket cost
  lockedTickets?: Record<string, TicketPrice>; // included activities that cannot be removed (the Sigiriya climb); "No hard climbs" takes them off
  costData: CostData; // what the cost model reads (decisions.md 2026-12-04)
  /** Each stop's own nights rule (places.min_nights, max_nights): extensions stay inside it (E2, 2026-12-30). */
  stopNights?: Record<string, { min: number; max: number }>;
};

/** One trip with everything its page needs. Returns a redirect slug for old trips, or null when there is no such trip. */
export const getTripDetail = cache(async (slug: string): Promise<TripDetail | { redirect: string } | null> => {
  const db = await getDb();
  const [trip] = await db.select().from(t.trips).where(eq(t.trips.slug, slug));
  if (!trip) return null;
  if (trip.redirectTo) return { redirect: trip.redirectTo };
  if (trip.isHidden) return null;
  const [routes, days, places, legs, hotels, exps, catalog] = await Promise.all([
    db.select().from(t.tripRoutes).where(eq(t.tripRoutes.tripSlug, slug)),
    db.select().from(t.tripDays).where(eq(t.tripDays.tripSlug, slug)).orderBy(asc(t.tripDays.position)),
    db.select().from(t.places), db.select().from(t.roadLegs), db.select().from(t.hotels), db.select().from(t.experiences), getCatalog(),
  ]);
  const byVariant = (v: string): Day[] => days.filter((d) => d.variant === v).map((d) => ({ dayLabel: d.dayLabel, placeText: d.placeText, title: d.title,
    effort: d.effort, included: d.included, addOns: d.addOns, note: d.note }));
  const order = ROUTE_ORDER;
  const R: TripRoute[] = routes.sort((a, b) => order.indexOf(a.variant) - order.indexOf(b.variant))
    .map((r) => ({ variant: r.variant, label: r.label, placeIds: r.placeIds, days: byVariant(r.variant) }));

  const P: Record<string, PlaceInfo> = {}, coords: Record<string, LatLng | null> = {}, SN: NonNullable<TripDetail["stopNights"]> = {};
  for (const p of places) {
    P[p.id] = { id: p.id, name: p.name, area: p.area, what: p.what, howLong: p.howLong, howHard: p.howHard, bestTimeOfDay: p.bestTimeOfDay,
      image: p.images[0] ?? null, isPage: p.isPage, parentId: p.parentId };
    coords[p.id] = p.lat != null && p.lng != null ? [p.lat, p.lng] : null;
    if (p.minNights != null && p.maxNights != null) SN[p.id] = { min: p.minNights, max: p.maxNights };
  }
  const L: Record<string, Leg> = {};
  for (const l of legs) if (l.km != null && l.minutes != null) L[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes, passBy: l.passBy };
  const H: TripDetail["hotels"] = {};
  for (const h of hotels) (H[h.placeId] ??= {})[h.level] = h.name;
  const X: Record<string, ExpInfo> = {};
  for (const x of exps) {
    const det = (x.details ?? {}) as { tip?: string };
    X[x.id] = { id: x.id, name: x.name, timeText: x.timeText, effort: x.effort, image: x.image, tip: det.tip ?? null, easierChoice: x.easierChoice,
      placeId: x.placeId, placeLabel: x.placeLabel, hidden: x.status !== "live", months: x.months ?? null, driveStop: x.driveStop ?? null, driveMinutes: x.driveMinutes ?? null, slot: x.slot ?? null, slotAlt: x.slotAlt ?? null, slotFixed: !!x.slotFixed };
  }

  // Similar trips: same group, then same theme, then Most loved (as in the mockup).
  const { trips, groups } = catalog;
  const loved = groups.find((g) => g.isMostLoved);
  const group = groups.find((g) => !g.isMostLoved && g.tripSlugs.includes(slug));
  const themed = trips.filter((x) => x.slug !== slug && trip.themes.some((th) => x.themes.includes(th))).map((x) => x.slug);
  const pool = [...(group?.tripSlugs ?? []), ...themed, ...(loved?.tripSlugs ?? [])].filter((v, i, a) => v !== slug && a.indexOf(v) === i);
  const similar = pool.map((s) => trips.find((x) => x.slug === s)).filter((x): x is TripSummary => !!x && !x.listOnlyUnderTheme).slice(0, 3); // a trip shown only under one theme (e.g. Sita) is never "similar"

  const gentle = trips.find((x) => x.slug === "slow-gentle");
  return {
    slug, name: trip.name, plainName: trip.plainName, plainLine: trip.plainLine, nights: trip.nights, image: trip.image, lead: trip.lead, bestFor: trip.bestFor,
    pickThisIf: trip.pickThisIf, bestMonths: tripMonths(catalog.seasonTypes[slug]), seasonType: trip.seasonType, mainFeel: trip.mainFeel ?? null, isMostLoved: !!loved?.tripSlugs.includes(slug),
    months: tripSoldMonths(catalog.seasonTypes[slug]), // great + OK months: the "Only …" warnings and the Christmas note (code review 2026-12-31)
    treatment: trip.treatmentLabel ? { label: trip.treatmentLabel, perPersonUsd: trip.treatmentPerPersonUsd ?? 0 } : null, flags: trip.flags ?? [],
    routes: R, places: P, coords, legs: L, hotels: H, experiences: X, similar, gentle: gentle ? { slug: gentle.slug, name: gentle.name } : null, settings: catalog.settings, prices: catalog.experiences, tickets: catalog.tickets, lockedTickets: catalog.lockedTickets, costData: catalog.costData, stopNights: SN,
  };
});

/** One place, for its page. */
export const getPlace = cache(async (id: string) => {
  const db = await getDb();
  const [p] = await db.select().from(t.places).where(eq(t.places.id, id));
  return p ?? null;
});
