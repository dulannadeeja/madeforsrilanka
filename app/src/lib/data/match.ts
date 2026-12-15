import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog } from "./catalog";
import type { MatchThing, MatchTrip } from "@/lib/match";
import { isTreatment } from "@/lib/trips/days";
import { ROUTE_ORDER, type Feel } from "@/lib/trips/tiles";

const ORDER = ROUTE_ORDER;
/** What the trip match engine needs (lib/match.ts), sent to the browser once: every listed trip's first route, group, season, "from" price (for 2, 1, and 2 adults + 1 child) and photo; things to do with their tags. */
export const getMatchData = cache(async () => {
  const db = await getDb();
  const [days, exps, catalog, routes] = await Promise.all([db.select().from(t.tripDays).orderBy(asc(t.tripDays.position)), db.select().from(t.experiences), getCatalog(), db.select().from(t.tripRoutes)]);
  const trips: MatchTrip[] = [], info: Record<string, { name: string; nights: number; totalFor2: number; totalFor1: number; totalForFamily: number; image: string | null; treat: number }> = {};
  for (const x of catalog.trips) {
    if (catalog.redirects[x.slug]) continue;
    const mine = days.filter((d) => d.tripSlug === x.slug), v = ORDER.find((k) => mine.some((d) => d.variant === k))!;
    const s = x.seasonType ? catalog.seasonTypes[x.seasonType] : null;
    const dayList = (variant: string) => mine.filter((d) => d.variant === variant).map((d) => ({ dayLabel: d.dayLabel, placeText: d.placeText, included: d.included, addOns: d.addOns, effort: d.effort, treat: isTreatment(d) }));
    // A route per season (Dulan, 2026-12-12): the routes with months, first route first.
    const byMonth = routes.filter((r) => r.tripSlug === x.slug && r.months?.length).sort((a, b) => ORDER.indexOf(a.variant) - ORDER.indexOf(b.variant));
    trips.push({ slug: x.slug, nights: x.nights, whoFor: x.whoFor, isPick: x.isPick, treatment: x.treatment, flags: x.flags, main: (x.mainFeel as Feel | null) ?? null, goodFor: x.goodFor,
      season: s ? { great: s.greatMonths, ok: s.okMonths, okNote: s.okNote } : null, seasonType: x.seasonType,
      days: dayList(v), ...(byMonth.length > 1 ? { routes: byMonth.map((r) => ({ variant: r.variant, months: r.months, days: dayList(r.variant) })) } : {}) });
    info[x.slug] = { name: x.name, nights: x.nights, totalFor2: x.totalFor2.Simple, totalFor1: x.totalForGroup.one, totalForFamily: x.totalForGroup.family, image: x.image,
      treat: x.optionalTreatPerAdult }; // added per adult with the Ayurveda tile (Dulan, 2026-12-13)
  }
  const things: Record<string, MatchThing> = Object.fromEntries(exps.map((x) => [x.id, { name: x.name, feelings: x.feelings, months: x.months }]));
  return { trips, things, info };
});
