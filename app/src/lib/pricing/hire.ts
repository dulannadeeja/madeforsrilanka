/**
 * Car + driver-guide by the day (decisions.md 2026-12-01; website/hire-fleet-plan.md).
 * Day rate per vehicle with km included per day, extra km, expressway tolls, the driver-guide's stay per night,
 * things to do added. Total rounded up to USD 5 inside the day-rate line. A day over ~6 h of driving is flagged.
 */
import { roundIntoLine } from "@/lib/money";
import { experienceCost, experiencePrice, type ExperiencePrice } from "./experiences";
import { leg, toll, type LatLng, type LegTable } from "./geo";
import { get, type PriceSettings } from "./settings";
import { costModelOn, driverStayRate, paidKm, withMargin, type VehicleCost } from "./cost";

export type Vehicle = { id: string; dayRateUsd: number; extraKmUsd: number; seats: number; cost?: VehicleCost };
export type HireDay = { sleepAt: string; dayOut?: boolean };
export type HirePlan = { adults: number; children: number; start: string; end: string; days: HireDay[]; addOns?: Record<number, string[]> };
export type HireRow = { index: number; from: string; to: string; dayOut: boolean; last: boolean; km: number; minutes: number; tollUsd: number; tooLong: boolean };
export type HireLineKey = "dayRate" | "extraKm" | "tolls" | "driverStay" | "addOns";
export type HireLine = { key: HireLineKey; amount: number; cost?: number | null };
export type HirePrice = { vehicleId: string; rows: HireRow[]; dayCount: number; km: number; extraKm: number; lines: HireLine[]; total: number; perPerson: number };

export const MAX_DRIVE_MINUTES = 360; // about 6 hours (driving rule, decisions.md 2026-12-01)

export function vehicleFor(guests: number, vehicles: Vehicle[]): Vehicle {
  const ok = vehicles.filter((v) => v.seats >= guests).sort((a, b) => a.seats - b.seats);
  if (!ok.length) throw new Error(`No vehicle for ${guests} guests`);
  return ok[0];
}

/** The day rate a guest sees: the fixed one, or (cost model on) driver-guide + vehicle per day + the transport margin. */
export const hireDayRate = (v: Vehicle, s: PriceSettings) => (costModelOn(s) && v.cost ? withMargin(get(s, "cost.guide.per_day") + v.cost.dayUsd, s, "transport") : v.dayRateUsd);

export function hireRows(p: HirePlan, s: PriceSettings, legs: LegTable, coords: Record<string, LatLng>): HireRow[] {
  const rows: HireRow[] = [];
  let at = p.start;
  const dayOutKm = get(s, "hire.day_out_km");
  const push = (index: number, from: string, to: string, dayOut: boolean, last: boolean) => {
    const L = dayOut ? [dayOutKm, 90] : leg(from, to, legs, coords) ?? [0, 0];
    rows.push({ index, from, to, dayOut, last, km: L[0], minutes: L[1], tollUsd: dayOut ? 0 : toll(from, to, legs), tooLong: L[1] > MAX_DRIVE_MINUTES });
  };
  p.days.forEach((d, i) => {
    const to = d.dayOut ? at : d.sleepAt;
    push(i, at, to, !!d.dayOut || at === to, false);
    at = to;
  });
  push(p.days.length, at, p.end, at === p.end && p.days.length === 0, true);
  return rows;
}

export function priceHire(p: HirePlan, s: PriceSettings, vehicles: Vehicle[], legs: LegTable, coords: Record<string, LatLng>, experiences: Record<string, ExperiencePrice> = {}): HirePrice {
  const guests = p.adults + p.children;
  const v = vehicleFor(guests, vehicles);
  const rows = hireRows(p, s, legs, coords);
  const days = rows.length;
  const km = rows.reduce((a, r) => a + r.km, 0);
  const adds = Object.values(p.addOns ?? {}).flat().map((id) => experiences[id]).filter(Boolean);
  // Cost model (decisions.md 2026-12-04; car hire uses the same engine): driver-guide + vehicle per day, every km + the safety % at the
  // vehicle's km rate, the guide's stay; each + the transport margin. No km included. Tolls at cost.
  const cost = costModelOn(s) ? v.cost : undefined;
  if (costModelOn(s) && !cost) throw new Error(`No cost for vehicle ${v.id}`);
  const extraKm = cost ? Math.round(paidKm(km, s)) : Math.max(0, km - get(s, "hire.km_included_per_day") * days);
  const tolls = rows.reduce((a, r) => a + r.tollUsd, 0), dayCost = (get(s, "cost.guide.per_day") + (cost?.dayUsd ?? 0)) * days, kmCost = (cost?.perKmUsd ?? 0) * paidKm(km, s);
  // `cost`: what each line costs us, saved with a booking for its profit (step 7.7). Only with the cost model on.
  const lines: HireLine[] = cost ? [
    { key: "dayRate", amount: withMargin(dayCost, s, "transport"), cost: Math.round(dayCost) },
    { key: "extraKm", amount: withMargin(kmCost, s, "transport"), cost: Math.round(kmCost) },
    { key: "tolls", amount: tolls, cost: tolls },
    { key: "driverStay", amount: (days - 1) * driverStayRate(s), cost: (days - 1) * get(s, "cost.guide.stay_per_night") },
  ] : [
    { key: "dayRate", amount: v.dayRateUsd * days },
    { key: "extraKm", amount: Math.round(extraKm * v.extraKmUsd) },
    { key: "tolls", amount: rows.reduce((a, r) => a + r.tollUsd, 0) },
    { key: "driverStay", amount: (days - 1) * get(s, "driver.stay_per_night") },
  ];
  const addCosts = adds.map((x) => experienceCost(x, guests));
  if (adds.length) lines.push({ key: "addOns", amount: adds.reduce((a, x) => a + experiencePrice(x, guests), 0),
    ...(cost ? { cost: addCosts.every((x) => x != null) ? addCosts.reduce((a: number, x) => a + x!, 0) : null } : {}) });
  const r = roundIntoLine(lines.map((l) => ({ label: l.key, amount: l.amount })), 0);
  return { vehicleId: v.id, rows, dayCount: days, km, extraKm, lines: lines.map((l, i) => ({ ...l, amount: r.lines[i].amount })), total: r.total, perPerson: Math.round(r.total / guests) };
}
