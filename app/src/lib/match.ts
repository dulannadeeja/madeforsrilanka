/**
 * Trip match (decisions.md 2026-12-05; the mockup's kMatch): scores every listed trip from its own days (things to do and their
 * feeling tags, nights at a beach stop), the group and the season, and returns the best fit plus a shorter and a longer trip,
 * each with 2 "why it fits" lines. One engine (Dulan, 2026-12-10): home "Plan your kind of trip" and the planner (planner.ts fitsFor) both rank
 * with rankTrips, with the same trip rule (tripAllowed) and the same pace by group (groupCalm), so the same answers give the same trip.
 * Checked against the mockup: match.test-data.json. Months are 0–11.
 */
import { HOME_PILLS, inSeason } from "./calendar";
import { RULES, type RuleName } from "@/lib/kotiya-rules";
import { FEEL_TAGS, type Feel } from "@/lib/trips/tiles";
import { BEACH, beachDays, beachPlan, dayLength, isDeparture, isEast, PLACE_WORDS, placeOf } from "@/lib/trips/days";
import { EAST_STOPS, HILL_STOPS } from "@/lib/trips/stops";
import { planLonger, planShorter, type LikeAsk, type Stay } from "@/lib/trips/liking";
import { treatmentOptional } from "@/lib/trips/treatment";
import { hasFlag, type Flagged } from "@/lib/trips/flags";

/** The "When?" chips (Dulan, 2026-12-05). The planner opens on the first month. The words are PlanKind.when.<key> in messages. */
/** Home's season pills (`calendar.json`). */
export const SEASONS = HOME_PILLS;
export type Season = keyof typeof SEASONS;

/** treat: an Ayurveda treatment day (its title says treatment or Ayurveda), for the Ayurveda tile (Dulan, 2026-12-10). */
export type MatchDay = { dayLabel: string; placeText: string; included: string[]; addOns: string[]; effort?: string; treat?: boolean };
export type MatchTrip = { slug: string; nights: number; whoFor: string[]; isPick: boolean; seasonType?: string | null;
  /** The trip's flags (trips.flags: honeymoon-only, family-named …; Dulan, 2026-12-15; `hasFlag`). */
  flags?: string[];
  /** The trip's main feeling: the first tile picks from the trips with its own main feeling (Dulan, 2026-12-14). null: none. */
  main?: Feel | null;
  /** When the first tile (or the Honeymooners group) picks this trip: nights and months (Dulan, 2026-12-14; `goodPick`). */
  goodFor?: GoodFor[];
  /** The trip has Ayurveda treatments: shown only when Ayurveda is ticked (tripAllowed), unless they are an option (OPTIONAL_TREATMENT). */
  treatment?: boolean;
  /** The trip's season type: great and OK months, and the note for an OK month. null = good all year. */
  season: { great: number[]; ok: number[]; okNote: string | null } | null; days: MatchDay[];
  /** A trip with a route per season (Ride the Waves): each route's months and days; `days` is the first route (Dulan, 2026-12-12). */
  routes?: MatchRoute[] };
/** One route of a trip with a route per season: the months it runs (0–11; null = any) and its days. */
export type MatchRoute = { variant: string; months: number[] | null; days: MatchDay[] };
/**
 * The route for the guest's time (Dulan, 2026-12-12): the route that runs in most of the guest's months (first route on a tie).
 * No time, or no route runs then: null, and the first route is used, as before.
 */
export function routeFor<R extends { months: readonly number[] | null }>(routes: readonly R[] | undefined, when: When | null | undefined): R | null {
  if (!routes?.length || !when) return null;
  const m = monthsOf(when);
  let best: R | null = null, most = 0;
  for (const r of routes) { const k = r.months ? m.filter((x) => r.months!.includes(x)).length : 0; if (k > most) { best = r; most = k; } }
  return best;
}
/** The days a trip has in the guest's time: its route by month, else its first route. */
export const daysFor = (T: Pick<MatchTrip, "days" | "routes">, when: When | null | undefined) => routeFor(T.routes, when)?.days ?? T.days;
/** months: the months it runs (0–11); null or missing = all year. */
export type MatchThing = { name: string; feelings: string[]; months?: readonly number[] | null };
/** One "why it fits" line: a thing to do on that day, or nights at a beach stop. */
export type Why = { day: string; add: boolean } & ({ thing: string; name: string } | { coast: number; place: string } | { treat: true });
export type Role = "best" | "shorter" | "longer" | "also";
/** only: a short-season trip (great in 1–2 months) shown for a wider time; the card says "Only in …" (Dulan, 2026-12-06). */
export type MatchResult = { slug: string; role: Role; why: Why[]; note: string | null; only: number[] | null };
/** when: a "When?" chip, or a list of months (the planner's arrival month). */
export type When = Season | readonly number[];
/** calm (Dulan, 2026-12-06): fewer = x`RULES.fewerHotelChanges` for mostly one-night stops at `nights` (default the trip's), noClimb = x`RULES.noHardClimbs` for a Hard day.
 * The planner (Dulan, 2026-12-11) passes the guest's tiles (`ask`) and each trip's stays (`stays`, by slug), so the nights are placed and cut as Kotiya will. */
