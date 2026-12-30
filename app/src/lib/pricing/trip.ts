/**
 * Price of a ready trip. Rules: decisions.md, website/product-truth.md.
 * - Children pay only their hotel share and tickets: under 2 free, 2–11 child tickets, 12+ adult tickets.
 * - Car + driver-guide is priced per group by size (up to 2, 3–6, 7+), pro rata per night.
 * - "I'll book my own hotels": no hotel line; the driver-guide's stay per night instead.
 * - Tickets: each included activity the guest keeps, at our ticket cost (decisions.md 2026-12-11; was a flat price per trip).
 * - Christmas–New Year: hotel nights 20 Dec–5 Jan cost `hotel.peak_percent` more (decisions.md 2026-12-11; peak.ts).
 * - The total is rounded up to USD 5 inside the car line.
 */
import { roundIntoLine } from "@/lib/money";
import { experienceCost, experiencePrice, ticketCost, type ExperiencePrice, type TicketPrice } from "./experiences";
import { costModelOn, driverStayRate, transportCost, tripVehicle, withMargin, type MarginKind, type VehicleCost } from "./cost";
import { get, type PriceSettings } from "./settings";

export type HotelLevel = "Simple" | "Boutique" | "Luxury";
export type TripPlan = {
  adults: number;
  childAges?: number[];
  rooms?: number;
  level: HotelLevel;
  beachNights?: number; // extra nights at the end (0 = none)
  shorterBy?: number; // nights taken off
  stopNights?: number; // nights added at stops ("Add a night in Ella", Dulan 2026-12-06)
  upgrade4x4?: boolean; // only for 1–2 guests
  honeymoon?: boolean;
  ayurvedaAddon?: boolean; // 3 days; ignored when the trip has its own treatment
  treatment?: { label: string; perPersonUsd: number } | null;
  ownHotels?: boolean;
  addOnIds?: string[];
  removed?: TicketPrice[]; // included activities the guest removed (Dulan, 2026-12-04): named on the tickets line
  tickets?: TicketPrice[]; // ticket costs of the included activities the guest keeps (decisions.md 2026-12-11)
  peakNights?: number; // hotel nights in Christmas–New Year, known only once the arrival date is (Book; peak.ts)
  cost?: TripCost; // needed when the cost model is on (decisions.md 2026-12-04)
  hotelAdjustmentUsd?: number; // from hotels changed per stop (see hotelAdjustment)
};
/** What the cost model needs to know about this trip as planned (see lib/trips/cost-info.ts). */
export type TripCost = {
  km: number; // road km between stops + each activity's km from its stop and back (before the safety %)
  tickets: TicketPrice[]; // ticket costs of the included activities the guest keeps
  vehicles: Record<string, VehicleCost>; // our cost per vehicle type (car, van, large, x4)
  stay?: Record<string, number>; // nights per stop, for hotels changed one by one
  perStop?: Record<string, HotelLevel>;
};
export type LineKey = "car" | "hotels" | "driverStay" | "tickets" | "ayurveda" | "treatment" | "honeymoon" | "addOns";
/** `cost`: what the line costs us (cost model on; null = not known), saved with a booking for its profit (step 7.7). */
export type TripLine = { key: LineKey; amount: number; cost?: number | null; label?: string; nights?: number; rooms?: number; names?: string[]; peakNights?: number };
export type TripPrice = { lines: TripLine[]; total: number; perPerson: number; nights: number; heads: number; rooms: number };

export const heads = (p: TripPlan) => p.adults + (p.childAges?.length ?? 0);
export function rooms(p: TripPlan) {
  const h = heads(p);
  return Math.min(h, Math.max(p.rooms || Math.ceil(h / 2), Math.ceil(p.adults / 2)));
}
export const tripNights = (p: TripPlan, base: number) => base + (p.beachNights ?? 0) + (p.stopNights ?? 0) - (p.shorterBy ?? 0);

