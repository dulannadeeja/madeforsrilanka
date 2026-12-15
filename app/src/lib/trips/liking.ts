/**
 * How much a guest likes a stay, and whether a stay still fits in fewer nights
 * (Kotiya, nights by what the guest likes; Dulan, 2026-12-11).
 * The first "what calls you" tile counts most (weights as RULES.tileWeights in match.ts); a ticked thing counts most of all.
 */
import { FEEL_TAGS, type Feel } from "./tiles";
import { RULES } from "@/lib/kotiya-rules";
import { REPLACES_DRIVE, spreadLoad, thingLoad, type LoadData } from "./day-load";
import { BEACH, beachPlan, beachRoom, dayLength, dayPlaces, isDeparture, isTreatment, leg, type Day } from "./days";

/** A thing at a stay: `total`/`drive` are minutes from `thingLoad`; `included` false = an add-on. */
export type StayThing = { id: string; feelings: string[]; popularity: number; total: number; drive: number; slot: string | null; slotFixed: boolean; included: boolean };
/** A sleeping stop: `day` = the route day index where it starts; `road` = drive minutes on its first day. */
export type Stay = { day: number; place: string; nights: number; road: number; treatment: boolean; things: StayThing[] };
export type LikeAsk = { feel: Feel[]; sp?: string[]; ticks: string[]; drop?: string[] };

/** What Kotiya knows of a thing besides its time: its feelings, popularity (0-100) and time slot. */
export type StayThingInfo = { feelings: string[]; popularity: number; slot: string | null; slotFixed: boolean };

/**
 * One Stay per sleeping day of a route (not the drive to the airport), built on the server for Kotiya (Dulan, 2026-12-11):
 * `day` = its index in `days`, `road` = the drive on its first day (none when it stays put or the day has the train),
 * `things` = included then add-ons, each with its minutes from `thingLoad`.
 */
export function buildStays(days: Day[], things: Record<string, StayThingInfo | undefined>, ld: LoadData): Stay[] {
  const P = dayPlaces(days), stays: Stay[] = [];
  days.forEach((d, day) => {
    if (isDeparture(d)) return;
    const [from, place] = P[day], train = d.included.some((id) => REPLACES_DRIVE.has(id));
    // a thing at the start or on the way counts only its detour, as the trip page counts it (dayLoad)
    const mk = (id: string, included: boolean): StayThing => {
      const x = things[id], l = thingLoad(id, place, ld, from);
      return { id, feelings: x?.feelings ?? [], popularity: x?.popularity ?? 0, total: l.total, drive: l.drive, slot: x?.slot ?? null, slotFixed: x?.slotFixed ?? false, included };
    };
    stays.push({ day, place, nights: dayLength(d.dayLabel), road: from !== place && !train ? (leg(from, place, ld.legs, ld.coords)?.minutes ?? 0) : 0, treatment: isTreatment(d),
      things: [...d.included.map((id) => mk(id, true)), ...d.addOns.map((id) => mk(id, false))] });
  });
  return stays;
}

/** A stay as sent to the browser: its things without `feelings` and `popularity`, which Kotiya's `things` already has (smaller page). */
export type SlimStay = Omit<Stay, "things"> & { things: Omit<StayThing, "feelings" | "popularity">[] };
export const slimStays = (stays: Stay[]): SlimStay[] => stays.map((s) => ({
  ...s, things: s.things.map((x) => ({ id: x.id, total: x.total, drive: x.drive, slot: x.slot, slotFixed: x.slotFixed, included: x.included })),
}));
/** The stays back with each thing's feelings and popularity, looked up in `things` (the same values buildStays used). */
export const fullStays = (stays: SlimStay[], things: Record<string, { feelings: string[]; popularity: number } | undefined>): Stay[] =>
  stays.map((s) => ({ ...s, things: s.things.map((x) => ({ ...x, feelings: things[x.id]?.feelings ?? [], popularity: things[x.id]?.popularity ?? 0 })) }));


/** One thing's value: 3 if ticked, else the weight of the first tile that matches it, plus a little for popularity. */
export function thingValue(x: StayThing, ask: LikeAsk) {
  let v = 0;
  if (ask.ticks.includes(x.id)) v = RULES.tickedThing.value;
  else { const i = ask.feel.findIndex((f) => (FEEL_TAGS[f] ?? []).some((t) => x.feelings.includes(t))); if (i >= 0) v = RULES.tileWeights.value[i] ?? 0; }
  return v + RULES.popularLiked.value * x.popularity / 100;
}

