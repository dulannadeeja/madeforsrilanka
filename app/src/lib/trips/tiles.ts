/**
 * Kotiya's shared values: the tiles, needs, hotel levels and the trips picked by name. They live here, not in planner.ts,
 * so match.ts, liking.ts and plan.ts can use them without importing planner.ts (which imports them): no import circle.
 */
import type { HotelLevel } from "@/lib/pricing";
import { RULES } from "@/lib/kotiya-rules";

/** "ayur": the Ayurveda tile (Dulan, 2026-12-10; replaces the Ayurveda tick box). */
export type Feel = "wild" | "beach" | "hist" | "tea" | "adv" | "loc" | "ayur";
/** Needs in "Anything special?" (Dulan, 2026-12-06): they never change the trip; they show in "Good to know" and go with the plan. */
export type Need = "stepfree" | "vegan" | "pool";
export const NEEDS: Need[] = ["stepfree", "vegan", "pool"];
/** Trips the planner picks by name (checked against the data in planner-names.test.ts). Ayurveda by nights: 21+, 10–20, 8–9, and
 * `shortest` for fewer nights than it can be cut to (Dulan, 2026-12-14: "Our shortest Ayurveda trip is N nights"). */
export const AYUR_TRIPS = { long: "winter-sun", mid: "ayurveda-retreat", short: "culture-calm", shortest: "slow-coast-healing" } as const;
/** May–Sep: Ayurveda guests get Winter Sun (its east-coast route) only from 29 nights, more than the Retreat holds (Dulan, 2026-12-13). */
export const AYUR_SUMMER_LONG = 29;
export const HONEYMOON_TRIPS = { summer: "summer-honeymoon", short: "beach-romance", main: "honeymoon" } as const;
/**
 * Trips for the first tile (local experts' review, Dulan 2026-12-13): Wildlife first in November–April gets Leopards & Whales for
 * 5–8 nights and Wings & Wild for 9–14; Tea Hills first gets, for 5–9 nights, Misty Hills & Sea Breeze in December–April and
 * Misty Hills & the Blue Train in May–November (also at 4 nights, the Blue Train's own length, so home and Kotiya agree: builder, to confirm).
 * Stretched or cut by liking, as any trip. null: no rule for these answers.
 */
export const TILE_TRIPS = { wild: { short: "wildlife-whales", long: "wildlife-birds" }, tea: { dry: "hills-sea-breeze", wet: "tea-hills-trains" } } as const;
export const FEEL_TAGS: Record<Feel, string[]> = { wild: ["wild"], beach: ["beach"], hist: ["hist"], tea: ["calm"], adv: ["adv"], loc: ["loc"], ayur: [] }; // Ayurveda: treatment days and the massage (match.ts)
export const LEVELS: HotelLevel[] = ["Simple", "Boutique", "Luxury"];
/** The weight of the 1st, 2nd and 3rd tile (Dulan 2026-12-10: 100/60/40), for the match score and for liking a stop. */
export const TILE_WEIGHT: readonly number[] = RULES.tileWeights.value;
/** The order of a trip's routes: the main route, then the west and south (or summer) variants. */
export const ROUTE_ORDER = ["main", "w", "s"];
