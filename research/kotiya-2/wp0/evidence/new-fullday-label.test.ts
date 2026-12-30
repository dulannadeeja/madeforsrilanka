// NEW: a thing whose time label is 6 h or more counts as a "full-day outing that already includes the road" (day-load.ts
// FULL_DAY), even when its own data says the one-way drive is longer than the day (Delft/Nainativu: drive 540 min one way from
// Anuradhapura, label "9 h"). A must-do then lands on one day with 0 driving counted. Requirement: impossible days are rejected.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { thingLoad } from "@/lib/trips/day-load";
import { loadData } from "@/lib/kotiya/validate/rules";
import { base, knowledge } from "./helpers";

describe("NEW full-day label hides the drive", () => {
  it("a must-do 9 hours' drive each way is not planned as a single day with no driving", async () => {
    const k = await knowledge();
    const r = planTrips(base({ tiles: ["hist"], nights: 7, month: 0, mustDo: ["delft-nainativu-islands"] }), k);
    const t = k.things["delft-nainativu-islands"];
    const days = r.options.flatMap((o) => o.itinerary.days.filter((d) => d.items.some((i) => i.thing === t.id)).map((d) => ({ role: o.role, d })));
    const load = days[0] ? thingLoad(t.id, days[0].d.stop, loadData(k), days[0].d.from ?? undefined) : null;
    console.log(`FULLDAY | ${t.id}: driveStop ${t.driveStop} ${t.driveMinutes} min one way, label "${t.timeText}"; status ${r.status}; planned on ${days.map((x) => `${x.role} day ${x.d.n} ${x.d.from}->${x.d.stop} (road ${x.d.driveMin})`).join("; ")}; checker load ${JSON.stringify(load)}`);
    expect(days.length).toBe(0);
  }, 120_000);
});
