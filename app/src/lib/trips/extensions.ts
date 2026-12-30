/**
 * Extensions after a ready trip (switchover plan §5, E1; decisions.md 2026-12-30, EQ1–EQ7). A ready trip is never
 * shorter and never loses a fixed part; a guest can add up to 2 extensions after it, a sea one last.
 */
import { dayLength, dayPlaces, isDeparture, type Day } from "./days";

/** wild = wildlife, hill = hill country, well = wellness (an Ayurveda stay), coast = Coastal Living, beach = beach nights. */
export type ExtKind = "wild" | "hill" | "well" | "coast" | "beach";
export const EXT_KINDS: ExtKind[] = ["wild", "hill", "well", "coast", "beach"];
/** The sea ones: at most one of them, and always last (EQ5). */
export const SEA_KINDS: ExtKind[] = ["coast", "beach"];
/** At most 2 extensions on one trip (EQ5). */
export const MAX_EXTENSIONS = 2;
/** The nights a guest can pick (EQ4). A stop's own nights rule can narrow them. */
export const EXT_NIGHTS: Record<ExtKind, { min: number; max: number }> = {
  wild: { min: 2, max: 3 },
  hill: { min: 2, max: 4 },
  well: { min: 3, max: 7 },
  coast: { min: 2, max: 14 },
  beach: { min: 1, max: 14 },
};

/** The extensions of a trip's own main kind (EQ1, EQ3): a beach trip gets no sea extension, and so on. */
const OWN_KIND: Record<string, ExtKind[]> = { wild: ["wild"], tea: ["hill"], ayur: ["well"], beach: ["coast", "beach"] };

/** The extensions a trip may offer, by its main feeling (`trips.main_feel`). */
export function extKinds(mainFeel: string | null): ExtKind[] {
  const own = OWN_KIND[mainFeel ?? ""] ?? [];
  return EXT_KINDS.filter((k) => !own.includes(k));
}

/** A fixed part of a ready trip: a stop in its order, with its own nights and the things it includes. */
export type FixedPart = { stop: string; nights: number; things: string[] };

/**
 * A ready trip's fixed parts: its stops in order, their own nights and their included things (E1). The trip's days in
 * the database are these parts; nothing a guest picks on the trip page may take one away.
 */
export function fixedParts(days: Day[]): FixedPart[] {
  const own = days.length && isDeparture(days[days.length - 1]) ? days.slice(0, -1) : days;
  const places = dayPlaces(own);
  const parts: FixedPart[] = [];
  own.forEach((d, i) => {
    const stop = places[i][1], last = parts[parts.length - 1];
    if (last && last.stop === stop) {
      last.nights += dayLength(d.dayLabel);
      last.things.push(...d.included);
    } else parts.push({ stop, nights: dayLength(d.dayLabel), things: [...d.included] });
  });
  return parts;
}

/**
 * Whether a trip as the guest has it keeps every fixed part: the same stops in the same order at the start, each with at
 * least its own nights. Things are not compared: the guest may take out an included activity (`drop`) or a hard climb.
 */
export function keepsFixed(fixed: FixedPart[], now: FixedPart[]): boolean {
  // Soft Landing's first night by the airport comes before Day 1 (Dulan 2026-12-15): the fixed parts start after it
  const at = now[0]?.stop === "airport" && fixed[0]?.stop !== "airport" ? now.slice(1) : now;
  return fixed.every((f, i) => at[i]?.stop === f.stop && at[i].nights >= f.nights);
}
