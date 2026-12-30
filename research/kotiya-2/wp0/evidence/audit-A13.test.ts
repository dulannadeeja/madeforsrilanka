// A13: the 2 extras per base are picked by value only; nobody checks they fit any day of that stay. Requirement: an optional
// extra offered to the guest must be feasible (some day of its stay can take it and still pass every hard rule).
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile, guestOf } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import { clone, grid, knowledge } from "./helpers";

describe("A13 optional extras are feasible", () => {
  it("every extra fits at least one day of its stay", async () => {
    const k = await knowledge();
    const bad = new Set<string>();
    let total = 0;
    for (const a of grid(80)) {
      const r = planTrips(a, k);
      for (const o of r.options) {
        const g = guestOf({ ...toProfile(a), nights: o.itinerary.totalNights });
        for (const [b, ids] of Object.entries(o.extras)) for (const id of ids) {
          total++;
          const days = o.itinerary.days.filter((d) => d.stop === b && d.n !== o.itinerary.days.length && !d.items.some((i) => i.kind === "free"));
          const ok = days.some((d) => {
            const it = clone(o.itinerary);
            it.days[d.n - 1].items.push({ thing: id, slot: "any", minutes: 0, kind: "extra" });
            return validate(it, k, g).length === 0;
          });
          if (!ok) bad.add(`${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N m${a.month} ${o.role}: extra ${id} at ${b} fits no day (${days.length} candidate days)`);
        }
      }
    }
    console.log(`A13 | extras checked ${total}, infeasible ${bad.size}`);
    console.log([...bad].slice(0, 10).join("\n"));
    expect(bad.size).toBe(0);
  }, 900_000);
});
