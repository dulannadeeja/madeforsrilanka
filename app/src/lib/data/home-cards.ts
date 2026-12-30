// Home "Plan your kind of trip" on Kotiya 2.0 (switchover S6, Dulan 2026-12-30): the 1-3 cards for the picks on home.
import "server-only";
import { inArray } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getItineraryRates } from "@/lib/data/catalog";
import { withCosts } from "@/lib/booking/plan-quote";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import { planTrips, type PlanOption, type Reason } from "@/lib/kotiya/plan";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { ADULT_AGE } from "@/lib/kotiya/serve/from-planner";
import { PLAN_MS } from "@/lib/kotiya/serve/serve";
import { HOME_PILLS as SEASONS } from "@/lib/calendar";
type Season = keyof typeof SEASONS;
import { MAX_FEELS, TRIP_FEELS, type Feel, type Who } from "@/lib/planner";
import { priceItinerary } from "@/lib/pricing/itinerary";

/** The home picks: 1-3 tiles, a group key of home-data.json (or none), a season pill (or none). */
export type HomePick = { feel: Feel[]; who: string | null; when: Season | null };

/**
 * Home's group keys as Kotiya 2.0's groups and ages (Dulan 2026-12-30, "Same as today's prices", Slow and easy 2 adults):
 * no group = a couple; families = 2 adults and 1 child aged 8 (sample age); solo = 1 adult.
 */
const GROUPS: Record<string, { who: Who; ages: number[] }> = {
  couples: { who: "couple", ages: [ADULT_AGE, ADULT_AGE] },
  honeymoon: { who: "honeymoon", ages: [ADULT_AGE, ADULT_AGE] },
  friends: { who: "friends", ages: [ADULT_AGE, ADULT_AGE] },
  families: { who: "family", ages: [ADULT_AGE, ADULT_AGE, 8] },
  slow: { who: "slow", ages: [ADULT_AGE, ADULT_AGE] },
  solo: { who: "solo", ages: [ADULT_AGE] },
};
const FEELS = new Set<string>(TRIP_FEELS.map(([k]) => k));

/** Only picks home can make; anything else is null (the browser is not trusted). */
export function readPick(raw: unknown): HomePick | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { feel, who, when } = raw as Record<string, unknown>;
  if (
    !Array.isArray(feel) ||
    feel.length > MAX_FEELS ||
    new Set(feel).size !== feel.length ||
    feel.some((f) => typeof f !== "string" || !FEELS.has(f))
  )
    return null;
  if (who != null && (typeof who !== "string" || !Object.hasOwn(GROUPS, who))) return null;
  if (when != null && (typeof when !== "string" || !Object.hasOwn(SEASONS, when))) return null;
  if (!feel.length && who == null && when == null) return null; // nothing picked: no cards
  return { feel: feel as Feel[], who: (who as string) ?? null, when: (when as Season) ?? null };
}

/** Kotiya 2.0's answers for home: no nights (it plans each route at its own length); a season = its first month (Dulan 2026-12-30). */
export function homeAnswers(p: HomePick): Answers {
  const g = GROUPS[p.who ?? "couples"];
  return {
    who: g.who,
    ages: [...g.ages],
    tiles: [...p.feel],
    nights: null,
    month: p.when ? SEASONS[p.when][0] : null,
    start: null,
  };
}

/** `sig`: the option's role and stays, so a tap opens exactly this trip (two options can share a name). */
export type HomeCard = {
  sig: string;
  role: string;
  name: string;
  plainLine: string;
  nights: number;
  photo: string | null;
  reasons: Reason[];
  total: number;
};

/** What a tap must find at the card's place: its role and each stay with its nights (review 2026-12-30). */
export const optionSig = (o: PlanOption) =>
  `${o.role}|${o.itinerary.stays.map((s) => `${s.stop}:${s.nights}`).join(",")}`;

// The same picks give the same plan until the next Publish: kept here, so most taps cost no planning (about 0.3-1.2 s).
// Only the plan is kept; prices are worked out on every call, so a price change shows at once (review 2026-12-30).
type Kept = { options: PlanOption[]; photos: Record<string, string | null> };
const CACHE = new Map<string, Kept>(),
  CACHE_MAX = 3000;

/** The cards for these picks (null: nothing published, or `mayPlan` said no to a new plan): Kotiya 2.0's options, priced for the group with Simple hotels ("from", as before). */
export async function homeCards(p: HomePick, mayPlan: () => boolean = () => true): Promise<HomeCard[] | null> {
  const db = await getDb(),
    k = await loadPublishedKnowledge(db as unknown as Db);
  if (!k) return null;
  const a = homeAnswers(p),
    key = `${k.version}|${JSON.stringify(a)}`;
  let kept = CACHE.get(key);
  if (!kept) {
    if (!mayPlan()) return null; // too many new plans from one place this hour
    const r = planTrips(a, k, { timeoutMs: PLAN_MS });
    const stops = [...new Set(r.options.flatMap((o) => o.itinerary.stays.map((s) => s.stop)))];
    const places = stops.length
      ? await db.select({ id: t.places.id, images: t.places.images }).from(t.places).where(inArray(t.places.id, stops))
      : [];
    kept = { options: r.options, photos: Object.fromEntries(places.map((x) => [x.id, x.images[0] ?? null])) };
    // A plan cut short by the clock can differ next time: not kept (the tap plans again and must find the same trip)
    if (!r.truncation.includes("timeout")) {
      if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value!);
      CACHE.set(key, kept);
    }
  }
  const rates = await withCosts(await getItineraryRates()),
    used = new Set<string>();
  return kept.options.map((o) => {
    const it = o.itinerary,
      srcs = it.stays.map((s) => kept.photos[s.stop]).filter((x): x is string => !!x);
    const photo = srcs.find((x) => !used.has(x)) ?? srcs[0] ?? null; // each card looks different where it can
    if (photo) used.add(photo);
    const total = priceItinerary(
      it,
      { ages: a.ages, level: "Simple", honeymoon: a.who === "honeymoon", ayurveda: a.tiles.includes("ayur") },
      rates,
    ).total;
    return {
      sig: optionSig(o),
      role: o.role,
      name: it.name,
      plainLine: it.plainLine,
      nights: it.totalNights,
      photo: photo && `/img/${photo}.jpg`,
      reasons: o.reasons.slice(0, 2),
      total,
    };
  });
}