export type Calm = { fewer: boolean; noClimb: boolean; nights?: number; ask?: LikeAsk; stays?: (slug: string) => Stay[] | undefined };
/** feel: 1 to 3 tiles, the first counts most (Dulan, 2026-12-10). who: a home group key (friends, couples, honeymoon, families, slow, solo).
 * hm: a honeymoon (also the "honeymoon" group); ayur: Ayurveda (also the Ayurveda tile) (tripAllowed). */
export type Ask = { feel: Feel[]; who?: string | null; when?: When | null; calm?: Calm | null; hm?: boolean; ayur?: boolean };
/** Trips only for honeymooners: the flag `honeymoon-only` ("Barefoot South Coast", the short one, suits anyone; Dulan, 2026-12-10 and 2026-12-15). */
export const honeymoonOnly = (t: Flagged) => hasFlag(t, "honeymoon-only");
/** Ayurveda is the first tile (Dulan, 2026-12-14: as the 2nd or 3rd tile the first tile's trip wins; Ayurveda is then an extra). */
export const ayurFirst = (feel?: readonly string[] | null) => feel?.[0] === "ayur";
/** Ayurveda trips only when Ayurveda is the first tile, honeymoon trips only for a honeymoon: on home and in the planner (Dulan, 2026-12-10, 2026-12-14). */
export const tripAllowed = (t: { slug: string; treatment?: unknown } & Flagged, ask: { hm?: boolean; ayur?: boolean; who?: string | null; feel?: readonly string[] }) =>
  (!!ask.ayur || ayurFirst(ask.feel) || !t.treatment || treatmentOptional(t)) && (!!ask.hm || ask.who === "honeymoon" || !honeymoonOnly(t));
/** Summer for the planner's fixed trips: most of the guest's months are May–Sep. */
const summer = (when: When | null | undefined) => { const m = when ? monthsOf(when) : []; return m.length > 0 && m.filter((x) => inSeason("south-west-monsoon", x)).length * 2 > m.length; };
/** One "good for" entry of a trip (Dulan, 2026-12-14; `seed/good-for.json`): the first tile (`for`, or "honeymoon" for the Honeymooners group)
 * picks the trip for min–max nights in these months (at least half of the guest's months). noMonth: also with no month; anyNights: picked even
 * when Kotiya cannot set it to the nights (it then says its own length); home: home's Best fit (home asks no nights). rank: the order they are checked. */
export type GoodFor = { for: string; rank: number; min?: number; max?: number; months?: number[]; noMonth?: boolean; anyNights?: boolean; home?: boolean };
/** The first-tile rule, part 1 (Dulan, 2026-12-14):
 * the first entry, by rank, for the guest's first tile or the Honeymooners group whose nights and months fit, and whose trip `ok` accepts
 * (home: the trip is ranked; Kotiya: it fits the nights unless `anyNights`). n null: home (only `home` entries, no nights). */
export function goodPick(trips: readonly MatchTrip[], g: { first?: string | null; honey: boolean; n: number | null; months: readonly number[] | null },
  ok: (slug: string, e: GoodFor) => boolean): string | null {
  const all = trips.flatMap((t) => (t.goodFor ?? []).map((e) => ({ slug: t.slug, e }))).sort((x, y) => x.e.rank - y.e.rank);
  const when = ({ e }: { e: GoodFor }) => (g.n === null ? !!e.home : (e.min ?? 0) <= g.n && g.n <= (e.max ?? Infinity))
    && (!g.months?.length ? !e.months || !!e.noMonth : !e.months || g.months.filter((m) => e.months!.includes(m)).length * 2 >= g.months.length);
  const pick = (is: (e: GoodFor) => boolean) => all.find((x) => is(x.e) && when(x) && ok(x.slug, x.e))?.slug ?? null;
  // Honeymooners with Ayurveda first get the Ayurveda trip a couple gets, and their honeymoon trip shows under "Also good";
  // when no Ayurveda trip fits, they get the honeymoon trip (Dulan, 2026-12-15).
  if (g.honey && ayurFirst([g.first ?? ""])) return pick((e) => e.for === g.first) ?? pick((e) => e.for === "honeymoon");
  return pick((e) => e.for === g.first || (e.for === "honeymoon" && g.honey));
}
/** The first-tile rule, part 2 (Dulan, 2026-12-14): no "good for" entry fits, so the first tile picks the best of the trips with its main feeling
 * (`MatchTrip.main`) that no season rule marks down (`marked`: the October rule or the rough south-west sea; confirmed by Dulan, 2026-12-15)
 * and that `near` accepts (Kotiya: nights changed by at most `RULES.mainFeelChange` of the trip's own; Dulan, 2026-12-15, expert review;
 * `pickTrip` says what happens when none is near).
 * `rows` are the trips left after the filter, best first. null: no such trip, so all trips compete. */
