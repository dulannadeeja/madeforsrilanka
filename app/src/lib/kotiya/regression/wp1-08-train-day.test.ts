// Regression WP1-08 (Q07.5, audit A08; reproduced in research/kotiya-2/wp0/evidence/audit-A08.test.ts): on the day into Ella with
// the train, the scheduler and the checker count only the drive to the station near Nuwara Eliya, but the exported driveMin kept
// the whole road to Ella (Kandy -> Ella 330 for 190 driven; Kitulgala -> Ella 270 for 180), and ranking (score pace, Slower pace)
// read it. Now driveMin is the road actually driven, trainMin the train, and the checker accepts nothing else (driveMinTrue has no
// train-day exception; trainMinTrue).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { pickThree, type Candidate } from "../rank/pick";
import { scoreItinerary } from "../rank/score";
import type { Route } from "../routing/routes";
import { roadOf, trainOf, withTravel } from "../schedule/load";
import type { Itinerary, ItineraryDay } from "../types";
import { roadMinutes, trainMinutes } from "../validate/count";
import { validate } from "../validate/validate";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
// friends, tea, 8 nights, January: Best match drives Kandy -> Ella with the train (WP1-08 grid). Kitulgala -> Ella: friends, Tea and
// Adventure, 8 nights, January, the Alternative (since WP1-15 review: the Tea-only Alternative stayed at a beach with nothing for Tea,
// so another trip takes its place; Dulan 2026-12-28, "Only for beach guests")
const a: Answers = { who: "friends", ages: [28, 29, 30], tiles: ["tea"], nights: 8, month: 0, start: null };
const a2: Answers = { ...a, tiles: ["tea", "adv"] };
let plan: ReturnType<typeof planTrips>, plan2: ReturnType<typeof planTrips>;
const leg = (x: string, y: string) => k.legs.find((l) => [l.a, l.b].includes(x) && [l.a, l.b].includes(y))!.minutes;
const isTrainDay = (d: ItineraryDay) => d.items.some((i) => i.thing === "train");
beforeAll(async () => {
  k = await loadKnowledge(await getDb());
  plan = planTrips(a, k);
  plan2 = planTrips(a2, k);
}, 120_000);

