// A07: searchComplete is true when the found list was not cut to 300, but the beam (40 partial routes per route type per step)
// may already have pruned routes. Requirement: explicit truncation reasons and honest completeness.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile } from "@/lib/kotiya/profile/profile";
import { searchRoutes } from "@/lib/kotiya/routing/routes";
import { SOFT } from "@/lib/kotiya/rules/soft";
import { base, knowledge } from "./helpers";

describe("A07 honest search completeness", () => {
  it("when the beam drops routes the full search finds, planTrips does not say searchComplete", async () => {
    const k = await knowledge();
    const rows: string[] = [];
    let bad = 0;
    const combos: [string[], number, number][] = [];
    for (const tiles of [["hist"], ["wild"], ["beach"], ["tea", "adv"]]) for (const nights of [4, 5, 6, 7, 8]) for (const month of [0, 5, 9]) combos.push([tiles, nights, month]);
    for (const [tiles, nights, month] of combos) {
      const a = base({ tiles, nights, month });
      const p = { ...toProfile(a), nights };
      const beamed = searchRoutes(p, k, { beamWidth: SOFT.beamWidth.value, limit: Infinity });
      const full = searchRoutes(p, k, { beamWidth: Infinity, limit: Infinity });
      const key = (r: (typeof full)[number]) => `${r.skeleton}|${r.direction}|${r.bases.map((b) => b.stop).join(",")}`;
      const have = new Set(beamed.map(key));
      const lost = full.filter((r) => !have.has(key(r)));
      const res = planTrips(a, k);
      const line = `${JSON.stringify(tiles)} ${nights}N m${month}: beam ${beamed.length} routes, full ${full.length}, lost ${lost.length} (best lost preScore ${lost.length ? Math.max(...lost.map((r) => r.preScore)).toFixed(2) : "-"} vs beam best ${beamed.length ? Math.max(...beamed.map((r) => r.preScore)).toFixed(2) : "-"}); planTrips.searchComplete=${res.searchComplete}`;
      if (lost.length && res.searchComplete) rows.push(line);
      if (lost.length && res.searchComplete) bad++;
    }
    console.log(rows.join("\n"));
    expect(bad).toBe(0);
  }, 600_000);
});