export function firstPick<R>(rows: readonly R[], slugOf: (r: R) => string, markedOf: (r: R) => boolean, first: string | null | undefined,
  mainOf: (slug: string) => Feel | null | undefined, near: (r: R) => boolean = () => true): R | null {
  return first ? rows.find((r) => mainOf(slugOf(r)) === first && !markedOf(r) && near(r)) ?? null : null;
}
/** The one way to choose the trip, on home and in Kotiya (review step D, Dulan 2026-12-15): the first-tile rule (`goodPick`, then `firstPick`),
 * else the best row. `rows` are the trips left after the filter, best first (home: every ranked trip; Kotiya: the trips that fit the nights).
 * `g`, `ok` and `near` are each side's own: home has no nights (n null) and accepts any ranked trip; Kotiya passes the nights and checks them.
 * null: no row and no "good for" trip. */
export function pickTrip<R>(trips: readonly MatchTrip[], rows: readonly R[], slugOf: (r: R) => string, markedOf: (r: R) => boolean,
  g: { first?: string | null; tiles?: readonly string[]; honey: boolean; n: number | null; months: readonly number[] | null; who?: string | null }, ok: (slug: string, e: GoodFor) => boolean,
  near?: (r: R) => boolean): { slug: string; how: "first" | "best" } | null {
  const gp = goodPick(trips, g, ok);
  if (gp) return { slug: gp, how: "first" };
  const mainOf = (slug: string) => trips.find((x) => x.slug === slug)?.main;
  // A main-feeling trip that is great in the guest's month goes first; one only "OK" then wins only when no great one fits
  // (Dulan, 2026-12-15, "Address all": the summer review).
  // Only trips listed for the guest's group count as "great" here (a family trip never jumps ahead for a couple).
  const great = (r: R) => {
    const t = trips.find((x) => x.slug === slugOf(r)), s = t?.season;
    const who = g.who === "honeymoon" ? "couples" : g.who;
    return (!who || !!t?.whoFor.includes(who)) && greatIn(s, g.months);
  };
  const both = (f: (r: R) => boolean) => firstPick(rows, slugOf, markedOf, g.first, mainOf, (r) => great(r) && f(r)) ?? firstPick(rows, slugOf, markedOf, g.first, mainOf, f);
  const anyMain = both(() => true), nearMain = near ? both(near) : anyMain;
  if (nearMain) return { slug: slugOf(nearMain), how: "first" };
  // The main-feeling trip needs a big change in nights: the best trip that needs only a small one and has another of the guest's tiles
  // as its main feeling; if none does, the main-feeling trip
  // after all (Dulan, 2026-12-15: "prefer a trip that fits the nights").
  const close = anyMain && near ? rows.find((r) => near(r) && !markedOf(r) && !!g.tiles?.includes(mainOf(slugOf(r)) ?? "")) : undefined;
  if (close) return { slug: slugOf(close), how: "best" };
  if (anyMain) return { slug: slugOf(anyMain), how: "first" };
  return rows.length ? { slug: slugOf(rows[0]), how: "best" } : null;
}
/** Things to do that count for the Ayurveda tile, besides treatment days. */
const AYUR_THINGS = ["ayurveda"];
/** Pace by group (Dulan, 2026-12-06), the same on home and in the planner: slow travellers and families with a child under 12
 * get fewer hotel changes; "How do you like to travel?" (pace) adds to it. Not answered yet: slow travellers also get no hard climbs
 * (home has no pace question). young: a child under 12 (home's family price is for a child of 8). */
export function groupCalm(who: string | null | undefined, o: { young?: boolean; pace?: readonly string[] | null } = {}): Calm {
  const p = o.pace ?? (who === "slow" ? ["noclimb"] : []);
  return { fewer: who === "slow" || (who === "families" && (o.young ?? true)) || p.includes("fewer"), noClimb: p.includes("noclimb") || p.includes("easy") };
}
const monthsOf = (w: When): readonly number[] => (typeof w === "string" ? SEASONS[w] : w);

/** A thing gives a tile: Ayurveda by its list, the others by the thing's feeling tags. */
const hasFeel = (things: Record<string, MatchThing>, id: string, f: Feel) =>
  !!things[id] && (f === "ayur" ? AYUR_THINGS.includes(id) : things[id].feelings.some((t) => FEEL_TAGS[f].includes(t)));
