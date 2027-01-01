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
  const rows = await readAll(db);
  const stops = toStops(rows.places, rows.months);
  const legs = toLegs(rows.legRows);
  const things = toThings(rows.exps, rows.expMonths, rows.driveRows, stops);
  const legStops = toLegStops(rows.legStopRows);
  const tags = toTagsAndTagThings(rows.tagRows, rows.thingTagRows, things);
  const clusters = toClusters(rows.clusterRows, stops);
  const skeletons = toSkeletons(rows.skelRows);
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

type Row<T extends { $inferSelect: unknown }> = T["$inferSelect"];

/**
 * One snapshot (audit I, 2026-12-28): the 11 reads run in one read-only REPEATABLE READ transaction, so a publish that
 * commits between two of them is either seen by all or by none (each read on its own saw its own moment: a mixed
 * version). The transaction always ends: committed after the reads, rolled back when one fails (Drizzle's
 * transaction). A published, immutable knowledge version is WP2-01.
 */
async function readAll(db: Db) {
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
  return {
    places: places as Row<typeof t.places>[],
    months: months as Row<typeof t.locationMonths>[],
    legRows: legRows as Row<typeof t.roadLegs>[],
    exps: exps as Row<typeof t.experiences>[],
    expMonths: expMonths as Row<typeof t.experienceMonths>[],
    clusterRows: clusterRows as Row<typeof t.clusters>[],
    skelRows: skelRows as Row<typeof t.skeletons>[],
    tagRows: tagRows as Row<typeof t.tags>[],
    thingTagRows: thingTagRows as Row<typeof t.thingTags>[],
    driveRows: driveRows as Row<typeof t.thingDrives>[],
    legStopRows: legStopRows as Row<typeof t.legStops>[],
  };
}

/** The stops by id, each with its month scores. */
function toStops(places: Row<typeof t.places>[], months: Row<typeof t.locationMonths>[]): Record<string, KStop> {
  const stops: Record<string, KStop> = {};
  for (const p of places) {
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
  for (const m of months) {
    if (stops[m.placeId]) stops[m.placeId].months[m.month] = { score: m.score, closed: m.closed };
  }
  return stops;
}

/** The road legs, sorted. A leg without a time cannot be planned with: left out. A missing km counts as 0. */
function toLegs(legRows: Row<typeof t.roadLegs>[]): KLeg[] {
  return legRows
    .filter((l) => l.minutes != null)
    .map((l) => ({ a: l.a, b: l.b, minutes: l.minutes as number, km: l.km ?? 0, allowed: l.allowed }))
    .sort((x, y) => cmp(x.a, y.a) || cmp(x.b, y.b));
}

/** The things by id, each with its month scores and its drives from the stops. */
function toThings(
  exps: Row<typeof t.experiences>[],
  expMonths: Row<typeof t.experienceMonths>[],
  driveRows: Row<typeof t.thingDrives>[],
  stops: Record<string, KStop>,
): Record<string, KThing> {
  const things: Record<string, KThing> = {};
  for (const e of exps) {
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
      placeKind: e.placeKind === "stay" ? "stay" : "place",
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
  for (const m of expMonths) {
    if (things[m.experienceId]) things[m.experienceId].monthScores[m.month] = { score: m.score, closed: m.closed };
  }
  // A drive without minutes cannot be planned with: left out.
  for (const d of driveRows) {
    if (d.minutes != null && things[d.thingId]) things[d.thingId].drives[d.stopId] = d.minutes;
  }
  return things;
}

/** The things on the way between two stops, sorted. */
function toLegStops(legStopRows: Row<typeof t.legStops>[]): KLegStop[] {
  return legStopRows
    .map((r) => ({ a: r.a, b: r.b, thing: r.thingId, band: r.band as KLegStop["band"], extra: r.extraMinutes }))
    .sort((x, y) => cmp(x.a, y.a) || cmp(x.b, y.b) || cmp(x.thing, y.thing));
}

/** The tags by id; it also gives each thing its tags (strength 2 or more: primary). */
function toTagsAndTagThings(
  tagRows: Row<typeof t.tags>[],
  thingTagRows: Row<typeof t.thingTags>[],
  things: Record<string, KThing>,
): Record<string, KTag> {
  const tags: Record<string, KTag> = {};
  for (const g of tagRows) tags[g.id] = { kind: g.kind, name: g.name };
  for (const x of thingTagRows) {
    if (things[x.thingId] && tags[x.tagId]) things[x.thingId].tags[x.tagId] = x.strength >= 2 ? "primary" : "secondary";
  }
  return tags;
}

/** The clusters by id; a cluster lists its stops in a fixed order: by id. */
function toClusters(clusterRows: Row<typeof t.clusters>[], stops: Record<string, KStop>): Record<string, KCluster> {
  const clusters: Record<string, KCluster> = {};
  for (const c of clusterRows) clusters[c.id] = { region: c.regionId, stops: [] };
  for (const s of Object.values(stops)) if (s.cluster && clusters[s.cluster]) clusters[s.cluster].stops.push(s.id);
  for (const c of Object.values(clusters)) c.stops.sort(cmp);
  return clusters;
}

/** Only live skeletons; the order of stages, directions and who-for is the designed order, months are sorted. */
function toSkeletons(skelRows: Row<typeof t.skeletons>[]): Record<string, KSkeleton> {
  const skeletons: Record<string, KSkeleton> = {};
  for (const s of skelRows) {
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
      ...(s.forTile ? { forTile: s.forTile } : {}),
      ...(s.forRegion ? { forRegion: s.forRegion } : {}),
    };
  }
  return skeletons;
}

/** The leg between two stops, in either order. */
export function legOf(k: Knowledge, a: string, b: string): KLeg | undefined {
  return k.legs.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
}
