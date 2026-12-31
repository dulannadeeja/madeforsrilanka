import "server-only";
import { cache } from "react";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { costModelOn, optionSelling, priceTrip, settingsFromRows, type HotelLevel, type ExperiencePrice, type TicketPrice, type TripCost } from "@/lib/pricing";
import { tripMonths, type SeasonType } from "@/lib/seasons";
import { beachDays, hardDays, isEast, type Day } from "@/lib/trips/days";
import { tripCost, tripTickets } from "@/lib/trips/cost-info";
import { getCostData } from "./cost";
import { treatmentFor, treatmentOptional } from "@/lib/trips/treatment";
import type { ItineraryRates, ReadyTreatment } from "@/lib/pricing/itinerary";
import { ROUTE_ORDER } from "@/lib/trips/tiles";
import { tripSeason, type Months, type SeasonData, type TripSeason } from "@/lib/trips/trip-season";
/** One "good for" entry of a trip (`seed/good-for.json`; Dulan, 2026-12-14): the group or first tile (`for`), its rank, nights (min–max), months, and home's Best fit (`home`). Moved from Kotiya 1's match.ts (switchover S8). */
export type GoodFor = { for: string; rank: number; min?: number; max?: number; months?: number[]; noMonth?: boolean; anyNights?: boolean; home?: boolean };

export type TripSummary = {
  slug: string; name: string; plainName: string | null; plainLine: string | null; nights: number; image: string | null; pickThisIf: string | null;
  /** "Best months", calculated (lib/trips/trip-season.ts): the great months, else the OK ones; null = all year. */
  bestMonths: number[] | null; startStops: string[]; whoFor: string[]; themes: string[]; isPick: boolean;
  listOnlyUnderTheme: string | null; seasonType: string | null;
  /** The trip's main feeling (a tile id), or null (Dulan, 2026-12-14). */
  mainFeel: string | null;
  /** When the first tile picks this trip (Dulan, 2026-12-14). */
  goodFor: GoodFor[];
  /** The trip has Ayurveda treatments (the match shows it only when Ayurveda is ticked). */
  treatment: boolean;
  /** The trip's flags (trips.flags; Dulan, 2026-12-15). */
  flags: string[];
  /** price per person for 2 adults, per hotel level, and with own hotels */
  from: Record<HotelLevel, number> & { own: number };
  totalFor2: Record<HotelLevel, number>;
  totalForGroup: { one: number; family: number };
  /** An optional treatment's price per adult (A Month in the Sun), not in the prices above; else 0 (Dulan, 2026-12-13). */
  optionalTreatPerAdult: number;
  /** On the first route the trip page shows (main, else winter, else summer): nights at a beach stop and days marked Hard. Null when the trip has no day plan. */
  beachDays: number | null; hardDays: number | null;
};

