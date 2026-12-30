/**
 * Kotiya, the trip planner (website/kotiya-plan.md; the mockup's kSteps, kTrip, kND, kDoAll, kPrice; Dulan 2026-11-28 to 2026-12-01).
 * A few taps → one ready trip, set to the guest's nights, with things to add and the exact price.
 */
import { inSeason } from "./calendar";
import { RULES } from "@/lib/kotiya-rules";
import { ayurFirst, familyLast, goodPick, groupCalm, honeymoonOnly, paceOf, pickTrip, rankTrips, tooFast, tripAllowed, type MatchThing, type MatchTrip } from "@/lib/match";
export { paceOf, tooFast };
import { priceTrip, type HotelLevel, type PriceSettings, type ExperiencePrice, type TicketPrice, type VehicleCost } from "@/lib/pricing";
import { cutBlocker, planHeld, planShorter, type LikeAsk, type Stay } from "@/lib/trips/liking";
import { beachKm, type PlannerCost } from "@/lib/trips/cost-info";
import { ayxAllowed, treatmentFor, treatmentOptional } from "@/lib/trips/treatment";
import { FEEL_TAGS, LEVELS, NEEDS, type Feel, type Need } from "@/lib/trips/tiles";
export { FEEL_TAGS, LEVELS, NEEDS, type Feel, type Need };
import { hasFlag, type Flagged } from "@/lib/trips/flags";

/** "honeymoon": Honeymooners, a group of its own (Dulan, 2026-12-10). */
export type Who = "friends" | "couple" | "honeymoon" | "family" | "slow" | "solo";
export type Answers = {
  who?: Who; kids?: string; ages?: "u5" | "5-12" | "teen" | "mix"; size?: number; ssize?: number; mob?: 0 | 1;
  mon?: number | "none"; len?: number | "help"; hol?: number; feel?: Feel[]; do?: string[]; level?: HotelLevel;
  /** A trip the guest tapped under "Also good for you"; any changed answer forgets it. */
  tpick?: string;
  /** "How do you like to travel?" (Dulan, 2026-12-06): tick any. Replaces the walking question; "easy" also sets mob 1. */
  pace?: Pace[];
  /** Each child's age, 0–17 (Dulan, 2026-12-30: Kotiya 2.0 prices tickets and checks activities by the exact age). */
  kage?: number[];
  /** "Anything special?" (Dulan, 2026-12-06): tick any, or skip. */
  sp?: (Special | Need)[];
  /** Kotiya's extra-day suggestions the guest added with "Add" (also in `do`; Dulan, 2026-12-11). Kotiya plans the nights without
   * them, so taking a suggestion never moves a night: the same line shows it added, and a second tap takes it out again. */
  took?: string[];
};
export type Pace = "fewer" | "noclimb" | "easy";
export type Special = "surf" | "birds" | "train" | "snorkel" | "ramayana" | "diving" | "north" | "been";
export const needsOf = (a: Answers) => NEEDS.filter((c) => !!a.sp?.includes(c));
/** In this order: the first ticked chip with a trip decides it (Dulan, 2026-12-06). */
export const SPECIALS: Special[] = ["surf", "birds", "train", "snorkel", "ramayana", "diving", "north", "been"];
/** Each chip: its specialist trip (or none) and the things that give it, best first. */
/** The things a chip ticks, in order: each thing's `chip` and `chipRank` (seed/thing-chips.json; Dulan, 2026-12-15). The trip made for a chip: `PlannerTrip.chip`. */
export const chipThings = (c: Exclude<Special, "been">, things: Record<string, PlannerThing>) =>
  Object.values(things).filter((x) => x.chip === c).sort((x, y) => (x.chipRank ?? 0) - (y.chipRank ?? 0)).map((x) => x.id);
/** May–Sep (months 4–8). */
const isSummer = (m: Answers["mon"]) => inSeason("south-west-monsoon", m); // calendar.json
export { honeymoonOnly };
/** The match's trip rule (tripAllowed in match.ts, the same on home, Dulan 2026-12-10) for these answers. */
const allowed = (a: Answers, t: PlannerTrip | undefined) => !!t && tripAllowed(t, { hm: isHoneymoon(a), ayur: ayurFirst(a.feel) });
/** Honeymooners (the group) and the Ayurveda tile (Dulan, 2026-12-10). */
export const isHoneymoon = (a: Answers) => a.who === "honeymoon";
export const wantsAyur = (a: Answers) => !!a.feel?.includes("ayur");
/** The usual first-visit loop (flag `classic-loop`): lower with "been before" (Dulan, 2026-12-06 and 2026-12-15). */
export const classicLoop = (t: Flagged) => hasFlag(t, "classic-loop");
/** "Another size" counters: [min, max] per counter, and where they start (Dulan, 2026-12-06). 8 adults and 6 children match the trip page. */
export const GROUP = {
  kids: { a: [1, 8], c: [1, 6], start: [2, 1] },
  size: { a: [2, 8], start: [2] },
  ssize: { a: [2, 8], start: [5] },
} as const satisfies Record<string, { a: readonly [number, number]; c?: readonly [number, number]; start: readonly number[] }>;
export type GroupStep = keyof typeof GROUP;
export type Step = "who" | "kids" | "ages" | "kage" | "size" | "ssize" | "mob" | "pace" | "mon" | "len" | "hol" | "feel" | "sp" | "do" | "level";
export type PlannerTrip = { slug: string; name: string; nights: number; maxShort: number; stops: string;
  /** The trip's flags (trips.flags) and the "Anything special?" chip it is made for (trips.chip) (Dulan, 2026-12-15). */
  flags?: string[]; chip?: string | null;
  /** One stay per sleeping day of the first route, built on the server: where nights are added or cut by what the guest likes (Dulan 2026-12-11). */
  stays?: Stay[];
  /** The trip's beach nights go to the east coast (season type S), as on the trip page. */
  east?: boolean; included: string[]; adds: string[]; hard: string[];
  /** Tickets of the things included on Hard days (the Sigiriya climb): taken out for "no hard climbs" (Dulan, 2026-12-06). */
  hardInc: TicketPrice[];
  /** Tickets of the included activities (first route), at our cost: the tickets line (decisions.md 2026-12-11). */
  tickets?: TicketPrice[]; treatment: { label: string; perPersonUsd: number } | null;
  /** The longest drive of the trip, for "Good to know" (Dulan, 2026-12-06). */
  longest?: { from: string; to: string; minutes: number } | null;
  /** The airport drives on arrival and at the end, shown apart from the longest drive (Dulan, 2026-12-06). */
  airport?: { arrive: number | null; depart: number | null };
  /** Only with the cost model on (decisions.md 2026-12-04): km and kept tickets of the trip, the km each extra adds, and the roads the beach nights take. */
  cost?: PlannerCost;
  /** A trip with a route per season (Ride the Waves, Dulan 2026-12-12): the months of these days (its first route), and its other routes, each a whole trip. */
  months?: number[] | null; routes?: { variant: string; months: number[] | null; trip: PlannerTrip }[];
  /** Set on another route than the first: Kotiya's link opens the trip page on it (`route=`). */
  route?: string;
  /** Yala in Sep–Oct (Dulan, 2026-12-13; swap.ts): the trip with Udawalawe on that day, for these months (tripsFor), built on the server. */
  swapped?: { months: number[]; ids: string[]; trip: PlannerTrip };
  /** Set when tripsFor used `swapped`: Kotiya's link carries `swap=`, so the trip page swaps the same days. */
  swap?: string[] };
