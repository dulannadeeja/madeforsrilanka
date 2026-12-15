import { beforeAll, describe, expect, it } from "vitest";
import { getPlannerData, type PlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { planPrice, planQuery, tripsFor, type Answers } from "@/lib/planner";
import { quote } from "@/lib/booking/quote";
import { sayEn } from "@/i18n/say";
import { derive, planFromQuery, planToQuery } from "./plan";
import { bookedDays } from "./in-trip";
import { DAY_SWAPS, swapDays } from "./swap";

// Yala in Sep–Oct: Udawalawe becomes the day's safari, with a notice (local experts' review, big finding 1; Dulan 2026-12-13).
let D: PlannerData;
const TD: Record<string, TripDetail> = {};
beforeAll(async () => {
  D = await getPlannerData();
  for (const slug of Object.keys(D.trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
}, 60_000);

describe("Yala in September and October (Dulan, 2026-12-13)", () => {
  it("the rule: Yala → Udawalawe in Sep–Oct only", () => {
    expect(DAY_SWAPS).toEqual({ yala: { to: "udawalawe", months: [8, 9] }, whales: { to: null, months: [8, 9] } }); // whales: an extra in Sep–Oct (Dulan, 2026-12-14)
    const day = { dayLabel: "Day 4", placeText: "Yala", title: "Leopards at dawn", effort: "Moderate" as const, included: ["yala"], addOns: ["udawalawe", "bundala"] };
    expect(swapDays([day], ["yala"])).toEqual([{ ...day, included: ["udawalawe"], addOns: ["bundala"], swapped: ["yala"] }]);
    expect(swapDays([day], [])).toEqual([day]);
    const other = { ...day, dayLabel: "Day 2", placeText: "Ella", included: [], addOns: ["udawalawe"] };
    expect(swapDays([other, day], ["yala"])[0].addOns).toEqual([]); // no longer an add-on on another day
  });

  it("Kotiya swaps every Yala day in Sep–Oct, never in other months, and its price is the trip page's and Book's", async () => {
    let n = 0;
    for (const mon of [7, 8, 9, 10]) for (const t of Object.values(tripsFor(D.trips, mon))) {
      const had = (D.trips[t.slug].routes?.find((r) => r.months?.includes(mon))?.trip ?? D.trips[t.slug]).included.includes("yala");
      if (!had) continue;
      const sw = mon === 8 || mon === 9; // also a trip that visits Udawalawe already: a second safari there (Dulan, 2026-12-14)
      expect(t.included.includes("yala"), `${t.slug} ${mon}`).toBe(!sw);
      const base = (D.trips[t.slug].routes?.find((r) => r.months?.includes(mon))?.trip ?? D.trips[t.slug]).included.filter((x) => x === "udawalawe").length;
      expect(t.included.filter((x) => x === "udawalawe").length, `${t.slug} ${mon}`).toBe(base + (sw ? 1 : 0));
      const a = { who: /honeymoon/.test(t.slug) ? "honeymoon" : "couple", mon, len: t.nights, level: "Boutique", pace: [], do: [] } as unknown as Answers;
      const q = planQuery(a, t, D.things);
      expect((q.get("swap") ?? "").split(",").includes("yala"), `${t.slug} ${mon}`).toBe(sw);
      const td = TD[t.slug], p = planFromQuery(td, q.toString()), d = derive(td, p), k = planPrice(a, t, D.settings, D.prices, D.vehicles);
      expect(d.price.total, `${t.slug} ${mon}`).toBe(k.total);
      expect(planToQuery(p).get("swap")).toBe(q.get("swap"));
      if (sw) {
        expect(d.rows.some((r) => r.swapped?.includes("yala") && r.included.includes("udawalawe")), t.slug).toBe(true);
        expect(bookedDays(td, p, sayEn("InTrip")).flatMap((x) => x.things).join(" ")).not.toContain(D.things.yala.name);
        expect((await quote(`trip=${t.slug}&${q}`))?.total, `${t.slug} Book`).toBe(k.total);
      }
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(20);
    expect(tripsFor(D.trips, 9)["wildlife-birds"].swap).toEqual(expect.arrayContaining(["yala", "whales"])); // Dulan, 2026-12-14
  }, 300_000);

  it("the swapped-in Udawalawe is a park (locked): a drop= for it is ignored the same way on reload and at Book (review 2026-12-13)", async () => {
    const t = tripsFor(D.trips, 8)["full-island"], td = TD["full-island"];
    expect(td.lockedTickets?.udawalawe).toBeDefined();
    const a = { who: "couple", mon: 8, len: t.nights, level: "Boutique", pace: [], do: [] } as unknown as Answers;
    const q = planQuery(a, t, D.things); q.set("drop", "udawalawe");
    const p = planFromQuery(td, q.toString()), d = derive(td, p);
    expect(p.drop).toEqual([]);
    expect(d.price.total).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
    expect((await quote(`trip=full-island&${q}`))?.total).toBe(d.price.total);
  }, 120_000);

  it("a link can only swap what the route includes", () => {
    const td = TD["the-classic"];
    expect(planFromQuery(td, "swap=minneriya").swap).toBeUndefined();
    expect(planFromQuery(TD["culture-temples"], "swap=yala").swap).toBeUndefined(); // no Yala day
  });
});
