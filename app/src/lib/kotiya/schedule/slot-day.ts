// A finished day's things with real slots of its time line (WP1-04), for days not made by the scheduler: today's ready
// trips (adapters/ready-trip.ts) and days repair changed (repair/repair.ts). A thing is at the night's stop when it is
// listed there (its stop, or a side trip of at most sideTripMax); on a moving day the others are on the road and take
// no slot.
import { REPLACES_DRIVE } from "@/lib/trips/day-load";
import type { Knowledge, KThing } from "../knowledge/types";
import { SOFT } from "../rules/soft";
import type { ItineraryDay } from "../types";
import { loadData, roadOf, thingLoad, withTravel } from "./load";
import { arrivalHour, assignSlots, firstSlotOn, slotIndex, type TimeItem } from "./timeline";

/**
 * The thing is listed at the stop: its own stop, or a side trip from it of at most sideTripMax (the checker reads it
 * the same way).
 */
export function listedNear(t: KThing | undefined, stop: string): boolean {
  const side = SOFT.sideTripMax.value;
  return (
    !!t &&
    (t.stop === stop ||
      (t.driveStop === stop && (t.driveMinutes ?? Infinity) <= side) ||
      (t.drives[stop] ?? Infinity) <= side)
  );
}

/** The day's things for the time line, and the hour the guest is free at the night's stop. */
export function timeOfDay(day: ItineraryDay, k: Knowledge, data = loadData(k)): { items: TimeItem[]; arrive: number } {
  const move = !!day.from && day.from !== day.stop;
  const near = (id: string) => listedNear(k.things[id], day.stop);
  const items = day.items
    .filter((i) => i.kind !== "free")
    .map((i) => ({
      id: i.thing,
      minutes: thingLoad(i.thing, day.stop, data, move ? day.from! : undefined).total,
      slot: k.things[i.thing]?.slot ?? null,
      alt: k.things[i.thing]?.slotAlt ?? null,
      fixed: !!k.things[i.thing]?.slotFixed,
      dest: !move || (!REPLACES_DRIVE.has(i.thing) && near(i.thing)),
    }));
  return {
    items,
    arrive: arrivalHour(
      move,
      roadOf(day, k),
      items.filter((x) => !x.dest).reduce((a, x) => a + x.minutes, 0),
    ),
  };
}

/** True when the day's things fit its time line. */
export function fitsTimeline(day: ItineraryDay, k: Knowledge, data = loadData(k)): boolean {
  const t = timeOfDay(day, k, data);
  return assignSlots(t.items, t.arrive, firstSlotOn(day.n)) != null;
}

/**
 * The day with each thing in its slot of the time line, sorted by slot; its things unchanged when they do not fit. Its
 * drive and train minutes are written as counted (withTravel).
 */
export function slotDay(day: ItineraryDay, k: Knowledge, data = loadData(k)): ItineraryDay {
  const t = timeOfDay(day, k, data);
  const at = assignSlots(t.items, t.arrive, firstSlotOn(day.n));
  // the drive and train minutes follow the day's things (a dropped train gives the whole road back; WP1-08)
  if (!at) return withTravel(day, k);
  const items = day.items.map((i) => (i.kind === "free" ? i : { ...i, slot: at[i.thing] ?? i.slot }));
  return withTravel(
    {
      ...day,
      items: items.sort(
        (a, b) => slotIndex(a.slot) - slotIndex(b.slot) || (a.thing < b.thing ? -1 : a.thing > b.thing ? 1 : 0),
      ),
    },
    k,
  );
}