/** A thing's value without the popularity bonus: does the guest like it at all? */
const liked = (x: StayThing, ask: LikeAsk) => thingValue(x, ask) - RULES.popularLiked.value * x.popularity / 100;

/** The things that count: included and not removed, or ticked. */
const counted = (s: Stay, ask: LikeAsk) => s.things.filter((x) => ask.ticks.includes(x.id) || (x.included && !ask.drop?.includes(x.id)));

/** A stay's liking: the sum over its counted things that the guest likes (a thing's popularity adds only when they like it, so popularity alone never decides; Dulan, 2026-12-11). */
export const stayLiking = (s: Stay, ask: LikeAsk) => counted(s, ask).reduce((t, x) => t + (liked(x, ask) > 0 ? thingValue(x, ask) : 0), 0);

/** Does Kotiya know what this guest likes? (any tile or any tick) */
export const knowsLikes = (ask: LikeAsk) => ask.feel.length > 0 || ask.ticks.length > 0;

/** The longest day (and longest drive) after spreading the things over `nights` days: the trip page's own rule (spreadLoad). */
const spread = (s: Stay, things: StayThing[], nights: number) => spreadLoad(s.road, things, nights);

/**
 * Do the stay's counted things still fit in `nights`? No day over the limits, or (when it is already over
 * as planned) no worse than planned (Dulan, 2026-12-12). Things fixed in one slot need a night each.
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

/** The beach tail's liking: the Beaches tile's weight (1, 0.6, 0.4), or 1 for Surf; else 0 (Dulan, 2026-12-11). */
export function beachTailLike(ask: LikeAsk) {
  const i = ask.feel.indexOf("beach" as Feel);
  return Math.max(i >= 0 ? RULES.tileWeights.value[i] ?? 0 : 0, ask.sp?.includes("surf") ? RULES.surfTail.value : 0);
}

export type Longer = { xn: Record<string, number>; nd: number; sug: Record<string, string[]> };

/** Beaches is the guest's first tile (Dulan, 2026-12-12). Surf is an "Anything special?" chip, not a tile, so it does not count here. */
export const seaFirst = (ask: LikeAsk) => ask.feel[0] === "beach";
/** Does the plan give at least one night by the sea: beach nights (nd) or a night at a beach stop of the trip? */
export const hasSeaNight = (l: Longer) => l.nd > 0 || Object.entries(l.xn).some(([p, n]) => n > 0 && BEACH.includes(p));

/**
 * Where extra nights go (Kotiya; Dulan, 2026-12-11): each night to the stay (or the beach tail) with the biggest gain =
 * its liking + its best add-on not yet ticked or suggested; at most RULES.addedPerStop per place; popularity alone never
 * makes a stay a candidate. Nothing liked (or nothing left) = the beach, as today (but never 1 night at a new beach: noLoneNewBeach). The chosen add-on is that night's suggestion.
 * Beaches as the first tile and nights added: at least 1 of them by the sea (Dulan, 2026-12-12). When liking alone gives none,
 * the first night goes to the trip's best beach stop that is not full (RULES.beachStay), else to the beach tail; the rest by liking.
 * When the only night by the sea would be 1 night at a new beach (Dulan, 2026-12-12): with 2+ extra nights, 2 of them go to the beach
 * after the trip (2 nights at that new beach), the rest by liking; with 1 extra night, no forced night: it goes by liking.
 * A new beach (one the trip has not slept at) never gets just 1 night (Dulan, 2026-12-12): `noLoneNewBeach` moves that night.
 */
export function planLonger(stays: Stay[], extra: number, ask: LikeAsk, o: { east?: boolean; beachLike?: number } = {}): Longer {
  extra = Math.max(0, extra); // never fewer nights: shorter is planShorter's job
  const fit = (l: Longer) => NIGHT_STEPS.reduce((x, st) => st.run(stays, x, ask, o.east), l); // the checks after placing, in order
  if (!knowsLikes(ask)) return fit({ xn: {}, nd: extra, sug: {} });
  const l = fit(byLiking(stays, extra, ask, o, false));
  if (!extra || !seaFirst(ask) || hasSeaNight(l)) return l;
  const sea = seaFull(stays, byLiking(stays, extra, ask, o, true), ask, o.east);
  if (!oneNightNewBeach(stays, sea, o.east)) return sea;
  const two = RULES.newBeachNights.value;
  return extra >= two ? fit(byLiking(stays, extra, ask, o, false, two)) : l;
}

/**
 * At most RULES.beachStay nights in each beach: the beach nights the beaches cannot take go to the other stops with room,
 * the best-liked first (spread, as byLiking), else the last stop on the route with room; when no stop has room either, they stay
 * (planHeld then stops the trip short, and a longer trip is offered).
 */
