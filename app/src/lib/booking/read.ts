import "server-only";
import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";

/** Load a booking only with its secret link key. */
export async function bookingFor(ref: string, token: string | undefined) {
  if (!token) return null;
  const db = await getDb(), [b] = await db.select().from(t.bookings).where(eq(t.bookings.ref, ref));
  if (!b?.accessToken) return null;
  const a = Buffer.from(b.accessToken), c = Buffer.from(token);
  if (a.length !== c.length || !timingSafeEqual(a, c)) return null;
  const [g] = await db.select().from(t.guests).where(eq(t.guests.id, b.guestId));
  const pays = await db.select().from(t.payments).where(eq(t.payments.bookingId, b.id));
  const own = await db.select().from(t.bookingOwnHotels).where(eq(t.bookingOwnHotels.bookingId, b.id));
  const reqs = await db.select().from(t.guestRequests).where(eq(t.guestRequests.bookingId, b.id));
  return { b, g, pays, own, reqs };
}