export function carRatePer7(s: PriceSettings, h: number) {
  return get(s, h <= 2 ? "car.per_7_nights.up_to_2" : h <= 6 ? "car.per_7_nights.up_to_6" : "car.per_7_nights.more");
}

/** Tickets: each kept included activity at our cost for this group (decisions.md 2026-12-11: no markup, like `margin.tickets` 0). */
export const ticketsUsd = (p: TripPlan) => (p.tickets ?? p.cost?.tickets ?? []).reduce((a, k) => a + ticketCost(k, p.adults, p.childAges), 0);

/** The Christmas–New Year extra on hotels: `hotel.peak_percent` of the room rate for each peak night (decisions.md 2026-12-11). */
export const peakExtra = (p: TripPlan, roomRate: number, roomCount: number, s: PriceSettings) =>
  p.peakNights ? Math.round((roomRate * roomCount * p.peakNights * get(s, "hotel.peak_percent")) / 100) : 0;
const peakMark = (p: TripPlan) => (p.peakNights ? { peakNights: p.peakNights } : {});

/** Extra cost when single stops use another hotel level: (level rate − trip level rate) × nights at that stop × rooms. */
export function hotelAdjustment(stayNights: Record<string, number>, perStop: Record<string, HotelLevel>, level: HotelLevel, roomCount: number, s: PriceSettings, prefix: "hotel" | "cost.hotel" = "hotel") {
  const rate = (l: HotelLevel) => get(s, `${prefix}.${l}.per_room_night`);
  return Object.entries(perStop).reduce((a, [place, l]) => a + (stayNights[place] ? (rate(l) - rate(level)) * stayNights[place] * roomCount : 0), 0);
}

export function priceTrip(p: TripPlan, baseNights: number, s: PriceSettings, experiences: Record<string, ExperiencePrice> = {}): TripPrice {
  if (costModelOn(s)) return priceTripFromCost(p, baseNights, s, experiences);
  const h = heads(p), r = rooms(p), nights = tripNights(p, baseNights);
  const car = Math.round((carRatePer7(s, h) / 7) * nights) + (p.upgrade4x4 && h <= 2 ? get(s, "car.upgrade_4x4") : 0);
  const lines: TripLine[] = [{ key: "car", amount: car }];
  if (p.ownHotels) lines.push({ key: "driverStay", amount: get(s, "driver.stay_per_night") * nights, nights });
  else {
    const rate = get(s, `hotel.${p.level}.per_room_night`);
    lines.push({ key: "hotels", amount: r * rate * nights + (p.hotelAdjustmentUsd ?? 0) + peakExtra(p, rate, r, s), nights, rooms: r, ...peakMark(p) });
  }
  lines.push({ key: "tickets", amount: ticketsUsd(p), ...(p.removed?.length ? { names: p.removed.map((k) => k.name) } : {}) });
  if (p.ayurvedaAddon && !p.treatment) lines.push({ key: "ayurveda", amount: get(s, "extra.ayurveda_per_person_day") * 3 * p.adults });
  if (p.treatment) lines.push({ key: "treatment", amount: p.treatment.perPersonUsd * p.adults, label: p.treatment.label });
  if (p.honeymoon) lines.push({ key: "honeymoon", amount: get(s, "extra.honeymoon_surprise") });
  const adds = (p.addOnIds ?? []).map((id) => experiences[id]).filter(Boolean);
  if (adds.length) lines.push({ key: "addOns", amount: adds.reduce((a, x) => a + experiencePrice(x, h), 0), names: counted(adds.map((x) => x.name)) });
  const rounded = roundIntoLine(lines.map((l) => ({ label: l.key, amount: l.amount })), 0);
  const out = lines.map((l, i) => ({ ...l, amount: rounded.lines[i].amount }));
  return { lines: out, total: rounded.total, perPerson: Math.round(rounded.total / h), nights, heads: h, rooms: r };
}

