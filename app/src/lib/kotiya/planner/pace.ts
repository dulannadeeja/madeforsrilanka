// Pace: stops chosen for the guest's feelings where the trip plans nothing for them, and short trips that plan nothing
// for the first tile ("thin"). Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { SOFT } from "../rules/soft";
import { DRIVE_LIMIT } from "@/lib/trips/day-load";
import type { Itinerary } from "../types";
import type { Cand } from "./budget";
import { chipKept, mustKept } from "./kept";

/** The trip stays at least one night at stop `s`. */
export const stays = (c: Cand, s: string) => c.it.stays.some((x) => x.stop === s && x.nights > 0);

/** The pace rules of one guest (`tile`: the first tile, null for a surprise). */
export function pace(p: Profile, k: Knowledge, tile: string | null) {
  // A trip of up to SOFT.shortTripMax nights (a short route or a route type) is "thin" when it plans nothing for the
  // first tile: its stop for the tile has no planned thing whose main tag is the tile (the tile's typed record noFit or
  // noneNear), or, for a tile with no stop kind (Adventure, Local life …), nothing is planned for it. Days are planned
  // at the guest's pace, so for a Relaxed guest this means nothing there fits the Relaxed limits. A thin trip does not
  // keep the first choice (Dulan 2026-12-27, "Always, few stops" and "Park only if activity": a far stop such as a park
  // only with an activity there): trips that keep it come first; then the trips without the stop (nearer, and honest:
  // "first <tile>: …", firstTileMissing) that plan a thing for the first tile; then the other trips without the stop
  // that are not thin; then, when every trip is thin, the ones without the stop; a thin trip with the stop and nothing
  // planned for the tile only when nothing else is left (WP1-13 review 4). A far interest stop with nothing planned for
  // it (Dulan 2026-12-27, "Park only if activity"; WP1-13 review 3): in a short route (`short:`), a stop is an interest
  // stop when the guest did not ask for it (not an asked stop, not a stop of a must-do); it is far when its road from
  // the airport is longer than SOFT.airportDrive (240 min, a light airport day). Such a stop is in the trip only for
  // the guest's tiles, so it must plan, on its own days, at least one thing whose main tag is one of the tiles
  // (Beaches: a beach stop is enough; its days are the days that end there or leave from it). Otherwise the trip is
  // thin. Nearer stops and asked stops are not checked here.
  const asked = guestStops(p, k);
  const idleFar = (it: Itinerary) =>
    it.source.kind === "built" && it.source.skeleton.startsWith("short:") && idleStay(p, k, asked, it);
  const thin = (c: Cand) =>
    !!tile &&
    c.it.totalNights <= SOFT.shortTripMax.value &&
    (c.it.unresolved.some((u) => u.kind === "tile" && u.ref === tile && u.reason !== "noStop") || idleFar(c.it));
  // A stop chosen for the guest's feelings where the trip plans nothing for them (Dulan 2026-12-28, "Skip such stops";
  // the same idea as "Park only if activity"): idleStay above, for any trip. Example: Sinharaja for a Relaxed Local
  // life guest, whose gem mines (6 h) are over a Relaxed day (5 h); or a stop with nothing for the feelings near it at
  // all (WP1-15 review). Such a trip gives way to a trip without such a stop that serves as much (paceOk): every asked
  // stop it stays at, every tile it serves, every must-do and chip it keeps, no open item when it has none. When no
  // such trip exists it stays (the honest last resort).
  const idleTrip = (it: Itinerary) => !p.surprise && idleStay(p, k, asked, it);
  return { thin, paceOk: (cs: Cand[]) => paceOk(p, k, cs, idleTrip), byScore };
}

/** The stops the guest asked for: the asked stops and the stops of their must-dos. */
function guestStops(p: Profile, k: Knowledge): Set<string | null> {
  return new Set([
    ...p.include,
    ...p.mustDo.flatMap((id) => {
      const t = k.things[id];
      return t ? [t.stop, t.driveStop, ...Object.keys(t.drives)] : [];
    }),
  ]);
}

const legOf = (k: Knowledge, a: string, b: string) =>
  k.legs.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const fromAirport = (k: Knowledge, s: string) => legOf(k, "airport", s)?.minutes ?? Infinity;

