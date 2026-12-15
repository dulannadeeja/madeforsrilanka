/**
 * Our stops, the town words in day text and the things that swap in some months live in the database (Dulan, 2026-12-15:
 * places.stop_kind, coast, extra_nights; table stop_words; experiences.day_swap_to, day_swap_months; migration 0056).
 * They are loaded once: on the server by `getDb` (lib/data/db.ts), in the browser by `StopsInit` in the root layout, in tests by
 * src/test/setup.ts. The lists below keep their old names, so the rules read the same; reading one before the stops are loaded
 * throws, so a missed load is never a quiet wrong answer.
 */
export type Stop = { kind: "beach" | "hill" | "other"; coast?: "east" | "south-west" | null; extraNights?: number | null };
export type DaySwap = { to: string | null; months: readonly number[] };
export type StopData = { stops: Record<string, Stop>; words: [string, string][]; swaps: Record<string, DaySwap> };

type Lists = { BEACH: string[]; BEACH_ORDER: { south: string[]; east: string[] }; SW_BEACH: string[]; EAST_STOPS: string[]; HILL_STOPS: string[];
  PLACE_WORDS: [string, string][]; DAY_SWAPS: Record<string, DaySwap> };
// Kept on globalThis: Next.js can load this file more than once on the server (like getDb), and every copy must see the loaded stops.
const G = globalThis as unknown as { mfslStops?: { data: StopData; lists: Lists } };

function build(data: StopData): Lists {
  const S = data.stops, ids = Object.keys(S);
  const coastOrder = (coast: Stop["coast"]) => ids.filter((id) => S[id].coast === coast && S[id].extraNights).sort((a, b) => S[a].extraNights! - S[b].extraNights!);
  return {
    BEACH: ids.filter((id) => S[id].kind === "beach"),
    BEACH_ORDER: { south: coastOrder("south-west"), east: coastOrder("east") },
    SW_BEACH: ids.filter((id) => S[id].coast === "south-west"),
    EAST_STOPS: ids.filter((id) => S[id].coast === "east"),
    HILL_STOPS: ids.filter((id) => S[id].kind === "hill"),
    PLACE_WORDS: data.words.map(([w, id]) => [w, id] as [string, string]),
    DAY_SWAPS: { ...data.swaps },
  };
}

/** Load the stops (the same data again is a no-op). */
export function setStops(data: StopData) {
  if (G.mfslStops && JSON.stringify(G.mfslStops.data) === JSON.stringify(data)) return;
  G.mfslStops = { data, lists: build(data) };
}
export const stopsLoaded = () => !!G.mfslStops;
/** The loaded data, for sending to the browser. */
export function stopData(): StopData {
  if (!G.mfslStops) throw new Error("Stops are not loaded yet: getDb() loads them on the server, StopsInit in the browser (lib/trips/stops.ts).");
  return G.mfslStops.data;
}

/** A list that reads the loaded stops each time it is used. A Proxy (review, 2026-12-15: kept on purpose): 17 files use these lists like
 * plain arrays and objects, they follow a re-read at once, and a use before the stops are loaded fails loudly (stopData), never silently empty. */
function list<K extends keyof Lists>(k: K, target: object): Lists[K] {
  const now = () => { stopData(); return G.mfslStops!.lists[k] as object; };
  return new Proxy(target, {
    get: (_, p) => { const v = now(), r = Reflect.get(v, p); return typeof r === "function" ? r.bind(v) : r; },
    has: (_, p) => Reflect.has(now(), p),
    ownKeys: () => Reflect.ownKeys(now()),
    getOwnPropertyDescriptor: (_, p) => { const d = Reflect.getOwnPropertyDescriptor(now(), p); return d ? { ...d, configurable: true } : d; },
  }) as Lists[K];
}

/** Town names in day text → our stop ids. Order matters: the first match wins. */
export const PLACE_WORDS = list("PLACE_WORDS", {});
/** The beach stops (a shorter trip takes a night off a beach first). */
export const BEACH = list("BEACH", {});
/** Where extra beach nights go first, by coast. */
export const BEACH_ORDER = list("BEACH_ORDER", {});
/** South-west coast beach stops: the sea is often rough May–Oct (south-west monsoon). */
export const SW_BEACH = list("SW_BEACH", {});
/** East-coast stops (their beach season: calendar.json). */
export const EAST_STOPS = list("EAST_STOPS", {});
/** Tea-hill stops (Tea Hills first needs a night in one). */
export const HILL_STOPS = list("HILL_STOPS", {});
/** Included things that change in some months (swap.ts). */
export const DAY_SWAPS = list("DAY_SWAPS", {});
