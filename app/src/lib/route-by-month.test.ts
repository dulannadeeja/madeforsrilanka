import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";
import { daysFor, rankTrips, routeFor } from "@/lib/match";
import { chooseTrip, planPrice, planQuery, isOff, tripsFor, type Answers } from "@/lib/planner";
import { derive, planFromQuery } from "@/lib/trips/plan";

// A trip with a route per season uses the route of the guest's month (Dulan, 2026-12-12): Ride the Waves surfs
// in the south Nov–Apr (route w) and at Arugam Bay May–Oct (route s). Without a month: the first route, as before.
// The surf trip, tapped in "Also good" (a chip no longer picks the trip, Dulan 2026-12-14).
const surfer = (mon: number): Answers => ({ who: "friends", feel: ["adv", "beach"], mon, len: 10, sp: ["surf"], level: "Boutique", do: [], tpick: "surf-chill" });

describe("route by the guest's month", () => {
  it("routeFor picks the route that runs in most of the guest's months; none or no time: null", () => {
    const R = [{ v: "w", months: [10, 11, 0, 1, 2, 3] }, { v: "s", months: [4, 5, 6, 7, 8, 9] }];
    expect(routeFor(R, [6])?.v).toBe("s");
    expect(routeFor(R, [0])?.v).toBe("w");
    expect(routeFor(R, [3, 4, 5])?.v).toBe("s");
    expect(routeFor(R, [3, 4])?.v).toBe("w"); // a tie: the first route
    expect(routeFor(R, null)).toBeNull();
    expect(routeFor([{ v: "x", months: null }], [6])).toBeNull();
  });
  it("home: Ride the Waves in July is scored on the Arugam Bay route (lesson included, nothing closed); in January on the south route", async () => {
    const m = await getMatchData(), T = m.trips.find((x) => x.slug === "surf-chill")!;
    expect(T.routes?.map((r) => r.variant)).toEqual(["w", "s"]);
    expect(daysFor(T, [6]).flatMap((d) => d.included)).toContain("arugam-bay-surf");
    expect(daysFor(T, [0]).flatMap((d) => d.included)).toContain("weligama-surf");
    expect(daysFor(T, null)).toBe(T.days);
    const closed = (mon: number) => rankTrips({ feel: [], when: [mon] }, m.trips, m.things).find((r) => r.trip.slug === "surf-chill")?.closed;
    expect(closed(6)).toEqual([]);
    expect(closed(0)).toEqual([]);
  }, 120_000);
  it("Kotiya: a surfer in July gets the Arugam Bay route and its link says route=s; in January the south route and no route=", async () => {
    const D = await getPlannerData();
    for (const [mon, route, lesson] of [[6, "s", "arugam-bay-surf"], [0, null, "weligama-surf"]] as const) {
      const a = surfer(mon), t = chooseTrip(a, D.trips, D.match, D.things);
      expect(t.slug).toBe("surf-chill");
      expect(t.included, String(mon)).toContain(lesson);
      expect(t.route ?? null).toBe(route);
      const q = planQuery(a, t, D.things);
      expect(q.get("route")).toBe(route);
      // Nothing in the trip is "not running" that month.
      expect(t.included.filter((id) => D.things[id] && isOff(D.things[id], mon)), String(mon)).toEqual([]);
      // Kotiya's price = the trip page = Book, on that route.
      const tp = (await getTripDetail("surf-chill")) as TripDetail, page = derive(tp, planFromQuery(tp, q.toString()));
      expect(page.route.variant).toBe(route ?? "w");
      expect(page.price.total, String(mon)).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
      expect((await quote(`trip=surf-chill&${q}`))!.total, String(mon)).toBe(page.price.total);
    }
    expect(tripsFor(D.trips, undefined, true)).toBe(D.trips); // with Ayurveda nothing changes (without it, A Month in the Sun's treatment week can be cut, Dulan 2026-12-13)
    expect(tripsFor(D.trips, 0, true)["surf-chill"]).toBe(D.trips["surf-chill"]);
  }, 120_000);
});

describe("route months in the live database", () => {
  it("migration 0039 sets the same months as the seed", async () => {
    const { readFileSync } = await import("node:fs"), data = (await import("@/db/seed/mockup-data.json")).default as unknown as { TRIPS: { slug: string; alt?: Record<string, { mo?: number[] }> }[] };
    const sql = readFileSync(new URL("../db/migrations/0039_route_months.sql", import.meta.url), "utf8");
    // Ride the Waves; A Month in the Sun's routes come with migration 0048 (Dulan, 2026-12-13; slow-stays.test.ts).
    const withMonths = data.TRIPS.filter((x) => x.slug === "surf-chill").flatMap((x) => Object.entries(x.alt ?? {}).filter(([, a]) => a.mo).map(([v, a]) => [x.slug, v, a.mo!] as const));
    expect(withMonths.length).toBe(2);
    for (const [slug, v, mo] of withMonths) expect(sql).toContain(`SET "months" = ARRAY[${mo.join(",")}]::smallint[] WHERE "trip_slug" = '${slug}' AND "variant" = '${v}';`);
  });
});

describe("surf lesson months match the routes (Dulan, 2026-12-12; sample)", () => {
  it("each route's lesson runs in every month of its route: none closed in April or October", async () => {
    const D = await getPlannerData(), t = D.trips["surf-chill"];
    for (const mon of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      const r = tripsFor(D.trips, mon)["surf-chill"];
      expect(r.included.filter((id) => D.things[id] && isOff(D.things[id], mon) && /surf/.test(id)), String(mon)).toEqual([]);
    }
    expect(t.months).toEqual([10, 11, 0, 1, 2, 3]);
    expect(D.things["weligama-surf"].months).toContain(3);
    expect(D.things["arugam-bay-surf"].months).toContain(9);
  }, 120_000);
});
