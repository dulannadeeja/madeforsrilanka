// No repeated names (WP3 fix 5; Dulan 2026-12-31, "Same trip, new name line"): when only one route type fits the
// nights and month, "Another idea" can be the same trip with at least half of its stops different (rank/pick.ts). It
// keeps the name and gets its own plain line, naming its stops that the options above it do not have. Slower pace keeps
// Best match's name and line: it is the same trip, slower.
import type { PlanOption } from "../explain/explain";
import type { Knowledge } from "../knowledge/types";
import { logged } from "../ops";
const AIRPORT = "airport";

const stopsOf = (o: PlanOption) =>
  o.itinerary.stays.filter((s) => s.nights > 0 && s.stop !== AIRPORT).map((s) => s.stop);

/** "A and B", "A, B and C". */
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);

export function ownLines(options: PlanOption[], k: Knowledge): PlanOption[] {
  return options.map((o, i) => {
    if (o.role === "slower") return o;
    const above = options.slice(0, i);
    const twin = above.filter(
      (x) => x.itinerary.name === o.itinerary.name && x.itinerary.plainLine === o.itinerary.plainLine,
    );
    if (!twin.length) return o;
    const seen = new Set(above.flatMap(stopsOf));
    const fresh = [...new Set(stopsOf(o).filter((s) => !seen.has(s)))].map((s) => k.stops[s]?.name ?? s);
    if (!fresh.length) return o;
    const plainLine = `The same kind of trip, with ${list(fresh)}.`;
    return { ...o, itinerary: logged(o.itinerary, { ...o.itinerary, plainLine }, "ownLine") };
  });
}
