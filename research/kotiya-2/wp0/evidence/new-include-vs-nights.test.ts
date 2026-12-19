// NEW: an asked stop beats the asked nights. When no trip at the asked nights can have a night at an asked stop, planTrips first
// tries every other night count (-1, +1, -2, +2 ... up to 35) and only then plans without the stop. Dulan 2026-12-19 (answer 4):
// "when no trip can have a night at a stop the guest asked for, Kotiya plans without it and says why". A guest asking 3 nights
// gets a 14-night trip. Requirement: the asked nights are not moved by more than the closest-nights rule allows before the
// stop is dropped (owner to confirm the order; at least never a jump of 11 nights).
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { base, knowledge } from "./helpers";

describe("NEW asked stop vs asked nights", () => {
  it("3 nights + include arugam does not become a 14-night trip", async () => {
    const k = await knowledge();
    const rows: string[] = [];
    let bad = 0;
    for (const [nights, inc] of [[3, ["sigiriya", "arugam"]], [3, ["arugam"]], [3, ["trinco"]], [4, ["kalpitiya", "yala"]], [5, ["arugam", "wilpattu"]]] as [number, string[]][]) {
      const r = planTrips(base({ nights, include: inc }), k);
      rows.push(`asked ${nights}N include ${inc}: got ${r.nights}N, status ${r.status}, closest ${JSON.stringify(r.closest)}, stays ${r.options[0]?.itinerary.stays.map((s) => s.stop + s.nights).join(">")}`);
      if (Math.abs(r.nights - nights) > 2) bad++;
    }
    console.log("INCN |\n" + rows.join("\n"));
    expect(bad).toBe(0);
  }, 300_000);
});