// A stopover (WP1-13 review 4) is not an idle interest stop: a stop of 1 night where going straight from the stop
// before it to the stop after it would pass the day's road limit: SOFT.airportDrive (240 min) when that drive starts
// or ends at the airport, else DRIVE_LIMIT (360 min), or no allowed road. The stop before the first stay and after
// the last is the airport. Example: airport > Kandy 1 > Nuwara Eliya: airport to Nuwara Eliya is 330 min, over 180,
// so Kandy breaks the drive. Polonnaruwa 2 nights is not. It must also be on the way (below).
function stopover(k: Knowledge, it: Itinerary, i: number): boolean {
  if (it.stays[i].nights !== 1) return false;
  const prev = it.stays[i - 1]?.stop ?? "airport",
    next = it.stays[i + 1]?.stop ?? "airport";
  if (prev === next) return false;
  const l = legOf(k, prev, next);
  if (l?.allowed && l.minutes <= (prev === "airport" || next === "airport" ? SOFT.airportDrive.value : DRIVE_LIMIT))
    return false;
  // on the way: through the stop at most SOFT.stopoverDetour longer than straight (Kandy to Nuwara Eliya: 210 + 190 =
  // 400 against 330, 70 more; Wilpattu to Sigiriya: 400 against 230, 170 more, a detour) (WP1-13 review 5)
  const via =
    (legOf(k, prev, it.stays[i].stop)?.minutes ?? Infinity) + (legOf(k, it.stays[i].stop, next)?.minutes ?? Infinity);
  return !l || !l.allowed || via <= l.minutes + SOFT.stopoverDetour.value;
}

// a stay at a stop the guest did not ask for, far from the airport, not a stopover, where the trip's days (those that
// end there or leave from it) plan nothing whose main tag is one of the tiles; a beach stop is allowed for a beach
// guest only (Dulan 2026-12-28, "Only for beach guests")
// A near stop (not a beach) of 2+ nights with nothing planned at all is idle too (WP3 fix 8; Dulan 2027-01-01, "Use the
// narrower one"): since the child minimum ages, a family could get 2 nights at Sinharaja (3 h 30 from the airport) with
// nothing the child may do there. Far stops keep the check for the feelings.
function idleStay(p: Profile, k: Knowledge, asked: Set<string | null>, it: Itinerary): boolean {
  return (
    p.tiles.length > 0 &&
    it.stays.some(
      ({ stop, nights }, i) =>
        nights > 0 &&
        stop !== "airport" &&
        !asked.has(stop) &&
        !(p.tiles.includes("beach") && k.stops[stop]?.kind === "beach") &&
        !stopover(k, it, i) &&
        (fromAirport(k, stop) > SOFT.airportDrive.value
          ? !it.days.some(
              (d) =>
                (d.stop === stop || d.from === stop) &&
                d.items.some((i) => i.kind !== "free" && p.tiles.some((t) => k.things[i.thing]?.tags[t] === "primary")),
            )
          : nights > 1 &&
            k.stops[stop]?.kind !== "beach" &&
            !it.days.some((d) => (d.stop === stop || d.from === stop) && d.items.some((i) => i.kind !== "free"))),
    )
  );
}

/** Best score first; ties by trip id. */
const byScore = (x: Cand, y: Cand) =>
  y.score.total - x.score.total || (x.it.id < y.it.id ? -1 : x.it.id > y.it.id ? 1 : 0);

/** The trips without a trip with an idle stay that a trip without one serves as well as (see pace). */
function paceOk(p: Profile, k: Knowledge, cs: Cand[], idleTrip: (it: Itinerary) => boolean): Cand[] {
  const miss = new Map(
    cs.map((c) => [
      c,
      new Set(c.it.unresolved.filter((u) => u.kind === "tile" || u.kind === "firstTile").map((u) => u.ref)),
    ]),
  );
  // the must-dos and chips each trip keeps, by name (WP1-15 review 2: "keeps all or not" let a trip with a must-do
  // give way to one with none)
  const kept = new Map(
    cs.map((c) => [
      c,
      new Set([...p.mustDo.filter((m) => mustKept(c.it, m)), ...p.chips.filter((ch) => chipKept(c.it, ch, k))]),
    ]),
  );
  /**
   * d serves at least what c serves (and has no open item when c has none: the result's "exact" may rest on any
   * option).
   */
  const atLeast = (d: Cand, c: Cand) =>
    p.include.every((s) => stays(d, s) || !stays(c, s)) &&
    [...kept.get(c)!].every((x) => kept.get(d)!.has(x)) &&
    (!d.it.provisional.length || !!c.it.provisional.length) &&
    [...miss.get(d)!].every((r) => miss.get(c)!.has(r));
  const idle = new Set(cs.filter((c) => idleTrip(c.it)));
  if (!idle.size) return cs;
  const clean = cs.filter((c) => !idle.has(c));
  let keep = cs.filter((c) => !idle.has(c) || !clean.some((d) => atLeast(d, c)));
  // Best match (pickThree: the top score) never loses what the old one served: when the old one gives way, the best
  // trip without such a stop that serves at least as much is Best match, so the trips scoring above it go too.
  const b0 = [...cs].sort(byScore)[0];
  if (b0 && !keep.includes(b0)) {
    const d = clean.filter((x) => atLeast(x, b0)).sort(byScore)[0];
    keep = keep.filter((c) => byScore(d, c) <= 0);
  }
  return keep;
}