describe("WP1-08 the train day exports the road actually driven and the train (A08)", () => {
  it("Kandy -> Ella: driveMin 190 (the drive to Nuwara Eliya), not 330; trainMin 210", () => {
    const d = plan.options.flatMap((o) => o.itinerary.days).find((x) => x.from === "kandy" && x.stop === "ella" && isTrainDay(x))!;
    expect(d).toBeDefined();
    expect([leg("kandy", "ella"), leg("kandy", "nuwara")]).toEqual([330, 190]);
    expect(d.driveMin).toBe(190);
    expect(d.trainMin).toBe(210);
  });

  it("Kitulgala -> Ella: driveMin 180, not 270; trainMin 210", () => {
    const d = plan2.options.flatMap((o) => o.itinerary.days).find((x) => x.from === "kitulgala" && x.stop === "ella" && isTrainDay(x))!;
    expect(d).toBeDefined();
    expect([leg("kitulgala", "ella"), leg("kitulgala", "nuwara")]).toEqual([270, 180]);
    expect([d.driveMin, d.trainMin]).toEqual([180, 210]);
  });

  it("a train day that starts at Nuwara Eliya (the station): driveMin 0, trainMin 210, and the checker passes it", () => {
    // the planner does not route Nuwara Eliya -> Ella today, so the trip is built by hand: airport, Nuwara Eliya 2, Ella 2, Ahangama 2, airport
    const o = plan.options[0].itinerary;
    const stays = [{ stop: "airport", nights: 1 }, { stop: "nuwara", nights: 2 }, { stop: "ella", nights: 2 }, { stop: "ahangama", nights: 2 }, { stop: "airport", nights: 1 }]
      .map((x) => ({ ...x, transport: "driver" as const, hotel: null }));
    const at = ["airport", "nuwara", "nuwara", "ella", "ella", "ahangama", "ahangama", "airport", "airport"];
    const days = at.map((stop, i): ItineraryDay => withTravel({ n: i + 1, stop, from: i ? at[i - 1] : "airport", driveMin: 0,
      items: i === 3 ? [{ thing: "train", slot: "morning", minutes: 210, kind: "included" }] : [] }, k));
    const trip: Itinerary = { ...o, totalNights: 8, stays, days, substitutions: [], unresolved: [], provisional: [] };
    expect([days[3].from, days[3].stop, days[3].driveMin, days[3].trainMin]).toEqual(["nuwara", "ella", 0, 210]);
    expect(days.filter((d) => d.trainMin != null).map((d) => d.n)).toEqual([4]);
    const g = guestOf({ ...toProfile(a), nights: 8 });
    expect(validate(trip, k, g)).toEqual([]);
  });

  it("every day of trips with the Ella train: driveMin = the checker's road and the builder's; trainMin only on the train day (A08 grid)", () => {
    const bad: string[] = [];
    let trainDays = 0;
    for (const tiles of [["tea"], ["tea", "adv"], ["hist", "tea"], ["loc"]]) for (const nights of [7, 10]) for (const month of [0, 7]) {
      const x: Answers = { ...a, who: "couple", ages: [35, 33], tiles, nights, month, chips: ["train"] };
      for (const o of planTrips(x, k).options) {
        for (const d of o.itinerary.days) {
          if (isTrainDay(d)) trainDays++;
          const road = roadMinutes(d, k), train = trainMinutes(d, k);
          if (d.driveMin !== road || d.driveMin !== roadOf(d, k) || (d.trainMin ?? 0) !== train || d.trainMin !== trainOf(d, k)) {
            bad.push(`${tiles}/${nights}/${month} day ${d.n} ${d.from}->${d.stop}: driveMin ${d.driveMin} trainMin ${d.trainMin}, road ${road} train ${train}`);
          }
        }
        const v = validate(o.itinerary, k, guestOf({ ...toProfile(x), nights: o.itinerary.totalNights }));
        if (v.length) bad.push(`${tiles}/${nights}/${month}: ${v.map((y) => `${y.rule} ${y.at}`).join(", ")}`);
      }
    }
    expect(trainDays).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 300_000);

  it("the checker rejects the whole road on the train day (driveMinTrue) and a missing train time (trainMinTrue)", () => {
    const o = plan.options.find((x) => x.itinerary.days.some((d) => d.from === "kandy" && isTrainDay(d)))!;
    const p = guestOf({ ...toProfile(a), nights: o.itinerary.totalNights });
    expect(validate(o.itinerary, k, p)).toEqual([]);
    const n = o.itinerary.days.find((d) => d.from === "kandy" && isTrainDay(d))!.n;
    const edit = (f: (d: ItineraryDay) => ItineraryDay): Itinerary => ({ ...o.itinerary, days: o.itinerary.days.map((d) => (d.n === n ? f(d) : d)) });
    expect(validate(edit((d) => ({ ...d, driveMin: 330 })), k, p).map((v) => `${v.rule} ${v.at}`)).toEqual([`driveMinTrue day ${n}`]);
    expect(validate(edit((d) => { const x = { ...d }; delete x.trainMin; return x; }), k, p).map((v) => `${v.rule} ${v.at}`)).toEqual([`trainMinTrue day ${n}`]);
  });

  it("ranking reads the real road: the pace part counts 190 minutes of driving on the Kandy -> Ella train day, not 330", () => {
    const o = plan.options.find((x) => x.itinerary.days.some((d) => d.from === "kandy" && isTrainDay(d)))!;
    const p = toProfile(a); // balanced: 240 minutes of driving a day
    const route = { bases: o.itinerary.stays.map((s) => ({ stop: s.stop })), skeleton: "x", inSeason: true } as unknown as Route;
    const over = o.itinerary.days.reduce((s, d) => s + Math.max(0, d.driveMin - p.driveCap), 0);
    expect(scoreItinerary(o.itinerary, route, p, k).parts.pace).toBeCloseTo(Math.max(0, 1 - over / (60 * o.itinerary.days.length)), 10);
    // the same trip with the whole road written on the train day scores a lower pace (90 minutes over the cap)
    const whole: Itinerary = { ...o.itinerary, days: o.itinerary.days.map((d) => (d.from === "kandy" && isTrainDay(d) ? { ...d, driveMin: 330 } : d)) };
    expect(scoreItinerary(whole, route, p, k).parts.pace).toBeLessThan(scoreItinerary(o.itinerary, route, p, k).parts.pace);
  });

  it("Slower pace compares the travel time, road + train: a train trip is not calmer than one that drives the same hours", () => {
    const mk = (id: string, bases: string[], days: Partial<ItineraryDay>[], total: number): Candidate => ({
      it: { id, days: days.map((d, i) => ({ n: i + 1, stop: "x", from: null, driveMin: 0, items: [], ...d })), stays: [] } as unknown as Itinerary,
      route: { bases: bases.map((stop) => ({ stop })), skeleton: id } as unknown as Route,
      score: { total, parts: {} } as never,
    });
    // Best: 4 hotels, 330 minutes of road. A: 3 hotels, 190 road + 210 train = 400 > 330, so not Slower pace. B: 3 hotels, 300 road.
    const best = mk("best", ["kandy", "ella", "mirissa", "galle"], [{ driveMin: 330 }], 1);
    const train = mk("a-train", ["kandy", "ella", "mirissa"], [{ driveMin: 190, trainMin: 210 }], 0.9);
    const drive = mk("b-drive", ["kandy", "ella", "mirissa"], [{ driveMin: 300 }], 0.8);
    expect(pickThree([best, train, drive]).find((x) => x.role === "slower")?.it.id).toBe("b-drive");
    // with the train counted as no travel at all (190), the train trip would have been Slower pace
    const trainOnly = mk("a-train", ["kandy", "ella", "mirissa"], [{ driveMin: 190 }], 0.9);
    expect(pickThree([best, trainOnly, drive]).find((x) => x.role === "slower")?.it.id).toBe("a-train");
  });
});
