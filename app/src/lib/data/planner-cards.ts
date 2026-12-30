// The planner (/plan) on Kotiya 2.0 (switchover S5, Dulan 2026-12-30): "Anything you'd love to do?" and the trip cards.
import "server-only";
import { inArray } from "drizzle-orm";
import * as t from "@/db/schema";
import { lkDate } from "@/lib/booking/quote";
import { quoteFrom, withCosts } from "@/lib/booking/plan-quote";
import { getDb } from "@/lib/data/db";
import { getItineraryRates } from "@/lib/data/catalog";
import { getYourTrip } from "@/lib/data/your-trip";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import { fromPlanner, PICKS, thingPicks } from "@/lib/kotiya/serve/from-planner";
import { plannable } from "@/lib/kotiya/knowledge/types";
import type { Reason } from "@/lib/kotiya/explain/explain";
import { plannedPrice } from "@/lib/pricing/itinerary";
import type { Answers } from "@/lib/planner";
import type { HotelLevel } from "@/lib/pricing/trip";

export type PickCard = { id: string; name: string; image: string | null; timeText: string | null; price: number };

/**
 * "Anything you'd love to do?": Kotiya 2.0's picks for these answers, with their price for the whole group; `also` = the
 * things already ticked or asked for in the link.
 */
export async function plannerPicks(a: Answers, also: string[] = []): Promise<PickCard[]> {
  const k2 = fromPlanner({ ...a, do: [] }), db = await getDb();
  const k = k2 && (await loadPublishedKnowledge(db as unknown as Db));
  if (!k2 || !k) return [];
  // first the things the guest already ticked or came with (?want=, saved hearts) while Kotiya 2.0 plans them, so a tick
  // can always be seen and taken out; then the picks
  const kept = [...new Set(also)].slice(0, PICKS).filter((id) => k.things[id] && plannable(k.things[id]));
  const ids = [...new Set([...kept, ...thingPicks(k, k2)])];
  if (!ids.length) return [];
  const [rows, rates] = await Promise.all([
    db.select({ id: t.experiences.id, image: t.experiences.image }).from(t.experiences).where(inArray(t.experiences.id, ids)),
    getItineraryRates().then(withCosts),
  ]);
  const image = Object.fromEntries(rows.map((r) => [r.id, r.image]));
  return ids.map((id) => ({ id, name: k.things[id].name, image: image[id] ?? null, timeText: k.things[id].timeText, price: plannedPrice(id, rates, k2.ages) }));
}

export type TripCard = {
  role: string; href: string; name: string; plainLine: string; nights: number; places: string[]; photo: string | null; reasons: Reason[]; total: number;
};

/** The first photo no card above has, else the first (each card looks different where it can). */
const pick = (srcs: string[], used: Set<string>) => {
  const src = srcs.find((x) => !used.has(x)) ?? srcs[0] ?? null;
  if (src) used.add(src);
  return src;
};

/** One card per Kotiya 2.0 option of a saved plan, priced at the hotel level like its Your trip page and Book. */
export async function planCards(id: string, level: HotelLevel): Promise<TripCard[] | null> {
  const first = await getYourTrip(id, 0);
  if (!first) return null;
  const all = [first, ...(await Promise.all(first.options.slice(1).map((_, i) => getYourTrip(id, i + 1))))];
  const q = new URLSearchParams({ level }), min = lkDate(14), used = new Set<string>();
  return all.flatMap((Y, o) => {
    if (!Y) return [];
    const Q = quoteFrom(Y.ctx, q, min);
    if (!Q) return [];
    const places = [...new Set(Y.it.stays.map((s) => s.stop))].filter((s) => s !== "airport").map(Y.placeName).filter(Boolean);
    return [{ role: Y.option.role, href: `/your-trip/${id}?o=${o}&level=${level}`, name: Y.it.name, plainLine: Y.it.plainLine, nights: Y.it.totalNights,
      places, photo: pick(Y.photos.map((x) => x.src), used), reasons: Y.option.reasons.slice(0, 2), total: Q.total }];
  });
}
