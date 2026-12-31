// The facts with no source (WP2-04; Dulan 2026-12-31): for each thing Kotiya plans (live, facts checked, offered as
// paid or discovery), the facts that have no row in `fact_sources`. A list for a person to fill with real sources; it
// never stops a publish (no fact has a source yet). Kotiya treats an unknown fact by its own rule: a month score we do
// not have counts as OK (SOFT.unknownMonth), never as great.
import { and, eq, inArray } from "drizzle-orm";
import * as t from "@/db/schema";
import type { Db } from "./load";

/** The facts a source is kept for (the `fact_sources_fact_check` list). */
export const FACTS = ["months", "minutes", "min_age", "effort", "kids"] as const;
export type Fact = (typeof FACTS)[number];

/** Each planned thing with the facts that have no source, sorted by thing id; a thing with every source is left out. */
export async function factGaps(db: Db): Promise<{ thing: string; missing: Fact[] }[]> {
  const things: { id: string }[] = await db
    .select({ id: t.experiences.id })
    .from(t.experiences)
    .where(
      and(
        eq(t.experiences.status, "live"),
        eq(t.experiences.factStatus, "checked"),
        inArray(t.experiences.offer, ["paid", "discovery"]),
      ),
    );
  const rows: { thing: string; fact: string }[] = await db
    .select({ thing: t.factSources.thingId, fact: t.factSources.fact })
    .from(t.factSources);
  const has = new Set(rows.map((r) => `${r.thing} ${r.fact}`));
  return things
    .map((x) => x.id)
    .sort()
    .map((thing) => ({ thing, missing: FACTS.filter((f) => !has.has(`${thing} ${f}`)) }))
    .filter((x) => x.missing.length > 0);
}
