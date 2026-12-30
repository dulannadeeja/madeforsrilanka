// The main feeling and "good for" entries of each trip (Dulan, 2026-12-14; rules clean-up step 4), for the seed and for tests built from the mockup.
import MAIN_FEEL from "./main-feel.json";
import GOOD_FOR from "./good-for.json";
import type { GoodFor } from "@/lib/data/catalog";
import type { Feel } from "@/lib/trips/tiles";

/** A trip's main feeling, or null. */
export const mainFeelOf = (slug: string) => ((MAIN_FEEL as Record<string, string>)[slug] ?? null) as Feel | null;
/** A trip's "good for" entries, with their rank in the list. */
export const goodForOf = (slug: string): GoodFor[] =>
  GOOD_FOR.entries.map((e, rank) => ({ ...e, rank })).filter((e) => e.trip === slug).map(({ trip: _t, ...e }) => { void _t; return e; });

// Lists that lived in the code, now data (Dulan, 2026-12-15; migration 0055): each trip's flags and chip, and each thing's chip and "open instead".
import TRIP_FLAGS from "./trip-flags.json";
import THING_CHIPS from "./thing-chips.json";
type TripFlagRow = { flags: string[]; chip?: string };
/** A trip's flags (honeymoon-only, family-named, classic-loop …). */
export const flagsOf = (slug: string) => ((TRIP_FLAGS as unknown as Record<string, TripFlagRow>)[slug]?.flags ?? []);
/** The "Anything special?" chip a trip is made for, or null. */
export const tripChipOf = (slug: string) => (TRIP_FLAGS as unknown as Record<string, TripFlagRow>)[slug]?.chip ?? null;
/** A thing's chip and its rank among that chip's things, or nulls. */
export const thingChipOf = (id: string) => {
  for (const [chip, ids] of Object.entries(THING_CHIPS.chips as Record<string, string[]>)) { const r = ids.indexOf(id); if (r >= 0) return { chip, chipRank: r }; }
  return { chip: null, chipRank: null };
};
/** The things to offer when this one is closed. */
export const openInsteadOf = (id: string) => (THING_CHIPS.openInstead as Record<string, string[]>)[id] ?? [];
