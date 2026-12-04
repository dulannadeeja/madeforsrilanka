import { up5 } from "@/lib/money";

/** First price option of a thing to do: price for up to 2 people + each extra person. */
export type ExperiencePrice = { id: string; name: string; priceFor2Usd: number; extraPersonUsd: number };

/** Price of a thing to do for `people` (rounded up to USD 5). */
export const experiencePrice = (o: ExperiencePrice, people: number) => up5(o.priceFor2Usd + o.extraPersonUsd * Math.max(0, people - 2));

/** Ticket cost of an activity included in a trip (USD, our cost; Dulan, 2026-12-04, sample): adult and 12+, child 6–11, once per group (jeep, boat, site guide). */
export type TicketPrice = { id: string; name: string; adultUsd: number; childUsd: number; groupUsd: number };

/** What removing one included activity takes off the tickets line, for this group: under 6 free, 6–11 child price, 12+ adult price, plus the group cost. */
export const ticketCost = (k: TicketPrice, adults: number, childAges: number[] = []) =>
  k.adultUsd * adults + childAges.reduce((a, age) => a + (age < 6 ? 0 : age < 12 ? k.childUsd : k.adultUsd), 0) + k.groupUsd;
