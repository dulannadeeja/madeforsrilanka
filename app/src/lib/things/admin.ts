/**
 * Changing things to do safely (Dulan, 2026-12-05, full safety set): packages must never break.
 * The admin dashboard will call these later. The database has the same rules as triggers (migration 0014),
 * so even plain SQL cannot change an id, delete a thing a trip or place uses, or point a trip day to a missing thing.
 * - A thing's id is its page address: it never changes. Only its name (and its other content) can change.
 * - "Delete" hides a thing that anything still uses (trip days, places, bookings, held prices); only an unused thing is really deleted.
 * - A hidden thing is not listed or sold new, but still shows and prices where a trip or a saved plan already has it.
 */
import { eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as t from "@/db/schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- works with every Drizzle PostgreSQL database (PGlite in tests, postgres-js on the site)
type Db = PgDatabase<PgQueryResultHKT, any>;

export type ThingStatus = "live" | "hidden";
export type RemoveResult = { done: "hidden"; usedBy: string[] } | { done: "deleted" } | { done: "missing" };

/** The thing ids a saved plan link uses: `adds=` and `drop=` (comma lists) and `do=`. Parsed, so "tea" never matches "tea-walk". */
export function thingIdsInQuery(query: string): string[] {
  const q = new URLSearchParams(query), ids = new Set<string>();
  for (const k of ["adds", "drop"]) for (const v of q.getAll(k)) v.split(",").filter(Boolean).forEach((id) => ids.add(id));
  for (const v of q.getAll("do")) if (v) ids.add(v);
  return [...ids];
}

/** Every plan link saved in a booking's plan: the trip's query, and each basket day trip (its query and id). */
function bookingIds(plan: unknown): string[] {
  const p = (plan ?? {}) as { query?: unknown; basket?: { days?: { id?: unknown; query?: unknown }[] } };
  const ids = new Set<string>();
  if (typeof p.query === "string") thingIdsInQuery(p.query).forEach((id) => ids.add(id));
  for (const d of Array.isArray(p.basket?.days) ? p.basket.days : []) {
    if (typeof d?.id === "string") ids.add(d.id);
    if (typeof d?.query === "string") thingIdsInQuery(d.query).forEach((id) => ids.add(id));
  }
  return [...ids];
}

/** What still uses a thing: "trip:<slug>", "place:<id>", "booking:<ref>", "quote:<code>", "plan:<id>". Empty = nothing uses it. */
export async function thingUsedBy(db: Db, id: string): Promise<string[]> {
  const used: string[] = [];
  const days = await db.selectDistinct({ slug: t.tripDays.tripSlug }).from(t.tripDays)
    .where(sql`${id} = ANY(${t.tripDays.included}) OR ${id} = ANY(${t.tripDays.addOns})`);
  days.forEach((d) => used.push("trip:" + d.slug));
  const places = await db.select({ id: t.places.id }).from(t.places).where(sql`${id} = ANY(${t.places.thingsToDo})`);
  places.forEach((p) => used.push("place:" + p.id));
  // Bookings and held prices keep the plan as a link: read them and parse each one (a few hundred rows at most).
  for (const b of await db.select({ ref: t.bookings.ref, plan: t.bookings.plan }).from(t.bookings)) if (bookingIds(b.plan).includes(id)) used.push("booking:" + b.ref);
  for (const q of await db.select({ code: t.quotes.code, query: t.quotes.query }).from(t.quotes)) if (thingIdsInQuery(q.query).includes(id)) used.push("quote:" + q.code);
  // A sent or booked Kotiya 2.0 plan keeps its trip as JSON (kotiya_answers.result): a thing it plans is in use (switchover S4a)
  const kept = await db.select({ id: t.kotiyaAnswers.id }).from(t.kotiyaAnswers)
    .where(sql`${t.kotiyaAnswers.keptAt} is not null and ${t.kotiyaAnswers.result} like ${'%"thing":' + JSON.stringify(id) + "%"}`);
  kept.forEach((k) => used.push("plan:" + k.id));
  return used;
}

/** True when a trip day, a place, a booking or a held price uses the thing. */
export async function isThingUsed(db: Db, id: string): Promise<boolean> {
  return (await thingUsedBy(db, id)).length > 0;
}

async function setStatus(db: Db, id: string, status: ThingStatus) {
  const r = await db.update(t.experiences).set({ status }).where(eq(t.experiences.id, id)).returning({ id: t.experiences.id });
  return r.length > 0;
}
/** Take a thing off the lists and out of new sales. Trips and saved plans that have it keep working. False = no such thing. */
export const hideThing = (db: Db, id: string) => setStatus(db, id, "hidden");
/** Show a hidden thing again. False = no such thing. */
export const showThing = (db: Db, id: string) => setStatus(db, id, "live");

/** Change a thing's name only. Its id (the page address) never changes. False = no such thing or an empty name. */
export async function renameThing(db: Db, id: string, name: string) {
  const n = name.trim();
  if (!n) return false;
  const r = await db.update(t.experiences).set({ name: n }).where(eq(t.experiences.id, id)).returning({ id: t.experiences.id });
  return r.length > 0;
}

/** "Delete": hides the thing when anything uses it, else deletes it (its price options go with it). */
export async function removeThing(db: Db, id: string): Promise<RemoveResult> {
  return db.transaction(async (tx) => {
    const [row] = await tx.select({ id: t.experiences.id }).from(t.experiences).where(eq(t.experiences.id, id)).for("update");
    if (!row) return { done: "missing" as const };
    const usedBy = await thingUsedBy(tx, id);
    if (usedBy.length) {
      await tx.update(t.experiences).set({ status: "hidden" }).where(eq(t.experiences.id, id));
      return { done: "hidden" as const, usedBy };
    }
    await tx.delete(t.experiences).where(eq(t.experiences.id, id));
    return { done: "deleted" as const };
  });
}
