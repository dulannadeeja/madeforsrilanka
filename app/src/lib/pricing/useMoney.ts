"use client";
import { useSyncExternalStore } from "react";
import { CURRENCIES, formatMoney, type Currency } from "./currency";

/**
 * The currency the visitor picked to see prices in (decisions.md 2026-11-30, 8: USD, EUR, GBP, AUD at sample rates).
 * A guide only: we quote and charge in USD, so Book, checkout, payment and My booking stay in USD.
 * Kept in this browser. The server and the first paint show USD, then the page switches.
 */
export const CURRENCY_KEY = "mfsl-currency";
const listeners = new Set<() => void>();
let memory: Currency = "USD";
const read = (): Currency => { try { const c = localStorage.getItem(CURRENCY_KEY); if (c && c in CURRENCIES) return c as Currency; } catch { /* private mode */ } return memory; };
const subscribe = (l: () => void) => { listeners.add(l); window.addEventListener("storage", l); return () => { listeners.delete(l); window.removeEventListener("storage", l); }; };

export function setCurrency(c: Currency) {
  memory = c;
  try { localStorage.setItem(CURRENCY_KEY, c); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}
export const useCurrency = () => useSyncExternalStore(subscribe, read, () => "USD" as Currency);
/** formatMoney in the visitor's currency. */
export function useMoney() {
  const c = useCurrency();
  return (usd: number) => formatMoney(usd, c);
}