export type PlannerThing = {
  id: string; name: string; place?: string | null; kids: boolean; effort: string | null; feelings: string[]; months: number[] | null;
  offNote: string | null; image: string | null; timeText: string | null; popularity: number;
  chip?: string | null; chipRank?: number | null; openInstead?: string[];
};

/**
 * "Help me choose": the whole holiday with flights → nights in Sri Lanka (1–2 days kept for flights).
 * The words ("About 1 week" …) are Plan.holiday.h0 … h4 in messages.
 */
export const HOLIDAYS = [5, 7, 10, 19, 28] as const;
/** What calls you (Dulan, 2026-12-04): the 6 tiles and their photos, in order. The words are Plan.feel.<id>.name and .sub in messages. */
/** The 6 feelings that are also Things to do filters; the planner and home add Ayurveda (TRIP_FEELS). */
export const FEELS: [Feel, string][] = [["wild", "yala-main"], ["beach", "feel-beach-hiriketiya-surf"], ["hist", "feel-sigiriya-sunset"],
  ["tea", "feel-tea-gregory-lake"], ["adv", "feel-adventure-ella-zipline"], ["loc", "feel-local-cooking"]];
/** The tiles of "What calls you?" on home and in the planner: the 6 feelings and Ayurveda (Dulan, 2026-12-10). Its photo is a SAMPLE (a garden) until a real Ayurveda photo comes. */
export const TRIP_FEELS: [Feel, string][] = [...FEELS, ["ayur", "things/peradeniya-gardens-1"]];
/** Up to 3 tiles (Dulan, 2026-12-10); a 4th tap takes off the oldest. */
export const MAX_FEELS = 3;
const ALL_FEELS = new Set<string>(TRIP_FEELS.map(([f]) => f));
/** A feeling key from a link → the tile, or undefined. */
export const toFeel = (k: string): Feel | undefined => (ALL_FEELS.has(k) ? (k as Feel) : undefined);
/** Tiles → the tags on things to do (also the Things to do filter). */
/** Every answer Kotiya can save today (for cleanAnswers). */
export const WHOS: Who[] = ["friends", "couple", "honeymoon", "family", "slow", "solo"];
export const AGES = ["u5", "5-12", "teen", "mix"] as const;
export const PACES: Pace[] = ["fewer", "noclimb", "easy"];
const intIn = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
/**
 * Saved answers against today's planner (Dulan, 2026-12-09): an answer that no longer exists is removed, so Kotiya
 * asks only that question again; all other answers stay. `extras` = the things to do offered as extras today
 * (hidden ones are not), `trips` = the trips listed today.
 */
export function cleanAnswers(a: Answers, today: { extras: ReadonlySet<string>; trips: ReadonlySet<string> }): Answers {
  const n: Answers = { ...a }, drop = (...k: (keyof Answers)[]) => k.forEach((x) => delete n[x]);
  // A group that no longer exists: ask "Who's coming?" again, with its follow-up questions.
  if (n.who !== undefined && !WHOS.includes(n.who)) drop("who", "kids", "ages", "kage", "size", "ssize");
  if (n.mob !== undefined && n.mob !== 0 && n.mob !== 1) drop("mob");
  if (n.kids !== undefined) {
    const [ad, ch] = String(n.kids).split(",").map(Number), k = GROUP.kids;
    if (!intIn(ad, k.a[0], k.a[1]) || !intIn(ch, k.c[0], k.c[1])) drop("kids");
  }
  if (n.ages !== undefined && !(AGES as readonly string[]).includes(n.ages)) drop("ages");
  // one age 0–17 per child of the group answer (another count: asked again)
  if (n.kage !== undefined && (!Array.isArray(n.kage) || n.kage.length !== people(n)[1] || n.kage.some((x) => !intIn(x, 0, 17)))) drop("kage");
  if (n.size !== undefined && !intIn(n.size, GROUP.size.a[0], GROUP.size.a[1])) drop("size");
  if (n.ssize !== undefined && !intIn(n.ssize, GROUP.ssize.a[0], GROUP.ssize.a[1])) drop("ssize");
  if (n.mon !== undefined && n.mon !== "none" && !intIn(n.mon, 0, 11)) drop("mon");
  if (n.len !== undefined && n.len !== "help" && !intIn(n.len, 3, 35)) drop("len", "hol");
  if (n.hol !== undefined && !intIn(n.hol, 0, HOLIDAYS.length - 1)) drop("hol");
  if (n.feel !== undefined && (!Array.isArray(n.feel) || !n.feel.length || n.feel.length > MAX_FEELS || n.feel.some((f) => !ALL_FEELS.has(f)))) drop("feel");
  if (n.pace !== undefined && (!Array.isArray(n.pace) || n.pace.some((x) => !PACES.includes(x)))) drop("pace");
  if (n.sp !== undefined && (!Array.isArray(n.sp) || n.sp.some((x) => !(SPECIALS as string[]).includes(x) && !(NEEDS as string[]).includes(x)))) drop("sp");
  // Kotiya 2.0's picks (switchover S5): any thing id; Kotiya 2.0 plans a live one or says why it cannot
  if (n.do !== undefined && (!Array.isArray(n.do) || n.do.length > 20 || n.do.some((id) => typeof id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)))) drop("do");
  if (n.level !== undefined && !LEVELS.includes(n.level)) drop("level");
  if (n.tpick !== undefined && !today.trips.has(n.tpick)) drop("tpick");
  if (n.took !== undefined && !Array.isArray(n.took)) drop("took");
  return tookInDo(n);
}
/** `took` only keeps things still in `do` (none left: no `took`). */
export function tookInDo(a: Answers): Answers {
  if (a.took === undefined) return a;
  const { took, ...n } = a, k = took.filter((id) => !!a.do?.includes(id));
  return k.length ? { ...n, took: k } : n;
}
/** A tap on an extra (in or out of `do`); `took` = the tap was on Kotiya's extra-day suggestion, so it does not re-plan the nights. */
export const toggleDo = (a: Answers, id: string, took = false): Answers => (a.do ?? []).includes(id)
  ? tookInDo({ ...a, do: (a.do ?? []).filter((x) => x !== id) })
  : { ...a, do: [...(a.do ?? []), id], ...(took ? { took: [...(a.took ?? []), id] } : {}) };
