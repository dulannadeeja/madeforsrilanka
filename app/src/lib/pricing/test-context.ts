/** Builds a pricing context from the mockup export, the same data the database seed uses. Tests only. */
import data from "@/db/seed/mockup-data.json";
import { DEFAULT_SETTINGS } from "./settings";
import { legKey, type LatLng, type LegTable } from "./geo";
import type { ExperiencePrice } from "./experiences";
import type { Vehicle } from "./hire";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
export const settings = DEFAULT_SETTINGS;
export const coords: Record<string, LatLng> = { ...D.PLL, ...D.PLLX, ...Object.fromEntries(Object.entries<[string, number, number]>(D.OWNTOWN).map(([k, v]) => [k, [v[1], v[2]]])) };
export const legs: LegTable = new Map();
const L = (k: string) => { const [a, b] = k.split("|"); const key = legKey(a, b); if (!legs.has(key)) legs.set(key, { km: null, minutes: null, tollUsd: 0, passBy: null }); return legs.get(key)!; };
for (const [k, v] of Object.entries<[number, number]>(D.LEGS)) { const l = L(k); if (l.km == null) Object.assign(l, { km: v[0], minutes: v[1] }); } // first value wins (same as the seed)
for (const [k, v] of Object.entries<string>(D.PASS)) L(k).passBy = v;
for (const [a, b, usd] of D.HTOLL as [string, string, number][]) L(a + "|" + b).tollUsd = usd;
export const experiences: Record<string, ExperiencePrice> = Object.fromEntries(D.EXP.map((x: { id: string; n: string }) => {
  const o = D.XOPT[x.id][0];
  return [x.id, { id: x.id, name: x.n, priceFor2Usd: o[2], extraPersonUsd: o[3] }];
}));
export const vehicles: Vehicle[] = Object.entries<{ seats: number; rate: number; km: number }>(D.HV).map(([id, v]) => ({ id, seats: v.seats, dayRateUsd: v.rate, extraKmUsd: v.km }));
