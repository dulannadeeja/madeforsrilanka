"use server";
// The planner's calls to Kotiya 2.0 (switchover S5). The browser's answers are not trusted: Kotiya 2.0 reads them
// strictly (parseAnswers) and the hourly limit per place holds (lib/kotiya/serve/serve.ts).
import { headers } from "next/headers";
import { getDb } from "@/lib/data/db";
import { planCards, plannerPicks, type PickCard, type TripCard } from "@/lib/data/planner-cards";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { fromPlanner } from "@/lib/kotiya/serve/from-planner";
import { planAndSave, placeOf } from "@/lib/kotiya/serve/serve";
import { LEVELS, type Answers } from "@/lib/planner";
import type { HotelLevel } from "@/lib/pricing/trip";

const MAX = 8000; // as POST /api/kotiya/plan
const small = (a: unknown): a is Answers => typeof a === "object" && a !== null && !Array.isArray(a) && JSON.stringify(a).length <= MAX;
const levelOf = (l: unknown): HotelLevel => (LEVELS.includes(l as HotelLevel) ? (l as HotelLevel) : "Boutique");

/** "Anything you'd love to do?" for these answers, with the things already ticked or asked for first. */
export async function picksFor(a: unknown, also: unknown = []): Promise<PickCard[]> {
  const ids = Array.isArray(also) ? also.filter((x): x is string => typeof x === "string").slice(0, 20) : [];
  return small(a) ? plannerPicks(a, ids) : [];
}

export type Planned = { id: string; cards: TripCard[] } | { error: "badAnswers" | "notReady" | "tooMany" | "gone" };

/** Kotiya 2.0 plans the answers (a new saved plan) and gives its trip cards. */
export async function planTrip(a: unknown, level: unknown): Promise<Planned> {
  const k2 = small(a) ? fromPlanner(a) : null;
  if (!k2) return { error: "badAnswers" };
  const r = await planAndSave((await getDb()) as unknown as Db, k2, placeOf((await headers()).get("x-forwarded-for")));
  if ("error" in r) return r;
  const cards = await planCards(r.id, levelOf(level));
  return cards?.length ? { id: r.id, cards } : { error: "gone" };
}

/** The cards of a plan made before (a reload, another hotel level), without planning again; gone after 30 days. */
export async function cardsFor(id: unknown, level: unknown): Promise<Planned> {
  if (typeof id !== "string" || !/^[a-z0-9]{12}$/.test(id)) return { error: "gone" };
  const cards = await planCards(id, levelOf(level));
  return cards?.length ? { id, cards } : { error: "gone" };
}
