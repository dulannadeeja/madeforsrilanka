"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getCatalog } from "@/lib/data/catalog";
import { checkOwnHotel, type LatLng } from "@/lib/pricing";
import { quote } from "./quote";
import { bookingFor } from "./read";
import { bookingOpen } from "./open";
import { payHereConfig } from "./payhere";
import { baseUrl, sendBookingEmail } from "@/lib/email/booking-mails";

export type FormState = { error?: string; field?: string } | null;
const TERMS_VERSION = "2026-12-01 sample";
const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I: easy to read out on the phone
const newRef = (kind: string) => `MFSL-${kind === "trip" ? "T" : kind === "day_trip" ? "D" : "H"}${Array.from(randomBytes(5), (b) => CODE[b % CODE.length]).join("")}`;
const digits = (s: string) => s.replace(/\D/g, "");
const clean = (v: FormDataEntryValue | null, max = 200) => String(v ?? "").trim().slice(0, max);

/** Book: price again on the server, check the form, save the guest, the booking and the payment due, then open My booking. */
export async function createBooking(_: FormState, f: FormData): Promise<FormState> {
  if (!bookingOpen()) return { error: "Online booking opens soon. Please talk to us on WhatsApp to book." };
  const Q = await quote(clean(f.get("q"), 2000));
  if (!Q) return { error: "This trip could not be found. Please go back and try again." };
  const date = clean(f.get("date"), 10), name = clean(f.get("name"), 120), wa = clean(f.get("whatsapp"), 40), email = clean(f.get("email"), 200).toLowerCase();
  const method = f.get("method") === "payhere" ? "payhere" : "bank_transfer";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < Q.minDate) return { error: Q.kind === "trip" ? "Please pick an arrival date at least 14 days from today." : "Please pick a date from tomorrow on.", field: "date" };
  if (name.length < 2) return { error: "Please write your name.", field: "name" };
  if (digits(wa).length < 7 || !/^\+?[\d\s()-]+$/.test(wa)) return { error: "Please check your WhatsApp number. Start with your country code, like +44.", field: "whatsapp" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please check your email address.", field: "email" };
  if (f.get("agree") !== "on") return { error: "Please tick that you agree to the booking rules.", field: "agree" };
  const country = clean(f.get("country"), 60);
  if (method === "payhere" && !payHereConfig()) return { error: "Card payment opens soon. Please choose bank transfer for now.", field: "method" };
  if (method === "payhere" && country.length < 2) return { error: "Please write the country you live in (the card page needs it).", field: "country" };
  const wish = clean(f.get("wish"), 60) || null;
  const db = await getDb(), token = randomBytes(18).toString("base64url");
  let ref = "";
  await db.transaction(async (tx) => {
    const [g] = await tx.insert(t.guests).values({ name, email, whatsapp: wa, country: country || null }).returning({ id: t.guests.id });
    for (let i = 0; i < 5 && !ref; i++) {
      const r = newRef(Q.kind), [exists] = await tx.select({ id: t.bookings.id }).from(t.bookings).where(eq(t.bookings.ref, r));
      if (!exists) ref = r;
    }
    if (!ref) throw new Error("no free booking code");
    const [b] = await tx.insert(t.bookings).values({
      ref, accessToken: token, kind: Q.kind, guestId: g.id, tripSlug: Q.tripSlug, arrivalDate: date, plan: { query: Q.query, summary: Q.summary, title: Q.title },
      priceLines: Q.lines, totalUsd: Q.total, dueNowUsd: Q.dueNow, ownHotels: Q.own, driverGuideWish: wish, termsVersion: TERMS_VERSION, status: "pending_payment",
    }).returning({ id: t.bookings.id });
    await tx.insert(t.payments).values({ bookingId: b.id, method, amountUsd: Q.dueNow, status: "pending" });
    if (Q.ownStays.length) await tx.insert(t.bookingOwnHotels).values(Q.ownStays.map(([stop, nights]) => ({ bookingId: b.id, stopPlaceId: stop, nights })));
  });
  const base = await baseUrl();
  after(() => sendBookingEmail(ref, base)); // after the guest is on their way: a slow email never holds up the booking
  redirect(method === "payhere" ? `/pay/${ref}?t=${token}` : `/my-booking/${ref}?t=${token}&new=1`);
}

/** "Open my booking": the code plus the WhatsApp number or email used to book. The same answer for every miss, so codes can't be guessed one by one. */
export async function openBooking(_: FormState, f: FormData): Promise<FormState> {
  const ref = clean(f.get("ref"), 20).toUpperCase().replace(/\s/g, ""), who = clean(f.get("contact"), 200).toLowerCase();
  const miss = { error: "We couldn't find that booking. Check the code and the WhatsApp number or email you booked with." };
  if (!ref || !who) return miss;
  const db = await getDb(), [b] = await db.select().from(t.bookings).where(eq(t.bookings.ref, ref));
  if (!b?.accessToken) return miss;
  const [g] = await db.select().from(t.guests).where(eq(t.guests.id, b.guestId));
  const ok = g && ((g.email && g.email.toLowerCase() === who) || (digits(who).length >= 7 && g.whatsapp && digits(g.whatsapp).endsWith(digits(who).slice(-9))));
  if (!ok) return miss;
  redirect(`/my-booking/${ref}?t=${b.accessToken}`);
}

/** My booking → "Your hotels": the guest adds each hotel; we check the distance from the stop (own-hotels rule). */
export async function saveOwnHotels(_: FormState, f: FormData): Promise<FormState> {
  const ref = clean(f.get("ref"), 20), token = clean(f.get("t"), 60), got = await bookingFor(ref, token);
  if (!got) return { error: "Please open your booking again from its link." };
  const db = await getDb(), { settings } = await getCatalog();
  const places = await db.select().from(t.places);
  const coords: Record<string, LatLng> = Object.fromEntries(places.filter((p) => p.lat != null && p.lng != null).map((p) => [p.id, [p.lat!, p.lng!] as LatLng]));
  for (const row of got.own) {
    const hotel = clean(f.get(`hotel-${row.id}`), 120) || null, town = clean(f.get(`town-${row.id}`), 40) || null;
    const c = town && coords[town] ? checkOwnHotel(row.stopPlaceId, town, coords, settings) : null;
    await db.update(t.bookingOwnHotels).set({ hotelName: hotel, town, distanceKm: c?.km ?? null, extraUsd: c ? c.extraUsd : null, confirmed: false })
      .where(and(eq(t.bookingOwnHotels.id, row.id), eq(t.bookingOwnHotels.bookingId, got.b.id)));
  }
  redirect(`/my-booking/${ref}?t=${token}&saved=1`);
}
