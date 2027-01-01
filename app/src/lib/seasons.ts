/** Month fit (Great / OK / Not ideal) from a trip's season type. Months are 0–11. */
export type SeasonType = { code: string; greatMonths: number[]; okMonths: number[]; okNote: string | null; badNote: string | null };
export type Fit = "great" | "ok" | "bad";

/**
 * The fit for a month, with its note from the content. `note: null` means "use the usual words"
 * (Fit.okNote "Some rain is possible", Fit.badNote "Not the best month"); "" means no note.
 */
export function fit(s: SeasonType | undefined, month: number): { fit: Fit; note: string | null } {
  if (!s) return { fit: "ok", note: "" };
  if (s.greatMonths.includes(month)) return { fit: "great", note: "" };
  if (s.okMonths.includes(month)) return { fit: "ok", note: s.okNote };
  return { fit: "bad", note: s.badNote };
}

/**
 * The months a trip is sold for ("Best months"): its great months, else its OK months (a trip's months are calculated,
 * Dulan 2026-12-31, lib/trips/trip-season.ts); null = all year.
 */
export const tripMonths = (s: SeasonType | undefined | null): number[] | null =>
  !s || s.greatMonths.length >= 12 ? null : s.greatMonths.length ? [...s.greatMonths] : [...s.okMonths];

/** The months a trip is sold in: its great and OK months (not the poor ones); null = all year. For the "Only Jul–Oct" warnings and the Christmas note. */
export const tripSoldMonths = (s: SeasonType | undefined | null): number[] | null => {
  const m = s ? [...s.greatMonths, ...s.okMonths].sort((a, b) => a - b) : [];
  return !s || m.length >= 12 ? null : m;
};

/**
 * An extra that does not run in all of the trip's months (decisions.md 2026-12-06): its months, for an "Only Jul–Oct" warning,
 * so a guest never pays for something that cannot happen in their month. null when it runs in every month of the trip.
 */
export const offSeasonExtra = (thing: readonly number[] | null | undefined, trip: readonly number[] | null) =>
  thing?.length && trip?.length && trip.some((m) => !thing.includes(m)) ? [...thing] : null;

/** Months as short runs: [6,7,8,9] → "Jul–Oct", [11,0,1] → "Dec–Feb", [0,2] → "Jan, Mar". name(m) gives a month's short name. */
export function monthSpan(ms: readonly number[], name: (m: number) => string): string {
  const set = new Set(ms.map((m) => ((m % 12) + 12) % 12));
  if (set.size >= 12) return [...set].sort((a, b) => a - b).map(name).join(", ");
  const starts = [...set].filter((m) => !set.has((m + 11) % 12)).sort((a, b) => a - b);
  return starts.map((s) => { let e = s; while (set.has((e + 1) % 12)) e = (e + 1) % 12; return e === s ? name(s) : `${name(s)}–${name(e)}`; }).join(", ");
}
