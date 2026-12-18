// Score of one built trip (plan 2026-12-17 phase 3, task 8; S08-11, research §16). Seven parts, each 0-1, a weighted total and
// three multipliers. Pure and deterministic: no clock, no random. The weights and penalties are in rules/soft.ts.
import type { Knowledge } from "../knowledge/types";
import type { Profile } from "../profile/profile";
import { nearThings, routeMinutes, type Route } from "../routing/routes";
import { BASES_PREFERRED, SOFT } from "../rules/soft";
import type { Itinerary } from "../types";

export type Score = {
  total: number;
  parts: { interest: number; season: number; efficiency: number; stay: number; diversity: number; pace: number; commercial: number };
};

const AIRPORT = "airport";
/** The most visited stops: a guest who has been here before gets fewer of them (Dulan 2026-12-17 Q6). */
const MOST_VISITED = ["sigiriya", "kandy", "ella", "galle"];
/** Out-of-season route: the total counts 0.7 (carry-over row 9 meaning; builder, to confirm with Dulan). */
const OUT_OF_SEASON = 0.7;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const strength = (s: "primary" | "secondary"): number => (s === "primary" ? 1 : 0.5);

export function scoreItinerary(it: Itinerary, r: Route, p: Profile, k: Knowledge): Score {
  const parts = {
    interest: interest(it, r, p, k), season: season(it, p, k), efficiency: efficiency(it, r, p, k), stay: stay(it, p, k),
    diversity: diversity(it, k), pace: pace(it, p), commercial: 0, // commercial fit comes with prices, Phase 4
  };
  let total =
    SOFT.wInterest.value * parts.interest + SOFT.wSeason.value * parts.season + SOFT.wEfficiency.value * parts.efficiency +
    SOFT.wStay.value * parts.stay + SOFT.wDiversity.value * parts.diversity + SOFT.wPace.value * parts.pace +
    SOFT.wCommercial.value * parts.commercial;
  if (p.who === "honeymoon") total *= 1 + SOFT.romance.value * romanceShare(it, k);
  if (p.been && r.bases.filter((b) => MOST_VISITED.includes(b.stop)).length >= 3) total *= SOFT.beenBefore.value;
  if (!r.inSeason) total *= OUT_OF_SEASON;
  return { total, parts };
}

const planned = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));

/** ½ × weighted share of each tile's best reachable value + ½ × share of days with a thing for a tile (rows 1, 3, 4, 7, 47, 48). */
function interest(it: Itinerary, r: Route, p: Profile, k: Knowledge): number {
  const tiles = Object.keys(p.weights).filter((t) => p.weights[t] > 0);
  const wSum = tiles.reduce((a, t) => a + p.weights[t], 0);
  if (!tiles.length || wSum <= 0 || !it.days.length) return 0;
  // Reachable: the plannable, open things near this route's hotels; at most one per day counts (a day holds only so much).
  const near = nearThings(p, k);
  const reach = new Set(r.bases.flatMap((b) => (near[b.stop] ?? []).map((x) => x.id)));
  const ids = new Set(planned(it));
  let value = 0;
  for (const t of tiles) {
    const got = [...ids].reduce((a, id) => a + (k.things[id]?.tags[t] ? strength(k.things[id].tags[t]) : 0), 0);
    const top = [...reach].map((id): number => (k.things[id]?.tags[t] ? strength(k.things[id].tags[t]) : 0)).filter((x) => x > 0)
      .sort((a, b) => b - a).slice(0, it.days.length).reduce((a, x) => a + x, 0);
    value += p.weights[t] * (top > 0 ? clamp(got / top) : 0);
  }
  const daysWith = it.days.filter((d) => d.items.some((i) => i.kind !== "free" && tiles.some((t) => k.things[i.thing]?.tags[t]))).length;
  return clamp(0.5 * (value / wSum) + 0.5 * (daysWith / it.days.length));
}

/** Night-weighted mean of the stops' month scores / 100 (S06-01); the 12-month mean when the month is unknown. A stop without rows counts 100. */
function season(it: Itinerary, p: Profile, k: Knowledge): number {
  let sum = 0, nights = 0;
  for (const s of it.stays) {
    const m = k.stops[s.stop]?.months ?? {};
    const score = p.month != null ? (m[p.month]?.score ?? 100) : Object.keys(m).length ? mean(Object.values(m).map((x) => x.score)) : 100;
    sum += score * s.nights; nights += s.nights;
  }
  return nights ? clamp(sum / nights / 100) : 0;
}

/** 1 − min(1, backtrack × extra route minutes over the shortest order / route minutes), − 0.1 for hotels outside BASES_PREFERRED. */
function efficiency(it: Itinerary, r: Route, p: Profile, k: Knowledge): number {
  const m = routeMinutes(r, p, k, it.totalNights);
  const extra = Number.isFinite(m.shortest) ? Math.max(0, m.path - m.shortest) : 0;
  let e = 1 - (m.path > 0 ? Math.min(1, (SOFT.backtrack.value * extra) / m.path) : 0);
  // Airport nights are not hotels here, as in routing (controller ruling 2026-12-18).
  const hotels = r.bases.filter((b) => b.stop !== AIRPORT).length;
  const pref = BASES_PREFERRED.find((x) => it.totalNights <= x.maxNights) ?? BASES_PREFERRED[BASES_PREFERRED.length - 1];
  if (hotels < pref.min || hotels > pref.max) e -= 0.1;
  return clamp(e);
}

/** Mean over the hotels of min(1, nights / ideal nights), − oneNightPenalty / hotels per one-night stop (row 18). */
function stay(it: Itinerary, p: Profile, k: Knowledge): number {
  const hotels = it.stays.filter((s) => s.stop !== AIRPORT);
  if (!hotels.length) return 0;
  const pen = (p.pace === "relaxed" ? SOFT.oneNightPenaltyRelaxed : SOFT.oneNightPenalty).value;
  const fit = mean(hotels.map((s) => { const st = k.stops[s.stop]; return Math.min(1, s.nights / Math.max(1, st?.idealNights ?? st?.minNights ?? 1)); }));
  return clamp(fit - (pen * hotels.filter((s) => s.nights === 1).length) / hotels.length);
}

/** Distinct primary tags / planned things (S07-11). */
function diversity(it: Itinerary, k: Knowledge): number {
  const things = planned(it);
  if (!things.length) return 0;
  const tags = new Set(things.flatMap((id) => Object.entries(k.things[id]?.tags ?? {}).filter(([, s]) => s === "primary").map(([t]) => t)));
  return clamp(tags.size / things.length);
}

/** 1 − min(1, minutes over driveCap summed over days / (60 × days)) (S05-04). */
function pace(it: Itinerary, p: Profile): number {
  if (!it.days.length) return 0;
  const over = it.days.reduce((a, d) => a + Math.max(0, d.driveMin - p.driveCap), 0);
  return clamp(1 - over / (60 * it.days.length));
}

/** Share of days with a thing whose feelings hold `rom` (as match.ts). */
function romanceShare(it: Itinerary, k: Knowledge): number {
  if (!it.days.length) return 0;
  return it.days.filter((d) => d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.feelings.includes("rom"))).length / it.days.length;
}
