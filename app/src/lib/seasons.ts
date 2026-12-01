/** Month fit (Great / OK / Not ideal) from a trip's season type. Months are 0–11. */
export type SeasonType = { code: string; greatMonths: number[]; okMonths: number[]; okNote: string | null; badNote: string | null };
export type Fit = "great" | "ok" | "bad";
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
export const FIT_WORD: Record<Fit, string> = { great: "Great in", ok: "OK in", bad: "Not ideal in" };

export function fit(s: SeasonType | undefined, month: number): { fit: Fit; note: string } {
  if (!s) return { fit: "ok", note: "" };
  if (s.greatMonths.includes(month)) return { fit: "great", note: "" };
  if (s.okMonths.includes(month)) return { fit: "ok", note: s.okNote ?? "Some rain is possible" };
  return { fit: "bad", note: s.badNote ?? "Not the best month" };
}