/** The things to do and trips the planner offers today, for cleanAnswers. */
export const todayOf = (trips: Record<string, PlannerTrip>) => {
  // Also the extras of a month's own route and of the Sep–Oct swapped trip (review 2026-12-14: those ticks were dropped).
  const all = (t: PlannerTrip): PlannerTrip[] => [t, ...(t.routes ?? []).flatMap((r) => all(r.trip)), ...(t.swapped ? all(t.swapped.trip) : [])];
  return { extras: new Set(Object.values(trips).flatMap(all).flatMap((t) => t.adds)), trips: new Set(Object.keys(trips)) };
};

export function steps(a: Answers): Step[] {
  const st: Step[] = ["who"];
  if (a.who === "family") st.push("kids", "kage");
  if (a.who === "friends") st.push("size");
  if (a.who === "slow") st.push("ssize");
  st.push("pace", "mon", "len");
  if (a.len === "help") st.push("hol");
  st.push("feel", "sp", "do", "level");
  return st;
}
export const nextStep = (a: Answers) => steps(a).find((s) => a[s] === undefined) ?? null;
export const stepNumber = (a: Answers): [number, number] => { const st = steps(a); return [Math.min(st.filter((s) => a[s] !== undefined).length + 1, st.length), st.length]; };
export const nights = (a: Answers): number | null => (a.len === "help" ? (a.hol !== undefined ? HOLIDAYS[a.hol] : null) : a.len ?? null);

export function people(a: Answers): [number, number] {
  if (a.who === "solo") return [1, 0];
  if (a.who === "family") return a.kids ? (a.kids.split(",").map(Number) as [number, number]) : [2, 1];
  if (a.who === "friends" && a.size) return [a.size, 0];
  if (a.who === "slow") return [a.ssize || 2, 0];
  return [2, 0];
}
/** Children's ages from the answer (sample ages for the price). */
export function childAges(a: Answers) {
  const base = ({ u5: [4], "5-12": [8], teen: [14], mix: [5, 12] } as const)[a.ages ?? "5-12"] ?? [8];
  return Array.from({ length: people(a)[1] }, (_, i) => base[i % base.length]);
}

/** What the match needs (lib/match.ts, data/match.ts): every listed trip's days, groups and season, and the things' tags. */
export type MatchData = { trips: MatchTrip[]; things: Record<string, MatchThing> };
const MATCH_WHO: Record<Who, string> = { couple: "couples", honeymoon: "honeymoon", family: "families", friends: "friends", slow: "slow", solo: "solo" };

/** Pace by group, the same as home (groupCalm in match.ts, Dulan 2026-12-10): a child under 12 unless the ages say teens. */
/** The old walking answer (mob) counts as answered. */
const calmOf = (a: Answers) => groupCalm(a.who ? MATCH_WHO[a.who] : null, { young: a.ages ? a.ages !== "teen" : undefined, pace: a.pace ?? (a.mob !== undefined ? [] : undefined) });
/** Fewer hotel changes: ticked, or slow travellers and families with a child under 12 (Dulan, 2026-12-06). */
export const fewerMoves = (a: Answers) => calmOf(a).fewer;
/** No hard climbs: ticked, "Easy walking only", the old walking answer, or a slow traveller before the pace question (Dulan, 2026-12-06). */
export const noClimb = (a: Answers) => a.mob === 1 || calmOf(a).noClimb;
/**
 * What the guest likes, for Kotiya's nights (liking.ts; Dulan, 2026-12-11): the tiles, Surf, and the ticked things.
 * Ranking trips uses the tiles only (withTicks false; Dulan, 2026-12-12), so ticking a thing never flips the trip.
 */
/** Kotiya's extra-day suggestions the guest added (`took`) are not ticks here, so adding one keeps the plan that suggested it. */
export const likeAsk = (a: Answers, withTicks = true): LikeAsk => ({ feel: a.feel ?? [], sp: a.sp ?? [], ticks: withTicks ? (a.do ?? []).filter((id) => !a.took?.includes(id)) : [] });
/** The ask for one trip: only ticks the trip offers (a stale or hidden tick counts for nothing), and "no hard climbs" takes the Hard days' things out. */
export const kotiyaAsk = (a: Answers, t: PlannerTrip, withTicks = true): LikeAsk => {
  const k = likeAsk(a, withTicks);
  return { ...k, ticks: k.ticks.filter((id) => t.adds.includes(id)), drop: noClimb(a) ? t.hardInc.map((x) => x.id) : [] };
};
/** How many nights Kotiya can take off this trip for this guest: stays of 2+ nights whose things still fit (Dulan, 2026-12-11).
 * fitsFor uses the tiles only (withTicks false), like the ranking, so a tick never changes which trip is chosen (Dulan, 2026-12-11:
 * a tick keeps the trip). With the ticks the trip offers it is what kotiyaNights really cuts; any shortfall is its `keep`. */
