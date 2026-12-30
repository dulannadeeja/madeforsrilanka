import "server-only";
import { keepPlan } from "@/lib/kotiya/serve/serve";
import type { Db as KDb } from "@/lib/kotiya/knowledge/load";
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { payHereConfig } from "./payhere";
import { TERMS_VERSION } from "./terms";
import type { QuoteLine } from "./quote";
import type { SayError } from "@/i18n/say";

const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I: easy to read out on the phone
const newRef = (kind: string) => `MFSL-${kind === "trip" ? "T" : kind === "day_trip" ? "D" : "H"}${Array.from(randomBytes(5), (b) => CODE[b % CODE.length]).join("")}`;
export const digits = (s: string) => s.replace(/\D/g, "");
export const clean = (v: FormDataEntryValue | null, max = 200) => String(v ?? "").trim().slice(0, max);

export type Guest = { name: string; wa: string; email: string; method: "payhere" | "bank_transfer"; country: string; wish: string | null;
  /** "Anything else you'd like?": something we don't offer; never changes the price (Dulan, 2026-12-06). */
  request?: string | null };

/** The "You", "How to pay" and "Booking rules" parts of a booking form, checked. The same for Book and the basket checkout. */
export function readGuest(f: FormData, say: SayError): Guest | { error: string; field: string } {
  const name = clean(f.get("name"), 120), wa = clean(f.get("whatsapp"), 40), email = clean(f.get("email"), 200).toLowerCase();
  const method = f.get("method") === "payhere" ? "payhere" : "bank_transfer", country = clean(f.get("country"), 60);
  if (name.length < 2) return { error: say("name"), field: "name" };
  if (digits(wa).length < 7 || !/^\+?[\d\s()-]+$/.test(wa)) return { error: say("whatsapp"), field: "whatsapp" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: say("email"), field: "email" };
  if (f.get("agree") !== "on") return { error: say("agree"), field: "agree" };
  if (method === "payhere" && !payHereConfig()) return { error: say("cardSoon"), field: "method" };
  if (method === "payhere" && country.length < 2) return { error: say("country"), field: "country" };
  return { name, wa, email, method, country, wish: clean(f.get("wish"), 60) || null, request: clean(f.get("request"), 1000) || null };
}

export type NewBooking = {
  kind: "trip" | "day_trip" | "car_hire"; tripSlug: string | null; arrivalDate: string; plan: Record<string, unknown>;
  lines: QuoteLine[]; total: number; dueNow: number; own: boolean; ownStays: [string, number][];
  /** Our cost at booking time (step 7.7), or null when not known. */
  cost: number | null; costLines: { label: unknown; cost: number }[] | null;
  /** A Kotiya 2.0 trip: its saved plan, kept for good in the same step as the booking (switchover S4a). */
  kotiyaPlan?: string | null;
};

/** Save the guest, one booking and its one payment due, in one go. Returns the booking code and the secret for its link. */
export async function saveBooking(g: Guest, x: NewBooking): Promise<{ ref: string; token: string }> {
  const db = await getDb(), token = randomBytes(18).toString("base64url");
  let ref = "";
  await db.transaction(async (tx) => {
    // a booked plan is never deleted (Dulan 2026-12-29); a plan that is gone cannot be booked
    if (x.kotiyaPlan && !(await keepPlan(tx as unknown as KDb, x.kotiyaPlan))) throw new Error("The saved plan is no longer there");
    const [row] = await tx.insert(t.guests).values({ name: g.name, email: g.email, whatsapp: g.wa, country: g.country || null }).returning({ id: t.guests.id });
    for (let i = 0; i < 5 && !ref; i++) {
      const r = newRef(x.kind), [exists] = await tx.select({ id: t.bookings.id }).from(t.bookings).where(eq(t.bookings.ref, r));
      if (!exists) ref = r;
    }
    if (!ref) throw new Error("no free booking code");
    const [b] = await tx.insert(t.bookings).values({
      ref, accessToken: token, kind: x.kind, guestId: row.id, tripSlug: x.tripSlug, arrivalDate: x.arrivalDate, plan: x.plan,
      priceLines: x.lines, totalUsd: x.total, dueNowUsd: x.dueNow, costUsd: x.cost, costLines: x.costLines, ownHotels: x.own, driverGuideWish: g.wish, termsVersion: TERMS_VERSION, status: "pending_payment",
    }).returning({ id: t.bookings.id });
    await tx.insert(t.payments).values({ bookingId: b.id, method: g.method, amountUsd: x.dueNow, status: "pending" });
    if (g.request) await tx.insert(t.guestRequests).values({ bookingId: b.id, text: g.request });
    if (x.ownStays.length) await tx.insert(t.bookingOwnHotels).values(x.ownStays.map(([stop, nights]) => ({ bookingId: b.id, stopPlaceId: stop, nights })));
  });
  return { ref, token };
}

/** Where the guest goes next: the card page, or My booking with the bank details. */
export const nextPage = (g: Guest, ref: string, token: string) => (g.method === "payhere" ? `/pay/${ref}?t=${token}` : `/my-booking/${ref}?t=${token}&new=1`);
