// Speed checks for tests (Phase A, 2026-12-29): the hard checks count the planner's own work units (plan.ts WORK: what the plan
// costs, never the clock), so they give the same answer on a busy machine. Seconds are only printed, or checked when
// KOTIYA_TIMING=1 (a quiet machine: the guest limits, standard 2 s and complex 5 s, S12-16; Dulan "Up to 5 seconds").
// Known limit (AI review 2026-12-29): work units count steps, not their cost, so code that makes each step slower (no extra steps)
// passes these checks. Seconds are checked by the manual GitHub job "kotiya timing" (.github/workflows/kotiya-timing.yml).
import { expect } from "vitest";
import { planMs, type PlanResult } from "../plan";
import { SOFT } from "../rules/soft";

/** Seconds are checked only with KOTIYA_TIMING=1. */
export const TIMING = process.env.KOTIYA_TIMING === "1";
/** The meter stops at the first step past a limit, so the last step may pass it: by 2 units at most on the gates (4,002 of 4,000). */
const STEP = 50;
/** A standard plan: within the work budget (about 2 s). */
export const STANDARD_WORK = () => SOFT.workBudget.value + STEP;
/** Any plan: within the longer search's cap (about 4 s; Dulan 2026-12-28, "Search longer", "Up to 5 seconds"). */
export const CAP_WORK = () => SOFT.workBudget.value * SOFT.workLonger.value + STEP;

/**
 * The plan stays within its work limit: a standard request within the budget, a complex one within the cap. With KOTIYA_TIMING=1
 * the clock is checked too (2 s / 5 s).
 */
export function expectFast(res: PlanResult, kind: "standard" | "complex", why = "") {
  expect(res.trace.work, `${kind} work ${res.trace.work} units ${why}`).toBeLessThanOrEqual(kind === "standard" ? STANDARD_WORK() : CAP_WORK());
  if (TIMING) expect(planMs(res), `${kind} ${Math.round(planMs(res) ?? NaN)} ms ${why}`).toBeLessThan(kind === "standard" ? 2000 : 5000);
}

/**
 * The work of fixed answers stays in a pinned band: a change that makes the planner do much more (or much less) work shows up
 * here. Pin [low, high] at the measured value -/+ about 15%.
 */
export function expectWorkBand(res: PlanResult, low: number, high: number, why = "") {
  expect(res.trace.work, `work ${res.trace.work} units, pinned ${low}-${high} ${why}`).toBeGreaterThanOrEqual(low);
  expect(res.trace.work, `work ${res.trace.work} units, pinned ${low}-${high} ${why}`).toBeLessThanOrEqual(high);
}