export const canCut = (a: Answers, t: PlannerTrip, withTicks = false) => (t.stays ? planShorter(t.stays, t.nights, kotiyaAsk(a, t, withTicks)).done : t.maxShort);
/** Can Kotiya set this trip to n nights when n is longer (at most 14 more)? Not when every stop is full and 1 night would be left for a new
 * beach (planHeld; Dulan, 2026-12-12): then the trip is not offered at that length. Tiles only, like canCut, so a tick never changes the trip.
 * A tick can fill stops differently, so kotiyaNights uses the tiles-only placement when the two disagree on how far the trip reaches. */
export const canHold = (a: Answers, t: PlannerTrip, n: number, withTicks = false) =>
  n <= t.nights || (n <= t.nights + RULES.maxLonger.value && (!t.stays || planHeld(t.stays, n - t.nights, kotiyaAsk(a, t, withTicks), { east: t.east }).held === n - t.nights));

/** Every trip the match scores for these answers at n nights (score 0 left out: not for this group, or a bad month).
 * The pace check sees the nights Kotiya will give: added and cut by the tiles (liking.ts), from each trip's stays. */
const ranked = (a: Answers, m: MatchData, n: number, trips: Record<string, PlannerTrip>) =>
  rankTrips({ feel: a.feel ?? [], who: a.who ? MATCH_WHO[a.who] : null, when: typeof a.mon === "number" ? [a.mon] : null,
    calm: { fewer: fewerMoves(a), noClimb: noClimb(a), nights: n, ask: likeAsk(a, false), stays: (slug) => trips[slug]?.stays } }, m.trips, m.things);

/**
 * The trips the match ranks for these answers (Dulan, 2026-12-06; the mockup's kFits): the same score as home "Plan your kind of trip"
 * for the guest's month, group and tiles, without its length factor. Only trips that can be set to the guest's nights count
 * (shorter by as many nights as Kotiya can cut (canCut), or up to RULES.maxLonger nights longer, at most RULES.stretch times its nights,
 * when the trip can hold them (canHold), and at least RULES.shrink times its nights); each night added or taken off lowers the score
 * (`RULES.nightChange`).
 */
export function fitsFor(a: Answers, trips: Record<string, PlannerTrip>, m: MatchData) {
  trips = tripsFor(trips, a.mon, wantsAyur(a)); // the route of the guest's month (Dulan, 2026-12-12)
  const n = nights(a), been = !!a.sp?.includes("been");
  if (!n) return [];
  const list = ranked(a, m, n, trips)
    .filter((r) => !!trips[r.trip.slug])
    .filter((r) => canHold(a, trips[r.trip.slug], n) && n >= r.trip.nights - canCut(a, trips[r.trip.slug]))
    .filter((r) => n <= RULES.stretch.value * r.trip.nights)
    .filter((r) => n >= RULES.shrink.value * r.trip.nights)
    .map((r) => {
      const change = Math.max(RULES.nightChange.value.floor, 1 - RULES.nightChange.value.perNight * Math.abs(n - r.trip.nights));
      const s = (r.score / r.parts.tripLength) * change * (been && classicLoop(r.trip) ? RULES.beenBefore.value : 1); // home's trip length divided out
      return { slug: r.trip.slug, nights: r.trip.nights, fit: r.fit, marked: r.marked, s };
    })
    .sort((x, y) => y.s - x.s || Math.abs(x.nights - n) - Math.abs(y.nights - n) || (x.slug < y.slug ? -1 : 1));
  return familyLast(a.who ? MATCH_WHO[a.who] : null, list, (r) => trips[r.slug]); // family-named trips last for every group but families (Dulan, 2026-12-15)
}


/** The ticked chips that name things (not "been"), in the fixed order. */
export const specials = (a: Answers) => SPECIALS.filter((c): c is Exclude<Special, "been"> => c !== "been" && !!a.sp?.includes(c));
/** A thing Kotiya may add for this guest (the same rules as "Anything you'd love to do?"). */
function addOk(a: Answers, x: PlannerThing | undefined): x is PlannerThing {
  // Easy things only: "Easy walking only", the old walking answer, or a slow traveller before the pace question. Once a slow traveller
  // answers it, their answer counts (Dulan, 2026-12-15; the same rule as groupCalm).
  const ch = people(a)[1], easyOnly = a.mob === 1 || !!a.pace?.includes("easy") || (a.who === "slow" && a.pace === undefined && a.mob === undefined);
  return !!x && (!ch || x.kids) && !isOff(x, a.mon) && !(easyOnly && x.effort !== "Easy") && !(noClimb(a) && x.effort === "Hard");
}
const spIn = (t: PlannerTrip, c: Exclude<Special, "been">, things: Record<string, PlannerThing>) => t.chip === c || chipThings(c, things).some((id) => t.included.includes(id));
const spAdd = (a: Answers, t: PlannerTrip, c: Exclude<Special, "been">, things: Record<string, PlannerThing>) => chipThings(c, things).find((id) => t.adds.includes(id) && addOk(a, things[id]));
/** A chip the guest's plan really has: in the trip, or its thing kept in "Anything you'd love to do?". */
export const specialMet = (a: Answers, t: PlannerTrip, c: Exclude<Special, "been">, things: Record<string, PlannerThing>) => {
  const id = spAdd(a, t, c, things);
  return spIn(t, c, things) || (!!id && !!a.do?.includes(id));
};
export const hasSpecial = (a: Answers, t: PlannerTrip, c: Exclude<Special, "been">, things: Record<string, PlannerThing>) => spIn(t, c, things) || !!spAdd(a, t, c, things);
/** The things Kotiya adds for ticked chips the trip does not already have, and the honeymoon trip's extra for the first tile
 * (ticked in "Anything you'd love to do?"). */
