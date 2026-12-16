/**
 * Shared parts of the full Kotiya test (research/kotiya-testing/full-test-plan-2026-12-15.md, Dulan's answers of 2026-12-15).
 * Not a test and not in `npm test`: used by kotiya-full.sweep.ts and kotiya-groups.sweep.ts. Reads the engine, never changes it.
 */
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { chipAdds, chooseTrip, hasSpecial, kotiyaAsk, kotiyaNights, nightsNote, noClimb, paceOf, planPrice, planQuery, specialMet, specials, tooFast,
  tripsFor, wantsAyur, type Answers, type Feel, type Pace, type PlannerTrip, type Special } from "@/lib/planner";
import { daysFor, tripAllowed, ayurFirst, type MatchTrip } from "@/lib/match";
import { dayLoad, DAY_LIMIT, DRIVE_LIMIT, type LoadData } from "@/lib/trips/day-load";
import { derive, planFromQuery } from "@/lib/trips/plan";
import type { Day } from "@/lib/trips/days";

export type PlannerData = Awaited<ReturnType<typeof getPlannerData>>;
export const FEELS: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
/** Layer A tiles: the 7 single tiles and the 42 ordered pairs. */
export const TILESETS: Feel[][] = [...FEELS.map((f) => [f]), ...FEELS.flatMap((a) => FEELS.filter((b) => b !== a).map((b) => [a, b]))];
export const MONTHS: Answers["mon"][] = ["none", 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monName = (m: Answers["mon"]) => (typeof m === "number" ? MON[m] : "none");
export const LEVELS = ["Simple", "Boutique", "Luxury"] as const;

/** The planner's group (match.ts word) for the home and season lists. */
export const MATCH_WHO: Record<string, string> = { couple: "couples", honeymoon: "honeymoon", family: "families", friends: "friends", slow: "slow", solo: "solo" };

/**
 * The 23 group types of the plan, as the planner's real answers (planner.ts `Answers`, `people`, `childAges`; Planner.tsx answer buttons).
 * `alt`: the same group at one other size, for Layer C (couples, honeymooners and solo have only one size in the planner).
 */
export type GroupType = { id: string; label: string; a: Partial<Answers>; alt: Partial<Answers> | null; young: boolean };
const fam = (ages: NonNullable<Answers["ages"]>, kids: string, alt: string): GroupType => ({
  id: `family-${ages}-${kids.replace(",", "+")}`, label: `Family, ${kids.split(",")[0]} adult(s) + ${kids.split(",")[1]} child(ren), ages ${ages}`,
  a: { who: "family", kids, ages }, alt: { who: "family", kids: alt, ages }, young: ages !== "teen" });
export const GROUP_TYPES: GroupType[] = [
  { id: "couple", label: "Couple", a: { who: "couple" }, alt: null, young: false },
  { id: "honeymoon", label: "Honeymooners", a: { who: "honeymoon" }, alt: null, young: false },
  { id: "solo", label: "Solo, 1 traveller", a: { who: "solo" }, alt: null, young: false },
  ...[2, 4, 6, 8].map((n): GroupType => ({ id: `friends-${n}`, label: `Friends, ${n} people`, a: { who: "friends", size: n }, alt: { who: "friends", size: n === 2 ? 4 : 2 }, young: false })),
  // Slow travellers, 1 person: the planner's size step starts at 2 (GROUP.ssize, "Two of us"); ssize 1 is what people() would read. Not a choice in the planner today.
  ...[1, 2, 5, 8].map((n): GroupType => ({ id: `slow-${n}`, label: `Slow travellers, ${n} ${n === 1 ? "person" : "people"}`, a: { who: "slow", ssize: n }, alt: { who: "slow", ssize: n === 2 ? 5 : 2 }, young: false })),
  ...(["u5", "5-12", "teen", "mix"] as const).flatMap((ages) => [fam(ages, "1,1", "2,2"), fam(ages, "2,2", "4,3"), fam(ages, "4,3", "1,1")]),
];
export const PACE_MIXES: Pace[][] = [[], ["fewer"], ["noclimb"], ["easy"], ["fewer", "noclimb"], ["fewer", "easy"], ["noclimb", "easy"], ["fewer", "noclimb", "easy"]];
export const CHIPS: (Special | null)[] = [null, "surf", "birds", "train", "snorkel", "ramayana", "diving", "north", "been"];
export const NEED_CHIPS = [null, "stepfree", "vegan", "pool"] as const;

export type Ctx = {
  D: PlannerData; TD: Record<string, TripDetail>; M: Record<string, MatchTrip>;
  /** Trips with the tile as main feeling, listed and allowed for the group, great in the month (or all year): for the "only OK" flag. */
  greatFor: (gt: GroupType, tile: Feel | undefined, mon: Answers["mon"]) => string[];
  longCache: Map<string, LongInfo>;
};
export type LongInfo = { long: number; maxH: number; maxDrive: number; days: string[] };

export async function loadCtx(): Promise<Ctx> {
  const D = await getPlannerData(), TD: Record<string, TripDetail> = {};
  for (const slug of Object.keys(D.trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
  const M = Object.fromEntries(D.match.trips.map((t) => [t.slug, t]));
  const gc = new Map<string, string[]>();
  const greatFor = (gt: GroupType, tile: Feel | undefined, mon: Answers["mon"]) => {
    const k = `${gt.a.who}|${tile}|${mon}`;
    if (!gc.has(k)) gc.set(k, !tile || typeof mon !== "number" ? [] : D.match.trips.filter((t) => t.main === tile && listed(t, gt.a.who!) && tripAllowed(t, { hm: gt.a.who === "honeymoon", ayur: ayurFirst([tile]), who: MATCH_WHO[gt.a.who!], feel: [tile] })
      && (!t.season || t.season.great.includes(mon))).map((t) => t.slug));
    return gc.get(k)!;
  };
  return { D, TD, M, greatFor, longCache: new Map() };
}

/** Listed for the group: honeymooners count as couples (as the home review did). */
export const listed = (t: MatchTrip, who: string) => t.whoFor.includes(who === "honeymoon" ? "couples" : MATCH_WHO[who]);
const sum = (r: Record<string | number, number>) => Object.values(r).reduce((x, k) => x + k, 0);

/** The things a day holds (plan.ts thingsByDay, copied: not exported there): included ones not removed, and added extras on the first day that offers them. */
function thingsByDay(days: Day[], o: { drop?: string[]; adds?: string[] }) {
  const seen = new Set<string>();
  return days.map((d) => [...d.included.filter((id) => !o.drop?.includes(id)), ...d.addOns.filter((id) => o.adds?.includes(id) && !seen.has(id) && (seen.add(id), true))]);
}
/** Long days on the trip page's plan (Dulan, 2026-12-06 limits: over 10 h, or over 6 h of driving), leaving out the airport days. */
export function longDays(td: TripDetail, q: string, cache?: Map<string, LongInfo>): LongInfo {
  const key = td.slug + "?" + q.replace(/(^|&)(adults|ages|level|needs|hm|style)=[^&]*/g, "");
  const hit = cache?.get(key);
  if (hit) return hit;
  const p = planFromQuery(td, q), v = derive(td, p);
  const ld: LoadData = { legs: td.legs, coords: td.coords, things: td.experiences, points: td.costData?.acts };
  const T = thingsByDay(v.rows, { drop: v.drop, adds: p.adds });
  const out: LongInfo = { long: 0, maxH: 0, maxDrive: 0, days: [] };
  v.rows.forEach((r, i) => {
    if (r.from === "airport" || r.to === "airport") return;
    const l = dayLoad(r, T[i], ld);
    if (l.minutes > DAY_LIMIT || l.driving > DRIVE_LIMIT) { out.long++; out.days.push(`${r.dayLabel} ${r.from}>${r.to} ${(l.minutes / 60).toFixed(1)}h/${(l.driving / 60).toFixed(1)}h drive`); }
    out.maxH = Math.max(out.maxH, l.minutes / 60); out.maxDrive = Math.max(out.maxDrive, l.driving / 60);
  });
  cache?.set(key, out);
  return out;
}

export type Result = {
  trip: string; route: string; nights: number; own: number; note: string; stops: number; ones: number; hard: number; long: LongInfo; price: number;
  per: number; flags: string[]; how?: string; doIds: string[]; t: PlannerTrip; q: string; k: ReturnType<typeof kotiyaNights>;
};

/** One planner answer as the guest gets it: the trip, Kotiya's nights, the pace line, long days, the price, and the Step 2 flags. */
export function evaluate(c: Ctx, gt: GroupType, base: Answers, o: { keepDo?: boolean } = {}): Result {
  const { D } = c;
  const a0: Answers = { level: "Boutique", pace: [], ...gt.a, ...base };
  const t = chooseTrip(a0, D.trips, D.match, D.things);
  // The "Anything you'd love to do?" step starts with the chip and honeymoon pre-ticks (Planner.tsx curDo); the guest keeps them.
  const a: Answers = o.keepDo ? a0 : { ...a0, do: [...new Set([...(a0.do ?? []), ...chipAdds(a0, t, D.things)])] };
  const k = kotiyaNights(a, t, D.things), len = a.len as number, nn = t.nights + k.nd + sum(k.xn) - sum(k.cut);
  const note = nightsNote(nn, len, k.keep, t), mt = c.M[t.slug], mon = a.mon;
  const pace = paceOf(daysFor(mt, typeof mon === "number" ? [mon] : null), mt.nights, nn, { stays: t.stays, ask: kotiyaAsk(a, t), east: t.east });
  const hard = noClimb(a) ? 0 : t.hard.length;
  const q = planQuery(a, t, D.things).toString();
  const long = longDays(c.TD[t.slug], q, c.longCache);
  const p = planPrice(a, t, D.settings, D.prices, D.vehicles);
  const flags: string[] = [], who = gt.a.who!, feel = a.feel ?? [];
  if (!listed(mt, who)) flags.push("notListed");
  if (who !== "family" && mt.flags?.includes("family-named")) flags.push("familyTrip");
  const great = typeof mon === "number" && mt.season && !mt.season.great.includes(mon) && mt.season.ok.includes(mon) ? c.greatFor(gt, feel[0], mon) : [];
  if (great.length) flags.push(`okMonth:${great.join("+")}`);
  if (!mt.main || !feel.includes(mt.main)) flags.push("mainNotTile");
  if (nn > 1.5 * mt.nights) flags.push("stretched");
  if (nn < 0.7 * mt.nights) flags.push("cut");
  if ((who === "slow" || (who === "family" && gt.young)) && tooFast(pace)) flags.push("manyOneNight");
  if ((who === "slow" || (who === "family" && gt.young)) && hard) flags.push("hardDay");
  if (long.long) flags.push("longDay");
  return { trip: t.slug, route: (t.route ?? "main") + (t.swap?.length ? "+swap" : ""), nights: nn, own: mt.nights, note, stops: pace.stops, ones: pace.ones, hard, long, price: p.total, per: p.perPerson,
    flags, doIds: a.do ?? [], t, q, k };
}

/** Kotiya's price = the trip page's price (derive on Kotiya's link) and its nights. */
export function pageCheck(c: Ctx, r: Result) {
  const td = c.TD[r.trip], d = derive(td, planFromQuery(td, r.q));
  return { price: d.price.total, nights: d.nights, ok: d.price.total === r.price && d.nights === r.nights };
}

/** The "Anything special?" lines (Planner.tsx): chips the plan has, chips to ask the guide about (not on this trip), chips no trip has. */
export function chipLines(c: Ctx, a: Answers, t: PlannerTrip) {
  const D = c.D, sp = specials(a), has = sp.filter((x) => specialMet(a, t, x, D.things)), miss = sp.filter((x) => !has.includes(x));
  const none = miss.filter((x) => !Object.values(D.trips).some((y) => hasSpecial(a, y, x, D.things) || y.chip === x));
  return { has, ask: miss.filter((x) => !none.includes(x)), none };
}

/** Same trip list, route of the month (for callers that need the PlannerTrip of a slug). */
export const tripOf = (c: Ctx, slug: string, a: Answers) => tripsFor(c.D.trips, a.mon, wantsAyur(a))[slug];

/** A small seeded random, so every run is the same. */
export function seeded(s: number) { return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); }
