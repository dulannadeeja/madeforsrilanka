// WP0 scratch: worst-case probes of planTrips. Not for commit.
import { it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { planTrips } from "@/lib/kotiya/plan";
it("worst", async () => {
  const k = await loadKnowledge(await getDb());
  const cases: Answers[] = [
    { who: "couple", ages: [35, 33], tiles: [], nights: 35, month: null, start: null },
    { who: "family", ages: [40, 38, 3], tiles: ["adv"], nights: 3, month: 5, start: null, include: ["trincomalee", "jaffna"].filter((s) => k.stops[s]), mustDo: ["yala"], chips: ["surf"] },
    { who: "slow", ages: [80, 79], tiles: ["adv", "wild"], nights: 4, month: 10, start: null, needs: ["easy"], include: Object.keys(k.stops).filter((s) => k.stops[s].region === "east-coast").slice(0, 1) },
    { who: "couple", ages: [35, 33], tiles: ["ayur", "loc", "adv"], nights: 30, month: 4, start: null, mustDo: ["train", "sigiriya"] },
  ];
  for (const a of cases) { const t0 = performance.now(); let s = ""; try { const r = planTrips(a, k); s = `${r.status} opts=${r.options.length} routes=${r.trace.routesTried} nights=${r.nights}`; } catch (e) { s = "ERR " + (e as Error).message; } console.log(`${(performance.now() - t0).toFixed(0)}ms ${JSON.stringify(a)} -> ${s}`); }
}, 600_000);
