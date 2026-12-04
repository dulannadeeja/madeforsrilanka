"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { and, count, eq, gt } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { sendMail } from "@/lib/email/send";
import { callbackEmail } from "@/lib/email/templates";
import { checkCallback } from "./check";
import { sayErrors } from "@/i18n/say-server";
import { sayEn } from "@/i18n/say";

export type CallbackState = { ok?: true; error?: string; field?: string } | null;
/** Limits, so the form can't be used to flood our crew. */
const LIMITS = { perPhonePerDay: 2, perPlacePerHour: 5 };

/** "Call me back": save the request, then email our crew (after the answer, so a slow email never holds up the guest). */
export async function askCallback(_: CallbackState, f: FormData): Promise<CallbackState> {
  if (String(f.get("website") ?? "")) return { ok: true }; // a hidden field only robots fill in
  const say = await sayErrors(), c = checkCallback(f, say);
  if ("error" in c) return c;
  const h = await headers(), ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const ipHash = ip ? createHash("sha256").update(`mfsl-callback:${ip}`).digest("hex").slice(0, 32) : null;
  const db = await getDb(), day = new Date(Date.now() - 864e5), hour = new Date(Date.now() - 36e5);
  const [byPhone] = await db.select({ n: count() }).from(t.callbackRequests).where(and(eq(t.callbackRequests.phone, c.phone), gt(t.callbackRequests.createdAt, day)));
  const [byPlace] = ipHash ? await db.select({ n: count() }).from(t.callbackRequests).where(and(eq(t.callbackRequests.ipHash, ipHash), gt(t.callbackRequests.createdAt, hour))) : [{ n: 0 }];
  if (byPhone.n >= LIMITS.perPhonePerDay || byPlace.n >= LIMITS.perPlacePerHour) return { error: say("callbackDone") };
  const [row] = await db.insert(t.callbackRequests).values({ name: c.name, phone: c.phone, bestTime: c.bestTime, ipHash }).returning({ id: t.callbackRequests.id });
  const to = process.env.EMAIL_REPLY_TO || "hello@madeforsrilanka.com";
  after(async () => {
    const r = await sendMail({ ...callbackEmail({ to, ...c, id: row.id }, sayEn("Mail")), key: `callback-${row.id}` });
    if (r.sent) await db.update(t.callbackRequests).set({ emailed: true }).where(eq(t.callbackRequests.id, row.id));
  });
  return { ok: true };
}
