import { up5 } from "@/lib/money";
import { costModelOn, withMargin } from "./cost";
import type { PriceSettings } from "./settings";

/** First price option of a thing to do: price for up to 2 people + each extra person. */
export type ExperiencePrice = { id: string; name: string; priceFor2Usd: number; extraPersonUsd: number;
  /** Our cost (cost model on, when entered): saved with a booking (step 7.7). */
  costFor2Usd?: number | null; costExtraPersonUsd?: number | null };

/** Price of a thing to do for `people` (rounded up to USD 5). */
export const experiencePrice = (o: ExperiencePrice, people: number) => up5(o.priceFor2Usd + o.extraPersonUsd * Math.max(0, people - 2));

/** Our cost of a thing to do for `people`, or null when no cost is entered (step 7.7). */
export const experienceCost = (o: Pick<ExperiencePrice, "costFor2Usd" | "costExtraPersonUsd">, people: number) =>
  o.costFor2Usd == null ? null : o.costFor2Usd + (o.costExtraPersonUsd ?? 0) * Math.max(0, people - 2);

/** Ticket cost of an activity included in a trip (USD, our cost; Dulan, 2026-12-04, sample): adult and 12+, child 6–11, once per group (jeep, boat, site guide). */
export type TicketPrice = { id: string; name: string; adultUsd: number; childUsd: number; groupUsd: number };

/** What removing one included activity takes off the tickets line, for this group: under 6 free, 6–11 child price, 12+ adult price, plus the group cost. */
export const ticketCost = (k: TicketPrice, adults: number, childAges: number[] = []) =>
  k.adultUsd * adults + childAges.reduce((a, age) => a + (age < 6 ? 0 : age < 12 ? k.childUsd : k.adultUsd), 0) + k.groupUsd;

/**
 * An option's selling prices (for up to 2, each extra person). With the cost model on and a cost known (decisions.md 2026-12-04):
 * each cost + the things-to-do margin, rounded up to whole USD. Applied once where options are read, so every page and the booking check agree.
 */
export function optionSelling<O extends { priceFor2Usd: number; extraPersonUsd: number; costFor2Usd?: number | null; costExtraPersonUsd?: number | null }>(o: O, s: PriceSettings): O {
  if (!costModelOn(s) || o.costFor2Usd == null) return o;
  return { ...o, priceFor2Usd: withMargin(o.costFor2Usd, s, "things"), extraPersonUsd: withMargin(o.costExtraPersonUsd ?? 0, s, "things") };
}
