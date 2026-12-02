"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { and, count, eq, gt } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { quote } from "@/lib/booking/quote";
import { baseUrl } from "./booking-mails";
import { planEmail } from "./templates";
import { sendMail } from "./send";

export type PlanState = { ok?: true; to?: string; error?: string } | null;
/** Limits, so the form can't be used to flood someone's inbox. */
const PLAN_LIMITS = { perEmailPerDay: 3, perPlacePerHour: 10 };

/**
 * "Send me this plan": prices the plan again on the server from its link, saves the request and emails it once.
 * No sign-up. The tick for a crew follow-up is off unless the guest ticks it.
 */
export async function sendPlan(_: PlanState, f: FormData): Promise<PlanState> {
  if (String(f.get("website") ?? "")) return { ok: true }; // a hidden field only robots fill in
  const email = String(f.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please check the email address." };
  const Q = await quote(String(f.get("q") ?? "").slice(0, 2000));
  if (!Q || Q.kind !== "trip" || !Q.tripSlug) return { error: "This plan could not be found. Please try again from the trip page." };
  const h = await headers(), ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const ipHash = ip ? createHash("sha256").update(`mfsl-plan:${ip}`).digest("hex").slice(0, 32) : null;
  const db = await getDb(), day = new Date(Date.now() - 864e5), hour = new Date(Date.now() - 36e5);
  const [byEmail] = await db.select({ n: count() }).from(t.planRequests).where(and(eq(t.planRequests.email, email), gt(t.planRequests.createdAt, day)));
  const [byPlace] = ipHash ? await db.select({ n: count() }).from(t.planRequests).where(and(eq(t.planRequests.ipHash, ipHash), gt(t.planRequests.createdAt, hour))) : [{ n: 0 }];
  if (byEmail.n >= PLAN_LIMITS.perEmailPerDay || byPlace.n >= PLAN_LIMITS.perPlacePerHour)
    return { error: "We already sent a few plans to this address today. Please use Copy link, or talk to us on WhatsApp." };
  const [row] = await db.insert(t.planRequests).values({ email, tripSlug: Q.tripSlug, query: Q.query, followUp: f.get("followUp") === "on", ipHash }).returning({ id: t.planRequests.id });
  const [sample] = await db.select({ k: t.priceSettings.key }).from(t.priceSettings).where(eq(t.priceSettings.isSample, true)).limit(1);
  const base = await baseUrl();
  const r = await sendMail(planEmail({ to: email, title: Q.title, summary: Q.summary, lines: Q.lines, total: Q.total, planLink: base + Q.backHref, bookLink: `${base}/book?${Q.query}`, sample: !!sample }));
  if (!r.sent) return { error: r.reason === "not set up" ? "Sending by email starts soon. For now, please use Copy link." : "The email could not be sent just now. Please try again, or use Copy link." };
  await db.update(t.planRequests).set({ sent: true }).where(eq(t.planRequests.id, row.id));
  return { ok: true, to: email };
}