/** A night in the tea hills (Dulan, 2026-12-14: Tea Hills first needs one) and the east coast: from the database (places.stop_kind, coast; Dulan, 2026-12-15). */
const isHill = (place: string) => HILL_STOPS.includes(placeOf(place) ?? "");
const isEastStop = (place: string) => EAST_STOPS.includes(placeOf(place) ?? "");
/** Coast nights count as beach only in that coast's season (Dulan, 2026-12-05): east Apr–Sep, south and west Oct–Apr. */
const beachInSeason = (place: string, when: When | null | undefined) => {
  if (!when) return true;
  const m = monthsOf(when);
  return m.some((x) => inSeason(isEastStop(place) ? "east-coast-good" : "west-coast-good", x));
};

/** A rule with numbers takes its words and who decided from the rules table (`rules`), read each time, so they follow the numbers
 * (also after `setRules`). A rule without numbers keeps its own words. */
type Words = { rules: readonly RuleName[] } | { says: string; decided: string };
type Worded = { rules: readonly RuleName[]; readonly says: string; readonly decided: string };
const withWords = <E extends { id: string }>(list: (E & Words)[]): (E & Worded)[] => list.map((e) => ("rules" in e ? {
  ...e,
  get says() { return e.rules.map((k) => RULES[k].says).join(" "); },
  get decided() { return [...new Set(e.rules.map((k) => RULES[k].decided))].join("; "); },
} : { rules: [], ...e }) as E & Worded);
/** How many of the guest's months are great (or great or OK) for a trip. A season pill of several months needs at least `RULES.pillHalf`
 * of them (Dulan, 2026-12-15, home-answers review); one month (Kotiya) needs that month, as before. */
const share = (mo: readonly number[], hit: (m: number) => boolean) => mo.filter(hit).length >= Math.max(1, Math.ceil(mo.length * RULES.pillHalf.value - 1e-9));
export const greatIn = (s: MatchTrip["season"] | undefined, mo: readonly number[] | null | undefined) => !s || !mo?.length || share(mo, (m) => s.great.includes(m));
const shownIn = (s: MatchTrip["season"], mo: readonly number[] | null | undefined) => !s || !mo?.length || share(mo, (m) => s.great.includes(m) || s.ok.includes(m));
/** What the filter knows about a trip and the answers. */
type BanAsk = { trip: MatchTrip; tripDays: readonly { place: string }[]; feel: readonly string[]; hm: boolean; ayur: boolean; who: string | null | undefined;
  months: readonly number[] | null; ayurSummer: boolean };
/** Stage 1, the filter (rules clean-up step 2, Dulan 2026-12-14): every rule that rules a trip out, in one list. A trip any rule bans is never
 * scored, on home and in the planner. The scores (stage 2) only order the trips that are left. */
export const BANS = withWords<{ id: string; bans: (a: BanAsk) => boolean }>([
  { id: "ayurveda", says: "Trips with Ayurveda treatments only when Ayurveda is the first tile (or ticked), unless the treatments are an option.", decided: "Dulan, 2026-12-10, 2026-12-14",
    bans: (a) => !tripAllowed(a.trip, { ayur: a.ayur, feel: a.feel, hm: true }) },
  { id: "honeymoon", says: "Honeymoon trips only for honeymooners.", decided: "Dulan, 2026-12-10",
    bans: (a) => !tripAllowed(a.trip, { ayur: true, hm: a.hm }) },
  { id: "winterSunSummer", rules: ["winterSunSummer"],
    bans: (a) => a.ayurSummer && hasFlag(a.trip, "ayur-summer-long") },
  { id: "teaHills", says: "Tea Hills first: only trips that sleep in the hills.", decided: "Dulan, 2026-12-14",
    bans: (a) => a.feel[0] === "tea" && !a.tripDays.some((d) => isHill(d.place)) },
  { id: "families", says: "Families get only trips listed for families.", decided: "Dulan, 2026-12-05",
    bans: (a) => a.who === "families" && !a.trip.whoFor.includes("families") },
  { id: "month", says: "A trip with a season is left out in a month that is neither great nor OK for it; for a season of several months, when it is great or OK in fewer than half of them.", decided: "Dulan, 2026-12-05; several months: Dulan, 2026-12-15, home-answers review",
    bans: (a) => !shownIn(a.trip.season, a.months) },
]);
/** The first rule that bans this trip, or null. */
export const banOf = (a: BanAsk) => BANS.find((b) => b.bans(a))?.id ?? null;

/** What a score part knows about a trip and the answers. */
type ScoreAsk = { trip: MatchTrip; tripDays: readonly TripDay[]; days: readonly MatchDay[]; route: { variant?: string } | null;
  feel: readonly Feel[]; when: When | null | undefined; mo: readonly number[] | null; who: string | null | undefined; hm: boolean; calm: Ask["calm"];
  things: Record<string, MatchThing>; fit: number; focus: number; closed: readonly string[]; only: number[] | null };