export const chipAdds = (a: Answers, t: PlannerTrip, things: Record<string, PlannerThing>) =>
  [...new Set([...specials(a).filter((c) => !spIn(t, c, things)).map((c) => spAdd(a, t, c, things)), honeyAdd(a, t, things)].filter((id): id is string => !!id))];
/** Honeymooners keep the honeymoon trip (Dulan, 2026-12-14): when it has nothing for their first tile, Kotiya ticks its most popular
 * extra for that tile (a safari for Wildlife). */
function honeyAdd(a: Answers, t: PlannerTrip, things: Record<string, PlannerThing>) {
  const f = a.feel?.[0], tags = f ? FEEL_TAGS[f] : [], has = (id: string) => !!things[id]?.feelings.some((x) => tags.includes(x));
  if (!isHoneymoon(a) || !tags.length || !hasFlag(t, "honeymoon-trip") || t.included.some(has)) return null;
  return [...new Set(t.adds)].filter((id) => has(id) && addOk(a, things[id])).sort((x, y) => things[y].popularity - things[x].popularity)[0] ?? null;
}

/** Kotiya's trip: a tapped "Also good" trip, else honeymoon, Ayurveda or the first tile's trip, else the best match that fits the nights,
 * else the closest trip for this group and month. The chips never change it (`things` is kept for callers; Dulan, 2026-12-14). */
export function chooseTrip(a: Answers, trips: Record<string, PlannerTrip>, m: MatchData, _things: Record<string, PlannerThing> = {}): PlannerTrip {
  void _things;
  return choose(a, trips, m).t;
}

/** How Kotiya chose the trip (the reasons, rules clean-up step 3, Dulan 2026-12-14): the guest's own pick, the first-tile rule
 * (`firstPick`: the Honeymooners' trips, or a trip with the first tile's main feeling), the best score, the closest trip when none reaches the nights, or the start trip before the nights. */
export type ChosenHow = "pick" | "first" | "best" | "closest" | "start";
/** Kotiya's reasons for a trip: how it was chosen, the tiles it has something for (in tap order), the month (great or OK; null: all year or no
 * month), and the score parts that lowered it (`SCORE` ids in match.ts, e.g. "roughSea"; review step C, 2026-12-15; not shown to guests yet). */
export type TripWhy = { slug: string; how: ChosenHow; tiles: Feel[]; month: "great" | "ok" | null; lower: string[] };

export function whyTrip(a: Answers, trips: Record<string, PlannerTrip>, m: MatchData): TripWhy {
  const { t, how } = choose(a, trips, m), n = nights(a), feel = (a.feel ?? []) as Feel[];
  const r = n ? ranked(a, m, n, tripsFor(trips, a.mon, wantsAyur(a))).find((x) => x.trip.slug === t.slug) : undefined;
  const mt = m.trips.find((x) => x.slug === t.slug), mon = typeof a.mon === "number" ? a.mon : null;
  const month = mon === null || !mt?.season ? null : mt.season.great.includes(mon) ? "great" : mt.season.ok.includes(mon) ? "ok" : null;
  // "tiles" and "focus" are how well the trip fits, not a rule that lowers it
  const lower = r ? Object.entries(r.parts).filter(([id, v]) => v < 1 && id !== "tiles" && id !== "focus").map(([id]) => id) : [];
  return { slug: t.slug, how, tiles: r ? feel.filter((_, j) => (r.per[j] ?? 0) > 0) : [], month, lower };
}

/** The trip Kotiya shows before the nights are known, and prices the solo night with: the shortest main start trip (flag start-main;
 *  The Classic today, as before; Dulan, 2026-12-15). */
export function startTrip<T extends { slug: string; nights: number } & Flagged>(trips: Record<string, T>): T | undefined {
  return startTrips(trips, "start-main")[0];
}
/** Shortest first; on a tie by name, so the choice never depends on the order of the data. */
const byNights = (x: { slug: string; nights: number }, y: { slug: string; nights: number }) => x.nights - y.nights || (x.slug < y.slug ? -1 : 1);
/** The trips with this start flag, shortest first. If the data has none (a flag removed by mistake), every trip, so Kotiya never
 * breaks; `planner-names.test.ts` fails when the flags are missing. */
function startTrips<T extends { slug: string; nights: number } & Flagged>(trips: Record<string, T>, flag: "start-main" | "start-summer"): T[] {
  const all = Object.values(trips).sort(byNights), flagged = all.filter((t) => hasFlag(t, flag));
  return flagged.length ? flagged : all;
}

function choose(a: Answers, trips: Record<string, PlannerTrip>, m: MatchData): { t: PlannerTrip; how: ChosenHow } {
  trips = tripsFor(trips, a.mon, wantsAyur(a)); // the route of the guest's month (Dulan, 2026-12-12)
  const n = nights(a), by = (s: string) => trips[s];
  if (!n) return { t: startTrip(trips) ?? Object.values(trips)[0], how: "start" }; // no nights yet: the shortest start trip
  const L = fitsFor(a, trips, m);
  if (a.tpick && L.some((r) => r.slug === a.tpick)) return { t: by(a.tpick), how: "pick" };
  // The first-tile rule (Dulan, 2026-12-14): Honeymooners
  // pick from their own trips, else the first tile from the trips with its main feeling, among the trips that fit the nights and the month.
  const inRank = new Set(ranked(a, m, n, trips).map((r) => r.trip.slug)), fits = new Set(L.map((r) => r.slug));
  // The same choice as home (pickTrip, review step D): "good for", then the first tile's main feeling, then the best that fits.
  // "Anything special?" never changes the trip, except "Been here before" (it lowers the classic loop; Dulan, 2026-12-14 and 2026-12-15): the best trip for the tiles stays; a chip's
  // thing it can add is pre-ticked (`chipAdds`), and one it cannot add is named on the result ("Not on this trip: …", `Plan.spAsk`).
  const p = pickTrip(m.trips, L, (r) => r.slug, (r) => r.marked, { first: a.feel?.[0], tiles: a.feel ?? [], honey: isHoneymoon(a), n, months: typeof a.mon === "number" ? [a.mon] : null, who: a.who ? MATCH_WHO[a.who] : null },
    (slug, e) => !!trips[slug] && inRank.has(slug) && (!!e.anyNights || fits.has(slug)),
    // "Been here before" wins over the nights: a classic-loop trip is never the near trip for them (Dulan, 2026-12-15)
    (r) => !(a.sp?.includes("been") && classicLoop(trips[r.slug]))
      && Math.abs(n - r.nights) <= Math.max(RULES.mainFeelChange.value.nights, RULES.mainFeelChange.value.share * r.nights)); // no big stretch or cut for the main feeling (Dulan, 2026-12-15)
  if (p) return { t: by(p.slug), how: p.how };
  // No trip reaches the nights (Dulan, 2026-12-15): the trip for this group and month that comes closest
  // (it is cut or stretched as far as it goes; the nights line says "closest"), the better score on a tie.
  const reach = (t: PlannerTrip) => { const lo = t.nights - canCut(a, t), hi = Math.min(t.nights + RULES.maxLonger.value, RULES.stretch.value * t.nights); return n < lo ? lo - n : n > hi ? n - hi : 0; };
  const near = ranked(a, m, n, trips).filter((r) => !!trips[r.trip.slug]).map((r) => trips[r.trip.slug]).reduce<PlannerTrip | null>((x, y) => (!x || reach(y) < reach(x) ? y : x), null);
  if (near) return { t: near, how: "closest" };
  // The start trips (flags start-summer / start-main; Dulan, 2026-12-15), shortest first, so on a tie the shorter one wins.
  const all = startTrips(trips, isSummer(a.mon) ? "start-summer" : "start-main"), core = all.filter((t) => allowed(a, t));
  return { t: (core.length ? core : all).reduce((x, y) => (Math.abs(y.nights - n) < Math.abs(x.nights - n) ? y : x)), how: "closest" };
}

