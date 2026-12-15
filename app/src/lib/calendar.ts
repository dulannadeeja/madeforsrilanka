import CAL from "./calendar.json";

/** One season calendar (Dulan, 2026-12-15, review step B): every month rule reads its months from `calendar.json`. Months are 0–11. */
export type SeasonName = keyof typeof CAL.seasons;
export const SEASON_MONTHS = Object.fromEntries(Object.entries(CAL.seasons).map(([k, v]) => [k, v.months])) as unknown as Record<SeasonName, readonly number[]>;
/** Is this month in the season? Not a month (null, undefined, "flex") is never in it. */
export const inSeason = (s: SeasonName, m: unknown): boolean => typeof m === "number" && SEASON_MONTHS[s].includes(m);
/** Home's season pills, in their order. */
export const HOME_PILLS: Readonly<Record<keyof typeof CAL.homePills, readonly number[]>> = CAL.homePills;
