import "server-only";
import { P, renderEn, type Text } from "@/i18n/phrase";
import { sayEn } from "@/i18n/say";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import bank from "@/content/bank.json";
import { bookingEmail, receiptEmail } from "./templates";
import { sendMail } from "./send";

/** The address this request came to (the live site or a test site), for links in emails. */
export async function baseUrl() {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
}

async function load(ref: string) {
  const db = await getDb(), [b] = await db.select().from(t.bookings).where(eq(t.bookings.ref, ref));
  if (!b?.accessToken) return null;
  const [g] = await db.select().from(t.guests).where(eq(t.guests.id, b.guestId));
  const pays = await db.select().from(t.payments).where(eq(t.payments.bookingId, b.id));
  return g?.email ? { b, g, pays, email: g.email, token: b.accessToken } : null;
}

/** The "booking saved" email, with the code, the price, how to pay and the My booking link. Never stops the booking if it fails. */
export async function sendBookingEmail(ref: string, base: string) {
  const x = await load(ref);
  if (!x) return;
  const { b, g, pays } = x, pay = pays[0], plan = b.plan as { title?: Text; summary?: Text[] }, r = renderEn();
  await sendMail(bookingEmail({
    to: x.email, name: g.name, ref: b.ref, title: r(plan.title ?? P("Quote.yourBooking")), summary: (plan.summary ?? []).map(r), lines: (b.priceLines as { label: Text; sub: Text; amount: number }[]).map((l) => ({ label: r(l.label), sub: r(l.sub), amount: l.amount })),
    total: b.totalUsd, due: b.dueNowUsd, payInFull: b.dueNowUsd >= b.totalUsd, kind: b.kind, date: b.arrivalDate, method: pay?.method ?? "bank_transfer", ownHotels: b.ownHotels,
    myBooking: `${base}/my-booking/${b.ref}?t=${x.token}`, payLink: `${base}/pay/${b.ref}?t=${x.token}`, bank,
  }, sayEn("Mail")));
}

/** The receipt, once a card payment is confirmed. */
export async function sendReceipt(ref: string, paymentId: number, base: string) {
  const x = await load(ref), p = x?.pays.find((y) => y.id === paymentId);
  if (!x || !p || p.status !== "paid") return;
  const plan = x.b.plan as { title?: Text }, r = renderEn();
  await sendMail(receiptEmail({
    to: x.email, name: x.g.name, ref: x.b.ref, title: r(plan.title ?? P("Quote.yourBookingLower")), paid: p.amountUsd, total: x.b.totalUsd,
    providerRef: p.providerRef ?? String(p.id), myBooking: `${base}/my-booking/${x.b.ref}?t=${x.token}`,
  }, sayEn("Mail")));
}