/** "Also good for you" (Dulan, 2026-12-06): the next 2 trips of the same list, each at least half as good a fit as the best. */
export function alsoTrips(a: Answers, trips: Record<string, PlannerTrip>, m: MatchData, things: Record<string, PlannerThing> = {}): PlannerTrip[] {
  trips = tripsFor(trips, a.mon, wantsAyur(a)); // the route of the guest's month (Dulan, 2026-12-12)
  const t = chooseTrip(a, trips, m, things), L = fitsFor(a, trips, m), b = L[0];
  if (!b) return [];
  const more = L.filter((r) => r.slug !== t.slug && (!(a.feel ?? []).length || r.fit >= b.fit * RULES.otherTrips.value.fit)).map((r) => r.slug);
  // Honeymooners with Ayurveda first: their honeymoon trip for the month and nights is always the first "Also good" (Dulan, 2026-12-15).
  const fits = new Set(L.map((r) => r.slug)), n = nights(a);
  // Its entry for the nights, else the month's main honeymoon trip (home's entry) when Kotiya can set it to the nights.
  const hm = { first: null, honey: true, months: typeof a.mon === "number" ? [a.mon] : null }, ok = (slug: string) => !!trips[slug] && fits.has(slug);
  const honey = isHoneymoon(a) && ayurFirst(a.feel) && n ? goodPick(m.trips, { ...hm, n }, ok) ?? goodPick(m.trips, { ...hm, n: null }, ok) : null;
  const list = honey && honey !== t.slug ? [honey, ...more.filter((s) => s !== honey)] : more;
  return list.slice(0, 2).map((s) => trips[s]);
}

/** A shorter trip the guest's ticks keep longer than asked (Dulan, 2026-12-11): `short` asked nights could not be cut, so the trip
 * has `nights` nights; `thing` is the ticked thing in the way. Kotiya says Plan.keepFor ("To keep {thing}, this trip needs at least {n} nights."). */
export type KeepFor = { thing: string; short: number; nights: number };
export type KotiyaNights = { nd: number; xn: Record<string, number>; cut: Record<number, number>; sug: Record<string, string[]>; keep?: KeepFor };
/**
 * Kotiya's nights for the chosen trip (Dulan, 2026-12-11; liking.ts): longer = nights at the stops the guest likes most, each with a
 * liked add-on as its suggestion, the rest by the sea (nd); shorter = nights off the stays they like least, only where everything
 * still fits (cut, by route day; nd 0; longer stops 1 night short when a full trip would leave 1 night for a new beach, planHeld; `keep` when the guest's ticks stop a cut). Uses the ticks the trip offers. With `things`, a suggestion the guest could not add
 * (closed in their month, not for their group) is left out; where the nights go does not change.
 * A trip without stays (tests from the mockup) keeps the old rule: all by the sea, or `shorten` on the trip page (nd < 0).
 */
export function kotiyaNights(a: Answers, t: PlannerTrip, things?: Record<string, PlannerThing>): KotiyaNights {
  const n = nights(a), d = n ? n - t.nights : 0, none = { nd: 0, xn: {}, cut: {}, sug: {} };
  if (!d) return none;
  if (!t.stays) return { ...none, nd: d > 0 ? Math.min(RULES.maxLonger.value, d) : -Math.min(-d, t.maxShort) };
  const ask = kotiyaAsk(a, t);
  if (d < 0) {
    const { cut, done } = planShorter(t.stays, -d, ask);
    // A tick keeps the trip (Dulan, 2026-12-11): the trip stays chosen by tiles; when its ticks stop cuts the tiles alone would make, say which.
    const thing = done < Math.min(-d, canCut(a, t)) ? cutBlocker(t.stays, cut, ask) : null;
    return { ...none, cut, ...(thing ? { keep: { thing, short: -d - done, nights: t.nights - done } } : {}) };
  }
  // A tick never stops Kotiya short of the nights (Dulan, 2026-12-12): when the tiles-only plan (fitsFor's canHold) reaches further
  // than the plan with ticks, its placement is used. Ticked things stay in the trip; a longer trip never removes anything.
  let l = planHeld(t.stays, Math.min(RULES.maxLonger.value, d), ask, { east: t.east });
  const bare = (l.held < Math.min(RULES.maxLonger.value, d) && ask.ticks.length) ? planHeld(t.stays, Math.min(RULES.maxLonger.value, d), kotiyaAsk(a, t, false), { east: t.east }) : l;
  if (bare.held > l.held) l = bare;
  const ok = (id: string) => t.adds.includes(id) && !ask.ticks.includes(id) && (!things || addOk(a, things[id]));
  const sug = Object.fromEntries(Object.entries(l.sug).map(([p, ids]) => [p, ids.filter(ok)]).filter(([, ids]) => ids.length));
  return { nd: l.nd, xn: l.xn, cut: {}, sug };
}
/** Which line says where the nights are: "set" (the guest's nights are met), "keep" (a tick blocks a cut: Plan.keepFor replaces "closest"),
 * "fixed" (the Ayurveda Retreat asked for fewer nights than it can have: Plan.fixedMin, with the trip's name, replaces "closest"; Dulan, 2026-12-12),
 * "fixedMax" (a fixed Ayurveda trip at its longest, asked for more nights than it can hold: Plan.fixedMax "{trip} can be at most {n} nights."; Dulan, 2026-12-12)
 * or "closest" (Dulan, 2026-12-11). */
