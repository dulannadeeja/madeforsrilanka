"use client";
import { useSyncExternalStore } from "react";
import { toFeel, type Answers, type Feel } from "./planner";

/** Kotiya's answers, kept in this browser only, so a guest can continue later ("Continue planning · 3 of 8"). */
export const KOTIYA_KEY = "mfsl-kotiya";
const subs = new Set<() => void>();
const subscribe = (l: () => void) => { subs.add(l); window.addEventListener("storage", l); return () => { subs.delete(l); window.removeEventListener("storage", l); }; };
const read = () => { try { return localStorage.getItem(KOTIYA_KEY) ?? "{}"; } catch { return "{}"; } };
export const parseAnswers = (raw: string): Answers => {
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object") return {};
    // Answers saved before 2026-12-04 use the old feelings (calm, rom, soc): move them to the new tiles.
    if (Array.isArray(v.feel)) v.feel = [...new Set((v.feel as string[]).map(toFeel).filter((f): f is Feel => !!f))];
    // Answers saved before 2026-12-06 have the walking question only: it becomes "How do you like to travel?".
    if (v.pace === undefined && (v.mob === 0 || v.mob === 1)) v.pace = v.mob === 1 ? ["easy"] : [];
    // Plans finished before "Anything special?" (2026-12-06) had no wishes: keep showing their result.
    if (v.sp === undefined && (v.do !== undefined || v.level !== undefined)) v.sp = [];
    return v;
  } catch { return {}; }
};

export function useKotiya() {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const answers = parseAnswers(raw);
  const save = (a: Answers) => { try { localStorage.setItem(KOTIYA_KEY, JSON.stringify(a)); } catch { /* private mode: answers live only on this page */ } subs.forEach((l) => l()); };
  return { answers, save, raw };
}
