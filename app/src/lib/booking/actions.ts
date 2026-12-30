"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getCatalog } from "@/lib/data/catalog";
import { checkOwnHotel, formatMoney, type LatLng } from "@/lib/pricing";
import { bookQuote } from "./quote";
import { changedWhileBooking } from "./hold";
import { bookingFor } from "./read";
import { bookingOpen } from "./open";
import { clean, digits, nextPage, readGuest, saveBooking } from "./guest";
import { baseUrl, sendBookingEmail } from "@/lib/email/booking-mails";
import { sayErrors } from "@/i18n/say-server";

/** `price`: the price now, when it changed while the guest was booking (decisions.md 2026-12-05). */
export type FormState = { error?: string; field?: string; price?: { total: number; dueNow: number } } | null;

/** Book: price again on the server, check the form, save the guest, the booking and the payment due, then open My booking. */
export async function createBooking(_: FormState, f: FormData): Promise<FormState> {
  const say = await sayErrors();
  if (!bookingOpen()) return { error: say("bookingSoon") };
  // The arrival date picked here prices the Christmas–New Year hotel nights (decisions.md 2026-12-11).
  const q = new URLSearchParams(clean(f.get("q"), 2000)), date = clean(f.get("date"), 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) q.set("from", date);
  const code = clean(f.get("quote"), 40), Q = await bookQuote(q.toString() + (code ? `&quote=${encodeURIComponent(code)}` : ""));
  if (!Q) return { error: say("tripNotFound") };
  // The price changed since Book was opened (a saved price ended, or our prices changed): stop and show it; pressing Book again books at the new price.
  const seen = f.get("seen") == null ? null : Number(f.get("seen"));
  if (changedWhileBooking(seen, Q.total)) return { error: say("bookPriceChanged", { from: formatMoney(seen!), to: formatMoney(Q.total) }), price: { total: Q.total, dueNow: Q.dueNow } };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < Q.minDate) return { error: Q.kind === "trip" ? say("arrival14") : say("fromTomorrow"), field: "date" };
  const g = readGuest(f, say);
  if ("error" in g) return g;
  const { ref, token } = await saveBooking(g, { kind: Q.kind, tripSlug: Q.tripSlug, arrivalDate: date, plan: { query: Q.query, summary: Q.summary, title: Q.title, ...(Q.holdCode ? { quote: Q.holdCode } : {}) },
    lines: Q.lines, total: Q.total, dueNow: Q.dueNow, own: Q.own, ownStays: Q.ownStays, cost: Q.cost, costLines: Q.costLines, kotiyaPlan: Q.kotiyaPlan ?? null });
  const base = await baseUrl();
  after(() => sendBookingEmail(ref, base)); // after the guest is on their way: a slow email never holds up the booking
  redirect(nextPage(g, ref, token));
}

/** "Open my booking": the code plus the WhatsApp number or email used to book. The same answer for every miss, so codes can't be guessed one by one. */
export async function openBooking(_: FormState, f: FormData): Promise<FormState> {
  const ref = clean(f.get("ref"), 20).toUpperCase().replace(/\s/g, ""), who = clean(f.get("contact"), 200).toLowerCase();
  const miss = { error: (await sayErrors())("bookingMiss") };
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
  if (!got) return { error: (await sayErrors())("openAgain") };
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
