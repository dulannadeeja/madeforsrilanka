"use client";
import { useSyncExternalStore } from "react";
import type { Answers } from "./planner";

/** Kotiya's answers, kept in this browser only, so a guest can continue later ("Continue planning · 3 of 8"). */
export const KOTIYA_KEY = "mfsl-kotiya";
const subs = new Set<() => void>();
const subscribe = (l: () => void) => { subs.add(l); window.addEventListener("storage", l); return () => { subs.delete(l); window.removeEventListener("storage", l); }; };
const read = () => { try { return localStorage.getItem(KOTIYA_KEY) ?? "{}"; } catch { return "{}"; } };
export const parseAnswers = (raw: string): Answers => {
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Answers) : {};
  } catch { return {}; }
};
/** The answers saved in this browser now (also during the first render after a page load, when the hook still shows "{}"). */
export const readAnswers = (): Answers => parseAnswers(read());

export function useKotiya() {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const answers = parseAnswers(raw);
  const save = (a: Answers) => { try { localStorage.setItem(KOTIYA_KEY, JSON.stringify(a)); } catch { /* private mode: answers live only on this page */ } subs.forEach((l) => l()); };
  return { answers, save, raw };
}
