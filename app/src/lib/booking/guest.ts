import "server-only";
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { payHereConfig } from "./payhere";
import { TERMS_VERSION } from "./terms";
import type { QuoteLine } from "./quote";

const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I: easy to read out on the phone
const newRef = (kind: string) => `MFSL-${kind === "trip" ? "T" : kind === "day_trip" ? "D" : "H"}${Array.from(randomBytes(5), (b) => CODE[b % CODE.length]).join("")}`;
export const digits = (s: string) => s.replace(/\D/g, "");
export const clean = (v: FormDataEntryValue | null, max = 200) => String(v ?? "").trim().slice(0, max);

export type Guest = { name: string; wa: string; email: string; method: "payhere" | "bank_transfer"; country: string; wish: string | null };

/** The "You", "How to pay" and "Booking rules" parts of a booking form, checked. The same for Book and the basket checkout. */
export function readGuest(f: FormData): Guest | { error: string; field: string } {
  const name = clean(f.get("name"), 120), wa = clean(f.get("whatsapp"), 40), email = clean(f.get("email"), 200).toLowerCase();
  const method = f.get("method") === "payhere" ? "payhere" : "bank_transfer", country = clean(f.get("country"), 60);
  if (name.length < 2) return { error: "Please write your name.", field: "name" };
  if (digits(wa).length < 7 || !/^\+?[\d\s()-]+$/.test(wa)) return { error: "Please check your WhatsApp number. Start with your country code, like +44.", field: "whatsapp" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please check your email address.", field: "email" };
  if (f.get("agree") !== "on") return { error: "Please tick that you agree to the booking rules.", field: "agree" };
  if (method === "payhere" && !payHereConfig()) return { error: "Card payment opens soon. Please choose bank transfer for now.", field: "method" };
  if (method === "payhere" && country.length < 2) return { error: "Please write the country you live in (the card page needs it).", field: "country" };
  return { name, wa, email, method, country, wish: clean(f.get("wish"), 60) || null };
}

export type NewBooking = {
  kind: "trip" | "day_trip" | "car_hire"; tripSlug: string | null; arrivalDate: string; plan: Record<string, unknown>;
  lines: QuoteLine[]; total: number; dueNow: number; own: boolean; ownStays: [string, number][];
};

/** Save the guest, one booking and its one payment due, in one go. Returns the booking code and the secret for its link. */
export async function saveBooking(g: Guest, x: NewBooking): Promise<{ ref: string; token: string }> {
  const db = await getDb(), token = randomBytes(18).toString("base64url");
  let ref = "";
  await db.transaction(async (tx) => {
    const [row] = await tx.insert(t.guests).values({ name: g.name, email: g.email, whatsapp: g.wa, country: g.country || null }).returning({ id: t.guests.id });
    for (let i = 0; i < 5 && !ref; i++) {
      const r = newRef(x.kind), [exists] = await tx.select({ id: t.bookings.id }).from(t.bookings).where(eq(t.bookings.ref, r));
      if (!exists) ref = r;
    }
    if (!ref) throw new Error("no free booking code");
    const [b] = await tx.insert(t.bookings).values({
      ref, accessToken: token, kind: x.kind, guestId: row.id, tripSlug: x.tripSlug, arrivalDate: x.arrivalDate, plan: x.plan,
      priceLines: x.lines, totalUsd: x.total, dueNowUsd: x.dueNow, ownHotels: x.own, driverGuideWish: g.wish, termsVersion: TERMS_VERSION, status: "pending_payment",
    }).returning({ id: t.bookings.id });
    await tx.insert(t.payments).values({ bookingId: b.id, method: g.method, amountUsd: x.dueNow, status: "pending" });
    if (x.ownStays.length) await tx.insert(t.bookingOwnHotels).values(x.ownStays.map(([stop, nights]) => ({ bookingId: b.id, stopPlaceId: stop, nights })));
  });
  return { ref, token };
}

/** Where the guest goes next: the card page, or My booking with the bank details. */
export const nextPage = (g: Guest, ref: string, token: string) => (g.method === "payhere" ? `/pay/${ref}?t=${token}` : `/my-booking/${ref}?t=${token}&new=1`);
