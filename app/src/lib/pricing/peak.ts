/**
 * Christmas–New Year (decisions.md 2026-12-11): hotel nights from 20 December to 5 January cost `hotel.peak_percent` more.
 * Only Book knows the arrival date, so only Book (and the bookings it saves) adds them; the trip page and Kotiya show a note.
 */
/** A night counts when its date (the evening you check in) is 20 Dec–31 Dec or 1 Jan–5 Jan. */
export const isPeakNight = (d: Date) => (d.getUTCMonth() === 11 && d.getUTCDate() >= 20) || (d.getUTCMonth() === 0 && d.getUTCDate() <= 5);

/** How many of the trip's hotel nights fall in Christmas–New Year, for an arrival date "YYYY-MM-DD". Bad dates count none. */
export function peakNights(arrival: string | null | undefined, nights: number) {
  if (!arrival || !/^\d{4}-\d{2}-\d{2}$/.test(arrival)) return 0;
  const start = Date.parse(`${arrival}T00:00:00Z`);
  if (Number.isNaN(start)) return 0;
  let n = 0;
  for (let i = 0; i < nights; i++) if (isPeakNight(new Date(start + i * 86_400_000))) n++;
  return n;
}

/** Months (0–11) whose arrivals may have Christmas–New Year nights: show the note then. */
export const PEAK_NOTE_MONTHS: readonly number[] = [11, 0];
