// NEW: determinism. Same answers + same knowledge -> identical result (trace.ms aside); the same knowledge with its records
// inserted in another order (same data version content) -> identical trips. Also a second knowledge load gives the same version.
import { describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import { planTrips } from "@/lib/kotiya/plan";
import { grid, knowledge } from "./helpers";

const strip = (r: ReturnType<typeof planTrips>) => JSON.stringify({ ...r, trace: { ...r.trace, ms: 0 } });
const reversed = (k: Knowledge): Knowledge => {
  const rev = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).reverse());
  return { ...k, stops: rev(k.stops), things: rev(k.things), clusters: rev(k.clusters), skeletons: rev(k.skeletons), tags: rev(k.tags), legs: [...k.legs].reverse(), legStops: [...k.legStops].reverse() };
};

describe("NEW determinism", () => {
  it("same answers twice give the same result; record order does not change the trips", async () => {
    const k = await knowledge();
    const k2 = await loadKnowledge(await getDb());
    expect(k2.version).toBe(k.version);
    const kr = reversed(k);
    const diffs: string[] = [];
    for (const a of grid(60)) {
      const r1 = planTrips(a, k), r2 = planTrips(a, k), r3 = planTrips(a, kr);
      if (strip(r1) !== strip(r2)) diffs.push(`repeat differs: ${JSON.stringify(a)}`);
      const ids1 = r1.options.map((o) => o.role + ":" + o.itinerary.id).join(","), ids3 = r3.options.map((o) => o.role + ":" + o.itinerary.id).join(",");
      if (ids1 !== ids3) diffs.push(`record order changes trips: ${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N m${a.month}: ${ids1} vs ${ids3}`);
    }
    console.log(`DET | ${diffs.length}\n` + diffs.slice(0, 8).join("\n"));
    expect(diffs).toEqual([]);
  }, 900_000);
});