export const nightsNote = (nn: number, want: number, keep?: KeepFor, t?: Flagged) =>
  (nn === want ? "set" : keep ? "keep" : hasFlag(t, "fixed-nights") && nn > want ? "fixed"
    : hasFlag(t, "ayurveda") && nn < want ? "fixedMax" : "closest") as "set" | "keep" | "fixed" | "fixedMax" | "closest";
const sum = (r: Record<string | number, number>) => Object.values(r).reduce((x, k) => x + k, 0);
/** Nights added (> 0) or taken off (< 0) to meet the guest's nights: Kotiya's plan, so the nights may stop short when nothing more fits. */
export function nightsDelta(a: Answers, t: PlannerTrip) {
  const k = kotiyaNights(a, t);
  return k.nd + sum(k.xn) - sum(k.cut);
}

/**
 * The trips as they run in the guest's month (Dulan, 2026-12-12): a trip with a route per season becomes the route of that month
 * (its days, stays, tickets and extras; the link gets `route=`). No month, or no route runs then: the first route, as before.
 */
export function tripsFor<T extends PlannerTrip>(trips: Record<string, T>, mon: Answers["mon"], ayur = false): Record<string, T> {
  const m = tripsForMonth(trips, mon);
  if (ayur) return m;
  // A Month in the Sun without Ayurveda (Dulan, 2026-12-13): its treatment week is a beach stay like any other, so Kotiya may shorten it.
  return Object.fromEntries(Object.entries(m).map(([k, t]) => [k, treatmentOptional(t) && t.stays ? { ...t, stays: t.stays.map((s) => ({ ...s, treatment: false })) } : t]));
}
function tripsForMonth<T extends PlannerTrip>(trips: Record<string, T>, mon: Answers["mon"]): Record<string, T> {
  if (typeof mon !== "number" || !Object.values(trips).some((t) => t.routes?.length || t.swapped)) return trips;
  // Yala in Sep–Oct (Dulan, 2026-12-13): the route's swapped days in those months (swap.ts).
  const sw = <X extends PlannerTrip>(t: X): X => (t.swapped?.months.includes(mon) ? { ...t, ...t.swapped.trip, route: t.route, routes: t.routes, months: t.months, swapped: undefined, swap: t.swapped.ids } : t);
  return Object.fromEntries(Object.entries(trips).map(([k, t]) => {
    if (!t.routes?.length || t.months?.includes(mon)) return [k, sw(t)];
    const r = t.routes.find((x) => x.months?.includes(mon));
    return [k, r ? sw({ ...t, ...r.trip, months: r.months, routes: undefined, swapped: r.trip.swapped }) : sw(t)]; // the route's own swap, never the first route's
  }));
}

/** A nearby thing to suggest when an included one is closed (Dulan, 2026-12-06). */
// The first one open in the guest's month is offered: each thing's `openInstead` (seed/thing-chips.json; Minneriya: Kaudulla (Aug–Dec), else Hurulu, which has elephants all year; Dulan, 2026-12-11 and 2026-12-15).
/** The open swaps for the closed things in ids, in that month. */
export const swapsFor = (ids: string[], things: Record<string, PlannerThing>, mon: Answers["mon"]) =>
  [...new Set(ids.map((id) => (things[id]?.openInstead ?? []).find((s) => !!things[s] && !isOff(things[s], mon))).filter((id): id is string => !!id))].map((id) => things[id]);
export const isOff = (x: PlannerThing, mon: Answers["mon"]) => typeof mon === "number" && !!x.months && !x.months.includes(mon);

/** "Anything you'd love to do?": things this trip can add that suit the group and month; Kotiya's picks match the feeling. */
export function thingsFor(a: Answers, t: PlannerTrip, things: Record<string, PlannerThing>) {
  const tags = (a.feel ?? []).flatMap((f) => FEEL_TAGS[f] ?? []);
  const score = (x: PlannerThing) => x.feelings.filter((f) => tags.includes(f)).length;
  const list = [...new Set(t.adds)].map((id) => things[id]).filter((x): x is PlannerThing => addOk(a, x));
  const sorted = list.map((x, i) => ({ x, i, s: score(x) })).sort((p, q) => q.s - p.s || p.i - q.i).map((r) => r.x);
  return { list: sorted, included: [...new Set(t.included)].map((id) => things[id]).filter(Boolean), good: sorted.filter((x) => score(x) > 0).slice(0, 2).map((x) => x.id) };
}

/** The km Kotiya's beach nights add: the same beachPlan as the trip page, from the nights at each place after Kotiya's xn and cut
 * (a beach already full goes on to the next one, Dulan 2026-12-11). */
function beachKmOf(t: PlannerTrip, c: PlannerCost, nd: number, xn: Record<string, number>, cut: Record<number, number>) {
  const own: Record<string, number> = { ...xn };
  for (const s of t.stays ?? []) own[s.place] = (own[s.place] ?? 0) + s.nights - (cut[s.day] ?? 0);
  return beachKm(own, c.beach.last, nd, c.beach.east, (x, y) => c.beach.legs[x + "|" + y] ?? 0);
}

