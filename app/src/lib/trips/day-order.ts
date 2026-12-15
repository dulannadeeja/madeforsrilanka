/**
 * The order of things in a day (step 3 of the drive-time plan, decisions.md 2026-12-06).
 * Each thing has a time slot (sunrise, morning, midday, afternoon, evening), maybe another slot that works, and maybe a fixed time.
 * Slots are about 3 hours each; short things can share one. Fixed times go first, then our planned things, then the guest's extras.
 * A stay of several nights spreads them over its days. On a travel day the slots before arrival are taken by the drive (we leave
 * at 8 am); a short sunrise thing can happen the next morning before the next drive. "Best time: morning" is a wish, not a rule:
 * a thing without a fixed time may move later in the day (never to sunrise or evening). Never two hard things on one day.
 * Our planned things are trusted; only an extra the guest added can clash. Rough slots only, never clock times. Samples.
 */
import { dayLength, leg, type LatLng } from "./days";
import { thingLoad, type LoadData } from "./day-load";

export const SLOTS = ["sunrise", "morning", "midday", "afternoon", "evening"] as const;
export type Slot = (typeof SLOTS)[number];
/** Each slot is about 3 hours, from 6, 9, 12, 15 and 18 o'clock; the evening 4 hours (no driving after 8 pm). */
const START = [6, 9, 12, 15, 18], CAP = [180, 180, 180, 180, 240], LEAVE = 8; // the evening is longer: 5 pm to 9 pm

export type OrderThing = { slot: string | null; slotAlt: string | null; slotFixed: boolean; effort: string | null; timeText: string | null; driveStop: string | null; driveMinutes: number | null };
export type OrderData = Omit<LoadData, "things"> & { things: Record<string, OrderThing | undefined> };
/** day = which night of the stay (0 = the first); next = the next morning, before the next drive. */
export type Placed = { id: string; day: number; slot: Slot; next?: boolean };
/** Why an extra does not fit: its slot is full (with which thing), a second hard thing, or the drive (it arrives too late). */
export type Clash = { id: string; why: "slot" | "hard" | "late"; other?: string };

const idx = (s: string | null | undefined) => { const i = SLOTS.indexOf((s ?? "morning") as Slot); return i < 0 ? 1 : i; };
const DRIVE = "\u0000drive";

/** Order one day (or a stay of several nights). `planned` are ours (trusted), `added` the guest's extras. */
export function orderDay(r: { dayLabel: string; from: string; to: string }, planned: string[], added: string[], d: OrderData, o: { nextMorning?: boolean } = {}) {
  const n = dayLength(r.dayLabel) || 1, all = [...planned, ...added];
  const road = r.from !== r.to && !all.includes("train") ? (leg(r.from, r.to, d.legs, d.coords as Record<string, LatLng | null>)?.minutes ?? 0) : 0;
  const arrive = LEAVE + road / 60;
  // used[day][slot] = minutes used, who[day][slot] = the things there; day n = the next morning (sunrise only, before the drive)
  const used = Array.from({ length: n + 1 }, (_, day) => SLOTS.map((_, i) => (day === n ? (i === 0 && o.nextMorning !== false ? 0 : CAP[i]) : 0)));
  const who = Array.from({ length: n + 1 }, () => SLOTS.map(() => [] as string[]));
  if (road) START.forEach((h, i) => { if (h < arrive) { used[0][i] = CAP[i]; who[0][i].push(DRIVE); } });
  const hardOn = Array.from({ length: n + 1 }, () => false), placed: Placed[] = [], clashes: Clash[] = [];
  const mins = (id: string) => Math.max(30, thingLoad(id, r.to, d as LoadData, r.from).total);
  const fits = (day: number, s: number, m: number) => {
    if (s === 4 && used[day][4] === 0 && m <= 300) return true; // one long evening outing, back by about 10 pm
    if (m <= CAP[s]) return used[day][s] + m <= CAP[s];
    const k = Math.ceil(m / 180);
    return s + k <= SLOTS.length && used[day].slice(s, s + k).every((x) => x === 0);
  };
  const put = (id: string, day: number, s: number, m: number) => {
    if (m <= CAP[s]) { used[day][s] += m; who[day][s].push(id); }
    else for (let j = s; j < Math.min(SLOTS.length, s + Math.ceil(m / 180)); j++) { used[day][j] = CAP[j]; who[day][j].push(id); }
    if (d.things[id]?.effort === "Hard") hardOn[day] = true;
    placed.push({ id, day: day === n ? n - 1 : day, slot: SLOTS[s], ...(day === n ? { next: true } : {}) });
  };
  const place = (id: string, ours: boolean) => {
    const x = d.things[id], m = mins(id), hard = x?.effort === "Hard", first = idx(x?.slot);
    const tries = [first, ...(x?.slotAlt ? [idx(x.slotAlt)] : [])];
    // A wish, not a rule: without a fixed time, a day thing may go later in the day
    if (!x?.slotFixed && first > 0 && first < 4) for (let s = first + 1; s < 4; s++) if (!tries.includes(s)) tries.push(s);
    for (let day = 0; day <= n; day++) {
      if (hard && hardOn[day] && !ours) continue;
      for (const s of tries) if (fits(day, s, m)) return put(id, day, s, m);
    }
    if (ours) { // our plan is trusted: the first slot with room on its first day, else its own slot
      const s = [1, 2, 3, 4, 0].find((j) => used[0][j] + Math.min(m, CAP[j]) <= CAP[j]) ?? first;
      return put(id, 0, s, Math.max(0, Math.min(m, CAP[s] - used[0][s])));
    }
    const day = n - 1, other = who[day][first].find((w) => w !== DRIVE);
    clashes.push(hard && hardOn.slice(0, n).every(Boolean) ? { id, why: "hard" } : !other && who[day][first].includes(DRIVE) ? { id, why: "late" } : { id, why: "slot", other });
  };
  const fixedFirst = (l: string[]) => [...l].sort((a, b) => Number(!!d.things[b]?.slotFixed) - Number(!!d.things[a]?.slotFixed));
  fixedFirst(planned).forEach((id) => place(id, true));
  fixedFirst(added).forEach((id) => place(id, false));
  placed.sort((a, b) => a.day - b.day || Number(!!a.next) - Number(!!b.next) || idx(a.slot) - idx(b.slot));
  return { placed, clashes };
}
