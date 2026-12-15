import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";
import { matchTrips, rankTrips, SEASONS } from "@/lib/match";
import { alsoTrips, chooseTrip, planPrice, planQuery, type Answers } from "@/lib/planner";
import { derive, planFromQuery } from "@/lib/trips/plan";

// Two trips that are great in October–November go live (Dulan, 2026-12-11 and 2026-12-12).
const family = (o: Partial<Answers> = {}): Answers => ({ who: "family", kids: "2,1", ages: "5-12", mon: 9, len: 10, feel: ["wild"], level: "Boutique", do: [], ...o });

describe("Oct–Nov trips", () => {
  it("home: families + Oct–Nov + Wildlife shows Little Trackers; without a month it is ranked as 'Only in Oct–Nov' (x0.6)", async () => {
    const m = await getMatchData();
    expect(matchTrips({ feel: ["wild"], who: "families", when: SEASONS["oct-nov"] }, m.trips, m.things).map((r) => r.slug)).toContain("little-trackers");
    // Without a month a short-season trip scores x0.6 and carries "Only in Oct–Nov" (Dulan, 2026-12-06). For families + Wildlife it then
    // ranks below the top 3, so it is checked in the full ranking.
    const none = rankTrips({ feel: ["wild"], who: "families", when: null }, m.trips, m.things).find((r) => r.trip.slug === "little-trackers");
    expect(none, "Little Trackers without a month").toBeDefined();
    expect(none!.only).toEqual([9, 10]);
    expect(none!.parts.month).toBe(0.6);
    expect(none!.score).toBeGreaterThan(0);
    // Not offered outside Sep–Dec.
    for (const mon of [0, 1, 2, 3, 4, 5, 6, 7]) expect(matchTrips({ feel: ["wild"], who: "families", when: [mon] }, m.trips, m.things).map((r) => r.slug), String(mon)).not.toContain("little-trackers");
  }, 120_000);
  it("home: Sep and Dec score Little Trackers as OK (shown, lower than Oct and Nov); Oct and Nov as great (Dulan, 2026-12-12)", async () => {
    const m = await getMatchData(), at = (mon: number) => rankTrips({ feel: ["wild"], who: "families", when: [mon] }, m.trips, m.things).find((r) => r.trip.slug === "little-trackers");
    for (const mon of [9, 10]) expect(at(mon)?.parts.month, String(mon)).toBe(1);
    for (const mon of [8, 11]) {
      const r = at(mon)!;
      expect(r.parts.month, String(mon)).toBe(0.7);
      expect(r.score, String(mon)).toBeGreaterThan(0);
      expect(r.score, String(mon)).toBeLessThan(at(9)!.score);
    }
    // Shown on home in an OK month: Dec, families + Tea hills ("Shorter"). In Sep the summer trips that are great that month now fill the top 3
    // (Giants at the Water, Dulan 2026-12-15); Little Trackers still scores above 0 there (above).
    for (const [mon, feel] of [[11, "tea"]] as const) expect(matchTrips({ feel: [feel], who: "families", when: [mon] }, m.trips, m.things).map((x) => x.slug), String(mon)).toContain("little-trackers");
    for (const mon of [0, 1, 2, 3, 4, 5, 6, 7]) expect(at(mon)?.parts.month ?? 0, String(mon)).toBe(0);
  }, 120_000);
  it("Kotiya never gives Little Trackers to a family in Jan–Aug, as the trip or in 'Also good'", async () => {
    const D = await getPlannerData();
    for (const mon of [0, 1, 2, 3, 4, 5, 6, 7]) for (const feel of [[], ["wild"], ["hist"], ["tea"], ["loc"], ["beach"]] as Answers["feel"][]) for (const len of [7, 10, 14]) {
      const a = family({ mon, feel, len }), at = `${mon} ${feel} ${len}`;
      expect(chooseTrip(a, D.trips, D.match, D.things).slug, at).not.toBe("little-trackers");
      expect(alsoTrips(a, D.trips, D.match, D.things).map((x) => x.slug), at).not.toContain("little-trackers");
    }
  }, 120_000);
  it("Kotiya: a family in October who likes wildlife gets Little Trackers", async () => {
    const D = await getPlannerData();
    expect(chooseTrip(family(), D.trips, D.match, D.things).slug).toBe("little-trackers");
  }, 120_000);
  it("Kotiya's price = the trip page = Book, for a family and for 2 slow travellers at each hotel level, on both trips", async () => {
    const D = await getPlannerData();
    for (const [slug, a0] of [["little-trackers", family()] /* a family-named trip: couples no longer get it (Dulan, 2026-12-15, home-answers review) */, ["culture-temples", { who: "slow", ssize: 2, mon: 9, len: 5, feel: ["hist"], do: [] } as Answers]] as const)
      for (const level of ["Simple", "Boutique", "Luxury"] as const) {
        const a = { ...a0, level, tpick: slug }, t = chooseTrip(a, D.trips, D.match, D.things);
        expect(t.slug, `${slug} ${level}`).toBe(slug);
        const q = planQuery(a, t, D.things), tp = (await getTripDetail(slug)) as TripDetail, page = derive(tp, planFromQuery(tp, q.toString()));
        const k = planPrice(a, t, D.settings, D.prices, D.vehicles).total, b = (await quote(`trip=${slug}&${q}`))!.total;
        expect([page.nights, page.price.total, b], `${slug} ${level}`).toEqual([tp.nights, k, k]);
      }
  }, 120_000);
});
