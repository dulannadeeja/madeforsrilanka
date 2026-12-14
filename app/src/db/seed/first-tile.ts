// The main feeling and "good for" entries of each trip (Dulan, 2026-12-14; rules clean-up step 4), for the seed and for tests built from the mockup.
import MAIN_FEEL from "./main-feel.json";
import GOOD_FOR from "./good-for.json";
import type { GoodFor } from "@/lib/match";
import type { Feel } from "@/lib/trips/tiles";

/** A trip's main feeling, or null. */
export const mainFeelOf = (slug: string) => ((MAIN_FEEL as Record<string, string>)[slug] ?? null) as Feel | null;
/** A trip's "good for" entries, with their rank in the list. */
export const goodForOf = (slug: string): GoodFor[] =>
  GOOD_FOR.entries.map((e, rank) => ({ ...e, rank })).filter((e) => e.trip === slug).map(({ trip: _t, ...e }) => { void _t; return e; });
