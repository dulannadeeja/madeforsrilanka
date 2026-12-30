// A15: "Slower pace" = fewer hotels and no more drive minutes than Best match; it is never checked to have more free time or a
// lighter activity load. Requirement: measure actual free time / activity load; Slower pace must really be slower.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { thingLoad } from "@/lib/trips/day-load";
import { loadData, roadOf } from "@/lib/kotiya/validate/rules";
import type { Itinerary } from "@/lib/kotiya/types";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import { grid, knowledge } from "./helpers";

/** Busy minutes per day: real road + every thing's load (as the checker counts it). */
const busy = (it: Itinerary, k: Knowledge) => {
  const data = loadData(k);
  let m = 0;
  for (const d of it.days) {
    m += roadOf(d, k);
    for (const i of d.items) if (i.kind !== "free") m += thingLoad(i.thing, d.stop, data, d.from ?? undefined).total;
  }
  return m / it.days.length;
};
const freeDays = (it: Itinerary) => it.days.filter((d) => d.items.some((i) => i.kind === "free")).length;

describe("A15 Slower pace is slower", () => {
  it("the Slower pace option has no more busy minutes per day than Best match", async () => {
    const k = await knowledge();
    const bad: string[] = [];
    let slower = 0;
    for (const a of grid(160)) {
      const r = planTrips(a, k);
      const b = r.options.find((o) => o.role === "best"), s = r.options.find((o) => o.role === "slower");
      if (!b || !s) continue;
      slower++;
      const bb = busy(b.itinerary, k), sb = busy(s.itinerary, k);
      if (sb > bb + 1) bad.push(`${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N m${a.month}: best ${bb.toFixed(0)} busy min/day, ${freeDays(b.itinerary)} free days; slower ${sb.toFixed(0)} busy min/day, ${freeDays(s.itinerary)} free days`);
    }
    console.log(`A15 | answers with a Slower pace option: ${slower}; busier than Best: ${bad.length}`);
    console.log(bad.slice(0, 10).join("\n"));
    expect(bad).toEqual([]);
  }, 900_000);
});
