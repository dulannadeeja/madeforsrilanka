"use client";
import { useCurrency } from "@/lib/pricing/useMoney";

/** On Book and checkout (decisions.md 2026-11-30, 8): we charge in USD, so these pages show USD even when the visitor picked another currency. */
export function ChargedInUsd() {
  const c = useCurrency();
  if (c === "USD") return null;
  return <p role="note" className="rounded-[14px] bg-tint p-3 text-small">Charged in US dollars. You picked {c} to see prices; that was a guide at sample rates. Your bank changes the money for you.</p>;
}
