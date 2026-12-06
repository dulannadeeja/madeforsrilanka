import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { chooseTrip, nightsDelta, type Answers } from "@/lib/planner";

// Ayurveda night ranges (Dulan, 2026-12-06), on the real trips.
describe("Ayurveda trips by nights", () => {
  const ask = (len: number, mon = 1): Answers => ({ who: "couple", hm: 0, pace: [], mob: 0, mon, len, feel: ["loc", "hist"], ayur: true, level: "Boutique" });
  it("8–9 Culture & Calm, 10–20 the Ayurveda Retreat, 21+ Winter Sun, at the nights asked", async () => {
    const D = await getPlannerData(), pick = (n: number) => chooseTrip(ask(n), D.trips, D.match, D.things);
    expect(pick(9).slug).toBe("culture-calm");
    for (const n of [14, 17, 20]) expect(pick(n).slug).toBe("ayurveda-retreat");
    for (const n of [21, 22, 28]) expect(pick(n).slug).toBe("winter-sun");
    for (const n of [17, 20, 21, 22]) { const t = pick(n); expect(t.nights + nightsDelta(ask(n), t)).toBe(n); }
  }, 120_000);
});
