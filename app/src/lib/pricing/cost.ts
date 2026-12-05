/**
 * Cost + margin (decisions.md 2026-12-04). Admins (later) enter what we pay; the selling price = cost + margin, one margin per kind.
 * Used only when "pricing.cost_model" = 1. Until the owner gives real numbers it is off and the fixed prices are used.
 * - The driver-guide and the vehicle are paid for nights + 1 days (airport pickup to drop-off).
 * - The vehicle costs a day rate + a rate per km; km = the trip's road km + each activity's km from its stop and back, + a safety %.
 * - The driver-guide's room and meals are our cost every night (in the car line; a line of its own with "own hotels").
 * - A line's selling price is rounded up to whole USD, so it is never below its cost.
 */
import { get, type PriceSettings } from "./settings";

export type MarginKind = "transport" | "hotels" | "tickets" | "things" | "extras";
/** Our cost of one vehicle type: per day, and per km (fuel and wear). */
export type VehicleCost = { dayUsd: number; perKmUsd: number };

export const costModelOn = (s: PriceSettings) => (s["pricing.cost_model"] ?? 0) === 1;

/** Cost + margin, rounded up to whole USD. A tiny allowance stops 100 × 1.1 = 110.00000000000001 from becoming 111. */
export const withMargin = (cost: number, s: PriceSettings, kind: MarginKind) => Math.ceil((cost * (100 + get(s, `margin.${kind}`))) / 100 - 1e-9);

/** Km we pay for: the km driven + the safety % (decisions.md 2026-12-04). */
export const paidKm = (km: number, s: PriceSettings) => km * (1 + get(s, "cost.km.safety_percent") / 100);

/** Driver-guide and vehicle for `days` days and `km` km (before the safety %), and the guide's room and meals for `stayNights` nights. Our cost. */
export function transportCost(days: number, km: number, stayNights: number, v: VehicleCost, s: PriceSettings) {
  return (get(s, "cost.guide.per_day") + v.dayUsd) * days + v.perKmUsd * paidKm(km, s) + get(s, "cost.guide.stay_per_night") * stayNights;
}

/** The driver-guide's stay per night a guest pays (own hotels, car hire): fixed, or (cost model on) its cost + the transport margin. */
export const driverStayRate = (s: PriceSettings) => (costModelOn(s) ? withMargin(get(s, "cost.guide.stay_per_night"), s, "transport") : get(s, "driver.stay_per_night"));

/** The vehicle a trip uses: up to 2 guests a car (or the 4×4 upgrade), 3–6 a van, 7+ a large van (same groups as the fixed prices). */
export const tripVehicle = (heads: number, upgrade4x4: boolean) => (heads <= 2 ? (upgrade4x4 ? "x4" : "car") : heads <= 6 ? "van" : "large");
