import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { listedData } from "@/lib/data/listed-trips.testdata";
import * as t from "@/db/schema";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";
import { sayEn } from "@/i18n/say";
import { derive, planFromQuery, planToQuery } from "./plan";
import { bookedDays } from "./in-trip";
import { DAY_SWAPS, swapDays, swapIds } from "./swap";

// Yala in Sep–Oct: Udawalawe becomes the day's safari, with a notice (local experts' review, big finding 1; Dulan 2026-12-13).
const TD: Record<string, TripDetail> = {};
/** Each route's months, and each thing's name, from the database. */
let months: Record<string, number[] | null>, yalaName: string;
beforeAll(async () => {
  const db = await getDb();
  const [routes, exps] = await Promise.all([db.select().from(t.tripRoutes), db.select().from(t.experiences)]);
  months = Object.fromEntries(routes.map((r) => [`${r.tripSlug}|${r.variant}`, r.months]));
  yalaName = exps.find((x) => x.id === "yala")!.name;
  for (const slug of Object.keys((await listedData()).trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
}, 60_000);
/** The route that runs in that month (else the first one). */
const routeIn = (td: TripDetail, mon: number) => td.routes.find((r) => months[`${td.slug}|${r.variant}`]?.includes(mon)) ?? td.routes[0];
/** The trip page's link for a month, with that month's swaps, as the page writes it itself. */
const link = (td: TripDetail, mon: number) => {
  const r = routeIn(td, mon), who = /honeymoon/.test(td.slug) ? "style=Honeymoon&hm=1" : "style=Couple";
  return planToQuery(planFromQuery(td, `adults=2&${who}&mon=${mon}&route=${r.variant}&swap=${swapIds(r.days, mon).join(",")}`));
};
const count = (days: { included: string[] }[], id: string) => days.flatMap((d) => d.included).filter((x) => x === id).length;

describe("Yala in September and October (Dulan, 2026-12-13)", () => {
  it("the rule: Yala → Udawalawe in Sep–Oct only", () => {
    expect(DAY_SWAPS).toEqual({ yala: { to: "udawalawe", months: [8, 9] }, whales: { to: null, months: [8, 9] } }); // whales: an extra in Sep–Oct (Dulan, 2026-12-14)
    const day = { dayLabel: "Day 4", placeText: "Yala", title: "Leopards at dawn", effort: "Moderate" as const, included: ["yala"], addOns: ["udawalawe", "bundala"] };
    expect(swapDays([day], ["yala"])).toEqual([{ ...day, included: ["udawalawe"], addOns: ["bundala"], swapped: ["yala"] }]);
    expect(swapDays([day], [])).toEqual([day]);
    const other = { ...day, dayLabel: "Day 2", placeText: "Ella", included: [], addOns: ["udawalawe"] };
    expect(swapDays([other, day], ["yala"])[0].addOns).toEqual([]); // no longer an add-on on another day
  });

  it("every Yala day swaps in Sep–Oct, never in other months, and the trip page's price is Book's", async () => {
    let n = 0;
    for (const mon of [7, 8, 9, 10]) for (const td of Object.values(TD)) {
      const route = routeIn(td, mon);
      if (!count(route.days, "yala")) continue;
      const sw = mon === 8 || mon === 9; // also a trip that visits Udawalawe already: a second safari there (Dulan, 2026-12-14)
      const q = link(td, mon), p = planFromQuery(td, q.toString()), d = derive(td, p), at = `${td.slug} ${mon}`;
      expect(count(d.route.days, "yala") > 0, at).toBe(!sw);
      expect(count(d.route.days, "udawalawe"), at).toBe(count(route.days, "udawalawe") + (sw ? 1 : 0));
      expect((q.get("swap") ?? "").split(",").includes("yala"), at).toBe(sw);
      expect((await quote(`trip=${td.slug}&${q}`))?.total, `${at} Book`).toBe(d.price.total);
      if (sw) {
        expect(d.rows.some((r) => r.swapped?.includes("yala") && r.included.includes("udawalawe")), td.slug).toBe(true);
        expect(bookedDays(td, p, sayEn("InTrip")).flatMap((x) => x.things).join(" ")).not.toContain(yalaName);
      }
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(20);
    expect(swapIds(TD["wildlife-birds"].routes[0].days, 9)).toEqual(expect.arrayContaining(["yala", "whales"])); // Dulan, 2026-12-14
  }, 300_000);

  it("the swapped-in Udawalawe is a park (locked): a drop= for it is ignored the same way on reload and at Book (review 2026-12-13)", async () => {
    const td = TD["full-island"];
    expect(td.lockedTickets?.udawalawe).toBeDefined();
    const q = link(td, 8), whole = derive(td, planFromQuery(td, q.toString())).price.total;
    expect(q.get("swap")).toContain("yala");
    q.set("drop", "udawalawe");
    const p = planFromQuery(td, q.toString()), d = derive(td, p);
    expect(p.drop).toEqual([]);
    expect(d.price.total).toBe(whole);
    expect((await quote(`trip=full-island&${q}`))?.total).toBe(d.price.total);
  }, 120_000);

  it("a link can only swap what the route includes", () => {
    const td = TD["the-classic"];
    expect(planFromQuery(td, "swap=minneriya").swap).toBeUndefined();
    expect(planFromQuery(TD["culture-temples"], "swap=yala").swap).toBeUndefined(); // no Yala day
  });
});
