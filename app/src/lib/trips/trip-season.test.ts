import { describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { getDb } from "@/lib/data/db";
import * as t from "@/db/schema";
import SEASON_MAIN from "@/db/seed/season-main.json";
import { GREAT_FROM, OK_FROM, mainCap, routeScore, stopNights, tripSeason, type SeasonData } from "./trip-season";
import { tripMonths, tripSoldMonths } from "@/lib/seasons";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";

// A ready trip's months are calculated from the stop month scores (Dulan, 2026-12-31, WP3 Q3): the average of each night's
// stop score, never better than the route's main stop, thing or event; 70+ great, 50–69 OK, under 50 poor.
const all = (score: number, closed = false) => Object.fromEntries(Array.from({ length: 12 }, (_, m) => [m, { score, closed }]));
const data: SeasonData = {
  stops: { kandy: all(80), ella: all(40), trinco: { ...all(90), 0: { score: 20, closed: false } }, sigiriya: all(60) },
  things: { minneriya: { ...all(95), 3: { score: 0, closed: true } } },
  events: { christmas: [11] },
};
const day = (placeText: string) => ({ placeText });
const days = [day("Airport to Kandy"), day("Kandy"), day("Kandy to Ella"), day("Ella to the airport")];

describe("the calculated months (Dulan, 2026-12-31)", () => {
  it("counts each night at its stop, not the airport and not the flight home", () => {
    expect(stopNights([day("Negombo, by the airport"), ...days])).toEqual({ kandy: 2, ella: 1 });
  });

  it("averages the stop scores by nights", () => {
    expect(routeScore({ months: null, seasonMain: null, days }, 5, data)).toBe(Math.round((80 * 2 + 40) / 3)); // 67
  });

  it("is never better than the main stop, thing or event that month", () => {
    const r = (seasonMain: string) => ({ months: null, seasonMain, days });
    expect(routeScore(r("stop:trinco"), 0, data)).toBe(20); // the east coast is poor in January
    expect(routeScore(r("stop:trinco"), 5, data)).toBe(67); // a cap above the average changes nothing
    expect(routeScore(r("thing:minneriya"), 3, data)).toBe(0); // a closed main thing makes the month poor
    expect(mainCap("event:christmas", 11, data)).toBe(100);
    expect(mainCap("event:christmas", 10, data)).toBe(0);
    expect(mainCap(null, 0, data)).toBeNull();
    expect(mainCap("thing:unknown", 0, data)).toBeNull(); // no month row: no cap
  });

  it("uses the route that runs in the month, and the lines 70 and 50", () => {
    const winter = { months: [10, 11, 0, 1, 2, 3], seasonMain: null, days: [day("Airport to Kandy"), day("Kandy to the airport")] };
    const summer = { months: [4, 5, 6, 7, 8, 9], seasonMain: null, days: [day("Airport to Sigiriya"), day("Sigiriya to the airport")] };
    const s = tripSeason([winter, summer], data);
    expect(s.scores).toEqual([80, 80, 80, 80, 60, 60, 60, 60, 60, 60, 80, 80]);
    expect(s.greatMonths).toEqual([0, 1, 2, 3, 10, 11]);
    expect(s.okMonths).toEqual([4, 5, 6, 7, 8, 9]);
    expect([GREAT_FROM, OK_FROM]).toEqual([70, 50]);
    const edge = (score: number) => tripSeason([{ months: null, seasonMain: null, days: [day("Airport to Kandy")] }], { ...data, stops: { kandy: all(score) } });
    expect([edge(70).greatMonths.length, edge(69).okMonths.length, edge(50).okMonths.length, edge(49).okMonths.length]).toEqual([12, 12, 12, 0]);
  });

  it("shows the great months as best months, else the OK ones, and null for all year", () => {
    const st = (greatMonths: number[], okMonths: number[]) => ({ code: "x", greatMonths, okMonths, okNote: null, badNote: null });
    expect(tripMonths(st([0, 1], [2]))).toEqual([0, 1]);
    expect(tripMonths(st([], [11]))).toEqual([11]);
    expect(tripMonths(st(Array.from({ length: 12 }, (_, m) => m), []))).toBeNull();
    // the months a trip is sold in (great + OK): the "Only …" warnings and the Christmas note (code review 2026-12-31)
    expect(tripSoldMonths(st([1, 2], [11, 0]))).toEqual([0, 1, 2, 11]);
    expect(tripSoldMonths(st([0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]))).toBeNull();
    expect(tripSoldMonths(null)).toBeNull();
  });
});

describe("the ready trips' calculated months (data; research/kotiya-2/wp0/16-wp3-calculated-months.md)", () => {
  it("gives the months Dulan saw for these trips", async () => {
    const { seasonTypes } = await getCatalog();
    const months = (slug: string) => [seasonTypes[slug].greatMonths, seasonTypes[slug].okMonths];
    expect(months("the-classic")).toEqual([[0, 1, 2], [3, 4, 5, 6, 7, 8, 11]]);
    // December averages 68 even with the raised December; an event trip is great in its event month (Dulan, 2027-01-01)
    expect(months("christmas")).toEqual([[11], []]);
    expect(months("summer-island")).toEqual([[6, 7], [2, 3, 4, 5, 8]]); // capped by Trincomalee
    expect(months("kandy-perahera")).toEqual([[6, 7], []]); // capped by the Perahera
    expect(months("culture-temples")).toEqual([[0, 1, 2, 6, 7], [3, 4, 5, 8, 11]]);
  });

  it("shows the usual words, not the old hand-set notes, and keeps the Christmas note where December is OK (code review 2026-12-31)", async () => {
    const { seasonTypes } = await getCatalog();
    for (const [slug, s] of Object.entries(seasonTypes)) expect([s.okNote, s.badNote], slug).toEqual([null, null]);
    const whales = (await getTripDetail("wildlife-whales")) as TripDetail;
    expect(whales.months).toEqual(expect.arrayContaining([11, 0])); // OK in December and January: the Christmas note still shows
  });

  it("lists a main stop, thing or event only for a route that exists, and every one is known", async () => {
    const db = await getDb();
    const [routes, places, things, events] = await Promise.all([db.select().from(t.tripRoutes), db.select().from(t.locationMonths),
      db.select().from(t.experienceMonths), db.select().from(t.events)]);
    const known = { stop: new Set(places.map((x) => x.placeId)), thing: new Set(things.map((x) => x.experienceId)), event: new Set(events.map((x) => x.id)) };
    const listed = Object.entries(SEASON_MAIN).filter(([k]) => !k.startsWith("_"));
    expect(listed.length).toBe(18);
    for (const [key, main] of listed) {
      const [slug, variant] = key.split("/"), [kind, id] = main.split(":") as ["stop" | "thing" | "event", string];
      expect(routes.find((r) => r.tripSlug === slug && r.variant === variant)?.seasonMain, key).toBe(main);
      expect(known[kind].has(id), main).toBe(true);
    }
    expect(routes.filter((r) => r.seasonMain).length).toBe(listed.length);
  });

  it("refuses a main that is not stop:, thing: or event:", async () => {
    const db = await getDb();
    const err = await db.transaction(async (tx) => {
      await tx.update(t.tripRoutes).set({ seasonMain: "beach" });
      throw new Error("not refused"); // always rolled back
    }).catch((e: Error & { cause?: Error }) => `${e.message} ${e.cause?.message ?? ""}`);
    expect(err).toMatch(/trip_routes_season_main_check/);
  });

  it("raised December halfway to January, not on the east coast (Dulan, 2026-12-31)", async () => {
    const db = await getDb(), rows = await db.select().from(t.locationMonths);
    const score = (p: string, m: number) => rows.find((r) => r.placeId === p && r.month === m)!.score;
    expect([score("galle", 11), score("sigiriya", 11), score("kandy", 11), score("sinharaja", 11)]).toEqual([79, 54, 71, 56]);
    expect([score("trinco", 11), score("arugam", 11), score("pasikudah", 11)]).toEqual([18, 18, 16]);
  });
});