/** Stage 2, the score (rules clean-up, review step C, Dulan 2026-12-15): every part of a trip's score, in one list, multiplied in this order.
 * A part of 1 changes nothing; under 1 lowers the trip, over 1 lifts it. Each trip keeps its parts (`parts`), so a reason can name them. */
export const SCORE = withWords<{ id: string; part: (c: ScoreAsk) => number }>([
  { id: "fewerHotelChanges", rules: ["fewerHotelChanges"],
    part: (c) => {
      if (!c.calm?.fewer) return 1;
      const o = { stays: c.calm.stays?.(c.trip.slug), ask: c.calm.ask, east: isEast(c.trip.seasonType, c.route?.variant) };
      return tooFast(paceOf([...c.days], c.trip.nights, c.calm.nights ?? c.trip.nights, o)) ? RULES.fewerHotelChanges.value : 1;
    } },
  { id: "noHardClimbs", rules: ["noHardClimbs"],
    part: (c) => (c.calm?.noClimb && c.days.some((d) => d.effort === "Hard") ? RULES.noHardClimbs.value : 1) },
  // October (Dulan, 2026-12-13): a guest who did not pick Beaches gets inland trips first: a trip loses twice the share of its nights spent at a
  // coast out of its season (in October the east coast), so beach trips don't win on their other things (4 of 14 nights there = x0.43).
  { id: "october", rules: ["octoberWetShare"],
    part: (c) => (c.mo && c.mo.some((x) => inSeason("october", x)) && !c.feel.includes("beach")
      ? Math.max(0, 1 - RULES.octoberWetShare.value * c.tripDays.reduce((x, d) => x + (d.coast && !beachInSeason(d.place, c.when) ? d.coast : 0), 0) / c.trip.nights) : 1) },
  // South-west sea in May–Sep (Dulan, 2026-12-14): rough, so a trip with 4 or more beach nights on that coast scores half when most of the guest's
  // months are May–Sep; still offered when nothing else fits. October keeps its own rule (confirmed by Dulan, 2026-12-15).
  { id: "roughSea", rules: ["roughSea"],
    part: (c) => (!!c.mo && c.mo.filter((x) => inSeason("south-west-monsoon", x)).length * 2 > c.mo.length
      && c.tripDays.reduce((x, d) => x + (d.coast && !isEastStop(d.place) ? d.coast : 0), 0) >= RULES.roughSea.value.nights ? RULES.roughSea.value.factor : 1) },
  { id: "tiles", rules: ["tileBase"], part: (c) => RULES.tileBase.value + c.fit },
  // Focus (Dulan, 2026-12-05): the share of the trip's days with something that fits a tapped tile, so a mostly-wildlife trip beats a mixed one.
  { id: "focus", rules: ["focusBase"], part: (c) => RULES.focusBase.value + (1 - RULES.focusBase.value) * c.focus },
  { id: "group", rules: ["groupNotListed"],
    part: (c) => (!c.who || c.trip.whoFor.includes(c.who) ? 1 : RULES.groupNotListed.value) },
  // A month neither great nor OK is a ban (BANS), so here: great 1, OK `RULES.monthOk`; no month and a trip great in only 1–2 months `RULES.shortSeasonNoMonth`.
  { id: "month", rules: ["monthOk", "shortSeasonNoMonth", "pillHalf"],
    part: (c) => (!c.trip.season ? 1 : c.when ? (greatIn(c.trip.season, monthsOf(c.when)) ? 1 : RULES.monthOk.value) : c.trip.season.great.length <= 2 ? RULES.shortSeasonNoMonth.value : 1) },
  { id: "shortSeason", rules: ["shortSeasonWider"],
    part: (c) => (c.only && c.when ? RULES.shortSeasonWider.value : 1) },
  { id: "tripLength", rules: ["shortTrip", "longTrip"],
    part: (c) => (c.trip.nights < RULES.shortTrip.value.under ? RULES.shortTrip.value.factor : c.trip.nights > RULES.longTrip.value.over ? RULES.longTrip.value.factor : 1) },
  { id: "closedThings", rules: ["closedThing"], part: (c) => RULES.closedThing.value ** c.closed.length },
  { id: "favourite", rules: ["favourite"], part: (c) => (c.trip.isPick ? RULES.favourite.value : 1) },
  // Honeymoon (Dulan, 2026-12-10): up to +25% for the share of days with a romantic thing to do.
  { id: "romance", rules: ["romance"],
    part: (c) => 1 + RULES.romance.value * (c.hm && c.tripDays.length ? c.tripDays.filter((d) => [...d.included, ...d.addOns].some((id) => c.things[id]?.feelings.includes("rom"))).length / c.tripDays.length : 0) },
]);
export type ScorePart = (typeof SCORE)[number]["id"];

type TripDay = MatchDay & { coast: number; place: string };
type Has = (id: string, f: Feel) => boolean;
/** A trip's days with their beach nights and stop, for the score. */
const tripDaysOf = (days: readonly MatchDay[]): TripDay[] =>
  days.map((d) => ({ ...d, coast: beachDays([d]), place: d.placeText.split(" to ").pop() ?? d.placeText }));