/**
 * A beach night after the trip at a beach the trip already slept at, but not at its last stop (Trincomalee after Ella, Mirissa after
 * Galle), goes back into that stop while it has room (review 2026-12-14: no 8 h drive back for 1 night). Nights after the last stop stay.
 */
function seaHome(stays: Stay[], l: Longer, east = false): Longer {
  const xn = { ...l.xn }, last = stays.filter((s) => s.place !== "airport").at(-1)?.place;
  let nd = l.nd;
  while (nd > 0) {
    const own = ownNights(stays, xn), b = beachPlan(own, nd, east)[0]?.[0], s = stays.find((x) => x.place === b);
    if (!b || b === last || !s || !hasRoom(s, xn, own)) break;
    xn[b] = (xn[b] ?? 0) + 1; nd--;
  }
  return nd === l.nd ? l : { ...l, xn, nd };
}

function seaFull(stays: Stay[], l: Longer, ask: LikeAsk, east = false): Longer {
  const xn = { ...l.xn }, sug = Object.fromEntries(Object.entries(l.sug).map(([p, ids]) => [p, [...ids]])) as Record<string, string[]>;
  let nd = l.nd;
  while (nd > beachRoom(ownNights(stays, xn), east)) {
    const own = ownNights(stays, xn), room = stays.filter((s) => hasRoom(s, xn, own));
    const pick = bestStop(room, ask, sug, true, xn).pick ?? room.at(-1) ?? null;
    if (!pick) break;
    xn[pick.place] = (xn[pick.place] ?? 0) + 1; nd--;
    const add = bestAdd(pick, ask, sug);
    if (add) (sug[pick.place] ??= []).push(add.id);
  }
  return { xn, nd, sug };
}

/**
 * Kotiya's extra nights when the trip must hold them (Dulan, 2026-12-12): planLonger for `extra` nights, but when even then 1 night is
 * left for a new beach (every stop full: noLoneNewBeach's step 3), the trip cannot reach that length, so it gets 1 night fewer (as often
 * as needed). `held` < extra then; the planner does not offer the trip at that length (fitsFor).
 */
export function planHeld(stays: Stay[], extra: number, ask: LikeAsk, o: { east?: boolean; beachLike?: number } = {}): Longer & { held: number } {
  for (let k = Math.max(0, extra); ; k--) {
    const l = planLonger(stays, k, ask, o);
    // also when the beaches are full (RULES.beachStay) and no stop has room left (Dulan, 2026-12-14): then a longer trip is offered
    if (k <= 0 || (!oneNightNewBeach(stays, l, o.east) && l.nd <= beachRoom(ownNights(stays, l.xn), o.east))) return { ...l, held: Math.max(0, k) };
  }
}

/** Nights at each place: the trip's own, plus the plan's extra nights there. */
const ownNights = (stays: Stay[], xn: Record<string, number> = {}) => {
  const own: Record<string, number> = {};
  for (const s of stays) own[s.place] = (own[s.place] ?? 0) + s.nights;
  for (const [p, n] of Object.entries(xn)) own[p] = (own[p] ?? 0) + n;
  return own;
};

/**
 * Would this plan's beach nights put just 1 night at a new beach (one the trip has not slept at)? A new beach gets at least 2
 * nights (Dulan, 2026-12-11; 2026-12-12: also for the forced night by the sea and for the nights nobody can use).
 */
export function oneNightNewBeach(stays: Stay[], l: Longer, east = false) {
  if (!l.nd) return false;
  const slept = new Set(stays.map((s) => s.place));
  return beachPlan(ownNights(stays, l.xn), l.nd, east).some(([b, n]) => n === 1 && !slept.has(b));
}

/** Can this stop take 1 more night (plan `xn`)? Not the airport, not a treatment stay, at most RULES.addedPerStop added, a beach stop at most RULES.beachStay nights. */
const hasRoom = (s: Stay, xn: Record<string, number>, own: Record<string, number>) =>
  s.place !== "airport" && !s.treatment && (xn[s.place] ?? 0) < RULES.addedPerStop.value && !(BEACH.includes(s.place) && own[s.place] >= RULES.beachStay.value);
/** The stop's best liked add-on not yet ticked or suggested (only liked add-ons are suggested; popularity only orders them). */
const bestAdd = (s: Stay, ask: LikeAsk, sug: Record<string, string[]>) =>
  s.things.filter((x) => !x.included && !ask.ticks.includes(x.id) && !(sug[s.place] ?? []).includes(x.id) && liked(x, ask) > 0)
    .reduce<StayThing | null>((b, x) => (!b || thingValue(x, ask) > thingValue(b, ask) ? x : b), null);

