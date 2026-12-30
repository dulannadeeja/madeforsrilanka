// "Make it yours" on a Kotiya 2.0 trip (switchover S4c; Dulan 2026-12-30): the guest adds nights at a stay and adds the
// extras Kotiya suggested at its stops ("On your trip" price). Nothing else: a shorter trip or other stops go through
// the planner. Pure: the same link gives the same trip, on the page, at Book and in the email.
import type { Itinerary, ItineraryDay } from "@/lib/kotiya/types";

/** Up to 3 added nights per stay, as on a ready trip (DESIGN.md "Add a night"). */
export const MAX_ADDED = 3;
/** The flight home stays as it is: no nights at the airport. */
const NO_NIGHTS = new Set(["airport"]);

export type PlanChanges = { xn: Record<number, number>; adds: string[] };

/** The stays a guest may add nights to (index into `stays`). */
export const nightStays = (it: Itinerary) => it.stays.flatMap((s, i) => (NO_NIGHTS.has(s.stop) ? [] : [i]));

/** The extras a guest may add: Kotiya's suggestions at the trip's stops (`option.extras`), not already in the days. */
export function addable(it: Itinerary, extras: Record<string, string[]>): Map<string, string> {
  const planned = new Set(it.days.flatMap((d) => d.items.map((i) => i.thing))), out = new Map<string, string>();
  for (const s of it.stays) for (const id of extras[s.stop] ?? []) if (!planned.has(id) && !out.has(id)) out.set(id, s.stop);
  return out;
}

/**
 * Read `xn=<stay>:<n>,…` and `adds=<id>,…` from a link, keeping only what this trip allows (a bad part is dropped,
 * never an error), and write them back the same way every time (sorted), so a held price matches only the same plan.
 */
export function readChanges(q: URLSearchParams, it: Itinerary, extras: Record<string, string[]>): PlanChanges {
  const ok = new Set(nightStays(it)), xn: Record<number, number> = {};
  for (const part of (q.get("xn") ?? "").split(",")) {
    const m = /^(\d{1,2}):(\d)$/.exec(part);
    if (!m) continue;
    const i = Number(m[1]), n = Number(m[2]);
    if (ok.has(i) && n >= 1) xn[i] = Math.min(MAX_ADDED, n);
  }
  const can = addable(it, extras);
  const adds = [...new Set((q.get("adds") ?? "").split(",").filter((id) => can.has(id)))].sort();
  return { xn, adds };
}

export function changesQuery(c: PlanChanges): Record<string, string> {
  const xn = Object.entries(c.xn).sort(([a], [b]) => Number(a) - Number(b)).map(([i, n]) => `${i}:${n}`).join(",");
  return { ...(xn ? { xn } : {}), ...(c.adds.length ? { adds: c.adds.join(",") } : {}) };
}

/** Kotiya's day check for one changed trip: true when it breaks no rule the trip did not already break (plan-fit.ts). */
export type Fits = (it: Itinerary) => boolean;
/** Kotiya's time line for one day: each thing in its slot (slotDay), so an added extra weighs what it really takes. */
export type Slot = (day: ItineraryDay) => ItineraryDay;

/**
 * The trip with the changes, and the changes it really took. Each added night is a free day after its stay (later days
 * move on). Each added extra, in a fixed order, goes on the least busy day at its stop that Kotiya's checks accept, as
 * Kotiya's own repair adds one (repair.ts): never the flight home, never a day Kotiya kept free (a night the guest added
 * may take one), with its time slot from Kotiya's time line. An extra no day can take is left out (it is not offered
 * either); without Kotiya's checks (nothing published) no extra is taken.
 */
export function withChanges(it: Itinerary, c: PlanChanges, extras: Record<string, string[]>, fits?: Fits, slot?: Slot): { it: Itinerary; changes: PlanChanges } {
  const added = Object.values(c.xn).reduce((a, n) => a + n, 0);
  if (!added && !c.adds.length) return { it, changes: c };
  const days: Omit<ItineraryDay, "n">[] = [], guestDays = new Set<number>();
  let at = 0;
  it.stays.forEach((s, i) => {
    for (let k = 0; k < s.nights; k++) days.push(it.days[at++]);
    for (let k = 0; k < (c.xn[i] ?? 0); k++) {
      guestDays.add(days.length + 1);
      days.push({ stop: s.stop, from: s.stop, driveMin: 0, items: [{ thing: "free", slot: "any", minutes: 0, kind: "free" }] });
    }
  });
  while (at < it.days.length) days.push(it.days[at++]); // the flight home
  let cur: Itinerary = {
    ...it, totalNights: it.totalNights + added, stays: it.stays.map((s, i) => ({ ...s, nights: s.nights + (c.xn[i] ?? 0) })),
    days: days.map((d, k) => ({ ...d, n: k + 1 })),
  };
  const can = addable(it, extras), took: string[] = [];
  const load = (d: ItineraryDay) => d.driveMin + (d.trainMin ?? 0) + d.items.reduce((a, x) => a + x.minutes, 0);
  for (const id of c.adds) {
    if (!fits || !slot) break;
    const stop = can.get(id)!, last = cur.days.length;
    const here = cur.days
      .filter((d) => d.stop === stop && d.n < last && (guestDays.has(d.n) || !d.items.some((x) => x.kind === "free")))
      .sort((a, b) => load(a) - load(b) || a.n - b.n);
    for (const d of here) {
      const day = slot({ ...d, items: [...d.items.filter((x) => x.kind !== "free"), { thing: id, slot: "any", minutes: 0, kind: "extra" }] });
      const next = { ...cur, days: cur.days.map((x) => (x.n === d.n ? day : x)) };
      if (fits(next)) { cur = next; took.push(id); break; }
    }
  }
  return { it: cur, changes: { xn: c.xn, adds: took } };
}
