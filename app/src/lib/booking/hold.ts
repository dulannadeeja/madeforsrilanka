/**
 * Quotes hold their price (decisions.md 2026-12-05, step 7.6).
 * A sent plan keeps its saved price until it expires, even if today's price is higher or lower; only the exact same plan is held.
 * After it expires, today's price is used and the guest is told when it differs.
 */
import type { QuoteLine } from "./quote";

/** The part of a quote the hold changes. */
type Priced = { query: string; lines: QuoteLine[]; total: number; dueNow: number };
export type Held = Priced & { code: string; expiresAt: Date };
export type HoldNotice = { kind: "held"; until: Date } | { kind: "changed"; from: number; to: number };

/** Today's quote with a saved one applied: the saved price while it holds, else today's with a "changed" notice when the price differs. */
export function applyHold<Q extends Priced>(fresh: Q, held: Held | null, now = new Date()): { quote: Q; notice: HoldNotice | null; code: string | null } {
  if (!held || held.query !== fresh.query) return { quote: fresh, notice: null, code: null }; // no saved price, or a different plan
  if (now < held.expiresAt)
    return { quote: { ...fresh, lines: held.lines, total: held.total, dueNow: held.dueNow }, notice: { kind: "held", until: held.expiresAt }, code: held.code };
  return { quote: fresh, notice: held.total !== fresh.total ? { kind: "changed", from: held.total, to: fresh.total } : null, code: null };
}

/** When a saved price ends: `days` after it was made. */
export const holdUntil = (made: Date, days: number) => new Date(made.getTime() + days * 86_400_000);

/** The price changed between opening Book and pressing Book: the guest saw `seen`, the price is now `total`. */
export const changedWhileBooking = (seen: number | null, total: number) => seen != null && Number.isFinite(seen) && seen !== total;
