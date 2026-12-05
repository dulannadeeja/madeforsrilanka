import { COST_SETTINGS, PRICE_SETTINGS } from "@/db/price-keys";

/** All amounts in USD. Loaded from the `price_settings` table; defaults are the values in `price-keys.ts`. */
export type PriceSettings = Record<(typeof PRICE_SETTINGS)[number]["key"] | string, number>;

export const DEFAULT_SETTINGS: PriceSettings = Object.fromEntries([...PRICE_SETTINGS, ...COST_SETTINGS].map((s) => [s.key, s.valueUsd]));

export function settingsFromRows(rows: { key: string; valueUsd: number }[]): PriceSettings {
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.valueUsd])) };
}

export const get = (s: PriceSettings, key: string): number => {
  const v = s[key];
  if (v === undefined) throw new Error(`Missing price setting: ${key}`);
  return v;
};
