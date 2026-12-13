import type { Day } from "./days";

/**
 * Yala closes for about 6 weeks each year, usually in September and October (local experts' review; Dulan, 2026-12-13): on a trip day
 * with a Yala safari in those months, Udawalawe (open all year) becomes the day's safari, with the line "Yala closes for about 6 weeks
 * each year; your guide checks the date". Only Kotiya knows the month: its link carries `swap=yala` (a hand-made link may swap in any month;
 * the price is then the same everywhere, so it is allowed), and the trip page, Book and
 * Your trip swap the same days (swapDays), so the price is the same everywhere. Months are 0–11.
 */
export const DAY_SWAPS: Record<string, { to: string; months: readonly number[] }> = { yala: { to: "udawalawe", months: [8, 9] } };

/** The included things of these days that swap in this month (no month: every swappable one, for reading a link).
 * Not when the trip already includes the new thing (Wings & Wild, Leopards & Whales visit Udawalawe already): a second visit would be priced
 * once (tickets count each thing once), so those trips keep the "closed this month" note (builder, to confirm with Dulan). */
export const swapIds = (days: readonly Pick<Day, "included">[], mon?: number | null) => {
  const inc = new Set(days.flatMap((d) => d.included));
  return [...inc].filter((id) => !!DAY_SWAPS[id] && !inc.has(DAY_SWAPS[id].to) && (mon == null || DAY_SWAPS[id].months.includes(mon)));
};

/** The days with each swapped thing replaced on its day (and the new one no longer an add-on there). */
export function swapDays<D extends Day>(days: readonly D[], ids: readonly string[] | undefined): D[] {
  if (!ids?.length) return [...days];
  const to = ids.map((id) => DAY_SWAPS[id].to); // now included: no longer an add-on on any day (review 2026-12-13)
  return days.map((d) => {
    const addOns = d.addOns.filter((id) => !to.includes(id));
    if (!d.included.some((id) => ids.includes(id))) return addOns.length === d.addOns.length ? d : { ...d, addOns };
    const included = [...new Set(d.included.map((id) => (ids.includes(id) ? DAY_SWAPS[id].to : id)))];
    return { ...d, included, addOns, swapped: [...(d.swapped ?? []), ...d.included.filter((id) => ids.includes(id))] };
  });
}