/** The price of the chosen trip with every answer applied (the price engine's priceTrip). */
export function planPrice(a: Answers, t: PlannerTrip, s: PriceSettings, prices: Record<string, ExperiencePrice>, vehicles: Record<string, VehicleCost> = {}) {
  const [ad] = people(a), { nd, xn, cut } = kotiyaNights(a, t), c = t.cost, drop = noClimb(a) ? t.hardInc : [], stopNights = sum(xn);
  const km = c && c.km - (noClimb(a) && t.hardInc.length ? c.noClimbKm ?? 0 : 0) + (nd > 0 ? beachKmOf(t, c, nd, xn, cut) : 0)
    + (a.do ?? []).reduce((x, id) => x + (c.addKm[id] ?? 0), 0);
  const cost = c && { km: km as number, tickets: c.tickets.filter((k) => !drop.some((x) => x.id === k.id)), vehicles };
  return priceTrip({ ...(cost ? { cost } : {}), adults: ad, childAges: childAges(a), level: a.level ?? "Boutique", beachNights: Math.max(0, nd), shorterBy: Math.max(0, -nd) + sum(cut), stopNights,
    tickets: (t.tickets ?? []).filter((k) => !drop.some((x) => x.id === k.id)),
    honeymoon: isHoneymoon(a), ayurvedaAddon: wantsAyur(a) && !t.treatment, treatment: treatmentFor(t, t.treatment, wantsAyur(a)), addOnIds: a.do ?? [], removed: drop }, t.nights, s, prices);
}

/** The answers as a trip-page link (/trips/<trip>?…), so "See my full trip" opens the trip set up for the guest: Kotiya's exact nights
 * (xn, nd beach nights, cut by route day) and the first suggestion per place (sug) (Dulan, 2026-12-11). */
export function planQuery(a: Answers, t: PlannerTrip, things?: Record<string, PlannerThing>) {
  const [ad] = people(a), ages = childAges(a), { nd, xn, cut, sug } = kotiyaNights(a, t, things), q = new URLSearchParams({ adults: String(ad), level: a.level ?? "Boutique" });
  if (ages.length) q.set("ages", ages.join(","));
  if (nd) q.set("nd", String(nd));
  const x = Object.entries(xn).map(([p, k]) => `${p}:${k}`).join(","); if (x) q.set("xn", x);
  const c = Object.entries(cut).map(([i, k]) => `${i}:${k}`).join(","); if (c) q.set("cut", c);
  const g = Object.entries(sug).map(([p, ids]) => `${p}:${ids[0]}`).join(","); if (g) q.set("sug", g);
  if (isHoneymoon(a)) q.set("hm", "1");
  if (a.mob === 1) q.set("mob", "1");
  if (noClimb(a) && t.hardInc.length) q.set("nc", "1");
  if (typeof a.mon === "number") q.set("mon", String(a.mon)); // day words by month on the trip page (Dulan, 2026-12-14)
  if (wantsAyur(a) && ayxAllowed(t, t.treatment)) q.set("ayx", "1");
  if (a.do?.length) q.set("adds", a.do.join(","));
  if (needsOf(a).length) q.set("needs", needsOf(a).join(","));
  if (t.route) q.set("route", t.route); // the route of the guest's month (Dulan, 2026-12-12)
  if (t.swap?.length) q.set("swap", t.swap.join(",")); // Udawalawe for Yala in Sep–Oct (Dulan, 2026-12-13)
  return q;
}

/**
 * A new pick changes only that answer (Dulan, 2026-12-10): a new group's follow-up questions and the holiday length
 * ("Help me choose") are asked again, and extras the new trip does not offer are asked again.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Kotiya 1's tests still pass its data; gone in S5b
export function applyPick(a: Answers, p: Partial<Answers>, ..._kotiya1: unknown[]): Answers {
  // Ticking extras keeps a trip tapped under "Also good" (review 2026-12-14): the extras were offered for that trip.
  const n: Answers = { ...a, ...(Object.keys(p).every((k) => k === "do" || k === "took") ? {} : { tpick: undefined }), ...p };
  // A taken extra-day suggestion becomes a normal tick once the nights, feelings or extras are answered again (Dulan, 2026-12-11):
  // its stop then keeps its "must still fit" protection on later cuts. Only the Add tap itself (nothing else changed) skips the re-plan.
  if (n.took && (["len", "hol", "feel", "do"] as const).some((k) => k in p)) delete n.took;
  if ("who" in p && p.who !== a.who) (["kids", "ages", "kage", "size", "ssize"] as const).forEach((x) => delete n[x]);
  if ("kids" in p && p.kids !== a.kids) delete n.kage; // another count of children: their ages again
  if ("len" in p && p.len !== "help") delete n.hol;
  // Kotiya 2.0 (switchover S5): the things to do are listed by the interests, so new interests ask that question again;
  // other changes keep the ticks (Kotiya 2.0 plans each must do, or says why it cannot)
  if ("feel" in p && JSON.stringify(p.feel) !== JSON.stringify(a.feel)) delete n.do;
  return tookInDo(n);
}

/**
 * The plan Back puts back after a change from "Your trip so far" that asks new questions (Dulan, 2026-12-10): the plan
 * from before the first such change, kept until every answer is in again.
 */
export const undoAfter = (editing: boolean, undo: Answers | null, before: Answers, after: Answers): Answers | null =>
  !nextStep(after) ? null : editing ? (undo ?? before) : undo;

/** A tapped "Also good" trip keeps the extras it also offers, plus its "Anything special?" ones (Dulan, 2026-12-10). */
export function pickTripAnswers(a: Answers, slug: string, trips: Record<string, PlannerTrip>, things: Record<string, PlannerThing>): Answers {
  trips = tripsFor(trips, a.mon, wantsAyur(a)); // the route of the guest's month (Dulan, 2026-12-12)
  const n = { ...a, tpick: slug }, t = trips[slug], ids = new Set(thingsFor(n, t, things).list.map((x) => x.id));
  const r: Answers = { ...n, do: [...new Set([...(a.do ?? []).filter((id) => ids.has(id)), ...chipAdds(n, t, things)])] };
  delete r.took; // a new trip: a taken suggestion becomes a normal tick (Dulan, 2026-12-11)
  return r;
}
