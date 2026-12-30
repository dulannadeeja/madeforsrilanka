"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { and, count, eq, gt } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { quote, saveQuote } from "@/lib/booking/quote";
import { getCatalog } from "@/lib/data/catalog";
import { get } from "@/lib/pricing";
import { baseUrl } from "./booking-mails";
import { planEmail } from "./templates";
import { sendMail } from "./send";
import { getRender, sayErrors, sayMail } from "@/i18n/say-server";

export type PlanState = { ok?: true; to?: string; error?: string } | null;
/** Limits, so the form can't be used to flood someone's inbox. */
const PLAN_LIMITS = { perEmailPerDay: 3, perPlacePerHour: 10 };

/**
 * "Send me this plan": prices the plan again on the server from its link, saves the request and emails it once.
 * No sign-up. The tick for a crew follow-up is off unless the guest ticks it.
 */
export async function sendPlan(_: PlanState, f: FormData): Promise<PlanState> {
  if (String(f.get("website") ?? "")) return { ok: true }; // a hidden field only robots fill in
  const say = await sayErrors();
  const email = String(f.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: say("planEmail") };
  const Q = await quote(String(f.get("q") ?? "").slice(0, 2000));
  if (!Q || Q.kind !== "trip" || (!Q.tripSlug && !Q.kotiyaPlan)) return { error: say("planNotFound") };
  const h = await headers(), ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const ipHash = ip ? createHash("sha256").update(`mfsl-plan:${ip}`).digest("hex").slice(0, 32) : null;
  const db = await getDb(), day = new Date(Date.now() - 864e5), hour = new Date(Date.now() - 36e5);
  const [byEmail] = await db.select({ n: count() }).from(t.planRequests).where(and(eq(t.planRequests.email, email), gt(t.planRequests.createdAt, day)));
  const [byPlace] = ipHash ? await db.select({ n: count() }).from(t.planRequests).where(and(eq(t.planRequests.ipHash, ipHash), gt(t.planRequests.createdAt, hour))) : [{ n: 0 }];
  if (byEmail.n >= PLAN_LIMITS.perEmailPerDay || byPlace.n >= PLAN_LIMITS.perPlacePerHour)
    return { error: say("planLimit") };
  const [row] = await db.insert(t.planRequests).values({ email, tripSlug: Q.tripSlug, query: Q.query, followUp: f.get("followUp") === "on", ipHash }).returning({ id: t.planRequests.id });
  // The price is held for `quote.hold_days` days (decisions.md 2026-12-05): the Book link names the saved quote.
  const { settings } = await getCatalog(), held = await saveQuote(Q, "plan_email", get(settings, "quote.hold_days"), row.id);
  const heldUntil = held.expiresAt.toLocaleDateString("en-GB", { timeZone: "Asia/Colombo", day: "numeric", month: "short", year: "numeric" });
  const [sample] = await db.select({ k: t.priceSettings.key }).from(t.priceSettings).where(eq(t.priceSettings.isSample, true)).limit(1);
  const base = await baseUrl();
  const r = await getRender(), sent = await sendMail(planEmail({ to: email, title: r(Q.title), summary: Q.summary.map(r), lines: Q.lines.map((l) => ({ label: r(l.label), sub: r(l.sub), amount: l.amount })), total: Q.total, planLink: base + Q.backHref, bookLink: `${base}/book?${Q.query}&quote=${held.code}`, heldUntil, sample: !!sample }, await sayMail()));
  if (!sent.sent) return { error: sent.reason === "not set up" ? say("planSoon") : say("planFailed") };
  await db.update(t.planRequests).set({ sent: true }).where(eq(t.planRequests.id, row.id));
  return { ok: true, to: email };
}
