// Score of one built trip (plan 2026-12-17 phase 3, task 8; S08-11, research §16). Seven parts, each 0-1, a weighted
// total and three multipliers. Pure and deterministic: no clock, no random. The weights and penalties are in
// rules/soft.ts.
import { monthOfDay } from "../dates";
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { nearThings, routeMinutes, type Route } from "../routing/routes";
import { BASES_PREFERRED, SOFT } from "../rules/soft";
import type { Itinerary } from "../types";
import type { Reader } from "./objectives";

export type Score = {
  total: number;
  parts: {
    interest: number;
    season: number;
    efficiency: number;
    stay: number;
    diversity: number;
    pace: number;
    commercial: number;
  };
};

const AIRPORT = "airport";
/** The most visited stops: a guest who has been here before gets fewer of them (Dulan 2026-12-17 Q6). */
const MOST_VISITED = ["sigiriya", "kandy", "ella", "galle"];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const strength = (s: "primary" | "secondary"): number => (s === "primary" ? 1 : 0.5);

/**
 * The signals each part and multiplier reads (WP2-06, rank/objectives.ts): a reader that reads a signal it neither owns
 * nor is listed for fails objectives.test.ts. Change this with the code below.
 */
export const READS: Record<Reader, string[]> = {
  interest: ["tileShare", "tileDays"],
  season: ["monthScore"],
  efficiency: ["detourMinutes", "hotelCount"],
  stay: ["nightsPerHotel"],
  diversity: ["tagVariety"],
  pace: ["driveOverCap"],
  commercial: ["price"],
  firstTileLead: ["tileShare"],
  romance: ["romanceDays"],
  beenBefore: ["mostVisited"],
  outOfSeason: ["routeInSeason"],
};

export function scoreItinerary(it: Itinerary, r: Route, p: Profile, k: Knowledge): Score {
  const tileShare = shares(it, p, k);
  const parts = {
    interest: interest(it, p, k, tileShare),
    season: season(it, p, k),
    efficiency: efficiency(it, r, p, k),
    stay: stay(it, p, k),
    diversity: diversity(it, k),
    pace: pace(it, p),
    commercial: 0, // commercial fit comes with prices, Phase 4
  };
  let total =
    SOFT.wInterest.value * parts.interest +
    SOFT.wSeason.value * parts.season +
    SOFT.wEfficiency.value * parts.efficiency +
    SOFT.wStay.value * parts.stay +
    SOFT.wDiversity.value * parts.diversity +
    SOFT.wPace.value * parts.pace +
    SOFT.wCommercial.value * parts.commercial;
  // The first tile leads (final review I1): the total keeps 1 − firstTileLead of itself, plus firstTileLead × the
  // trip's share of the first tile's best reachable value. With the tile weights alone a beach trip with a few temples
  // on the coast beat the ancient cities for a guest who chose history first.
  const first = p.surprise ? undefined : p.tiles[0];
  if (first && tileShare[first] != null) total *= 1 - SOFT.firstTileLead.value * (1 - tileShare[first]);
  if (p.who === "honeymoon") total *= 1 + SOFT.romance.value * romanceShare(it, k);
  if (p.been && r.bases.filter((b) => MOST_VISITED.includes(b.stop)).length >= 3) total *= SOFT.beenBefore.value;
  if (!r.inSeason) total *= SOFT.outOfSeason.value;
  return { total, parts };
}

/**
 * The things near any stay stop open in the month and not excluded (cached per profile and knowledge: the same for
 * every route).
 */
const reachCache = new WeakMap<Profile, WeakMap<Knowledge, Set<string>>>();
function reachable(p: Profile, k: Knowledge): Set<string> {
  let byK = reachCache.get(p);
  if (!byK) reachCache.set(p, (byK = new WeakMap()));
  let out = byK.get(k);
  if (!out) {
    const near = nearThings(p, k);
    const open = Object.values(k.stops).filter(
      (s) => s.roles.includes("stay") && !p.exclude.includes(s.id) && !(p.month != null && s.months[p.month]?.closed),
    );
    byK.set(k, (out = new Set(open.flatMap((s) => (near[s.id] ?? []).map((x) => x.id)))));
  }
  return out;
}

const planned = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));

/**
 * ½ × weighted share of each tile's best reachable value + ½ × share of days with a thing for a tile (rows 1, 3, 4, 7,
 * 47, 48). One shared denominator for every route of the run (final review I1): the best things for a tile near any
 * stop the guest could stay at in the month, not only near this route's hotels. Measured against its own hotels, a
 * beach route lost nothing for leaving out the first tile (history) and beat the ancient cities.
 */
function interest(it: Itinerary, p: Profile, k: Knowledge, share: Record<string, number>): number {
  const tiles = Object.keys(share);
  const wSum = tiles.reduce((a, t) => a + p.weights[t], 0);
  if (!tiles.length || wSum <= 0 || !it.days.length) return 0;
  let value = 0,
    days = 0;
  for (const t of tiles) {
    value += p.weights[t] * share[t];
    // the days with a thing for this tile, weighted like the tile, so the first tile's days count most (final review
    // I1)
    days +=
      p.weights[t] *
      (it.days.filter((d) => d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.tags[t])).length /
        it.days.length);
  }
  return clamp(0.5 * (value / wSum) + 0.5 * (days / wSum));
}

