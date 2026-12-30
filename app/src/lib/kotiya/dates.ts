/**
 * The month (0–11) of trip day n (day 1 = the start date), counted in UTC so a time zone never moves a day.
 * With no start date every day falls in `month` (the guest's month, or null when not known). WP1-02 (A01): a trip that
 * crosses a month end judges each day by its own month.
 */
export function monthOfDay(
  start: string | null | undefined,
  month: number | null | undefined,
  n: number,
): number | null {
  if (start) {
    const d = new Date(`${start}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) {
      d.setUTCDate(d.getUTCDate() + n - 1);
      return d.getUTCMonth();
    }
  }
  return month ?? null;
}
