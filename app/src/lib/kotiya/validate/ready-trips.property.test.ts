// Property tests: every trip today's Kotiya builds is checked by the new, independent checker (plan 2026-12-17, task 5).
// A violation not listed in known-violations.json fails; fast-check shrinks it to the smallest answers.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { getPlannerData, type PlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { childAges, chooseTrip, fitsFor, nights, people, planQuery, type Answers } from "@/lib/planner";
import { firstPlan, planFromQuery } from "@/lib/trips/plan";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { fromReadyTrip } from "../adapters/ready-trip";
import { validate, type Guest } from "./validate";

// A sample adult age: Kotiya 1 never asks for adults' ages and only a child's age can break a minimum age
const ADULT_AGE = 30;

let P: PlannerData, K: Knowledge;
const details = new Map<string, TripDetail>();
const detail = async (slug: string) => details.get(slug) ?? (details.set(slug, (await getTripDetail(slug)) as TripDetail), details.get(slug)!);
beforeAll(async () => { P = await getPlannerData(); K = await loadKnowledge(await getDb()); }, 120_000);

/** The guest the way Kotiya 1 prices the group: its adults and its sample child ages (planner.ts people, childAges). */
export const guestOf = (a: Answers): Guest => ({
  ages: [...Array.from({ length: people(a)[0] }, () => ADULT_AGE), ...childAges(a)],
  month: typeof a.mon === "number" ? a.mon : null, nights: nights(a) ?? 0, mustDo: a.do ?? [],
});

async function itineraryFor(a: Answers) {
  const t = chooseTrip(a, P.trips, P.match, P.things), td = await detail(t.slug);
  const p = planFromQuery(td, planQuery(a, t, P.things).toString());
  const alt = Object.fromEntries(Object.entries(P.things).map(([id, x]) => [id, x.openInstead]));
  // the same test planner.test.ts uses: Kotiya 1 offers the trip at the asked nights (otherwise it answers with the closest trip and says so)
  const offered = fitsFor(a, P.trips, P.match).some((r) => r.slug === t.slug);
  return { trip: t.slug, offered, it: fromReadyTrip(td, p, typeof a.mon === "number" ? a.mon : null, K, alt) };
}

/**
 * Violations of the answers, as "<rule>|<trip>|<at>" keys. askedNights counts only when Kotiya 1 offers the chosen trip at the asked
 * nights; `closest` lists the others (grouped in research/kotiya-2/phase1-findings.md, not failed).
 */
export async function keysFor(a: Answers) {
  const { trip, offered, it } = await itineraryFor(a);
  const all = validate(it, K, guestOf(a)).map((v) => ({ key: `${v.rule}|${trip}|${v.at}`, rule: v.rule }));
  return { keys: all.filter((x) => offered || x.rule !== "askedNights").map((x) => x.key), closest: offered ? [] : all.filter((x) => x.rule === "askedNights").map((x) => x.key) };
}

describe("today's trips through the new checker", () => {
  // Switchover S7b (Dulan 2026-12-30): the property run of Kotiya 1's choices through the trip page ended here. Kotiya 1's
  // shorter trips (cut=) no longer open shorter on a ready trip page, and no page uses Kotiya 1. keysFor and
  // known-violations.json stay: Kotiya 2.0's tests use them.
  it("the first plan of each of today's trips has the trip's nights", async () => {
    const slugs = Object.keys(P.trips);
    expect(slugs).toHaveLength(31);
    for (const slug of slugs) {
      const td = await detail(slug);
      expect(fromReadyTrip(td, firstPlan(td), null, K).totalNights, slug).toBe(td.nights);
    }
  }, 120_000);
});
