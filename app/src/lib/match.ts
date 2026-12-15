/**
 * Trip match (decisions.md 2026-12-05; the mockup's kMatch): scores every listed trip from its own days (things to do and their
 * feeling tags, nights at a beach stop), the group and the season, and returns the best fit plus a shorter and a longer trip,
 * each with 2 "why it fits" lines. One engine (Dulan, 2026-12-10): home "Plan your kind of trip" and the planner (planner.ts fitsFor) both rank
 * with rankTrips, with the same trip rule (tripAllowed) and the same pace by group (groupCalm), so the same answers give the same trip.
 * Checked against the mockup: match.test-data.json. Months are 0–11.
 */
import { HOME_PILLS, inSeason as inMonths } from "./calendar";
import { RULES } from "@/lib/kotiya-rules";
import { AYUR_SUMMER_LONG, FEEL_TAGS, TILE_WEIGHT, type Feel } from "@/lib/trips/tiles";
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
/** calm (Dulan, 2026-12-06): fewer = x`FEWER` (-60% since 2026-12-14) for mostly one-night stops at `nights` (default the trip's), noClimb = -40% for a Hard day.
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
const summer = (when: When | null | undefined) => { const m = when ? monthsOf(when) : []; return m.length > 0 && m.filter((x) => inMonths("south-west-monsoon", x)).length * 2 > m.length; };
/** One "good for" entry of a trip (Dulan, 2026-12-14; `seed/good-for.json`): the first tile (`for`, or "honeymoon" for the Honeymooners group)
 * picks the trip for min–max nights in these months (at least half of the guest's months). noMonth: also with no month; anyNights: picked even
 * when Kotiya cannot set it to the nights (it then says its own length); home: home's Best fit (home asks no nights). rank: the order they are checked. */
export type GoodFor = { for: string; rank: number; min?: number; max?: number; months?: number[]; noMonth?: boolean; anyNights?: boolean; home?: boolean };
/** The first-tile rule, part 1 (Dulan, 2026-12-14; replaces the Ayurveda night ranges, the honeymoon trips and the tea and wildlife trips):
 * the first entry, by rank, for the guest's first tile or the Honeymooners group whose nights and months fit, and whose trip `ok` accepts
 * (home: the trip is ranked; Kotiya: it fits the nights unless `anyNights`). n null: home (only `home` entries, no nights). */
export function goodPick(trips: readonly MatchTrip[], g: { first?: string | null; honey: boolean; n: number | null; months: readonly number[] | null },
  ok: (slug: string, e: GoodFor) => boolean): string | null {
  const all = trips.flatMap((t) => (t.goodFor ?? []).map((e) => ({ slug: t.slug, e }))).sort((x, y) => x.e.rank - y.e.rank);
  const fits = ({ e }: { e: GoodFor }) => (e.for === g.first || (e.for === "honeymoon" && g.honey))
    && (g.n === null ? !!e.home : (e.min ?? 0) <= g.n && g.n <= (e.max ?? Infinity))
    && (!g.months?.length ? !e.months || !!e.noMonth : !e.months || g.months.filter((m) => e.months!.includes(m)).length * 2 >= g.months.length);
  return all.find((x) => fits(x) && ok(x.slug, x.e))?.slug ?? null;
}
/** The first-tile rule, part 2 (Dulan, 2026-12-14): no "good for" entry fits, so the first tile picks the best of the trips with its main feeling
 * (`MatchTrip.main`) that no season rule marks down (`marked`: the October rule or the rough south-west sea; confirmed by Dulan, 2026-12-15).
 * `rows` are the trips left after the filter, best first. null: no trip has that main feeling, so all trips compete. */
export function firstPick<R>(rows: readonly R[], slugOf: (r: R) => string, markedOf: (r: R) => boolean, first: string | null | undefined,
  mainOf: (slug: string) => Feel | null | undefined): R | null {
  return first ? rows.find((r) => mainOf(slugOf(r)) === first && !markedOf(r)) ?? null : null;
}
/** The one way to choose the trip, on home and in Kotiya (review step D, Dulan 2026-12-15): the first-tile rule (`goodPick`, then `firstPick`),
 * else the best row. `rows` are the trips left after the filter, best first (home: every ranked trip; Kotiya: the trips that fit the nights).
 * `g` and `ok` are each side's own: home has no nights (n null) and accepts any ranked trip; Kotiya passes the nights and checks them.
 * null: no row and no "good for" trip. */