/**
 * The stop with the biggest gain = its liking + its best add-on (the first in trip order on a tie). `likedOnly`: only a stop with a liked
 * thing or a liked add-on, and only a gain above 0 (popularity alone never makes a stop a candidate); else any stop (gain from 0 up).
 */
function bestStop(stays: Stay[], ask: LikeAsk, sug: Record<string, string[]>, likedOnly: boolean, xn: Record<string, number> = {}) {
  let pick: Stay | null = null, gain = likedOnly ? 0 : -1;
  for (const s of stays) {
    const add = bestAdd(s, ask, sug);
    if (likedOnly && !add && !counted(s, ask).some((x) => liked(x, ask) > 0)) continue;
    // Nights are spread (Dulan, 2026-12-14): each extra night already added at this stop makes the next one count less.
    const g = (stayLiking(s, ask) + (add ? thingValue(add, ask) : 0)) / (1 + (xn[s.place] ?? 0));
    if (g > gain) { pick = s; gain = g; }
  }
  return { pick, gain };
}

/**
 * A new beach never gets just 1 night (Dulan, 2026-12-12). While the plan's beach nights would put 1 night at a beach the trip has
 * not slept at, 1 beach night moves: (1) to the liked stop with room and the biggest gain (as byLiking; first in trip order on a tie),
 * (2) else to the last stop on the route with room, (3) else it stays at the beach (no stop has room). 2+ nights at a new beach stay.
 */
export function noLoneNewBeach(stays: Stay[], l: Longer, ask: LikeAsk, east = false): Longer {
  const xn = { ...l.xn }, sug = Object.fromEntries(Object.entries(l.sug).map(([p, ids]) => [p, [...ids]])) as Record<string, string[]>;
  let nd = l.nd;
  while (oneNightNewBeach(stays, { xn, nd, sug }, east)) {
    const own = ownNights(stays, xn), room = stays.filter((s) => hasRoom(s, xn, own));
    let pick = bestStop(room, ask, sug, true, xn).pick;
    pick ??= room.at(-1) ?? null;
    if (!pick) break; // (3) no stop has room: the beach keeps it
    xn[pick.place] = (xn[pick.place] ?? 0) + 1; nd--;
    const add = bestAdd(pick, ask, sug);
    if (add) (sug[pick.place] ??= []).push(add.id);
  }
  return { xn, nd, sug };
}

/**
 * The checks after Kotiya places the extra nights (rules clean-up step 6, Dulan 2026-12-14), in the order they run. Each one moves nights
 * that break its rule; the order matters (a full beach first, then the way back, then a lone night at a new beach). Placing itself is
 * `byLiking` (each night to the stop with the biggest gain, spread; numbers in RULES), and `planLonger` chooses between its plans.
 */
export const NIGHT_STEPS: readonly { id: string; readonly says: string; decided: string; run: (stays: Stay[], l: Longer, ask: LikeAsk, east?: boolean) => Longer }[] = [
  { id: "beachFull", get says() { return `At most ${RULES.beachStay.value} nights in each beach: the rest go to the liked stops with room, else the last stop with room.`; }, decided: "Dulan, 2026-12-14",
    run: (stays, l, ask, east) => seaFull(stays, l, ask, east) },
  { id: "beachHome", says: "A beach night after the trip at a beach the trip slept at (not its last stop) goes back into that stop.", decided: "builder, 2026-12-14 (third review); confirmed by Dulan, 2026-12-15",
    run: (stays, l, _ask, east) => seaHome(stays, l, east) },
  { id: "noLoneNewBeach", says: "A new beach never gets just 1 night: it goes to a liked stop with room, else the last stop with room.", decided: "Dulan, 2026-12-12",
    run: (stays, l, ask, east) => noLoneNewBeach(stays, l, ask, east) },
];

