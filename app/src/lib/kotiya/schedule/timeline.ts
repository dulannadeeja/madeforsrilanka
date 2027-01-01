// The time line of one day (WP1-04, audit A02; R03.06, Q08.2). Each planned thing gets a real slot of the day, so two
// things never claim the same time and a thing at the night's stop never starts before the guest arrives. Rough slots
// only, never clock times. The numbers are today's site's (lib/trips/day-order.ts, decisions.md 2026-12-06): slots of
// about 3 hours from 6, 9, 12, 15 and 18 o'clock, the evening 4 hours, and the drive leaves at 8 am. Pure and
// deterministic: no clock, no random.

export const SLOTS = ["sunrise", "morning", "midday", "afternoon", "evening"] as const;
/** The hour each slot starts. */
export const SLOT_START = [6, 9, 12, 15, 18];
/** Minutes each slot holds; the evening is longer (to about 10 pm). */
export const SLOT_MINUTES = [180, 180, 180, 180, 240];
/** The hour the drive leaves on a day the guest moves. */
export const LEAVE = 8;
/**
 * On the landing day (day 1) the first thing starts from 12 noon (the midday slot): sunrise and morning things go on
 * another day (Dulan 2026-12-29, "Nothing before afternoon", refined the same day: "From 12 noon"). The first slot
 * index allowed on day 1.
 */
export const LANDING_FROM = 2;
/** The first slot a thing may take on day `n`. */
export const firstSlotOn = (n: number) => (n === 1 ? LANDING_FROM : 0);
/** One long evening outing may take the whole evening up to this many minutes. */
const EVENING_LONG = 300;
const EVENING = 4;

/**
 * One thing of a day. `dest`: done at the night's stop (after arriving, on a moving day); a thing on the road (at the
 * stop the day starts from, on the way, or the train itself) is part of the journey and takes no slot of its own.
 */
export type TimeItem = {
  id: string;
  minutes: number;
  slot: string | null;
  alt: string | null;
  fixed: boolean;
  dest: boolean;
};

export const slotIndex = (s: string | null | undefined): number => {
  const i = SLOTS.indexOf((s ?? "morning") as (typeof SLOTS)[number]);
  return i < 0 ? 1 : i;
};

/**
 * The hour the guest is free at the night's stop: 0 on a day without a move, else 8 am + the road and the things on the
 * road.
 */
export function arrivalHour(move: boolean, roadMinutes: number, onRoadMinutes: number): number {
  return move ? LEAVE + (roadMinutes + onRoadMinutes) / 60 : 0;
}

/** How many slots a thing of these minutes takes, starting at slot s (the evening holds one long outing). */
export function spanOf(s: number, minutes: number): number {
  if (s === EVENING && minutes <= EVENING_LONG) return 1;
  return minutes <= SLOT_MINUTES[s] ? 1 : Math.ceil(minutes / 180);
}

/**
 * The slots a thing may be written in: its own slot, then its other slot (slot_alt; a fixed time is one of the two); a
 * thing without a fixed time whose slot is morning, midday or afternoon may also go later in the day (never to sunrise
 * or evening): "best time: morning" is a wish, not a rule (day-order.ts).
 */
export function allowedSlots(slot: string | null, alt: string | null, fixed: boolean): number[] {
  const first = slotIndex(slot);
  const out = [first];
  if (alt != null && !out.includes(slotIndex(alt))) out.push(slotIndex(alt));
  if (!fixed && first > 0 && first < EVENING)
    for (let s = first + 1; s < EVENING; s++) if (!out.includes(s)) out.push(s);
  return out;
}

/**
 * A slot for each thing of the day (by id), or null when they do not fit. Fixed times first, each in its own slot or
 * its other slot, alone there, trying every combination (a day holds only a few, so the search is small: review finding
 * 1); then the others by their slot, each in the first allowed slot with room that starts at or after the arrival hour.
 * Things on the road take no room; a fixed-time one needs a slot that starts before the arrival hour. The first
 * combination that fits wins, so the result is deterministic. Fixed times on the road get slots of their own too, none
 * shared and none overlapping (audit E).
 */