export function pickTrip<R>(trips: readonly MatchTrip[], rows: readonly R[], slugOf: (r: R) => string, markedOf: (r: R) => boolean,
  g: { first?: string | null; honey: boolean; n: number | null; months: readonly number[] | null }, ok: (slug: string, e: GoodFor) => boolean): { slug: string; how: "first" | "best" } | null {
  const gp = goodPick(trips, g, ok);
  if (gp) return { slug: gp, how: "first" };
  const fp = firstPick(rows, slugOf, markedOf, g.first, (slug) => trips.find((x) => x.slug === slug)?.main);
  if (fp) return { slug: slugOf(fp), how: "first" };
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

/** The tiles' weights in tap order: 100%, 60%, 40% (up to 3 tiles, Dulan 2026-12-10). */
const WEIGHT = TILE_WEIGHT;
/** A thing gives a tile: Ayurveda by its list, the others by the thing's feeling tags. */
const hasFeel = (things: Record<string, MatchThing>, id: string, f: Feel) =>
  !!things[id] && (f === "ayur" ? AYUR_THINGS.includes(id) : things[id].feelings.some((t) => FEEL_TAGS[f].includes(t)));
/** Coast nights count as beach only in that coast's season (Dulan, 2026-12-05; mockup kmInSeason): east Apr–Sep, south and west Oct–Apr. */
/** A night in the tea hills (Dulan, 2026-12-14: Tea Hills first needs one) and the east coast: from the database (places.stop_kind, coast; Dulan, 2026-12-15). */
const isHill = (place: string) => HILL_STOPS.includes(placeOf(place) ?? "");
const isEastStop = (place: string) => EAST_STOPS.includes(placeOf(place) ?? "");
/** May–Sep: x`SW_ROUGH` for a trip with `SW_ROUGH_NIGHTS` or more south-west beach nights (Dulan, 2026-12-14). */
export const SW_ROUGH = RULES.roughSea.value.factor, SW_ROUGH_NIGHTS = RULES.roughSea.value.nights;
const inSeason = (place: string, when: When | null | undefined) => {
  if (!when) return true;
  const m = monthsOf(when);
  return m.some((x) => inMonths(isEastStop(place) ? "east-coast-good" : "west-coast-good", x));
};

/** What the filter knows about a trip and the answers. */
type BanAsk = { T: MatchTrip; D: readonly { place: string }[]; feel: readonly string[]; hm: boolean; ayur: boolean; who: string | null | undefined;
  months: readonly number[] | null; ayurSummer: boolean };
/** Stage 1, the filter (rules clean-up step 2, Dulan 2026-12-14): every rule that rules a trip out, in one list. A trip any rule bans is never
 * scored, on home and in the planner. The scores (stage 2) only order the trips that are left. */
export const BANS: readonly { id: string; says: string; decided: string; bans: (a: BanAsk) => boolean }[] = [
  { id: "ayurveda", says: "Trips with Ayurveda treatments only when Ayurveda is the first tile (or ticked), unless the treatments are an option.", decided: "Dulan, 2026-12-10, 2026-12-14",
    bans: (a) => !tripAllowed(a.T, { ayur: a.ayur, feel: a.feel, hm: true }) },
  { id: "honeymoon", says: "Honeymoon trips only for honeymooners.", decided: "Dulan, 2026-12-10",
    bans: (a) => !tripAllowed(a.T, { ayur: true, hm: a.hm }) },
  { id: "winterSunSummer", says: "With Ayurveda in May–Sep, Winter Sun only for 29 nights or more.", decided: "Dulan, 2026-12-13",
    bans: (a) => a.ayurSummer && hasFlag(a.T, "ayur-summer-long") },
  { id: "teaHills", says: "Tea Hills first: only trips that sleep in the hills.", decided: "Dulan, 2026-12-14",
    bans: (a) => a.feel[0] === "tea" && !a.D.some((d) => isHill(d.place)) },
  { id: "families", says: "Families get only trips listed for families.", decided: "Dulan, 2026-12-05",
    bans: (a) => a.who === "families" && !a.T.whoFor.includes("families") },
  { id: "month", says: "A trip with a season is left out in a month that is neither great nor OK for it.", decided: "Dulan, 2026-12-05",
    bans: (a) => !!a.T.season && !!a.months && !a.months.some((x) => a.T.season!.great.includes(x) || a.T.season!.ok.includes(x)) },
];
/** The first rule that bans this trip, or null. */
export const banOf = (a: BanAsk) => BANS.find((b) => b.bans(a))?.id ?? null;

/** Focus weight: a trip with no fitting day keeps 60% of its score (tested over 1,110 asks, 2026-12-05). */
const FB = RULES.focusBase.value;
/** "Fewer hotel changes": a trip with too many one-night stops scores x0.4 (-60%; was x0.6; Dulan 2026-12-14, the number is the builder's, to confirm). */
export const FEWER = RULES.fewerHotelChanges.value;
/** What a score part knows about a trip and the answers. */
type ScoreAsk = { T: MatchTrip; D: readonly (MatchDay & { coast: number; place: string })[]; days: readonly MatchDay[]; route: { variant?: string } | null;
  feel: readonly Feel[]; when: When | null | undefined; mo: readonly number[] | null; who: string | null | undefined; hm: boolean; calm: Ask["calm"];
  things: Record<string, MatchThing>; fit: number; focus: number; closed: readonly string[]; only: number[] | null };
/** Stage 2, the score (rules clean-up, review step C, Dulan 2026-12-15): every part of a trip's score, in one list, multiplied in this order.
 * A part of 1 changes nothing; under 1 lowers the trip, over 1 lifts it. Each trip keeps its parts (`parts`), so a reason can name them. */
export const SCORE: readonly { id: string; says: string; decided: string; part: (c: ScoreAsk) => number }[] = [
  { id: "fewerHotelChanges", says: "\"Fewer hotel changes\": a trip with mostly one-night stops scores x0.4.", decided: "Dulan, 2026-12-14",
    part: (c) => (c.calm?.fewer && tooFast(paceOf([...c.days], c.T.nights, c.calm.nights ?? c.T.nights, { stays: c.calm.stays?.(c.T.slug), ask: c.calm.ask, east: isEast(c.T.seasonType, c.route?.variant) })) ? FEWER : 1) },
  { id: "noHardClimbs", says: "\"No hard climbs\": a trip with a Hard day scores x0.6.", decided: "Dulan, 2026-12-06",
    part: (c) => (c.calm?.noClimb && c.days.some((d) => d.effort === "Hard") ? RULES.noHardClimbs.value : 1) },
  // October (Dulan, 2026-12-13): a guest who did not pick Beaches gets inland trips first: a trip loses twice the share of its nights spent at a
  // coast out of its season (in October the east coast), so beach trips don't win on their other things (4 of 14 nights there = x0.43).
  { id: "october", says: "October, no Beaches tile: a trip loses twice its share of nights on the wet coast.", decided: "Dulan, 2026-12-13 (number: builder)",
    part: (c) => (c.mo && c.mo.some((x) => inMonths("october", x)) && !c.feel.includes("beach")
      ? Math.max(0, 1 - RULES.octoberWetShare.value * c.D.reduce((x, d) => x + (d.coast && !inSeason(d.place, c.when) ? d.coast : 0), 0) / c.T.nights) : 1) },
  // South-west sea in May–Sep (Dulan, 2026-12-14): rough, so a trip with 4 or more beach nights on that coast scores half when most of the guest's
  // months are May–Sep; still offered when nothing else fits. October keeps its own rule (confirmed by Dulan, 2026-12-15).
  { id: "roughSea", says: "May–Sep: a trip with 4+ south-west beach nights scores half.", decided: "Dulan, 2026-12-14",
    part: (c) => (!!c.mo && c.mo.filter((x) => inMonths("south-west-monsoon", x)).length * 2 > c.mo.length
      && c.D.reduce((x, d) => x + (d.coast && !isEastStop(d.place) ? d.coast : 0), 0) >= SW_ROUGH_NIGHTS ? SW_ROUGH : 1) },
  { id: "tiles", says: "How well the trip fills the tapped tiles (0.15 + the weighted fill, 0–1).", decided: "Dulan, 2026-12-05", part: (c) => 0.15 + c.fit },
  // Focus (Dulan, 2026-12-05): the share of the trip's days with something that fits a tapped tile, so a mostly-wildlife trip beats a mixed one.
  { id: "focus", says: "The share of days with something for the tiles (a trip with none keeps 60%).", decided: "builder, 2026-12-05 (tested over 1,110 asks)", part: (c) => FB + (1 - FB) * c.focus },
  { id: "group", says: "A trip not listed for the guest's group scores half.", decided: "Dulan, 2026-12-05",
    part: (c) => (!c.who || c.T.whoFor.includes(c.who) ? 1 : RULES.groupNotListed.value) },
  // A month neither great nor OK is a ban (BANS), so here: great 1, OK x0.7; no month and a trip great in only 1–2 months x0.6.
  { id: "month", says: "An OK month (not great) scores x0.7; no month and a short-season trip x0.6.", decided: "Dulan, 2026-12-05",
    part: (c) => (!c.T.season ? 1 : c.when ? (monthsOf(c.when).some((x) => c.T.season!.great.includes(x)) ? 1 : RULES.monthOk.value) : c.T.season.great.length <= 2 ? RULES.shortSeasonNoMonth.value : 1) },
  { id: "shortSeason", says: "A trip great in only 1–2 months, when the guest's time has other months too, scores x0.6.", decided: "Dulan, 2026-12-06",
    part: (c) => (c.only && c.when ? RULES.shortSeasonWider.value : 1) },
  { id: "tripLength", says: "Home only: a trip under 5 nights x0.8, over 16 nights x0.85.", decided: "Dulan, 2026-12-05",
    part: (c) => (c.T.nights < RULES.shortTrip.value.under ? RULES.shortTrip.value.factor : c.T.nights > RULES.longTrip.value.over ? RULES.longTrip.value.factor : 1) },
  { id: "closedThings", says: "-15% for each included thing closed in all the guest's months.", decided: "Dulan, 2026-12-06", part: (c) => RULES.closedThing.value ** c.closed.length },
  { id: "favourite", says: "Kotiya's favourite trip scores x1.05.", decided: "Dulan, 2026-12-05", part: (c) => (c.T.isPick ? RULES.favourite.value : 1) },
  // Honeymoon (Dulan, 2026-12-10): up to +25% for the share of days with a romantic thing to do.
  { id: "romance", says: "Honeymooners: up to +25% for the share of romantic days.", decided: "Dulan, 2026-12-10",
    part: (c) => 1 + RULES.romance.value * (c.hm && c.D.length ? c.D.filter((d) => [...d.included, ...d.addOns].some((id) => c.things[id]?.feelings.includes("rom"))).length / c.D.length : 0) },
];
export type ScorePart = (typeof SCORE)[number]["id"];

/** Every trip with its score, best first (score 0 left out: a bad month, or not for families). The mockup's kRank. */
export function rankTrips(ask: Ask, trips: MatchTrip[], things: Record<string, MatchThing>) {
  const { feel, when, calm } = ask;
  // Honeymooners are a couple for a trip's "who for" list, and also get honeymoon trips and romance (Dulan, 2026-12-10).
  const hm = !!ask.hm || ask.who === "honeymoon", who = ask.who === "honeymoon" ? "couples" : ask.who;
  const has = (id: string, f: Feel) => hasFeel(things, id, f);
  // May–Sep with Ayurveda: the Retreat keeps up to 28 nights; Winter Sun only from 29 (the planner's nights; home has none) (Dulan, 2026-12-13).
  const ayurSummer = (!!ask.ayur || ayurFirst(feel)) && summer(when) && (calm?.nights ?? 0) < AYUR_SUMMER_LONG;
  const mo0 = when ? monthsOf(when) : null;
  // Stage 1, the filter (rules clean-up step 2): a trip a rule in BANS rules out is never scored.
  return trips.map((T) => {
    const route = routeFor(T.routes, when), days = route?.days ?? T.days; // the route of the guest's month (Dulan, 2026-12-12)
    const D = days.map((d) => ({ ...d, coast: beachDays([d]), place: d.placeText.split(" to ").pop() ?? d.placeText }));
    return { T, route, days, D };
  }).filter(({ T, D }) => !banOf({ T, D, feel, hm, ayur: !!ask.ayur, who, months: mo0, ayurSummer })).map(({ T, route, days, D }) => {
    const inc = new Set(D.flatMap((d) => d.included)), all = new Set([...inc, ...D.flatMap((d) => d.addOns)]);
    let fs = 0, ws = 0;
    const per: number[] = []; // each tile's fill, 0–1, in tap order (the reasons, rules clean-up step 3)
    feel.forEach((f, j) => {
      // Ayurveda: 2 points for each treatment day (a "Day 2–11" day counts its nights).
      let p = f === "beach" ? D.reduce((a, d) => a + (inSeason(d.place, when) ? d.coast : 0), 0) : f === "ayur" ? D.reduce((a, d) => a + (d.treat ? RULES.treatmentDay.value * dayLength(d.dayLabel) : 0), 0) : 0;
      all.forEach((id) => { if (has(id, f) && (f !== "beach" || D.some((d) => (d.included.includes(id) || d.addOns.includes(id)) && inSeason(d.place, when)))) p += inc.has(id) ? RULES.thingIncluded.value : RULES.thingExtra.value; }); // beach things too: only in that coast's season
      per.push(Math.min(p, RULES.tileFull.value) / RULES.tileFull.value);
      fs += WEIGHT[j] * per[j]; ws += WEIGHT[j];
    });
    // Focus (Dulan, 2026-12-05): the share of the trip's days with something that fits a tapped tile, so a mostly-wildlife trip beats a mixed one
    const fitDay = (d: (typeof D)[number]) => feel.some((f) => (f === "beach" && d.coast > 0 && inSeason(d.place, when)) || (f === "ayur" && !!d.treat) ||
      [...d.included, ...d.addOns].some((id) => has(id, f) && (f !== "beach" || inSeason(d.place, when))));
    const focus = feel.length && D.length ? D.filter(fitDay).length / D.length : 1;
    const mo = when ? monthsOf(when) : null, ft = T.season;
    // Short-season trips (Dulan, 2026-12-06): great in only 1–2 months. Only for a time that has a great month and other months too,
    // so the planner (one month) is unchanged.
    const only = ft && ft.great.length >= 1 && ft.great.length <= 2 && (!when || (monthsOf(when).some((x) => ft.great.includes(x)) && monthsOf(when).some((x) => !ft.great.includes(x)))) ? [...ft.great] : null;
    // Closed things (Dulan, 2026-12-06): included things that run in none of the guest's months.
    const closed = mo ? [...inc].filter((id) => { const x = things[id]?.months; return !!x && !x.some((m) => mo.includes(m)); }) : [];
    const c: ScoreAsk = { T, D, days, route, feel, when, mo, who, hm, calm, things, fit: ws ? fs / ws : 0, focus, closed, only };
    // Stage 2, the score: the parts of SCORE multiplied in their order (rules clean-up, review step C).
    const parts = SCORE.map((x) => [x.id, x.part(c)] as const), score = parts.reduce((m, [, v]) => m * v, 1);
    const part = Object.fromEntries(parts) as Record<ScorePart, number>;
    return { T, D, sf: part.month, fit: c.fit, per, lf: part.tripLength, closed, only, marked: part.october < 1 || part.roughSea < 1, parts: part, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score || a.T.nights - b.T.nights || (a.T.slug < b.T.slug ? -1 : 1));
}

/** Family-named trips last for solo and friends (Dulan, 2026-12-15): their rows leave out the family-named trips, unless nothing else is left.
 * `who` is the match group ("solo", "friends"). The same rule on home (matchTrips) and in Kotiya (fitsFor). */
export function familyLast<R>(who: string | null | undefined, rows: R[], tripOf: (r: R) => Flagged | undefined): R[] {
  if (!who || !RULES.familyNamed.value.who.includes(who)) return rows;
  const rest = rows.filter((r) => !hasFlag(tripOf(r), "family-named"));
  return rest.length ? rest : rows;
}

export function matchTrips(ask: Ask, trips: MatchTrip[], things: Record<string, MatchThing>): MatchResult[] {
  const { feel, when } = ask;
  const has = (id: string, f: Feel) => hasFeel(things, id, f);
  // Pace by group (groupCalm): home "Slow and easy" gets fewer moves and no hard climbs, families fewer moves.
  const scored = familyLast(ask.who, rankTrips({ ...ask, calm: ask.calm ?? groupCalm(ask.who) }, trips, things), (r) => r.T);
  if (!scored.length) return [];
  type R = (typeof scored)[number];
  // Best fit: the one choice of home and Kotiya (pickTrip: "good for", then the first tile's main feeling; review step D), else the best score.
  const p = pickTrip(trips, scored, (r) => r.T.slug, (r) => r.marked, { first: feel[0], honey: !!ask.hm || ask.who === "honeymoon", n: null, months: when ? monthsOf(when) : null },
    (slug) => scored.some((r) => r.T.slug === slug));
  const b = scored.find((r) => r.T.slug === p?.slug) ?? scored[0], ok = (r: R) => !feel.length || r.fit >= b.fit / 2;
  const sh = scored.find((r) => ok(r) && r.T.nights <= b.T.nights - 2), lo = scored.find((r) => ok(r) && r.T.nights >= b.T.nights + 2);
  const pick: [R, Role][] = [[b, "best"]];
  if (sh) pick.push([sh, "shorter"]);
  if (lo) pick.push([lo, "longer"]);
  for (const r of scored) { if (pick.length >= 3) break; if (ok(r) && !pick.some((p) => p[0] === r)) pick.push([r, "also"]); }

  const used = new Set<string>();
  return pick.map(([r, role]) => {
    // Why it fits: 2 lines, one for each tile tapped (a lone tile fills both); no tile: the trip's first 2 included things.
    const lines = (f: Feel | null) => {
      const L: (Why & { key: string })[] = [];
      if (f === "beach") {
        const d = r.D.filter((x) => x.coast && inSeason(x.place, when)).sort((x, y) => y.coast - x.coast)[0];
        if (d) L.push({ key: `coast:${d.place}`, day: d.dayLabel, add: false, coast: d.coast, place: d.place });
      }
      if (f === "ayur") { const d = r.D.find((x) => x.treat); if (d) L.push({ key: "treat", day: d.dayLabel, add: false, treat: true }); }
      for (const d of r.D) for (const [id, add] of [...d.included.map((x) => [x, false] as const), ...d.addOns.map((x) => [x, true] as const)]) {
        if ((!f || has(id, f)) && (f !== "beach" || inSeason(d.place, when)) && (f || !add) && !L.some((y) => y.key === id) && things[id]) L.push({ key: id, day: d.dayLabel, add, thing: id, name: things[id].name });
      }
      return L;
    };
    // Different lines on each card (Dulan, 2026-12-06): a thing or a coast already shown on a card above is used only when nothing else fits.
    const per = (feel.length ? feel : [null]).map(lines), seen = new Set<string>(), why: Why[] = [];
    for (const fresh of [true, false]) for (let k = 0; why.length < 2 && k < 6; k++) for (const L of per) {
      const y = L.find((x) => !seen.has(x.key) && !(fresh && used.has(x.key)));
      if (y && why.length < 2) { seen.add(y.key); const { key: _k, ...w } = y; void _k; why.push(w); }
    }
    seen.forEach((x) => used.add(x));
    return { slug: r.T.slug, role, why, note: when && r.sf < 1 ? r.T.season?.okNote ?? null : null, only: r.only };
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
