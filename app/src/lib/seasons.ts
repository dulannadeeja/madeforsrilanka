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
