import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";
import { derive, planFromQuery, planToQuery } from "@/lib/trips/plan";

// A trip with a route per season uses the route of the guest's month (Dulan, 2026-12-12): Ride the Waves surfs
// in the south Nov–Apr (route w) and at Arugam Bay May–Oct (route s). Without a month: the first route.

/** Each thing's months (null: all year), and Ride the Waves' months per route, from the database. */
async function seasons() {
  const db = await getDb();
  const [exps, routes] = await Promise.all([db.select().from(t.experiences), db.select().from(t.tripRoutes).where(eq(t.tripRoutes.tripSlug, "surf-chill"))]);
  return { things: Object.fromEntries(exps.map((x) => [x.id, x.months])), months: Object.fromEntries(routes.map((r) => [r.variant, r.months])) };
}

describe("route by the guest's month", () => {
  it("Ride the Waves: route=s has the Arugam Bay lesson, the first route the south one; nothing closed in July or January; trip page = Book", async () => {
    const tp = (await getTripDetail("surf-chill")) as TripDetail, { things } = await seasons();
    expect(tp.routes.map((r) => r.variant)).toEqual(["w", "s"]);
    for (const [mon, route, lesson] of [[6, "s", "arugam-bay-surf"], [0, null, "weligama-surf"]] as const) {
      const q = planToQuery(planFromQuery(tp, `adults=2&style=Friends&mon=${mon}${route ? `&route=${route}` : ""}`)), page = derive(tp, planFromQuery(tp, q.toString()));
      expect(page.route.variant).toBe(route ?? "w");
      const included = page.route.days.flatMap((d) => d.included);
      expect(included, String(mon)).toContain(lesson);
      // Nothing in the trip is "not running" that month.
      expect(included.filter((id) => things[id] && !things[id]!.includes(mon)), String(mon)).toEqual([]);
      expect((await quote(`trip=surf-chill&${q}`))!.total, String(mon)).toBe(page.price.total);
    }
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
    const tp = (await getTripDetail("surf-chill")) as TripDetail, { things, months } = await seasons();
    for (const mon of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      const r = tp.routes.find((x) => months[x.variant]?.includes(mon))!;
      expect(r.days.flatMap((d) => d.included).filter((id) => things[id] && !things[id]!.includes(mon) && /surf/.test(id)), String(mon)).toEqual([]);
    }
    expect(months[tp.routes[0].variant]).toEqual([10, 11, 0, 1, 2, 3]);
    expect(things["weligama-surf"]).toContain(3);
    expect(things["arugam-bay-surf"]).toContain(9);
  }, 120_000);
});
