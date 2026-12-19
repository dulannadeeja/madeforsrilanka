// A09: the route search stops at the first route family that gives any route (in season, not stretched); when none of those
// routes builds and passes the checker, the planner moves to other nights instead of trying the out-of-season / stretched routes
// at the asked nights. Reproduction: the same answers with every route type marked in season give a trip at the asked nights.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { WHO, TILES, knowledge, clone } from "./helpers";

describe("A09 route family fallback", () => {
  it("a trip at the asked nights is not lost when the in-season routes all fail to build", async () => {
    const k = await knowledge();
    const allSeason = clone(k);
    for (const s of Object.values(allSeason.skeletons)) s.months = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const hits: string[] = [];
    let closest = 0;
    const extras: Partial<Answers>[] = [{}, { exclude: ["sigiriya", "kandy"] }, { exclude: ["ella", "nuwara", "haputale"] }, { earlyFlight: true, needs: ["easy"] }, { exclude: ["mirissa", "galle", "tangalle", "bentota"] }, { include: ["kitulgala"] }];
    for (const m of [0, 5, 8]) for (const t of TILES) for (const [who, ages] of WHO.slice(0, 2)) for (const nights of [4, 6, 9, 12, 16, 24]) for (const x of extras) {
      const a: Answers = { who, ages, tiles: t, nights, month: m, start: null, ...x };
      const r = planTrips(a, k);
      if (r.options.length && r.nights === nights) continue;
      closest++;
      const failedBuilding = r.diagnostics.some((d) => (d.stage === "repair" || d.stage === "validate") && d.detail.includes(`(${nights} nights`)) || r.diagnostics.some((d) => d.stage === "validate");
      const r2 = planTrips(a, allSeason);
      if (r2.options.length && r2.nights === nights) hits.push(`${who} ${JSON.stringify(t)} ${nights}N m${m}: real -> ${r.status} ${r.nights}N (closest ${JSON.stringify(r.closest?.params)}); all-season knowledge -> ${r2.status} ${r2.nights}N ${r2.options[0].itinerary.source.kind === "built" ? (r2.options[0].itinerary.source as { skeleton: string }).skeleton : ""}; in-season routes failed to build: ${failedBuilding}`);
    }
    console.log(`answers that did not get their nights: ${closest}`);
    console.log(hits.slice(0, 12).join("\n"));
    expect(hits).toEqual([]);
  }, 1_200_000);
});
