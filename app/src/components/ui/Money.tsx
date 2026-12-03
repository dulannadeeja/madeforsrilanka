"use client";
import { useMoney } from "@/lib/pricing/useMoney";

/** A price in the visitor's currency, for pages built on the server. */
export function Money({ usd }: { usd: number }) {
  return <>{useMoney()(usd)}</>;
}
