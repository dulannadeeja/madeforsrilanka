import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";
import { matchTrips, SEASONS } from "@/lib/match";
import { chooseTrip, planPrice, planQuery, type Answers } from "@/lib/planner";
import { derive, planFromQuery } from "@/lib/trips/plan";

// Two trips that are great in October–November go live (Dulan, 2026-12-11 and 2026-12-12).
const family = (o: Partial<Answers> = {}): Answers => ({ who: "family", kids: "2,1", ages: "5-12", mon: 9, len: 10, feel: ["wild"], level: "Boutique", do: [], ...o });

describe("Oct–Nov trips", () => {
  it("home: families + Oct–Nov + Wildlife shows Little Trackers; without a month it says 'Only in Oct–Nov'", async () => {
    const m = await getMatchData();
    expect(matchTrips({ feel: ["wild"], who: "families", when: SEASONS["oct-nov"] }, m.trips, m.things).map((r) => r.slug)).toContain("little-trackers");
    const none = matchTrips({ feel: ["wild"], who: "families", when: null }, m.trips, m.things).find((r) => r.slug === "little-trackers");
    if (none) expect(none.only).toEqual([9, 10]);
    // Not offered outside Sep–Dec.
    for (const mon of [0, 1, 2, 3, 4, 5, 6, 7]) expect(matchTrips({ feel: ["wild"], who: "families", when: [mon] }, m.trips, m.things).map((r) => r.slug), String(mon)).not.toContain("little-trackers");
  }, 120_000);
  it("Kotiya: a family in October who likes wildlife gets Little Trackers", async () => {
    const D = await getPlannerData();
    expect(chooseTrip(family(), D.trips, D.match, D.things).slug).toBe("little-trackers");
  }, 120_000);
  it("Kotiya's price = the trip page = Book, for 2 adults at each hotel level, on both trips", async () => {
    const D = await getPlannerData();
    for (const [slug, a0] of [["little-trackers", family({ who: "couple", kids: undefined, ages: undefined })], ["culture-temples", { who: "slow", ssize: 2, mon: 9, len: 5, feel: ["hist"], do: [] } as Answers]] as const)
      for (const level of ["Simple", "Boutique", "Luxury"] as const) {
        const a = { ...a0, level, tpick: slug }, t = chooseTrip(a, D.trips, D.match, D.things);
        expect(t.slug, `${slug} ${level}`).toBe(slug);
        const q = planQuery(a, t, D.things), tp = (await getTripDetail(slug)) as TripDetail, page = derive(tp, planFromQuery(tp, q.toString()));
        const k = planPrice(a, t, D.settings, D.prices, D.vehicles).total, b = (await quote(`trip=${slug}&${q}`))!.total;
        expect([page.nights, page.price.total, b], `${slug} ${level}`).toEqual([tp.nights, k, k]);
      }
  }, 120_000);
});