/** Does this thing count for this tile on this day? A beach thing only in that coast's season. */
const countsOn = (has: Has, id: string, f: Feel, d: TripDay, when: When | null | undefined) => has(id, f) && (f !== "beach" || beachInSeason(d.place, when));

/** How well the trip fills each tapped tile (0–1, in tap order), and the weighted fill (`RULES.tileWeights`).
 * Beaches: beach nights in season; Ayurveda: treatment nights (`RULES.treatmentDay`); every tile: its things, included or extra. */
function tileFill(tripDays: readonly TripDay[], feel: readonly Feel[], when: When | null | undefined, has: Has) {
  const inc = new Set(tripDays.flatMap((d) => d.included)), all = new Set([...inc, ...tripDays.flatMap((d) => d.addOns)]);
  const W = RULES.tileWeights.value, per = feel.map((f) => {
    let p = f === "beach" ? tripDays.reduce((a, d) => a + (beachInSeason(d.place, when) ? d.coast : 0), 0)
      : f === "ayur" ? tripDays.reduce((a, d) => a + (d.treat ? RULES.treatmentDay.value * dayLength(d.dayLabel) : 0), 0) : 0;
    for (const id of all) if (tripDays.some((d) => (d.included.includes(id) || d.addOns.includes(id)) && countsOn(has, id, f, d, when)))
      p += inc.has(id) ? RULES.thingIncluded.value : RULES.thingExtra.value;
    return Math.min(p, RULES.tileFull.value) / RULES.tileFull.value;
  });
  const ws = per.reduce((a, _, j) => a + W[j], 0);
  return { per, fit: ws ? per.reduce((a, x, j) => a + W[j] * x, 0) / ws : 0, included: inc };
}

/** Focus (Dulan, 2026-12-05): the share of the trip's days with something for a tapped tile, so a mostly-wildlife trip beats a mixed one. */
function focusShare(tripDays: readonly TripDay[], feel: readonly Feel[], when: When | null | undefined, has: Has) {
  const fits = (d: TripDay) => feel.some((f) => (f === "beach" && d.coast > 0 && beachInSeason(d.place, when)) || (f === "ayur" && !!d.treat)
    || [...d.included, ...d.addOns].some((id) => countsOn(has, id, f, d, when)));
  return feel.length && tripDays.length ? tripDays.filter(fits).length / tripDays.length : 1;
}

/** Short-season trips (Dulan, 2026-12-06): great in only 1–2 months. Only for a time that has a great month and other months too,
 * so the planner (one month) is unchanged. */
function shortSeasonOf(trip: MatchTrip, when: When | null | undefined): number[] | null {
  const g = trip.season?.great;
  if (!g || g.length < 1 || g.length > 2) return null;
  const mo = when ? monthsOf(when) : null;
  return !mo || (mo.some((x) => g.includes(x)) && mo.some((x) => !g.includes(x))) ? [...g] : null;
}

