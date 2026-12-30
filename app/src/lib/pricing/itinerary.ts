// The price of a Kotiya 2.0 trip (switchover S3; Dulan 2026-12-30, "Same rates"): a made-to-measure trip costs what
// the same days cost as a ready trip. It becomes a TripPlan and goes through the one price engine (priceTrip), so the
// car, hotel, ticket and extra rates, the rounding and the cost model are the same for both.
import type { Itinerary } from "@/lib/kotiya/types";
import { activityKm, type CostData } from "@/lib/trips/cost-info";
import { leg } from "@/lib/trips/days";
import { peakNights } from "./peak";
import { costModelOn } from "./cost";
import type { PriceSettings } from "./settings";
import { priceTrip, type HotelLevel, type TripPlan, type TripPrice } from "./trip";
import { experiencePrice, ticketCost, type ExperiencePrice, type TicketPrice } from "./experiences";

/**
 * The guest's group and choices. `ages`: everyone's age (as Kotiya 2.0 asks); 0-17 is a child, as on Book (each ticket
 * still follows the child's age). `arrival`: the arrival date once known (Book), for Christmas-New Year nights.
 */
export type ItineraryGuest = {
  ages: number[];
  level: HotelLevel;
  rooms?: number;
  honeymoon?: boolean;
  ownHotels?: boolean;
  /** Ayurveda is a tile (or ticked): a ready trip's optional treatment is priced, as on its trip page (ayx). */
  ayurveda?: boolean;
  arrival?: string | null;
  /** Extras the guest added ("Make it yours", S4c): their "On your trip" price (Dulan 2026-12-30), never a ticket. */
  adds?: string[];
};

/** A ready trip's treatment package (trips.treatment_*), and whether it is an option (treatment-optional). */
export type ReadyTreatment = { treatment: { label: string; perPersonUsd: number }; optional: boolean };

/** The rates: from getCatalog (settings, experiences, tickets with locked ones, costData). */
export type ItineraryRates = {
  settings: PriceSettings;
  experiences: Record<string, ExperiencePrice>;
  tickets: Record<string, TicketPrice>;
  cost: CostData;
  /** By ready trip slug: its treatment package, for a Kotiya 2.0 trip that is a ready trip. */
  treatments: Record<string, ReadyTreatment>;
  /** By ready trip slug: the things its own days include (every route), priced as on its trip page. */
  readyIncluded: Record<string, string[]>;
};

/** Book counts 0-17 as children (MakeItYours, "Children 0-17"). */
const ADULT_FROM = 18;

/** Each planned thing once, with its kind where it first shows: a thing on two days is one ticket, as on a ready trip. */
function plannedThings(it: Itinerary) {
  const out = new Map<string, "included" | "extra">();
  for (const d of it.days) for (const i of d.items) if (i.kind !== "free" && !out.has(i.thing)) out.set(i.thing, i.kind);
  return [...out];
}

/**
 * What each planned thing costs (Dulan 2026-12-30, "Each planned treatment", "Their price, like all"): its ticket, else
 * its "On your trip" price, else nothing. In Kotiya 2.0 "included" means planned, not "ticket included". Only a ready
 * trip keeps its trip page's way for its own things: its own included things are their tickets (some are free there)
 * and the extras the guest added are their "On your trip" prices.
 */
function pricedThings(it: Itinerary, r: ItineraryRates, adds: string[] = []) {
  const src = it.source, ready = src.kind === "ready", mine = new Set(adds);
  const own = new Set(src.kind === "ready" ? (r.readyIncluded[src.trip] ?? []) : []);
  const tickets: TicketPrice[] = [], addOnIds: string[] = [];
  for (const [id, kind] of plannedThings(it)) {
    if (mine.has(id)) {
      if (r.experiences[id]) addOnIds.push(id);
    } else if (ready && kind === "extra") addOnIds.push(id);
    else if (ready && own.has(id)) {
      if (r.tickets[id]) tickets.push(r.tickets[id]);
    }
    else if (r.tickets[id]) tickets.push(r.tickets[id]);
    else if (r.experiences[id]) addOnIds.push(id);
  }
  // a ready trip's daily extension thing (the wellness treatment, E3): planned once, paid for each of its days
  for (const [id, n] of Object.entries(src.kind === "ready" ? (src.paidDays ?? {}) : {}))
    for (let i = 1; i < n; i++) {
      if (r.tickets[id]) tickets.push(r.tickets[id]);
      else if (r.experiences[id]) addOnIds.push(id);
    }
  return { tickets, addOnIds };
}

