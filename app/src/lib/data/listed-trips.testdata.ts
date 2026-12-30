// Test data only (switchover S8): the listed ready trips and the things, read straight from the database, for the data checks
// that used Kotiya 1's planner data (lib/data/planner.ts, deleted). Each trip's included things and extras are its first
// route's (the route the trip page opens), extras only when live, as Kotiya 1 read them.
import { asc } from "drizzle-orm";
import { getDb } from "@/lib/data/db";
import * as t from "@/db/schema";
import { ROUTE_ORDER } from "@/lib/trips/tiles";

export type ListedTrip = { slug: string; nights: number; flags: string[]; chip: string | null; included: string[]; adds: string[] };
export type ListedThing = { id: string; chip: string | null; chipRank: number | null; openInstead: string[] };

export async function listedData() {
  const db = await getDb();
  const [tripRows, routes, days, exps] = await Promise.all([db.select().from(t.trips), db.select().from(t.tripRoutes),
    db.select().from(t.tripDays).orderBy(asc(t.tripDays.position)), db.select().from(t.experiences).orderBy(asc(t.experiences.position))]);
  const hidden = new Set(exps.filter((x) => x.status !== "live").map((x) => x.id));
  const trips: Record<string, ListedTrip> = {};
  for (const tr of tripRows) {
    if (tr.redirectTo || tr.isHidden) continue;
    const first = routes.filter((r) => r.tripSlug === tr.slug).sort((a, b) => ROUTE_ORDER.indexOf(a.variant) - ROUTE_ORDER.indexOf(b.variant))[0]?.variant ?? "main";
    const D = days.filter((d) => d.tripSlug === tr.slug && d.variant === first);
    trips[tr.slug] = { slug: tr.slug, nights: tr.nights, flags: tr.flags, chip: tr.chip, included: D.flatMap((d) => d.included),
      adds: D.flatMap((d) => d.addOns).filter((id) => !hidden.has(id)) };
  }
  const things: Record<string, ListedThing> = Object.fromEntries(exps.map((x) => [x.id, { id: x.id, chip: x.chip, chipRank: x.chipRank, openInstead: x.openInstead }]));
  return { trips, things };
}

/** The things a chip ticks, in order (`chip`, `chip_rank`; seed/thing-chips.json, Dulan 2026-12-15). */
export const chipThings = (c: string, things: Record<string, ListedThing>) =>
  Object.values(things).filter((x) => x.chip === c).sort((x, y) => (x.chipRank ?? 0) - (y.chipRank ?? 0)).map((x) => x.id);
