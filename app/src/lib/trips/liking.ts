/**
 * How much a guest likes a stay, and whether a stay still fits in fewer nights
 * (Kotiya, nights by what the guest likes; Dulan, 2026-12-11).
 * The first "what calls you" tile counts most (weights as WEIGHT in match.ts); a ticked thing counts most of all.
 */
import { FEEL_TAGS, type Feel } from "@/lib/planner";
import { DAY_LIMIT, DRIVE_LIMIT } from "./day-load";

/** A thing at a stay: `total`/`drive` are minutes from `thingLoad`; `included` false = an add-on. */
export type StayThing = { id: string; feelings: string[]; popularity: number; total: number; drive: number; slot: string | null; slotFixed: boolean; included: boolean };
/** A sleeping stop: `day` = the route day index where it starts; `road` = drive minutes on its first day. */
export type Stay = { day: number; place: string; nights: number; road: number; treatment: boolean; things: StayThing[] };
export type LikeAsk = { feel: Feel[]; sp?: string[]; ticks: string[]; drop?: string[] };

const WEIGHT = [1, 0.6, 0.4], TICKED = 3, POPULAR = 0.5;

/** One thing's value: 3 if ticked, else the weight of the first tile that matches it, plus a little for popularity. */
export function thingValue(x: StayThing, ask: LikeAsk) {
  let v = 0;
  if (ask.ticks.includes(x.id)) v = TICKED;
  else { const i = ask.feel.findIndex((f) => (FEEL_TAGS[f] ?? []).some((t) => x.feelings.includes(t))); if (i >= 0) v = WEIGHT[i] ?? 0; }
  return v + POPULAR * x.popularity / 100;
}

/** The things that count: included and not removed, or ticked. */
const counted = (s: Stay, ask: LikeAsk) => s.things.filter((x) => ask.ticks.includes(x.id) || (x.included && !ask.drop?.includes(x.id)));

/** A stay's liking: the sum over its counted things. */
export const stayLiking = (s: Stay, ask: LikeAsk) => counted(s, ask).reduce((t, x) => t + thingValue(x, ask), 0);

/** Does Kotiya know what this guest likes? (any tile or any tick) */
export const knowsLikes = (ask: LikeAsk) => ask.feel.length > 0 || ask.ticks.length > 0;

/** The longest day (and longest drive) after spreading the things over `nights` days, as `dayLoad` does: biggest first, each to the first day with room, else the least loaded; the road is on day 1. */
function spread(s: Stay, things: StayThing[], nights: number) {
  const days = Array.from({ length: nights }, (_, i) => ({ total: i ? 0 : s.road, drive: i ? 0 : s.road }));
  for (const a of [...things].sort((p, q) => q.total - p.total)) {
    const fit = days.find((x) => x.total + a.total <= DAY_LIMIT && x.drive + a.drive <= DRIVE_LIMIT) ?? days.reduce((m, x) => (x.total < m.total ? x : m), days[0]);
    fit.total += a.total; fit.drive += a.drive;
  }
  return { minutes: Math.max(...days.map((x) => x.total)), driving: Math.max(...days.map((x) => x.drive)), over: days.some((x) => x.total > DAY_LIMIT || x.drive > DRIVE_LIMIT) };
}

/**
 * Do the stay's counted things still fit in `nights`? No day over the limits, or (when it is already over
 * as planned) no worse than planned (Builder's call 3). Things fixed in one slot need a night each.
 */
export function fitsWith(s: Stay, nights: number, ask: LikeAsk) {
  if (nights < 1) return false;
  const things = counted(s, ask), slots = new Map<string, number>();
  for (const x of things) if (x.slotFixed && x.slot) slots.set(x.slot, (slots.get(x.slot) ?? 0) + 1);
  if ([...slots.values()].some((n) => n > nights)) return false;
  const now = spread(s, things, nights);
  if (!now.over) return true;
  const planned = spread(s, things, Math.max(s.nights, 1));
  return planned.over && now.minutes <= planned.minutes && now.driving <= planned.driving;
}
