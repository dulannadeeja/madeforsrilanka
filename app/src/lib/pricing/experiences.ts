import { up5 } from "@/lib/money";

/** First price option of a thing to do: price for up to 2 people + each extra person. */
export type ExperiencePrice = { id: string; name: string; priceFor2Usd: number; extraPersonUsd: number };

/** Price of a thing to do for `people` (rounded up to USD 5). */
export const experiencePrice = (o: ExperiencePrice, people: number) => up5(o.priceFor2Usd + o.extraPersonUsd * Math.max(0, people - 2));
