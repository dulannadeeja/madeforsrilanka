import { and, eq } from "drizzle-orm";
import { after } from "next/server";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { baseUrl, sendReceipt } from "@/lib/email/booking-mails";
import { payHereAmount, payHereConfig, readNotify } from "@/lib/booking/payhere";

/**
 * PayHere's payment message (server to server). We trust only a correctly signed message for our merchant,
 * with the exact amount and currency of a payment we are waiting for. Sending it twice changes nothing.
 */
export async function POST(req: Request) {
  const c = payHereConfig();
  if (!c) return new Response("not set up", { status: 503 });
  const n = readNotify(c, new URLSearchParams(await req.text()));
  if (!n.ok) return new Response("bad signature", { status: 400 });
  const m = n.orderId.match(/^(MFSL-[A-Z0-9]+)-(\d+)$/);
  if (!m) return new Response("unknown order", { status: 400 });
  const db = await getDb();
  const [b] = await db.select().from(t.bookings).where(eq(t.bookings.ref, m[1]));
  const [p] = b ? await db.select().from(t.payments).where(and(eq(t.payments.id, Number(m[2])), eq(t.payments.bookingId, b.id))) : [];
  if (!b || !p || p.method !== "payhere") return new Response("unknown order", { status: 400 });
  if (n.currency !== "USD" || n.amount !== payHereAmount(p.amountUsd)) return new Response("amount does not match", { status: 400 });
  if (n.status === "paid" && p.status !== "paid") {
    await db.transaction(async (tx) => {
      await tx.update(t.payments).set({ status: "paid", providerRef: n.paymentId }).where(eq(t.payments.id, p.id));
      await tx.update(t.bookings).set({ status: p.amountUsd >= b.totalUsd ? "paid" : "deposit_paid" }).where(eq(t.bookings.id, b.id));
    });
    const base = await baseUrl();
    after(() => sendReceipt(b.ref, p.id, base)); // only on the first "paid" message, so one receipt
  } else if ((n.status === "failed" || n.status === "cancelled") && p.status === "pending") {
    // The guest can try again from My booking; the payment stays open.
    await db.update(t.payments).set({ providerRef: `${n.status}:${n.paymentId}` }).where(eq(t.payments.id, p.id));
  } else if (n.status === "chargeback") {
    await db.update(t.payments).set({ status: "refunded", providerRef: `chargeback:${n.paymentId}` }).where(eq(t.payments.id, p.id));
  }
  return new Response("ok");
}
