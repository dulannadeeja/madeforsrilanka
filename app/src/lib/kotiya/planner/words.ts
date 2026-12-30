// Names in a guest line. Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Knowledge } from "../knowledge/types";

/** Names in a guest line: "Ella", "Ella and Yala", "Ella, Kitulgala and Yala" (sorted). */
export const join = (n: string[]) => {
  n = [...n].sort();
  return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
};
/** The stops' names, joined. */
export const names = (ss: string[], k: Knowledge) => join(ss.map((s) => k.stops[s]?.name ?? s));
