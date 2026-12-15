/**
 * Kotiya's shared values: the tiles, needs, hotel levels and the trips picked by name. They live here, not in planner.ts,
 * so match.ts, liking.ts and plan.ts can use them without importing planner.ts (which imports them): no import circle.
 */
import type { HotelLevel } from "@/lib/pricing";

/** "ayur": the Ayurveda tile (Dulan, 2026-12-10; replaces the Ayurveda tick box). */
export type Feel = "wild" | "beach" | "hist" | "tea" | "adv" | "loc" | "ayur";
/** Needs in "Anything special?" (Dulan, 2026-12-06): they never change the trip; they show in "Good to know" and go with the plan. */
export type Need = "stepfree" | "vegan" | "pool";
export const NEEDS: Need[] = ["stepfree", "vegan", "pool"];
/** Trips the planner picks by name (checked against the data in planner-names.test.ts). Ayurveda by nights: 21+, 10–20, 8–9, and
 * `shortest` for fewer nights than it can be cut to (Dulan, 2026-12-14: "Our shortest Ayurveda trip is N nights"). */
export const AYUR_TRIPS = { long: "winter-sun", mid: "ayurveda-retreat", short: "culture-calm", shortest: "slow-coast-healing" } as const;
export const HONEYMOON_TRIPS = { summer: "summer-honeymoon", short: "beach-romance", main: "honeymoon" } as const;
export const FEEL_TAGS: Record<Feel, string[]> = { wild: ["wild"], beach: ["beach"], hist: ["hist"], tea: ["calm"], adv: ["adv"], loc: ["loc"], ayur: [] }; // Ayurveda: treatment days and the massage (match.ts)
export const LEVELS: HotelLevel[] = ["Simple", "Boutique", "Luxury"];
/** The order of a trip's routes: the main route, then the west and south (or summer) variants. */
export const ROUTE_ORDER = ["main", "w", "s"];
