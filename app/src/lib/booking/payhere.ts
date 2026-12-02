import "server-only";
import { createHash } from "node:crypto";

/**
 * PayHere (Sri Lankan card gateway). Test mode (sandbox) until the company is registered (Dulan, 2026-12-01).
 * The keys live only in Vercel settings: PAYHERE_MERCHANT_ID, PAYHERE_MERCHANT_SECRET, and PAYHERE_MODE=live when going live.
 * Formulas (PayHere Checkout API and Authorize API pages):
 *   hash   = UPPER(md5(merchant_id + order_id + amount + currency + UPPER(md5(merchant_secret))))   amount with 2 decimals, no commas
 *   md5sig = UPPER(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + UPPER(md5(merchant_secret))))
 */
const md5 = (s: string) => createHash("md5").update(s).digest("hex").toUpperCase();

export type PayHereConfig = { merchantId: string; secret: string; live: boolean; checkoutUrl: string };
export function payHereConfig(env: Record<string, string | undefined> = process.env): PayHereConfig | null {
  const merchantId = env.PAYHERE_MERCHANT_ID?.trim(), secret = env.PAYHERE_MERCHANT_SECRET?.trim();
  if (!merchantId || !secret) return null;
  const live = env.PAYHERE_MODE === "live";
  return { merchantId, secret, live, checkoutUrl: live ? "https://www.payhere.lk/pay/checkout" : "https://sandbox.payhere.lk/pay/checkout" };
}

export const payHereAmount = (usd: number) => usd.toFixed(2);

export function checkoutHash(c: PayHereConfig, orderId: string, amount: string, currency: string) {
  return md5(c.merchantId + orderId + amount + currency + md5(c.secret));
}

/** PayHere status codes: 2 success, 0 pending, -1 cancelled, -2 failed, -3 chargeback. */
export type NotifyResult = { ok: false } | { ok: true; orderId: string; paymentId: string; amount: string; currency: string; status: "paid" | "pending" | "cancelled" | "failed" | "chargeback" };
export function readNotify(c: PayHereConfig, p: URLSearchParams): NotifyResult {
  const f = (k: string) => p.get(k) ?? "";
  const merchantId = f("merchant_id"), orderId = f("order_id"), amount = f("payhere_amount"), currency = f("payhere_currency"), code = f("status_code"), sig = f("md5sig").toUpperCase();
  if (!merchantId || merchantId !== c.merchantId || !orderId || !sig) return { ok: false };
  const want = md5(merchantId + orderId + amount + currency + code + md5(c.secret));
  if (want !== sig) return { ok: false };
  const status = ({ "2": "paid", "0": "pending", "-1": "cancelled", "-2": "failed", "-3": "chargeback" } as const)[code as "2"];
  if (!status) return { ok: false };
  return { ok: true, orderId, paymentId: f("payment_id"), amount, currency, status };
}