/**
 * The same lines, priced from our costs + one margin per kind (decisions.md 2026-12-04). Line keys stay the same, so pages and bookings don't change.
 * The car line holds the driver-guide's pay, the vehicle (days + km) and the guide's room and meals; tickets are added up from each activity.
 */
function priceTripFromCost(p: TripPlan, baseNights: number, s: PriceSettings, experiences: Record<string, ExperiencePrice>): TripPrice {
  const c = p.cost;
  if (!c) throw new Error("The cost model needs the trip's km and tickets (TripPlan.cost)");
  const h = heads(p), r = rooms(p), nights = tripNights(p, baseNights), kids = p.childAges ?? [];
  const vid = tripVehicle(h, !!p.upgrade4x4), v = c.vehicles[vid];
  if (!v) throw new Error(`No cost for vehicle ${vid}`);
  // Each line: our cost, and its selling price = cost + the margin of its kind. The cost is kept on the line (saved with a booking).
  const line = (key: LineKey, cost: number, kind: MarginKind, more: Partial<TripLine> = {}): TripLine => ({ key, amount: withMargin(cost, s, kind), cost: Math.round(cost), ...more });
  const lines: TripLine[] = [line("car", transportCost(nights + 1, c.km, p.ownHotels ? 0 : nights, v, s), "transport")];
  if (p.ownHotels) lines.push({ key: "driverStay", amount: driverStayRate(s) * nights, cost: get(s, "cost.guide.stay_per_night") * nights, nights });
  else {
    const adj = c.stay && c.perStop ? hotelAdjustment(c.stay, c.perStop, p.level, r, s, "cost.hotel") : 0;
    const rate = get(s, `cost.hotel.${p.level}.per_room_night`);
    lines.push(line("hotels", r * rate * nights + adj + peakExtra(p, rate, r, s), "hotels", { nights, rooms: r, ...peakMark(p) }));
  }
  lines.push(line("tickets", (p.tickets ?? c.tickets).reduce((a, k) => a + ticketCost(k, p.adults, kids), 0), "tickets", p.removed?.length ? { names: p.removed.map((k) => k.name) } : {}));
  if (p.ayurvedaAddon && !p.treatment) lines.push(line("ayurveda", get(s, "cost.extra.ayurveda_per_person_day") * 3 * p.adults, "extras"));
  // The partner's treatment price is passed on as it is: its cost is its price.
  if (p.treatment) lines.push({ key: "treatment", amount: p.treatment.perPersonUsd * p.adults, cost: p.treatment.perPersonUsd * p.adults, label: p.treatment.label });
  if (p.honeymoon) lines.push(line("honeymoon", get(s, "cost.extra.honeymoon_surprise"), "extras"));
  const adds = (p.addOnIds ?? []).map((id) => experiences[id]).filter(Boolean), addCosts = adds.map((x) => experienceCost(x, h));
  if (adds.length) lines.push({ key: "addOns", amount: adds.reduce((a, x) => a + experiencePrice(x, h), 0), names: counted(adds.map((x) => x.name)),
    cost: addCosts.every((x) => x != null) ? addCosts.reduce((a: number, x) => a + x!, 0) : null });
  const rounded = roundIntoLine(lines.map((l) => ({ label: l.key, amount: l.amount })), 0);
  const out = lines.map((l, i) => ({ ...l, amount: rounded.lines[i].amount }));
  return { lines: out, total: rounded.total, perPerson: Math.round(rounded.total / h), nights, heads: h, rooms: r };
}

export const depositUsd = (total: number, s: PriceSettings) => Math.ceil((total * get(s, "booking.deposit_percent")) / 100 / 5) * 5;

/** Names once each, with "× n" for a thing paid for on n days (the wellness extension's daily treatment, E3). */
function counted(names: string[]) {
  const n = new Map<string, number>();
  for (const x of names) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].map(([x, k]) => (k > 1 ? `${x} × ${k}` : x)); // i18n-ignore
}
