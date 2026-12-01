"use client";
import { useSyncExternalStore } from "react";

/** A list of ids kept in this browser only (e.g. saved things to do). Works with private mode: then nothing is kept. */
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); window.addEventListener("storage", l); return () => { listeners.delete(l); window.removeEventListener("storage", l); }; };
const read = (key: string) => { try { return localStorage.getItem(key) ?? "[]"; } catch { return "[]"; } };
const parse = (r: string): string[] => { try { const v = JSON.parse(r); return Array.isArray(v) ? v : []; } catch { return []; } };

export function useSavedList(key: string) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => "[]");
  const list = parse(raw);
  const toggle = (id: string) => {
    const n = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* private mode */ }
    listeners.forEach((l) => l());
  };
  return { list, toggle, has: (id: string) => list.includes(id) };
}