/**
 * What one thing costs this group when Kotiya 2.0 plans it into a trip of its own (as `pricedThings`): its ticket, else
 * its "On your trip" price, else nothing. The planner's "Anything you'd love to do?" shows it (switchover S5).
 */
export function plannedPrice(id: string, r: ItineraryRates, ages: number[]): number {
  const adults = ages.filter((a) => a >= ADULT_FROM).length, kids = ages.filter((a) => a < ADULT_FROM);
  if (r.tickets[id]) return ticketCost(r.tickets[id], adults, kids);
  return r.experiences[id] ? experiencePrice(r.experiences[id], ages.length) : 0;
}

/**
 * How each planned thing is paid for this group, as `pricedThings` charges it (the "Your trip" page's words): `ticket`
 * (its ticket is in the price), `price` (its "On your trip" price is in the price) or `free` (nothing to pay, also a
 * ticket or price of USD 0 for this group).
 */
export function thingWords(it: Itinerary, r: ItineraryRates, ages: number[], adds: string[] = []): Map<string, "ticket" | "price" | "free"> {
  const { tickets, addOnIds } = pricedThings(it, r, adds), out = new Map<string, "ticket" | "price" | "free">();
  const adults = ages.filter((a) => a >= ADULT_FROM).length, kids = ages.filter((a) => a < ADULT_FROM);
  const ticketed = new Set(tickets.filter((k) => ticketCost(k, adults, kids) > 0).map((k) => k.id));
  const added = new Set(addOnIds.filter((id) => experiencePrice(r.experiences[id], ages.length) > 0));
  for (const [id] of plannedThings(it)) out.set(id, ticketed.has(id) ? "ticket" : added.has(id) ? "price" : "free");
  return out;
}

/** Road km between stops (with the drive to the airport) + each planned visit's km from its stop and back, as tripKm. */
export function itineraryKm(it: Itinerary, data: CostData): number {
  let km = 0;
  for (const d of it.days) {
    if (d.from && d.from !== d.stop) km += leg(d.from, d.stop, data.legs, data.coords)?.km ?? 0;
    // a thing on two days is driven to twice, as tripKm counts it on each day
    for (const i of d.items) if (i.kind !== "free") km += activityKm(d.stop, data.acts[i.thing], data.coords);
  }
  return km;
}

/** The TripPlan of a Kotiya 2.0 trip: tickets and "On your trip" prices of the planned things (pricedThings). */
export function itineraryPlan(it: Itinerary, g: ItineraryGuest, r: ItineraryRates): TripPlan {
  const adults = g.ages.filter((a) => a >= ADULT_FROM).length;
  if (!adults) throw new RangeError("A trip needs at least one adult (18 or older)");
  const { tickets, addOnIds } = pricedThings(it, r, g.adds);
  const peak = peakNights(g.arrival ?? it.start, it.totalNights);
  // A ready trip keeps its treatment package (its rates); a built trip prices a treatment as the thing it plans.
  const rt = it.source.kind === "ready" ? r.treatments[it.source.trip] : undefined;
  const treatment = rt && (!rt.optional || g.ayurveda) ? rt.treatment : null;
  return {
    adults,
    childAges: g.ages.filter((a) => a < ADULT_FROM),
    rooms: g.rooms,
    level: g.level,
    honeymoon: !!g.honeymoon,
    ownHotels: !!g.ownHotels,
    treatment,
    addOnIds,
    tickets,
    ...(peak ? { peakNights: peak } : {}),
    ...(costModelOn(r.settings) ? { cost: { km: itineraryKm(it, r.cost), tickets, vehicles: r.cost.vehicles } } : {}),
  };
}

/** The price of a Kotiya 2.0 trip for this group, in the same lines as a ready trip. */
export const priceItinerary = (it: Itinerary, g: ItineraryGuest, r: ItineraryRates): TripPrice =>
  priceTrip(itineraryPlan(it, g, r), it.totalNights, r.settings, r.experiences);