/** Every trip with its score, best first (score 0 left out). Stage 1, BANS, leaves trips out; stage 2, SCORE, multiplies the parts. */
export function rankTrips(ask: Ask, trips: MatchTrip[], things: Record<string, MatchThing>) {
  const { feel, when, calm } = ask;
  // Honeymooners are a couple for a trip's "who for" list, and also get honeymoon trips and romance (Dulan, 2026-12-10).
  const hm = !!ask.hm || ask.who === "honeymoon", who = ask.who === "honeymoon" ? "couples" : ask.who;
  const has: Has = (id, f) => hasFeel(things, id, f), mo = when ? monthsOf(when) : null;
  // May–Sep with Ayurveda: A Month in the Sun only from RULES.winterSunSummer nights (the planner's nights; home has none).
  const ayurSummer = (!!ask.ayur || ayurFirst(feel)) && summer(when) && (calm?.nights ?? 0) < RULES.winterSunSummer.value;
  return trips.map((trip) => {
    const route = routeFor(trip.routes, when), days = route?.days ?? trip.days; // the route of the guest's month (Dulan, 2026-12-12)
    return { trip, route, days, tripDays: tripDaysOf(days) };
  }).filter(({ trip, tripDays }) => !banOf({ trip, tripDays, feel, hm, ayur: !!ask.ayur, who, months: mo, ayurSummer })).map(({ trip, route, days, tripDays }) => {
    const { per, fit, included } = tileFill(tripDays, feel, when, has);
    // Closed things (Dulan, 2026-12-06): included things that run in none of the guest's months.
    const closed = mo ? [...included].filter((id) => { const x = things[id]?.months; return !!x && !x.some((m) => mo.includes(m)); }) : [];
    const only = shortSeasonOf(trip, when);
    const c: ScoreAsk = { trip, tripDays, days, route, feel, when, mo, who, hm, calm, things, fit, focus: focusShare(tripDays, feel, when, has), closed, only };
    const parts = Object.fromEntries(SCORE.map((x) => [x.id, x.part(c)])) as Record<ScorePart, number>;
    const score = SCORE.reduce((m, x) => m * parts[x.id], 1);
    return { trip, tripDays, fit, per, closed, only, marked: parts.october < 1 || parts.roughSea < 1, parts, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score || a.trip.nights - b.trip.nights || (a.trip.slug < b.trip.slug ? -1 : 1));
}
type Ranked = ReturnType<typeof rankTrips>[number];

/** Family-named trips last for every group but families (Dulan, 2026-12-15; all groups and no group since the home-answers review):
 * their rows leave out the family-named trips, unless nothing else is left. `who` is the match group ("solo", "couples"…; null: no group, "none").
 * The same rule on home (matchTrips) and in Kotiya (fitsFor). */
export function familyLast<R>(who: string | null | undefined, rows: R[], tripOf: (r: R) => Flagged | undefined): R[] {
  if (!RULES.familyNamed.value.who.includes(who ?? "none")) return rows;
  const rest = rows.filter((r) => !hasFlag(tripOf(r), "family-named"));
  return rest.length ? rest : rows;
}

/** Home's 3 cards: the best fit, a shorter and a longer trip (2+ nights apart, `RULES.otherTrips`), else the next good ones. */
function pickThree(scored: Ranked[], best: Ranked, feel: readonly Feel[]): [Ranked, Role][] {
  const O = RULES.otherTrips.value, ok = (r: Ranked) => !feel.length || r.fit >= best.fit * O.fit;
  // Shorter and longer: a trip whose main feeling is one of the guest's tiles first, so a history guest's longer trip is not a beach month
  // (Dulan, 2026-12-15, home-answers review); none: any trip that fits well enough, as before.
  const mine = (r: Ranked) => !feel.length || feel.includes(r.trip.main as Feel);
  const find = (is: (r: Ranked) => boolean) => scored.find((r) => ok(r) && mine(r) && is(r)) ?? scored.find((r) => ok(r) && is(r));
  const shorter = find((r) => r.trip.nights <= best.trip.nights - O.nights);
  const longer = find((r) => r.trip.nights >= best.trip.nights + O.nights);
  const pick: [Ranked, Role][] = [[best, "best"]];
  if (shorter) pick.push([shorter, "shorter"]);
  if (longer) pick.push([longer, "longer"]);
  for (const is of [mine, () => true]) for (const r of scored) { if (pick.length >= 3) break; if (ok(r) && is(r) && !pick.some((p) => p[0] === r)) pick.push([r, "also"]); }
  return pick;
}

/** The reasons one tile gives for a trip, in day order: its best beach in season, its treatment days, its things
 * (no tile: the trip's included things). */
function whyLines(r: Ranked, f: Feel | null, when: When | null | undefined, things: Record<string, MatchThing>, has: Has) {
  const L: (Why & { key: string })[] = [];
  if (f === "beach") {
    const d = r.tripDays.filter((x) => x.coast && beachInSeason(x.place, when)).sort((x, y) => y.coast - x.coast)[0];
    if (d) L.push({ key: `coast:${d.place}`, day: d.dayLabel, add: false, coast: d.coast, place: d.place });
  }
  if (f === "ayur") { const d = r.tripDays.find((x) => x.treat); if (d) L.push({ key: "treat", day: d.dayLabel, add: false, treat: true }); }
  for (const d of r.tripDays) for (const [id, add] of [...d.included.map((x) => [x, false] as const), ...d.addOns.map((x) => [x, true] as const)]) {
    const counts = f ? countsOn(has, id, f, d, when) : !add;
    if (counts && !L.some((y) => y.key === id) && things[id]) L.push({ key: id, day: d.dayLabel, add, thing: id, name: things[id].name });
  }
  return L;
}

/** Home's "Plan your kind of trip": 3 cards, each with 2 "why it fits" lines. */
export function matchTrips(ask: Ask, trips: MatchTrip[], things: Record<string, MatchThing>): MatchResult[] {
  const { feel, when } = ask;
  const has: Has = (id, f) => hasFeel(things, id, f);
  // Pace by group (groupCalm): home "Slow and easy" gets fewer moves and no hard climbs, families fewer moves.
  const scored = familyLast(ask.who, rankTrips({ ...ask, calm: ask.calm ?? groupCalm(ask.who) }, trips, things), (r) => r.trip);
  if (!scored.length) return [];
  // Best fit: the one choice of home and Kotiya (pickTrip), else the best score.
  const g = { first: feel[0], honey: !!ask.hm || ask.who === "honeymoon", n: null, months: when ? monthsOf(when) : null, who: ask.who };
  // A season of several months (not Kotiya's one month; Dulan, 2026-12-15, home-answers review): a "good for" trip must be great in at least
  // half of them (the Honeymooners' own trip excepted: it shows its month note); the first tile's main-feeling trip still wins (a great one first,
  // `pickTrip`) when it is great in half of them or at least OK in all of them; else the best trip
  // that is great in half of them, when one is left.
  const pill = (g.months?.length ?? 0) > 1, greatHalf = (r: Ranked) => !pill || greatIn(r.trip.season, g.months);
  const p = pickTrip(trips, scored, (r) => r.trip.slug, (r) => r.marked, g, (slug, e) => scored.some((r) => r.trip.slug === slug && (e.for === "honeymoon" || greatHalf(r))));
  const okAll = (r: Ranked) => !pill || !r.trip.season || g.months!.every((m) => r.trip.season!.great.includes(m) || r.trip.season!.ok.includes(m));
  const honeyOwn = (r: Ranked) => g.honey && !!r.trip.goodFor?.some((e) => e.for === "honeymoon");
  const best = (p?.how === "first" ? scored.find((r) => r.trip.slug === p.slug && (greatHalf(r) || okAll(r) || honeyOwn(r))) : undefined)
    ?? scored.find(greatHalf) ?? scored.find((r) => r.trip.slug === p?.slug) ?? scored[0];
  const used = new Set<string>();
  return pickThree(scored, best, feel).map(([r, role]) => {
    // 2 lines, one for each tile tapped (a lone tile fills both). Different lines on each card (Dulan, 2026-12-06):
    // a thing or a coast already shown on a card above is used only when nothing else fits.
    const per = (feel.length ? feel : [null]).map((f) => whyLines(r, f, when, things, has)), seen = new Set<string>(), why: Why[] = [];
    for (const fresh of [true, false]) for (let k = 0; why.length < 2 && k < 6; k++) for (const L of per) {
      const y = L.find((x) => !seen.has(x.key) && !(fresh && used.has(x.key)));
      if (y && why.length < 2) { seen.add(y.key); const { key: _k, ...w } = y; void _k; why.push(w); }
    }
    seen.forEach((x) => used.add(x));
    return { slug: r.trip.slug, role, why, note: when && r.parts.month < 1 ? r.trip.season?.okNote ?? null : null, only: r.only };
  });
}

/**
 * Nights at each stop when the trip is set to n nights (Dulan, 2026-12-06; the mockup's kPace), the same as the trip page (days.ts).
 * With the trip's stays and the guest's tiles (Kotiya; Dulan, 2026-12-11): nights are added and cut by what the guest likes
 * (planLonger, planShorter in liking.ts), the rest by the sea, at most 6 in one beach, then a second beach (beachPlan).
 * Without them (home, at the trip's own nights): a shorter trip takes nights off the beach first, then the longest stay; extra nights go by the sea.
 */
export function paceOf(days: MatchDay[], tripNights: number, n: number, o: { stays?: Stay[]; ask?: LikeAsk; east?: boolean } = {}) {
  const at = (t: string) => { const p = t.split(" to "); return PLACE_WORDS.find((x) => p[p.length - 1].includes(x[0]))?.[1] ?? null; };
  const order: string[] = [], m: Record<string, number> = {};
  const put = (p: string, k: number) => { if (!(p in m)) { order.push(p); m[p] = 0; } m[p] += k; };
  let sea = n - tripNights;
  if (o.stays && o.ask) {
    for (const s of o.stays) put(s.place, s.nights);
    if (n < tripNights) { const { cut } = planShorter(o.stays, tripNights - n, o.ask); for (const s of o.stays) m[s.place] -= cut[s.day] ?? 0; }
    if (n > tripNights) { const l = planLonger(o.stays, n - tripNights, o.ask, { east: o.east }); for (const [p, k] of Object.entries(l.xn)) m[p] += k; sea = l.nd; }
  } else {
    let last = "airport";
    for (const d of days) {
      if (isDeparture(d)) continue;
      const p = at(d.placeText) ?? last; last = p;
      put(p, dayLength(d.dayLabel));
    }
    const bonus = (p: string) => (BEACH.includes(p) ? 100 : 0) + m[p];
    for (let k = tripNights - n; k > 0; k--) {
      let best: string | null = null;
      for (const p of order) if (m[p] >= 2 && (!best || bonus(p) > bonus(best))) best = p;
      if (!best) break;
      m[best]--;
    }
  }
  if (sea > 0) for (const [b, k] of beachPlan(m, sea, o.east)) put(b, k);
  const stays = order.map((p) => m[p]);
  return { stops: stays.length, ones: stays.filter((x) => x === 1).length, nights: stays.reduce((a, x) => a + x, 0) };
}
/** More than half the stops are one night. */
export const tooFast = (p: ReturnType<typeof paceOf>) => p.ones * 2 > p.stops;