/** Everything the trip lists need, read once per request. */
export const getCatalog = cache(async () => {
  const db = await getDb();
  const [trips, groups, seasons, notes, settingsRows, exps, opts, dayRows, costData, routeRows, stopMonthRows, thingMonthRows, eventRows] = await Promise.all([
    db.select().from(t.trips), db.select().from(t.tripGroups).orderBy(asc(t.tripGroups.position)),
    db.select().from(t.seasonTypes), db.select().from(t.monthNotes), db.select().from(t.priceSettings),
    db.select().from(t.experiences), db.select().from(t.experienceOptions),
    db.select().from(t.tripDays).orderBy(asc(t.tripDays.position)),
    getCostData(),
    db.select().from(t.tripRoutes), db.select().from(t.locationMonths), db.select().from(t.experienceMonths), db.select().from(t.events),
  ]);
  // Each trip's months, calculated from the stop month scores (Dulan, 2026-12-31, WP3 Q3; lib/trips/trip-season.ts)
  const byId = (rows: { id: string; month: number; score: number; closed: boolean }[]) => {
    const out: Record<string, Months> = {};
    for (const r of rows) (out[r.id] ??= {})[r.month] = { score: r.score, closed: r.closed };
    return out;
  };
  const seasonData: SeasonData = {
    stops: byId(stopMonthRows.map((r) => ({ ...r, id: r.placeId }))),
    things: byId(thingMonthRows.map((r) => ({ ...r, id: r.experienceId }))),
    events: Object.fromEntries(eventRows.map((e) => [e.id, e.months])),
  };
  const tripSeasons: Record<string, TripSeason> = Object.fromEntries(trips.map((tr) => [tr.slug, tripSeason(routeRows.filter((r) => r.tripSlug === tr.slug)
    .map((r) => ({ months: r.months, seasonMain: r.seasonMain, days: dayRows.filter((d) => d.tripSlug === tr.slug && d.variant === r.variant) })), seasonData)]));
  const firstRoute = (slug: string) => {
    const mine = dayRows.filter((d) => d.tripSlug === slug), v = ROUTE_ORDER.find((x) => mine.some((d) => d.variant === x));
    return v ? mine.filter((d) => d.variant === v) : [];
  };
  // Each trip's month fit, keyed by trip slug: the calculated months, with the words of its season type (okNote, badNote)
  const seasonTypes: Record<string, SeasonType> = Object.fromEntries(trips.map((tr) => {
    const s = seasons.find((x) => x.code === tr.seasonType);
    return [tr.slug, { code: tr.slug, ...tripSeasons[tr.slug], okNote: s?.okNote ?? null, badNote: s?.badNote ?? null }];
  }));
  const settings = settingsFromRows(settingsRows);
  const experiences: Record<string, ExperiencePrice> = {};
  for (const x of exps) {
    // On a trip or car hire the "On your trip" option is used when there is one: our driver-guide is already there (Dulan, 2026-12-05)
    const mine = opts.filter((y) => y.experienceId === x.id).sort((a, b) => a.position - b.position), o = mine.find((y) => y.onTrip) ?? mine[0];
    if (o) { const q = optionSelling(o, settings); experiences[x.id] = { id: x.id, name: x.name, priceFor2Usd: q.priceFor2Usd, extraPersonUsd: q.extraPersonUsd }; }
  }
  // Ticket cost of included activities that cost something and are not locked (Dulan, 2026-12-04): these get a "Remove" button on the trip page.
  // Locked: the stop exists only for them (parks, rocks), so removing them would leave a night with no reason.
  const tickets: Record<string, TicketPrice> = {}, lockedTickets: Record<string, TicketPrice> = {};
  for (const x of exps) {
    const k = { id: x.id, name: x.name, adultUsd: x.ticketAdultUsd ?? 0, childUsd: x.ticketChildUsd ?? 0, groupUsd: x.ticketGroupUsd ?? 0 };
    if (k.adultUsd + k.childUsd + k.groupUsd > 0) (x.ticketLocked ? lockedTickets : tickets)[x.id] = k; // locked: only "No hard climbs" takes it off
  }
  const costOn = costModelOn(settings);
  // With the cost model on, "from" prices use the first route's km and tickets (decisions.md 2026-12-04).
  const asDays = (slug: string): Day[] => firstRoute(slug).map((d) => ({ dayLabel: d.dayLabel, placeText: d.placeText, title: d.title, effort: d.effort, included: d.included, addOns: d.addOns, note: d.note }));
  const costs: Record<string, TripCost> = costOn ? Object.fromEntries(trips.map((tr) => [tr.slug, tripCost(asDays(tr.slug), { data: costData, east: isEast(tr.seasonType) })])) : {};
  // Tickets of each trip's included activities (first route), at our cost (decisions.md 2026-12-11).
  const allTickets = { ...tickets, ...lockedTickets };
  const tripTicketsOf: Record<string, TicketPrice[]> = Object.fromEntries(trips.map((tr) => [tr.slug, tripTickets(asDays(tr.slug), allTickets)]));
  const price = (tr: typeof trips[number], level: HotelLevel, own = false, adults = 2, childAges: number[] = []) =>
    priceTrip({ adults, childAges, level, ownHotels: own, tickets: tripTicketsOf[tr.slug], treatment: treatmentFor(tr, tr.treatmentLabel ? { label: tr.treatmentLabel, perPersonUsd: tr.treatmentPerPersonUsd ?? 0 } : null, false), // an optional treatment is not ticked on cards (Dulan, 2026-12-13)
      ...(costOn ? { cost: costs[tr.slug] } : {}) }, tr.nights, settings);
  const listed: TripSummary[] = trips.filter((x) => !x.isHidden).map((x) => {
    const p = { Simple: price(x, "Simple"), Boutique: price(x, "Boutique"), Luxury: price(x, "Luxury") };
    return {
      slug: x.slug, name: x.name, plainName: x.plainName, plainLine: x.plainLine, nights: x.nights, image: x.image, pickThisIf: x.pickThisIf,
      bestMonths: tripMonths(seasonTypes[x.slug]), startStops: x.startStops, whoFor: x.whoFor, themes: x.themes, isPick: x.isPick,
      listOnlyUnderTheme: x.listOnlyUnderTheme, seasonType: x.seasonType, mainFeel: x.mainFeel ?? null, goodFor: (x.goodFor ?? []) as GoodFor[], treatment: !!x.treatmentLabel, flags: x.flags ?? [],
      from: { Simple: p.Simple.perPerson, Boutique: p.Boutique.perPerson, Luxury: p.Luxury.perPerson, own: price(x, "Simple", true).perPerson },
      totalFor2: { Simple: p.Simple.total, Boutique: p.Boutique.total, Luxury: p.Luxury.total },
      // Home "Plan your kind of trip" shows the price for the group picked (Dulan, 2026-12-07): 1 adult, or 2 adults + 1 child (sample age 8).
      totalForGroup: { one: price(x, "Simple", false, 1).total, family: price(x, "Simple", false, 2, [8]).total },
      optionalTreatPerAdult: treatmentOptional(x) ? x.treatmentPerPersonUsd ?? 0 : 0,
      ...(() => { const d = firstRoute(x.slug); return d.length ? { beachDays: beachDays(d), hardDays: hardDays(d) } : { beachDays: null, hardDays: null }; })(),
    };
  });
  const redirects = Object.fromEntries(trips.filter((x) => x.redirectTo).map((x) => [x.slug, x.redirectTo!]));
  const monthNotes: Record<number, string> = Object.fromEntries(notes.map((n) => [n.month, n.note]));
  // each ready trip's treatment package, for a Kotiya 2.0 trip that is a ready trip (lib/pricing/itinerary.ts, switchover S3)
  const treatments: Record<string, ReadyTreatment> = Object.fromEntries(trips.filter((x) => x.treatmentLabel).map((x) =>
    [x.slug, { treatment: { label: x.treatmentLabel!, perPersonUsd: x.treatmentPerPersonUsd ?? 0 }, optional: treatmentOptional(x) }]));
  // each ready trip's own included things on every route, priced as on its trip page (lib/pricing/itinerary.ts)
  const readyIncluded: Record<string, string[]> = {};
  for (const d of dayRows) readyIncluded[d.tripSlug] = [...new Set([...(readyIncluded[d.tripSlug] ?? []), ...d.included])];
  return { trips: listed, groups, seasonTypes, monthNotes, settings, experiences, tickets, lockedTickets, costData, costs, tripTickets: tripTicketsOf, redirects, treatments, readyIncluded };
});

/** Every rate a Kotiya 2.0 trip is priced with: the same as the ready trips (switchover S3; Dulan 2026-12-30, "Same rates"). */
export async function getItineraryRates(): Promise<ItineraryRates> {
  const c = await getCatalog();
  return { settings: c.settings, experiences: c.experiences, tickets: { ...c.tickets, ...c.lockedTickets }, cost: c.costData, treatments: c.treatments, readyIncluded: c.readyIncluded };
}
