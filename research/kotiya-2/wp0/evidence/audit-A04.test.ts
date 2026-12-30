// A04: a must-do counts as kept on free text: any "<id>: <words>" line, or "<id>: … <x> instead" where <x> is not in the days.
// Requirement: structured commitment ids; the actual replacement must occur in the trip.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile, guestOf } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import { base, clone, knowledge } from "./helpers";

describe("A04 must-do kept by text", () => {
  it("validator: must-do removed from the days, replaced by a fabricated 'instead' line naming a thing not in the trip", async () => {
    const k = await knowledge();
    const a = base({ tiles: ["hist"], nights: 7, month: 0, mustDo: ["sigiriya"] });
    const r = planTrips(a, k);
    const it0 = clone(r.options[0].itinerary);
    expect(it0.days.some((d) => d.items.some((i) => i.thing === "sigiriya"))).toBe(true);
    for (const d of it0.days) d.items = d.items.filter((i) => i.thing !== "sigiriya");
    it0.provisional.push("sigiriya: closed in the trip's month, no-such-thing instead");
    const v = validate(it0, k, guestOf({ ...toProfile(a), nights: it0.totalNights }));
    console.log("violations", JSON.stringify(v));
    expect(v.some((x) => x.rule === "mustDoKept")).toBe(true);
  }, 120_000);

  it("validator: any non-empty reason text keeps a must-do (e.g. 'sigiriya: x')", async () => {
    const k = await knowledge();
    const a = base({ tiles: ["hist"], nights: 7, month: 0, mustDo: ["sigiriya"] });
    const it0 = clone(planTrips(a, k).options[0].itinerary);
    for (const d of it0.days) d.items = d.items.filter((i) => i.thing !== "sigiriya");
    it0.provisional.push("sigiriya: x");
    const v = validate(it0, k, guestOf({ ...toProfile(a), nights: it0.totalNights }));
    console.log("violations", JSON.stringify(v));
    expect(v.some((x) => x.rule === "mustDoKept")).toBe(true);
  }, 120_000);
});
