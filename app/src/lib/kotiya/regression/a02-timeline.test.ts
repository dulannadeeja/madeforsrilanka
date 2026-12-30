// Regression WP1-04 (R03.06, Q08.2, audit A02; reproduced in research/kotiya-2/wp0/evidence/audit-A02.test.ts): slots were only
// sorted, never checked in time. Kotiya planned two fixed-time things in one slot (whale boat + Coconut Tree Hill at sunrise, the
// Tooth ritual + the Esala Perahera in the evening), a sunrise safari at the night's stop after a long drive, and the checker
// passed a day with the evening Tooth ritual written again at sunrise.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { validate } from "../validate/validate";
import { SOFT } from "../rules/soft";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const WHO: [Answers["who"], number[]][] = [["couple", [35, 33]], ["family", [40, 38, 10, 7]], ["slow", [68, 66]], ["friends", [28, 29, 30]], ["honeymoon", [30, 29]], ["solo", [30]]];
const TILES = [["hist"], ["wild"], ["beach"], ["tea"], ["adv"], ["loc"], ["ayur"], ["coastal"], ["hist", "wild", "beach"], ["tea", "adv"], ["wild", "beach"], []];
/** The WP0 evidence grid: 8 months × 12 tile sets × 6 groups, every 3rd (192 answers). */
function grid(): Answers[] {
  const nights = [3, 5, 7, 8, 10, 12, 14, 18, 21];
  const out: Answers[] = [];
  let i = 0;
  for (const month of [0, 2, 4, 6, 7, 8, 10, 11]) for (const tiles of TILES) for (const [who, ages] of WHO) out.push({ who, ages, tiles, nights: nights[i++ % nights.length], month, start: null });
  return out.filter((_, j) => j % 3 === 0);
}

describe("S03-06 every day keeps a time line", () => {
  it("timeline: no day has a fixed-time thing sharing its slot, a fixed thing out of its slots, or a sunrise thing at the night's stop after a drive", () => {
    // the evidence oracle, written here on its own (it does not use the scheduler's or the checker's slot code)
    const hits = new Set<string>();
    for (const a of grid()) for (const o of planTrips(a, k).options) for (const d of o.itinerary.days) {
      const items = d.items.filter((i) => i.kind !== "free");
      const bySlot: Record<string, string[]> = {};
      for (const i of items) (bySlot[i.slot] ??= []).push(i.thing);
      for (const [s, ids] of Object.entries(bySlot)) if (ids.length > 1 && ids.some((x) => k.things[x]?.slotFixed)) hits.add(`same slot ${s}: ${ids.join("+")} (day ${d.n}, ${d.from}->${d.stop})`);
      for (const i of items) {
        const t = k.things[i.thing];
        if (!t) continue;
        if (t.slotFixed && i.slot !== t.slot && i.slot !== t.slotAlt) hits.add(`${i.thing} at ${i.slot}, fixed ${t.slot}/${t.slotAlt} (day ${d.n})`);
        const atStop = t.stop === d.stop || t.driveStop === d.stop || (t.drives[d.stop] ?? Infinity) <= SOFT.sideTripMax.value;
        const atStart = d.from != null && (t.stop === d.from || t.driveStop === d.from || d.from in t.drives);
        if (i.slot === "sunrise" && d.from && d.from !== d.stop && d.driveMin > 0 && atStop && !atStart) hits.add(`sunrise at the stop after ${d.driveMin} min: ${i.thing} (day ${d.n}, ${d.from}->${d.stop})`);
      }
    }
    expect([...hits]).toEqual([]);
  }, 300_000);

  it("timeline: the checker rejects the Tooth ritual and the Esala Perahera both in one Kandy evening, and the Tooth ritual written again at sunrise", () => {
    let a: Answers | null = null, o;
    for (const tiles of [["hist"], ["loc"], ["tea"], ["hist", "wild", "beach"]]) for (const nights of [10, 12, 14]) {
      if (o) break;
      a = { who: "couple", ages: [35, 33], tiles, nights, month: 6, start: null };
      o = planTrips(a, k).options.find((x) => x.itinerary.days.some((d) => d.stop === "kandy" && d.from === "kandy"));
    }
    if (!o || !a) throw new Error("no trip with a full Kandy day");
    const it0 = structuredClone(o.itinerary);
    const d = it0.days.find((x) => x.stop === "kandy" && x.from === "kandy")!;
    const g = guestOf({ ...toProfile(a), nights: it0.totalNights });
    d.items = [{ thing: "tooth", slot: "evening", minutes: 120, kind: "included" }, { thing: "esala-perahera", slot: "evening", minutes: 240, kind: "included" }];
    expect(validate(it0, k, g).filter((v) => v.rule === "timeline").map((v) => v.at)).toEqual([`day ${d.n}`]);
    d.items = [{ thing: "tooth", slot: "evening", minutes: 120, kind: "included" }, { thing: "tooth", slot: "sunrise", minutes: 120, kind: "included" }];
    expect(validate(it0, k, g).filter((v) => v.rule === "timeline").map((v) => v.at)).toEqual([`day ${d.n}`]);
    d.items = [{ thing: "tooth", slot: "evening", minutes: 120, kind: "included" }];
    expect(validate(it0, k, g).filter((v) => v.rule === "timeline")).toEqual([]);
  }, 120_000);
});
