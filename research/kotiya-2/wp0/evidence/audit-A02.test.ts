// A02: slots are sorted, never checked in time; two fixed-time things in one slot, or a sunrise thing at the destination on a
// day that starts with a drive, still pass when the minutes add up. Requirement: reject overlapping fixed slots and impossible transfers.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile, guestOf } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import { base, clone, grid, knowledge } from "./helpers";

describe("A02 chronology", () => {
  it("engine: no day has two things in the same fixed slot, nor a sunrise thing at the night's stop after a drive", async () => {
    const k = await knowledge();
    const hits = new Set<string>();
    for (const a of grid(160)) {
      const r = planTrips(a, k);
      for (const o of r.options) for (const d of o.itinerary.days) {
        const fixed = d.items.filter((i) => k.things[i.thing]?.slotFixed);
        const bySlot: Record<string, string[]> = {};
        for (const i of d.items) if (i.kind !== "free") (bySlot[i.slot] ??= []).push(i.thing);
        for (const [s, ids] of Object.entries(bySlot)) if (ids.length > 1 && ids.some((x) => k.things[x]?.slotFixed)) hits.add(`same slot ${s}: ${ids.join("+")} (day ${d.n}, ${d.from}->${d.stop})`);
        for (const i of fixed) {
          const t = k.things[i.thing];
          const atDest = t.stop === d.stop || t.driveStop === d.stop || (t.drives[d.stop] ?? Infinity) <= 120;
          const atOrigin = d.from != null && (t.stop === d.from || t.driveStop === d.from || d.from in t.drives);
          if (i.slot === "sunrise" && d.from && d.from !== d.stop && d.driveMin > 0 && atDest && !atOrigin) hits.add(`sunrise at destination after ${d.driveMin} min drive: ${i.thing} (day ${d.n}, ${d.from}->${d.stop})`);
        }
      }
    }
    console.log([...hits].join("\n"));
    expect([...hits]).toEqual([]);
  }, 300_000);

  it("validator: two fixed-time evening things (Tooth ritual + Esala Perahera) on one Kandy day, plus the same Tooth ritual again at sunrise, are rejected", async () => {
    const k = await knowledge();
    let a = base(), o;
    for (const tiles of [["hist"], ["loc"], ["tea"], ["hist", "wild", "beach"]]) for (const nights of [10, 12, 14]) {
      if (o) break;
      a = base({ tiles, nights, month: 6 });
      o = planTrips(a, k).options.find((x) => x.itinerary.days.some((d) => d.stop === "kandy" && d.from === "kandy"));
    }
    if (!o) throw new Error("no trip with a full Kandy day");
    const it0 = clone(o.itinerary);
    const d = it0.days.find((x) => x.stop === "kandy" && x.from === "kandy")!;
    // Tooth (fixed evening) + Esala Perahera (fixed evening) + Pinnawala (fixed MORNING) given the evening slot
    d.items = [
      { thing: "tooth", slot: "evening", minutes: 90, kind: "included" },
      { thing: "esala-perahera", slot: "evening", minutes: 180, kind: "included" },
      // the evening-fixed Tooth ritual written a second time at sunrise (fixed slot ignored, duplicate allowed)
      { thing: "tooth", slot: "sunrise", minutes: 90, kind: "included" },
    ];
    const v = validate(it0, k, guestOf({ ...toProfile(a), nights: it0.totalNights }));
    console.log("day", d.n, d.from, "->", d.stop, "violations", JSON.stringify(v));
    expect(v.length).toBeGreaterThan(0);
  }, 120_000);
});