export function assignSlots(items: TimeItem[], arrive: number, from = 0): Record<string, string> | null {
  const byId = (a: TimeItem, b: TimeItem) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const out: Record<string, string> = {};
  // on the road (before arriving): other things keep their slot as a label. A fixed time must start before the guest
  // arrives (a turtle watch at the start stop in the evening cannot be on the day the guest drives on), and two fixed
  // times on the road never share a slot or overlap: the journey does one thing at a time (audit E, 2026-12-28). Every
  // combination is tried, in order, so the first that fits wins and the result stays deterministic.
  // `from`: no slot before it (the landing day: nothing before the afternoon); a thing on the road whose wish is
  // earlier takes its first allowed slot from there, else the day does not take it
  // One dawn a day (WP3 finish check, F-02): sunrise is a moment, not 3 hours: a day holds at most one sunrise thing,
  // on the road or at the stop (two 60-minute dawn things far apart both fitted the slot's minutes). The fixed times on
  // the road choose first, so a fixed dawn trip keeps its dawn.
  const roadFixed = items.filter((i) => !i.dest && i.fixed).sort(byId);
  const road = SLOT_MINUTES.map(() => false);
  const onRoad = (i: number): Record<string, string> | null => {
    if (i === roadFixed.length) return {};
    const x = roadFixed[i];
    for (const s of allowedSlots(x.slot, x.alt, true)) {
      if (s < from || SLOT_START[s] >= arrive) continue;
      const span = Math.min(spanOf(s, x.minutes), SLOTS.length - s);
      if (road.slice(s, s + span).some(Boolean)) continue;
      for (let j = s; j < s + span; j++) road[j] = true;
      const got = onRoad(i + 1);
      for (let j = s; j < s + span; j++) road[j] = false;
      if (got) return { ...got, [x.id]: SLOTS[s] };
    }
    return null;
  };
  const fixedOnRoad = onRoad(0);
  if (!fixedOnRoad) return null;
  Object.assign(out, fixedOnRoad);
  let dawn = Object.values(fixedOnRoad).includes("sunrise");
  for (const x of items.filter((i) => !i.dest && !i.fixed)) {
    const s = [slotIndex(x.slot), ...allowedSlots(x.slot, x.alt, false)].find((j) => j >= from && !(j === 0 && dawn));
    if (s == null) return null;
    if (s === 0) dawn = true;
    out[x.id] = SLOTS[s];
  }
  const fixed = items
    .filter((i) => i.dest && i.fixed)
    .sort((a, b) => slotIndex(a.slot) - slotIndex(b.slot) || byId(a, b));
  const free = items
    .filter((i) => i.dest && !i.fixed)
    .sort((a, b) => slotIndex(a.slot) - slotIndex(b.slot) || byId(a, b));
  const used = SLOT_MINUTES.map(() => 0);
  const alone = SLOT_MINUTES.map(() => false);

  const room = (x: TimeItem, s: number) => {
    if (s < from || SLOT_START[s] < arrive) return false;
    if (s === 0 && (dawn || used[0] > 0)) return false; // one dawn a day
    const span = spanOf(s, x.minutes);
    if (s + span > SLOTS.length) return false;
    return span === 1
      ? !alone[s] &&
          (x.fixed ? used[s] === 0 : used[s] + x.minutes <= SLOT_MINUTES[s] || (s === EVENING && used[s] === 0))
      : used.slice(s, s + span).every((u) => u === 0);
  };
  const take = (x: TimeItem, s: number, sign: 1 | -1) => {
    const span = spanOf(s, x.minutes);
    for (let j = s; j < s + span; j++) {
      used[j] += sign * (span === 1 ? x.minutes : SLOT_MINUTES[j]);
      if (x.fixed) alone[j] = sign === 1;
    }
  };
  /** The things without a fixed time, greedily; their slots, or null. */
  const rest = (): Record<string, string> | null => {
    const got: Record<string, string> = {};
    const taken: [TimeItem, number][] = [];
    for (const x of free) {
      const s = allowedSlots(x.slot, x.alt, false).find((j) => room(x, j));
      if (s == null) {
        for (const [y, j] of taken) take(y, j, -1);
        return null;
      }
      take(x, s, 1);
      taken.push([x, s]);
      got[x.id] = SLOTS[s];
    }
    for (const [y, j] of taken) take(y, j, -1);
    return got;
  };
  const place = (i: number): Record<string, string> | null => {
    if (i === fixed.length) return rest();
    const x = fixed[i];
    for (const s of allowedSlots(x.slot, x.alt, true)) {
      if (!room(x, s)) continue;
      take(x, s, 1);
      const got = place(i + 1);
      take(x, s, -1);
      if (got) return { ...got, [x.id]: SLOTS[s] };
    }
    return null;
  };
  const got = place(0);
  return got ? { ...out, ...got } : null;
}
