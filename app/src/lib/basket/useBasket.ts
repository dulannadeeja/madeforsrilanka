"use client";
import { useSyncExternalStore } from "react";
import { BASKET_KEY, EMPTY, parseBasket, type Basket, type BasketItem, type BasketTrip } from "./types";

/** The basket in this browser only (like saved hearts). In private mode nothing is kept after the page closes. */
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); window.addEventListener("storage", l); return () => { listeners.delete(l); window.removeEventListener("storage", l); }; };
const read = () => { try { return localStorage.getItem(BASKET_KEY) ?? ""; } catch { return ""; } };
let memory = "";
const raw = () => read() || memory;
const cache = new Map<string, Basket>();
const parse = (r: string): Basket => {
  if (!r) return EMPTY;
  let b = cache.get(r);
  if (!b) { try { b = parseBasket(JSON.parse(r)); } catch { b = EMPTY; } cache.clear(); cache.set(r, b); }
  return b;
};
const save = (b: Basket) => {
  const s = JSON.stringify(b);
  memory = s;
  try { localStorage.setItem(BASKET_KEY, s); } catch { /* private mode */ }
  listeners.forEach((l) => l());
};

export function useBasket() {
  const b = parse(useSyncExternalStore(subscribe, raw, () => ""));
  const cur = () => parse(raw());
  return {
    basket: b,
    has: (id: string) => b.items.some((i) => i.id === id),
    setTrip: (trip: BasketTrip | null) => save({ ...cur(), trip }),
    add: (item: BasketItem) => { const c = cur(); save({ ...c, items: [...c.items.filter((i) => i.id !== item.id), item] }); },
    update: (id: string, patch: Partial<BasketItem>) => { const c = cur(); save({ ...c, items: c.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }); },
    remove: (id: string) => { const c = cur(); save({ ...c, items: c.items.filter((i) => i.id !== id) }); },
    clear: () => save(EMPTY),
  };
}
