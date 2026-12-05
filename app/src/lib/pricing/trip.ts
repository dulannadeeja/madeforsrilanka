/**
 * Price of a ready trip. Rules: decisions.md, website/product-truth.md.
 * - Children pay only their hotel share and tickets: under 2 free, 2–11 child tickets, 12+ adult tickets.
 * - Car + driver-guide is priced per group by size (up to 2, 3–6, 7+), pro rata per night.
 * - "I'll book my own hotels": no hotel line; the driver-guide's stay per night instead.
 * - Removed included activities: their ticket cost comes off the tickets line, never below 0.
 * - The total is rounded up to USD 5 inside the car line.
 */
import { roundIntoLine } from "@/lib/money";
import { experiencePrice, ticketCost, type ExperiencePrice, type TicketPrice } from "./experiences";
import { get, type PriceSettings } from "./settings";

export type HotelLevel = "Simple" | "Boutique" | "Luxury";
export type TripPlan = {
  adults: number;
  childAges?: number[];
  rooms?: number;
  level: HotelLevel;
  beachNights?: number; // extra nights at the end (0 = none)
  shorterBy?: number; // nights taken off
  upgrade4x4?: boolean; // only for 1–2 guests
  honeymoon?: boolean;
  ayurvedaAddon?: boolean; // 3 days; ignored when the trip has its own treatment
  treatment?: { label: string; perPersonUsd: number } | null;
  ownHotels?: boolean;
  addOnIds?: string[];
  removed?: TicketPrice[]; // included activities the guest removed (Dulan, 2026-12-04): their cost comes off the tickets line
  hotelAdjustmentUsd?: number; // from hotels changed per stop (see hotelAdjustment)
};
export type LineKey = "car" | "hotels" | "driverStay" | "tickets" | "ayurveda" | "treatment" | "honeymoon" | "addOns";
export type TripLine = { key: LineKey; amount: number; label?: string; nights?: number; rooms?: number; names?: string[] };
export type TripPrice = { lines: TripLine[]; total: number; perPerson: number; nights: number; heads: number; rooms: number };

export const heads = (p: TripPlan) => p.adults + (p.childAges?.length ?? 0);
export function rooms(p: TripPlan) {
  const h = heads(p);
  return Math.min(h, Math.max(p.rooms || Math.ceil(h / 2), Math.ceil(p.adults / 2)));
}
export const tripNights = (p: TripPlan, base: number) => base + (p.beachNights ?? 0) - (p.shorterBy ?? 0);

export function carRatePer7(s: PriceSettings, h: number) {
  return get(s, h <= 2 ? "car.per_7_nights.up_to_2" : h <= 6 ? "car.per_7_nights.up_to_6" : "car.per_7_nights.more");
}

export function ticketsUsd(p: TripPlan, s: PriceSettings) {
  const adult = get(s, "tickets.adult_per_trip"), child = get(s, "tickets.child_2_11_per_trip");
  const flat = adult * p.adults + (p.childAges ?? []).reduce((a, age) => a + (age < 2 ? 0 : age < 12 ? child : adult), 0);
  return Math.max(0, flat - (p.removed ?? []).reduce((a, k) => a + ticketCost(k, p.adults, p.childAges), 0));
}

/** Extra cost when single stops use another hotel level: (level rate − trip level rate) × nights at that stop × rooms. */
export function hotelAdjustment(stayNights: Record<string, number>, perStop: Record<string, HotelLevel>, level: HotelLevel, roomCount: number, s: PriceSettings) {
  const rate = (l: HotelLevel) => get(s, `hotel.${l}.per_room_night`);
  return Object.entries(perStop).reduce((a, [place, l]) => a + (stayNights[place] ? (rate(l) - rate(level)) * stayNights[place] * roomCount : 0), 0);
}

export function priceTrip(p: TripPlan, baseNights: number, s: PriceSettings, experiences: Record<string, ExperiencePrice> = {}): TripPrice {
  const h = heads(p), r = rooms(p), nights = tripNights(p, baseNights);
  const car = Math.round((carRatePer7(s, h) / 7) * nights) + (p.upgrade4x4 && h <= 2 ? get(s, "car.upgrade_4x4") : 0);
  const lines: TripLine[] = [{ key: "car", amount: car }];
  if (p.ownHotels) lines.push({ key: "driverStay", amount: get(s, "driver.stay_per_night") * nights, nights });
  else lines.push({ key: "hotels", amount: r * get(s, `hotel.${p.level}.per_room_night`) * nights + (p.hotelAdjustmentUsd ?? 0), nights, rooms: r });
  lines.push({ key: "tickets", amount: ticketsUsd(p, s), ...(p.removed?.length ? { names: p.removed.map((k) => k.name) } : {}) });
  if (p.ayurvedaAddon && !p.treatment) lines.push({ key: "ayurveda", amount: get(s, "extra.ayurveda_per_person_day") * 3 * p.adults });
  if (p.treatment) lines.push({ key: "treatment", amount: p.treatment.perPersonUsd * p.adults, label: p.treatment.label });
  if (p.honeymoon) lines.push({ key: "honeymoon", amount: get(s, "extra.honeymoon_surprise") });
  const adds = (p.addOnIds ?? []).map((id) => experiences[id]).filter(Boolean);
  if (adds.length) lines.push({ key: "addOns", amount: adds.reduce((a, x) => a + experiencePrice(x, h), 0), names: adds.map((x) => x.name) });
  const rounded = roundIntoLine(lines.map((l) => ({ label: l.key, amount: l.amount })), 0);
  const out = lines.map((l, i) => ({ ...l, amount: rounded.lines[i].amount }));
  return { lines: out, total: rounded.total, perPerson: Math.round(rounded.total / h), nights, heads: h, rooms: r };
}

export const depositUsd = (total: number, s: PriceSettings) => Math.ceil((total * get(s, "booking.deposit_percent")) / 100 / 5) * 5;