/**
 * Per tile with weight: the planned things' value for it (primary 1, secondary 0.5) / the best reachable value, 0-1.
 * Reachable: the plannable, open things near any stay stop that is open in the month and not excluded, the best N (N =
 * days of the trip: a day holds only so much). A tile with nothing reachable counts 0. One shared denominator for every
 * route (final review I1).
 */
function shares(it: Itinerary, p: Profile, k: Knowledge): Record<string, number> {
  const tiles = Object.keys(p.weights).filter((t) => p.weights[t] > 0);
  const reach = reachable(p, k);
  const ids = new Set(planned(it));
  const out: Record<string, number> = {};
  for (const t of tiles) {
    const got = [...ids].reduce((a, id) => a + (k.things[id]?.tags[t] ? strength(k.things[id].tags[t]) : 0), 0);
    const top = [...reach]
      .map((id): number => (k.things[id]?.tags[t] ? strength(k.things[id].tags[t]) : 0))
      .filter((x) => x > 0)
      .sort((a, b) => b - a)
      .slice(0, it.days.length)
      .reduce((a, x) => a + x, 0);
    out[t] = top > 0 ? clamp(got / top) : 0;
  }
  return out;
}

/**
 * Night-weighted mean of the stops' month scores / 100 (S06-01); the 12-month mean when the month is unknown. A month
 * score we do not have counts unknownMonth, an OK month (WP2-04, Dulan 2026-12-31; it was 100). WP1-02 (A01): each
 * night is scored in its own month (night j is slept on trip day j; the
 * stays follow one another from day 1).
 */
function season(it: Itinerary, p: Profile, k: Knowledge): number {
  let sum = 0,
    nights = 0,
    night = 0;
  for (const s of it.stays) {
    const first = night;
    night += s.nights;
    if (s.stop === AIRPORT) continue;
    const m = k.stops[s.stop]?.months ?? {};
    for (let j = first + 1; j <= first + s.nights; j++) {
      const mo = monthOfDay(it.start ?? p.start, it.month ?? p.month, j);
      sum +=
        mo != null
          ? (m[mo]?.score ?? SOFT.unknownMonth.value)
          : Object.keys(m).length
            ? mean(Object.values(m).map((x) => x.score))
            : SOFT.unknownMonth.value;
      nights++;
    }
  }
  return nights ? clamp(sum / nights / 100) : 0;
}

/**
 * 1 − min(1, backtrack × extra hours over the shortest order), − basesOutside for hotels outside BASES_PREFERRED
 * (controller ruling 2026-12-18: per hour).
 */
function efficiency(it: Itinerary, r: Route, p: Profile, k: Knowledge): number {
  const m = routeMinutes(r, p, k, it.totalNights);
  const extra = Number.isFinite(m.shortest) ? Math.max(0, m.path - m.shortest) : 0;
  let e = 1 - Math.min(1, (SOFT.backtrack.value * extra) / 60);
  // Airport nights are not hotels here, as in routing (controller ruling 2026-12-18).
  const hotels = r.bases.filter((b) => b.stop !== AIRPORT).length;
  const pref =
    BASES_PREFERRED.find((x) => it.totalNights <= x.maxNights) ?? BASES_PREFERRED[BASES_PREFERRED.length - 1];
  if (hotels < pref.min || hotels > pref.max) e -= SOFT.basesOutside.value;
  return clamp(e);
}

/** Mean over the hotels of min(1, nights / ideal nights), − oneNightPenalty / hotels per one-night stop (row 18). */
function stay(it: Itinerary, p: Profile, k: Knowledge): number {
  const hotels = it.stays.filter((s) => s.stop !== AIRPORT);
  if (!hotels.length) return 0;
  const pen = (p.pace === "relaxed" ? SOFT.oneNightPenaltyRelaxed : SOFT.oneNightPenalty).value;
  const fit = mean(
    hotels.map((s) => {
      const st = k.stops[s.stop];
      return Math.min(1, s.nights / Math.max(1, st?.idealNights ?? st?.minNights ?? 1));
    }),
  );
  return clamp(fit - (pen * hotels.filter((s) => s.nights === 1).length) / hotels.length);
}

/** Distinct primary tags / planned things (S07-11). */
function diversity(it: Itinerary, k: Knowledge): number {
  const things = planned(it);
  if (!things.length) return 0;
  const tags = new Set(
    things.flatMap((id) =>
      Object.entries(k.things[id]?.tags ?? {})
        .filter(([, s]) => s === "primary")
        .map(([t]) => t),
    ),
  );
  return clamp(tags.size / things.length);
}

/**
 * 1 − min(1, minutes over driveCap summed over days / (60 × days)) (S05-04). driveMin is the road actually driven: on
 * the train day the drive to the station; the train is not driving (as the scheduler's and the checker's drive limits;
 * WP1-08, audit A08).
 */
function pace(it: Itinerary, p: Profile): number {
  if (!it.days.length) return 0;
  const over = it.days.reduce((a, d) => a + Math.max(0, d.driveMin - p.driveCap), 0);
  return clamp(1 - over / (60 * it.days.length));
}

/** Share of days with a thing whose feelings hold `rom` (as match.ts). */
function romanceShare(it: Itinerary, k: Knowledge): number {
  if (!it.days.length) return 0;
  return (
    it.days.filter((d) => d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.feelings.includes("rom")))
      .length / it.days.length
  );
}