/** The nights by liking alone, or (seaNight) with the first night by the sea, or (tail) with that many nights first at the beach after the trip; planLonger chooses. */
export function byLiking(stays: Stay[], extra: number, ask: LikeAsk, o: { east?: boolean; beachLike?: number }, seaNight: boolean, tail0 = 0): Longer {
  const xn: Record<string, number> = {}, sug: Record<string, string[]> = {};
  // The beach tail (spec 1): the Beaches tile (or Surf), plus the popularity of the liked add-ons the trip offers at the beach
  // its first night goes to (beachPlan: a full beach is skipped, and a new beach's add-ons are not known).
  const sea = beachTailLike(ask), own: Record<string, number> = {};
  for (const s of stays) own[s.place] = (own[s.place] ?? 0) + s.nights;
  const first = beachPlan(own, 1, o.east)[0][0];
  // beachLike: a test seam (nights-edges.test.ts)
  const extrasThere = stays.filter((s) => s.place === first).flatMap((s) => s.things.filter((x) => !x.included && liked(x, ask) > 0));
  const tail = sea > 0 ? sea + (o.beachLike ?? Math.max(0, ...extrasThere.map((x) => RULES.popularLiked.value * x.popularity / 100))) : 0;
  // Only an add-on the guest likes is suggested (Dulan, 2026-12-11); popularity only orders them.
  const best = (s: Stay) => bestAdd(s, ask, sug);
  // At most RULES.beachStay nights in one beach hotel (beachPlan): a beach stop that is full gets no more.
  const canGet = (s: Stay) => hasRoom(s, xn, { [s.place]: own[s.place] + (xn[s.place] ?? 0) });
  const give = (s: Stay) => { xn[s.place] = (xn[s.place] ?? 0) + 1; const add = best(s); if (add) (sug[s.place] ??= []).push(add.id); };
  let nd = Math.min(tail0, extra);
  extra -= nd;
  if (seaNight) {
    // The night by the sea (Dulan, 2026-12-12): the beach stop with the biggest gain (the first in trip order on a tie), else the tail.
    const { pick } = bestStop(stays.filter((s) => BEACH.includes(s.place) && canGet(s)), ask, sug, false, xn);
    if (pick) give(pick); else nd++;
    extra--;
  }
  for (let n = 0; n < extra; n++) {
    const { pick, gain } = bestStop(stays.filter(canGet), ask, sug, true, xn);
    if (!pick || (tail > 0 && tail > gain)) { nd++; continue; }
    give(pick);
  }
  return { xn, nd, sug };
}

export type Shorter = { cut: Record<number, number>; done: number };

/**
 * Which nights to take off (Kotiya; Dulan, 2026-12-11): the least-liked stay with 2+ nights first (a beach stay also counts the
 * Beaches tile or Surf: the sea is what that guest likes there, so beach nights are kept as PR #103 did; ties as `shorten`:
 * beach, then the longest stay, then trip order), only if its things still fit in one night fewer. Never a treatment stay.
 * `cut` is keyed by the stay's route day; `done` < k when the trip cannot be that short.
 */
export function planShorter(stays: Stay[], k: number, ask: LikeAsk): Shorter {
  const cut: Record<number, number> = {};
  const left = (s: Stay) => s.nights - (cut[s.day] ?? 0);
  let done = 0;
  for (let n = 0; n < k; n++) {
    const hit = cutOrder(stays, cut, ask).find((s) => fitsWith(s, left(s) - 1, ask));
    if (!hit) break;
    cut[hit.day] = (cut[hit.day] ?? 0) + 1; done++;
  }
  return { cut, done };
}
/** The stays planShorter may take a night off next, after `cut`, in its order. */
function cutOrder(stays: Stay[], cut: Record<number, number>, ask: LikeAsk) {
  const left = (s: Stay) => s.nights - (cut[s.day] ?? 0);
  return stays.map((s, i) => ({ s, i, v: stayLiking(s, ask) + (BEACH.includes(s.place) ? beachTailLike(ask) : 0) })).filter(({ s }) => !s.treatment && left(s) >= 2)
    .sort((a, b) => a.v - b.v || +BEACH.includes(b.s.place) - +BEACH.includes(a.s.place) || left(b.s) - left(a.s) || a.i - b.i).map(({ s }) => s);
}
/**
 * The ticked thing that stops the next cut after `cut` (Dulan, 2026-12-11: a tick keeps the trip, and Kotiya says why it is longer):
 * at the first stay in planShorter's order that would lose a night without the ticks but not with them, the tick whose leaving
 * lets it fit (else that stay's first tick). Null when no tick is in the way.
 */
export function cutBlocker(stays: Stay[], cut: Record<number, number>, ask: LikeAsk): string | null {
  const left = (s: Stay) => s.nights - (cut[s.day] ?? 0), bare = { ...ask, ticks: [] };
  for (const s of cutOrder(stays, cut, ask)) {
    const mine = ask.ticks.filter((id) => s.things.some((x) => x.id === id));
    if (!mine.length || fitsWith(s, left(s) - 1, ask) || !fitsWith(s, left(s) - 1, bare)) continue;
    return mine.find((id) => fitsWith(s, left(s) - 1, { ...ask, ticks: ask.ticks.filter((x) => x !== id) })) ?? mine[0];
  }
  return null;
}
