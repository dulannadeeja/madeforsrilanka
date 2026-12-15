import STOPS from "./stops.json";

/**
 * Our stops, read from `stops.json` (Dulan, 2026-12-15: the lists of places live in data, not in the code). A new stop, a new beach or a
 * new town name in day text is a change to that file only. The lists below keep their old names, so the rules read the same.
 */
type Stop = { kind: "beach" | "hill" | "other"; coast?: "east" | "south-west"; extraNights?: number };
const S = STOPS.stops as Record<string, Stop>;
const ids = Object.keys(S);
const coastOrder = (coast: Stop["coast"]) => ids.filter((id) => S[id].coast === coast && S[id].extraNights).sort((a, b) => S[a].extraNights! - S[b].extraNights!);

/** Town names in day text → our stop ids. Order matters: the first match wins. */
export const PLACE_WORDS = STOPS.words as [string, string][];
/** The beach stops (a shorter trip takes a night off a beach first). */
export const BEACH = ids.filter((id) => S[id].kind === "beach");
/** Where extra beach nights go first, by coast. */
export const BEACH_ORDER = { south: coastOrder("south-west"), east: coastOrder("east") } as const;
/** South-west coast beach stops: the sea is often rough May–Oct (south-west monsoon). */
export const SW_BEACH = ids.filter((id) => S[id].coast === "south-west");
/** East-coast stops (their beach season is Apr–Sep). */
export const EAST_STOPS = ids.filter((id) => S[id].coast === "east");
/** Tea-hill stops (Tea Hills first needs a night in one). */
export const HILL_STOPS = ids.filter((id) => S[id].kind === "hill");
