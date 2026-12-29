import { asc, eq, isNotNull } from "drizzle-orm";
import * as t from "@/db/schema";
import { dataVersion } from "../version";
import type { Knowledge, KCluster, KLeg, KLegStop, KSkeleton, KStop, KTag, KThing } from "./types";

// Any Drizzle database (Neon in production, PGlite in tests), as the other data loaders take it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = any;

const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);

/**
 * Read the knowledge from the database into plain data (strings, numbers, booleans, arrays), sorted the same way every
 * time, so the same data always gives the same version.
 * Stops: places with a stay_kind (the 24 launch stops; the 17 old ones have stay_kind = stop_kind). Kotiya 1 reads
 * stop_kind (lib/data/stops.ts), which the 7 new stops do not have, so it does not see them.
 */
export async function loadKnowledge(db: Db): Promise<Knowledge> {
  // One snapshot (audit I, 2026-12-28): the 11 reads run in one read-only REPEATABLE READ transaction, so a publish
  // that commits between two of them is either seen by all or by none (each read on its own saw its own moment: a mixed
  // version). The transaction always ends: committed after the reads, rolled back when one fails (Drizzle's
  // transaction). A published, immutable knowledge version is WP2-01.
  const [
    places,
    months,
    legRows,
    exps,
    expMonths,
    clusterRows,
    skelRows,
    tagRows,
    thingTagRows,
    driveRows,
    legStopRows,
  ] = await db.transaction(
    (tx: Db) =>
      Promise.all([
        tx.select().from(t.places).where(isNotNull(t.places.stayKind)).orderBy(asc(t.places.id)),
        tx.select().from(t.locationMonths),
        tx.select().from(t.roadLegs),
        tx.select().from(t.experiences).orderBy(asc(t.experiences.id)),
        tx.select().from(t.experienceMonths),
        tx.select().from(t.clusters).orderBy(asc(t.clusters.id)),
        tx.select().from(t.skeletons).where(eq(t.skeletons.status, "live")).orderBy(asc(t.skeletons.id)),
        tx.select().from(t.tags).orderBy(asc(t.tags.id)),
        tx.select().from(t.thingTags),
        tx.select().from(t.thingDrives),
        tx.select().from(t.legStops),
      ]),
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );

  const stops: Record<string, KStop> = {};
  for (const p of places as (typeof t.places.$inferSelect)[]) {
    stops[p.id] = {
      id: p.id,
      name: p.name,
      region: p.regionId ?? null,
      cluster: p.clusterId ?? null,
      roles: [...(p.roles ?? [])].sort(cmp),
      kind: p.stayKind as KStop["kind"],
      coast: (p.coast as KStop["coast"]) ?? null,
      minNights: p.minNights ?? null,
      idealNights: p.idealNights ?? null,
      maxNights: p.maxNights ?? null,
      maxStrict: p.maxStrict,
      lat: p.lat ?? null,
      lng: p.lng ?? null,
      months: {},
    };
  }
  for (const m of months as (typeof t.locationMonths.$inferSelect)[]) {
    if (stops[m.placeId]) stops[m.placeId].months[m.month] = { score: m.score, closed: m.closed };
  }

  // A leg without a time cannot be planned with: left out. A missing km counts as 0.
  const legs: KLeg[] = (legRows as (typeof t.roadLegs.$inferSelect)[])
    .filter((l) => l.minutes != null)
    .map((l) => ({ a: l.a, b: l.b, minutes: l.minutes as number, km: l.km ?? 0, allowed: l.allowed }))
    .sort((x, y) => cmp(x.a, y.a) || cmp(x.b, y.b));

  const things: Record<string, KThing> = {};
  for (const e of exps as (typeof t.experiences.$inferSelect)[]) {
    things[e.id] = {
      id: e.id,
      name: e.name,
      live: e.status === "live",
      stop: e.placeId && stops[e.placeId] ? e.placeId : null,
      minutes: e.minutes ?? null,
      timeText: e.timeText ?? null,
      roadIncluded: e.roadIncluded,
      months: e.months ? [...e.months].sort((x, y) => x - y) : null,
      effort: e.effort ?? null,
      minAge: e.minAge ?? null,
      driveStop: e.driveStop ?? null,
      driveMinutes: e.driveMinutes ?? null,
      lat: e.lat ?? null,
      lng: e.lng ?? null,
      monthScores: {},
      tags: {},
      offer: e.offer as KThing["offer"],
      facts: e.factStatus as KThing["facts"],
      parent: e.parentId ?? null,
      needsBooking: e.needsBooking,
      pillar: e.pillar ?? null,
      drives: {},
      popularity: e.popularity,
      iconic: e.iconic,
      slot: e.slot ?? null,
      slotFixed: e.slotFixed,
      slotAlt: e.slotAlt ?? null,
      kids: e.goodWithKids,
      chip: e.chip ?? null,
      openInstead: [...(e.openInstead ?? [])],
      dayTrip: e.isDayTrip,
      feelings: [...(e.feelings ?? [])].sort(cmp),
    };
  }
  for (const m of expMonths as (typeof t.experienceMonths.$inferSelect)[]) {
    if (things[m.experienceId]) things[m.experienceId].monthScores[m.month] = { score: m.score, closed: m.closed };
  }

  // A drive without minutes cannot be planned with: left out.
  for (const d of driveRows as (typeof t.thingDrives.$inferSelect)[]) {
    if (d.minutes != null && things[d.thingId]) things[d.thingId].drives[d.stopId] = d.minutes;
  }

  const legStops: KLegStop[] = (legStopRows as (typeof t.legStops.$inferSelect)[])
    .map((r) => ({ a: r.a, b: r.b, thing: r.thingId, band: r.band as KLegStop["band"], extra: r.extraMinutes }))
    .sort((x, y) => cmp(x.a, y.a) || cmp(x.b, y.b) || cmp(x.thing, y.thing));

  const tags: Record<string, KTag> = {};
  for (const g of tagRows as (typeof t.tags.$inferSelect)[]) tags[g.id] = { kind: g.kind, name: g.name };
  for (const x of thingTagRows as (typeof t.thingTags.$inferSelect)[]) {
    if (things[x.thingId] && tags[x.tagId]) things[x.thingId].tags[x.tagId] = x.strength >= 2 ? "primary" : "secondary";
  }

  // a cluster lists its stops in a fixed order: by id
  const clusters: Record<string, KCluster> = {};
  for (const c of clusterRows as (typeof t.clusters.$inferSelect)[]) clusters[c.id] = { region: c.regionId, stops: [] };
  for (const s of Object.values(stops)) if (s.cluster && clusters[s.cluster]) clusters[s.cluster].stops.push(s.id);
  for (const c of Object.values(clusters)) c.stops.sort(cmp);

  // only live skeletons; the order of stages, directions and who-for is the designed order, months are sorted
  const skeletons: Record<string, KSkeleton> = {};
  for (const s of skelRows as (typeof t.skeletons.$inferSelect)[]) {
    skeletons[s.id] = {
      name: s.name,
      plainLine: s.plainLine ?? "",
      nights: { min: s.nightsMin ?? 0, max: s.nightsMax ?? 0 },
      stages: s.stages.map((g) => ({
        region: g.region,
        required: g.required,
        minNights: g.minNights,
        maxNights: g.maxNights,
      })),
      directions: [...s.directions],
      months: [...s.months].sort((x, y) => x - y),
      whoFor: [...s.whoFor],
    };
  }

  return {
    stops,
    legs,
    things,
    clusters,
    skeletons,
    tags,
    legStops,
    version: dataVersion({ stops, legs, things, clusters, skeletons, tags, legStops }),
  };
}

/** The leg between two stops, in either order. */
export function legOf(k: Knowledge, a: string, b: string): KLeg | undefined {
  return k.legs.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
}
