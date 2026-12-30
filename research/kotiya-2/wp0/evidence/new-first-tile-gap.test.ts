// NEW: first-tile trips missing at ordinary answers. A couple choosing "history first" (or wildlife / tea / beach first) in a
// good month should get a trip with a stop for that tile (Dulan 2026-12-19, answer 2 + N-1: the first choice wins).
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { base, knowledge } from "./helpers";

describe("NEW first-tile stop missing at ordinary answers", () => {
  it("couple, January/February, nights 3-14: every first tile gets its stop", async () => {
    const k = await knowledge();
    const hits: string[] = [];
    for (const tile of ["hist", "wild", "tea", "beach"]) for (const month of [0, 1]) for (let nights = 3; nights <= 14; nights++) {
      const r = planTrips(base({ tiles: [tile], nights, month }), k);
      if (r.conflicts.some((c) => c.key === "firstTileMissing")) {
        const inc = tile === "hist" ? planTrips(base({ tiles: [tile], nights, month, include: ["sigiriya"] }), k) : null;
        hits.push(`${tile} ${nights}N m${month}: ${r.status}, best ${r.options[0]?.itinerary.stays.map((s) => s.stop + s.nights).join(">")}${inc ? ` | same answers + include sigiriya -> ${inc.status} ${inc.nights}N ${inc.options[0]?.itinerary.stays.map((s) => s.stop + s.nights).join(">")}` : ""}`);
      }
    }
    console.log(`NEWFT | ${hits.length} of 96\n` + hits.join("\n"));
    expect(hits).toEqual([]);
  }, 900_000);
});
