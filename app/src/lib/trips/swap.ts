import type { Day } from "./days";
import SWAP_DATA from "./day-swaps.json";

/**
 * Yala closes for about 6 weeks each year, usually in September and October (local experts' review; Dulan, 2026-12-13): on a trip day
 * with a Yala safari in those months, Udawalawe (open all year) becomes the day's safari, with the line "Yala closes for about 6 weeks
 * each year; your guide checks the date". Only Kotiya knows the month: its link carries `swap=yala` (a hand-made link may swap in any month;
 * the price is then the same everywhere, so it is allowed), and the trip page, Book and
 * Your trip swap the same days (swapDays), so the price is the same everywhere. Months are 0–11.
 */
// The swaps live in data: day-swaps.json (Dulan, 2026-12-15). The Mirissa whale boats sail Nov–Apr (expert audit; Dulan, 2026-12-14):
// in Sep–Oct an included whale trip becomes an extra of that day.
export const DAY_SWAPS = Object.fromEntries(Object.entries(SWAP_DATA).filter(([k]) => k !== "_note")) as unknown as Record<string, { to: string | null; months: readonly number[] }>;

/** The included things of these days that swap in this month (no month: every swappable one, for reading a link).
 * Also when the trip already visits Udawalawe (Wings & Wild, Leopards & Whales): the Yala day becomes a second Udawalawe safari, and its
 * ticket counts twice (tripTickets; Dulan, 2026-12-14, replacing the "closed this month" note of 2026-12-13). */
export const swapIds = (days: readonly Pick<Day, "included">[], mon?: number | null) => {
  const inc = new Set(days.flatMap((d) => d.included));
  return [...inc].filter((id) => !!DAY_SWAPS[id] && (mon == null || DAY_SWAPS[id].months.includes(mon)));
};

/** Things a swap puts on a day that the trip also includes on another day: each is a second visit with its own ticket. */
export const secondVisits = (days: readonly Pick<Day, "included" | "swapped">[]) => {
  const to = [...new Set(days.flatMap((d) => (d.swapped ?? []).map((id) => DAY_SWAPS[id]?.to)).filter((x): x is string => !!x))];
  return to.flatMap((id) => Array<string>(Math.max(0, days.filter((x) => x.included.includes(id)).length - 1)).fill(id)); // one more ticket per extra visit
};

/** The days with each swapped thing replaced on its day (and the new one no longer an add-on there). */
export function swapDays<D extends Day>(days: readonly D[], ids: readonly string[] | undefined): D[] {
  if (!ids?.length) return [...days];
  const to = ids.map((id) => DAY_SWAPS[id].to).filter((x): x is string => !!x); // now included: no longer an add-on on any day (review 2026-12-13)
  return days.map((d) => {
    const addOns = d.addOns.filter((id) => !to.includes(id));
    if (!d.included.some((id) => ids.includes(id))) return addOns.length === d.addOns.length ? d : { ...d, addOns };
    const out = d.included.filter((id) => ids.includes(id)), moved = out.filter((id) => !DAY_SWAPS[id].to); // whales: an extra of the day
    const included = [...new Set(d.included.flatMap((id) => (!ids.includes(id) ? [id] : DAY_SWAPS[id].to ? [DAY_SWAPS[id].to!] : [])))];
    return { ...d, included, addOns: [...moved, ...addOns.filter((id) => !moved.includes(id))], swapped: [...(d.swapped ?? []), ...out] };
  });
}
