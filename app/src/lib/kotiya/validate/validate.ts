import { tick } from "../work";
import type { Itinerary } from "../types";
import type { Knowledge } from "../knowledge/types";
import { HARD, type Guest } from "./rules";

export type { Guest } from "./rules";
export type Violation = { rule: string; at: string };

/**
 * Run every hard rule over an itinerary. An empty list means it passes (S10-03: a score never overrides a failed rule).
 */
export function validate(it: Itinerary, k: Knowledge, g: Guest): Violation[] {
  tick("checks", it.totalNights);
  return HARD.flatMap((r) => r.check(it, k, g).map((at) => ({ rule: r.id, at })));
}
