import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getCatalog } from "./catalog";
import type { MatchThing, MatchTrip } from "@/lib/match";
import { isTreatment } from "@/lib/trips/days";

/** What the trip match engine needs (lib/match.ts), sent to the browser once: every listed trip's first route, group, season, "from" price (for 2, 1, and 2 adults + 1 child) and photo; things to do with their tags. */
export const getMatchData = cache(async () => {
  const db = await getDb();
  const [days, exps, catalog] = await Promise.all([db.select().from(t.tripDays).orderBy(asc(t.tripDays.position)), db.select().from(t.experiences), getCatalog()]);
  const trips: MatchTrip[] = [], info: Record<string, { name: string; nights: number; totalFor2: number; totalFor1: number; totalForFamily: number; image: string | null }> = {};
  for (const x of catalog.trips) {
    if (catalog.redirects[x.slug]) continue;
    const mine = days.filter((d) => d.tripSlug === x.slug), v = ["main", "w", "s"].find((k) => mine.some((d) => d.variant === k));
    const s = x.seasonType ? catalog.seasonTypes[x.seasonType] : null;
    trips.push({ slug: x.slug, nights: x.nights, whoFor: x.whoFor, isPick: x.isPick, treatment: x.treatment,
      season: s ? { great: s.greatMonths, ok: s.okMonths, okNote: s.okNote } : null, seasonType: x.seasonType,
      days: mine.filter((d) => d.variant === v).map((d) => ({ dayLabel: d.dayLabel, placeText: d.placeText, included: d.included, addOns: d.addOns, effort: d.effort, treat: isTreatment(d) })) });
    info[x.slug] = { name: x.name, nights: x.nights, totalFor2: x.totalFor2.Simple, totalFor1: x.totalForGroup.one, totalForFamily: x.totalForGroup.family, image: x.image };
  }
  const things: Record<string, MatchThing> = Object.fromEntries(exps.map((x) => [x.id, { name: x.name, feelings: x.feelings, months: x.months }]));
  return { trips, things, info };
});
