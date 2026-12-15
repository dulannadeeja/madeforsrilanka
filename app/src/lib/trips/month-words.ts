import { dayLength, type Day } from "./days";

/**
 * Day words by the guest's month and by the real nights (expert audit of 60 Kotiya plans; Dulan, 2026-12-14). Months are 0–11.
 * The month comes from Kotiya's link (`mon=`); without it the trip's own words show. The text itself lives in messages:
 * `w` is the message function of Trip.Days (trip page) or InTrip (Your trip), which both have these keys.
 */
/** South-west coast beach stops: the sea is often rough May–Oct (south-west monsoon). From the database (places.coast; stops.ts). */
export { SW_BEACH } from "./stops";
import { SW_BEACH } from "./stops";
import { SEASON_MONTHS } from "@/lib/calendar"; // the months of each rule (calendar.json)
export const ROUGH_MONTHS = SEASON_MONTHS["rough-sea-words"];
/** Hill hikes and river sports that heavy rain can stop in Oct–Nov: the guide swaps them for a drier plan. */
export const RAIN_THINGS = ["ella-rock", "horton-plains", "kitulgala-canyoning"];
export const RAIN_MONTHS = SEASON_MONTHS["hill-rain"];
/** Minneriya's big gathering is mostly Jul–Oct; in May–Jun the safari shows elephants at the old lake. */
export const GATHER_EARLY = SEASON_MONTHS["minneriya-early"];
/** The Kandy Perahera is in July or August; its dates change each year (second audit, Dulan 2026-12-14). */
export const PERAHERA_MONTHS = SEASON_MONTHS["perahera"];
export const PERAHERA = "esala-perahera";

type W = (key: string) => string;
type DayLike = Pick<Day, "title" | "dayLabel" | "included" | "swapped" | "treatOff"> & { to: string };
const inMonth = (mon: number | null | undefined, ms: readonly number[]) => typeof mon === "number" && ms.includes(mon);

const NUM = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen"];
/** "Five days by the calm sea" on a stay of 1 night → "One day by the calm sea" (Dulan, 2026-12-14: a cut may leave 1 night; the words follow). */
export function fixNights(title: string, n: number) {
  if (!(n >= 1 && n <= NUM.length)) return title;
  return title.replace(new RegExp(`\\b(${NUM.join("|")})((?:\\s+[A-Za-z]+){0,2})\\s+(day|night)s?\\b`, "i"), (m, num: string, mid: string, unit: string) => {
    if (NUM.findIndex((x) => x.toLowerCase() === num.toLowerCase()) + 1 === n) return m;
    const word = num[0] === num[0].toUpperCase() ? NUM[n - 1] : NUM[n - 1].toLowerCase();
    return `${word}${mid} ${unit}${n === 1 ? "" : "s"}`;
  });
}

/** The day's title as the guest has it. */
export function dayTitle(r: DayLike, mon: number | null | undefined, w: W) {
  if (r.treatOff) return w("seaWeek");
  if (r.swapped?.includes("yala")) return w("yalaSwapTitle");
  if (r.swapped?.includes("whales")) return w("whalesSwapTitle");
  if (inMonth(mon, GATHER_EARLY) && r.included.includes("minneriya") && /gather/i.test(r.title)) return w("minneriyaEarlyTitle");
  let t = r.title;
  if (inMonth(mon, ROUGH_MONTHS) && SW_BEACH.includes(r.to)) t = t.replace(/\bcalm\s+/i, "").replace(/^./, (c) => c.toUpperCase());
  // Perahera words only in its months: "Temple drums; the Perahera in August" reads "Temple drums" in September (Dulan, 2026-12-14).
  if (typeof mon === "number" && !inMonth(mon, PERAHERA_MONTHS)) t = t.replace(/[;,]\s*the Perahera in [A-Z][a-z]+/, "");
  return fixNights(t, dayLength(r.dayLabel) || 1);
}

/** Notes under the day: why a thing swapped, a rough sea, rain in the hills. Message keys. */
export function dayNotes(r: DayLike, mon: number | null | undefined): string[] {
  const L: string[] = [];
  if (r.swapped?.includes("yala")) L.push("yalaSwap");
  if (r.swapped?.includes("whales")) L.push("whalesSwap");
  if (inMonth(mon, ROUGH_MONTHS) && SW_BEACH.includes(r.to)) L.push("roughSea");
  if (inMonth(mon, RAIN_MONTHS) && r.included.some((id) => RAIN_THINGS.includes(id))) L.push("rainSwap");
  if (r.included.includes(PERAHERA)) L.push("perahera");
  return L;
}

/** A thing's name in the guest's month: Minneriya in May–Jun has no "hundred elephants". null keeps its own name. */
export const thingNameKey = (id: string, mon: number | null | undefined) => (id === "minneriya" && inMonth(mon, GATHER_EARLY) ? "minneriyaEarlyName" : null);
