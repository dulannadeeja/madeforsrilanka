// The work meter (audit C, the part of audit F needed for "Search longer", 2026-12-28): the planner (planner/budget.ts)
// counts the steps that cost time, so its work budget follows what the plan really costs, deterministically (counts,
// never the clock). planTrips starts a meter; scheduleDays and the checker count each call into it. A call outside
// planTrips counts nothing. Pure and synchronous: one plan runs at a time on a thread, so the meter in use is the
// plan's own.

/**
 * The counted steps of one plan: `schedules` the scheduler's tries (a thing tried on a day, a thing valued), `checks`
 * the nights of every checker run (validate).
 */
export type Meter = { schedules: number; checks: number };
let active: Meter | null = null;

/** Runs `f` with `m` as the meter in use (the one before it is put back after). */
export function metered<T>(m: Meter, f: () => T): T {
  const before = active;
  active = m;
  try {
    return f();
  } finally {
    active = before;
  }
}

/** Counts `n` steps into the meter in use, if any. */
export function tick(step: keyof Meter, n: number): void {
  if (active) active[step] += n;
}
