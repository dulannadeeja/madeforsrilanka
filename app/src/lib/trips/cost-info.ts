/**
 * What the cost model needs about a trip as planned (decisions.md 2026-12-04): its km and the tickets the guest keeps.
 * km = road km between stops (the drive to the airport too) + each activity's km from its stop and back + the road to the beach for extra beach nights.
 * An activity's km is the measured road km there and back (experiences.km_from_stay, OpenStreetMap, decisions.md 2026-12-06); until it is saved, the site's road estimate between the two map points, there and back.
 */
import type { HotelLevel, TicketPrice, TripCost, VehicleCost } from "@/lib/pricing";
import { beachPlan, dayPlaces, isDeparture, leg, stayNights, tripFacts, type Day, type LatLng, type Leg } from "./days";

export type KmPoint = { lat: number | null; lng: number | null; kmFromStay: number | null };
/** Everything the cost model reads from the database, for any trip. */
export type CostData = {
  legs: Record<string, Leg>; coords: Record<string, LatLng | null>; acts: Record<string, KmPoint>;
  tickets: Record<string, TicketPrice>; // every included activity with a ticket cost, locked ones too
  vehicles: Record<string, VehicleCost>;
};

/** Km from a stop to an activity and back. */
export function activityKm(stop: string, a: KmPoint | undefined, coords: Record<string, LatLng | null>) {
  if (!a) return 0;
  if (a.kmFromStay != null) return a.kmFromStay;
  if (a.lat == null || a.lng == null || !coords[stop]) return 0;
  const L = leg(stop, "\u0000act", {}, { ...coords, "\u0000act": [a.lat, a.lng] });
  return L ? 2 * L.km : 0;
}

/** The trip's km, as planned: included activities not removed, extras the guest added, and the beach nights' drive. */
export function tripKm(days: Day[], o: { data: CostData; adds?: string[]; drop?: string[]; beachNights?: number; east?: boolean }) {
  const { legs, coords, acts } = o.data, adds = o.adds ?? [], drop = o.drop ?? [];
  let km = tripFacts(days, legs, coords).km; // with the drive back to the airport, also when the days stop before it (line 3)
  const P = dayPlaces(days);
  days.forEach((d, i) => {
    if (isDeparture(d)) return;
    const stop = P[i][1];
    for (const id of d.included) if (!drop.includes(id)) km += activityKm(stop, acts[id], coords);
    for (const id of d.addOns) if (adds.includes(id)) km += activityKm(stop, acts[id], coords);
  });
  if (o.beachNights) {
    const st = days.filter((d) => !isDeparture(d)), last = st.length ? dayPlaces(days)[st.length - 1][1] : "airport";
    const k = (a: string, b: string) => (a === b ? 0 : (leg(a, b, legs, coords)?.km ?? 0));
    // To each beach in turn (at most 6 nights in one, Dulan 2026-12-11), then to the airport from the last one.
    let at = last;
    for (const [b] of beachPlan(stayNights(days), o.beachNights, o.east)) { km += k(at, b); at = b; }
    km += k(at, "airport") - k(last, "airport");
  }
  return Math.max(0, km);
}

/** The ticket costs of the included activities a plan keeps (not removed; the drive to the airport has none): the tickets line (decisions.md 2026-12-11). */
export function tripTickets(days: Day[], tickets: Record<string, TicketPrice>, drop: string[] = []) {
  return [...new Set(days.filter((d) => !isDeparture(d)).flatMap((d) => d.included))].filter((id) => !drop.includes(id)).map((id) => tickets[id]).filter((k): k is TicketPrice => !!k);
}

/** The TripCost for priceTrip. */
export function tripCost(days: Day[], o: { data: CostData; adds?: string[]; drop?: string[]; beachNights?: number; east?: boolean;
  stay?: Record<string, number>; perStop?: Record<string, HotelLevel> }): TripCost {
  return { km: tripKm(days, o), tickets: tripTickets(days, o.data.tickets, o.drop), vehicles: o.data.vehicles,
    stay: o.stay, perStop: o.perStop };
}
