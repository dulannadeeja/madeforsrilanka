import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { reloadStops } from "./db";

/**
 * Pages refresh as soon as data changes (step 7.5, decisions.md 2026-12-04). Pages also rebuild once a day as a safety net (Dulan 2026-12-06: fewer database reads, to stay inside the free Neon plan).
 * `refreshSite()` rebuilds every page on its next visit: call it after changing prices, trips or things to do
 * (today: `npm run refresh`; later: the admin's "Publish"). Booking, payment and My booking pages always read fresh data.
 */
export async function refreshSite() {
  await reloadStops(); // the stops are read once per server; a change in the database needs them read again (Dulan, 2026-12-15)
  revalidatePath("/", "layout");
  return { refreshedAt: new Date().toISOString() };
}

/** The refresh address is on only when REFRESH_SECRET is set (Vercel); the caller sends it as "Authorization: Bearer <secret>". */
export function refreshAllowed(header: string | null, secret = process.env.REFRESH_SECRET) {
  if (!secret || secret.length < 24 || !header?.startsWith("Bearer ")) return false;
  const h = (s: string) => createHash("sha256").update(s).digest(); // same length, so the compare takes the same time
  return timingSafeEqual(h(header.slice(7)), h(secret));
}
