// A01: the arrival month is used for the whole trip; a trip that crosses a month or year boundary can plan a thing on a day
// whose own month is closed. Requirement: date every day.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile, guestOf } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import { base, clone, closedByDate, knowledge } from "./helpers";

describe("A01 month per day", () => {
  it("engine: trips crossing a month boundary plan no thing on a day it is closed", async () => {
    const k = await knowledge();
    const hits: string[] = [];
    const cases: [string, string[], number][] = [
      ["2026-04-24", ["beach"], 10], ["2026-04-24", ["wild"], 10], ["2026-04-26", ["hist"], 7], ["2026-08-25", ["wild"], 10],
      ["2026-12-26", ["hist"], 10], ["2026-12-26", ["wild"], 12], ["2026-06-28", ["hist"], 10], ["2026-03-27", ["beach"], 12],
      ["2026-09-26", ["wild"], 10], ["2026-10-25", ["beach"], 10],
    ];
    for (const [start, tiles, nights] of cases) {
      const r = planTrips(base({ start, tiles, nights, month: null }), k);
      for (const o of r.options) for (const h of closedByDate(o.itinerary, k)) hits.push(`${start} ${tiles} ${nights}N ${o.role}: ${h}`);
    }
    console.log(hits.join("\n"));
    expect(hits).toEqual([]);
  }, 120_000);

  it("validator: a corrupted trip with whales planned on 3 May (start 28 April) is rejected", async () => {
    const k = await knowledge();
    const a = base({ start: "2026-04-28", tiles: ["beach"], nights: 8, month: null });
    const r = planTrips(a, k);
    const it0 = clone(r.options[0].itinerary);
    // put whale watching (closed May-Oct) on day 6 = 3 May, at a stay day of whatever stop
    const d = it0.days[5];
    d.items = [{ thing: "whales", slot: "sunrise", minutes: 0, kind: "included" }];
    const p = toProfile(a);
    const v = validate(it0, k, guestOf({ ...p, nights: it0.totalNights }));
    console.log("day 6 stop", d.stop, "violations", JSON.stringify(v));
    expect(v.some((x) => x.rule === "openInMonth")).toBe(true);
  }, 120_000);
});
