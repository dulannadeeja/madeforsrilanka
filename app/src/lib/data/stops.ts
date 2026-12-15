import { asc, isNotNull } from "drizzle-orm";
import * as t from "@/db/schema";
import type { Stop, StopData } from "@/lib/trips/stops";

/** Read the stops, day words and day swaps from the database (Dulan, 2026-12-15: stops in the database). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function readStops(db: any): Promise<StopData> {
  const [places, words, swaps] = await Promise.all([
    db.select({ id: t.places.id, kind: t.places.stopKind, coast: t.places.coast, extraNights: t.places.extraNights }).from(t.places).where(isNotNull(t.places.stopKind)).orderBy(asc(t.places.id)),
    db.select().from(t.stopWords).orderBy(asc(t.stopWords.position)),
    db.select({ id: t.experiences.id, to: t.experiences.daySwapTo, months: t.experiences.daySwapMonths }).from(t.experiences).where(isNotNull(t.experiences.daySwapMonths)).orderBy(asc(t.experiences.id)),
  ]);
  return {
    stops: Object.fromEntries((places as { id: string; kind: Stop["kind"]; coast: Stop["coast"]; extraNights: number | null }[]).map((p) => [p.id, { kind: p.kind, coast: p.coast, extraNights: p.extraNights }])),
    words: (words as { word: string; placeId: string }[]).map((w) => [w.word, w.placeId] as [string, string]),
    swaps: Object.fromEntries((swaps as { id: string; to: string | null; months: number[] }[]).map((s) => [s.id, { to: s.to, months: s.months }])),
  };
}
