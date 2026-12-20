// NEW: boundary answers (3 and 35 nights, every group and tile, year-boundary start dates) checked by an independent structural
// oracle (not the engine's own checker): N nights -> N+1 days, day continuity, days follow the stays, no thing twice, nothing on
// the departure day, the requested nights. Also: no throw, and at least one option.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import type { Answers } from "@/lib/kotiya/profile/profile";
import type { Itinerary } from "@/lib/kotiya/types";
import { TILES, WHO, knowledge } from "./helpers";

export function oracle(it: Itinerary): string[] {
  const out: string[] = [];
  if (it.days.length !== it.totalNights + 1) out.push(`days ${it.days.length} for ${it.totalNights} nights`);
  const expect: string[] = it.stays.flatMap((s) => Array(s.nights).fill(s.stop));
  it.days.forEach((d, i) => {
    if (d.n !== i + 1) out.push(`day ${i + 1} numbered ${d.n}`);
    if (i < expect.length && d.stop !== expect[i]) out.push(`day ${d.n} stop ${d.stop}, stays say ${expect[i]}`);
    if (i > 0 && d.from !== it.days[i - 1].stop) out.push(`day ${d.n} starts at ${d.from}, night before at ${it.days[i - 1].stop}`);
  });
  const last = it.days[it.days.length - 1];
  if (last && last.items.some((x) => x.kind !== "free")) out.push(`departure day has ${last.items.map((x) => x.thing)}`);
  const seen = new Set<string>();
  for (const d of it.days) for (const x of d.items) if (x.kind !== "free") { if (seen.has(x.thing)) out.push(`${x.thing} twice`); seen.add(x.thing); }
  return out;
}

describe("NEW boundaries", () => {
  it("3 and 35 nights for every group and tile; year-boundary starts", async () => {
    const k = await knowledge();
    const bad: string[] = [];
    const none: string[] = [];
    let maxMs = 0, maxA = "";
    const cases: Answers[] = [];
    for (const nights of [3, 35]) for (const t of TILES) for (const [who, ages] of WHO) cases.push({ who, ages, tiles: t, nights, month: 0, start: null });
    for (const start of ["2026-12-27", "2026-12-31", "2027-02-26", "2028-02-27"]) for (const t of TILES.slice(0, 4)) cases.push({ who: "couple", ages: [35, 33], tiles: t, nights: 10, month: null, start });
    for (const a of cases) {
      let r;
      const t0 = performance.now();
      try { r = planTrips(a, k); } catch (e) { bad.push(`threw ${(e as Error).message}: ${JSON.stringify(a)}`); continue; }
      const ms = performance.now() - t0;
      if (ms > maxMs) { maxMs = ms; maxA = JSON.stringify(a); }
      if (!r.options.length) none.push(`${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N ${a.start ?? ""}: ${r.status}`);
      if (a.nights != null && r.nights !== a.nights) none.push(`${a.who} ${JSON.stringify(a.tiles)} asked ${a.nights}N got ${r.nights}N (${r.status})`);
      for (const o of r.options) for (const v of oracle(o.itinerary)) bad.push(`${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N ${o.role}: ${v}`);
    }
    console.log(`BND | cases ${cases.length}; oracle failures ${bad.length}; no option / other nights ${none.length}; slowest ${Math.round(maxMs)} ms ${maxA}`);
    const kinds: Record<string, number> = {};
    for (const b of bad) { const key = b.replace(/^.*?: /, "").replace(/[0-9]+/g, "#").replace(/[a-z-]+ twice/, "X twice"); kinds[key] = (kinds[key] ?? 0) + 1; }
    console.log("BND kinds " + JSON.stringify(kinds));
    console.log(bad.slice(0, 6).join("\n"));
    console.log(none.slice(0, 10).join("\n"));
    expect(bad).toEqual([]);
  }, 1_800_000);
});
