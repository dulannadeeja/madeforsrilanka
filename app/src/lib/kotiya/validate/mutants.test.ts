// Tests added for mutants that survived the mutation run (npm run test:mutation): each one says a behaviour of the
// checker's own code that no other test in this folder asserted.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge, KThing } from "../knowledge/types";
import type { ItineraryDay } from "../types";
import { dayCost, ownMinutes, thingCost, trainDay } from "./count";
import { dayMonth } from "./facts";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const labelled = (timeText: string) => ownMinutes({ minutes: null, timeText } as KThing);

describe("facts.ts", () => {
  it("a start with month 00 is not a real date: the trip's month is read", () => {
    expect(dayMonth("2026-00-05", 4, 1)).toBe(4);
  });

  it("only a whole, real YYYY-MM-DD start is read: day 0, 30 February or extra characters give the trip's month", () => {
    for (const s of ["2026-03-00", "2026-02-30", "2026-03-05T00", "+002026-03-05"]) expect(dayMonth(s, 4, 1), s).toBe(4);
  });

  it("counting back over a new year keeps the leap year right", () => {
    // 335 days before 2025-01-01 is 2024-02-01 (2024 is a leap year)
    expect(dayMonth("2025-01-01", null, -334)).toBe(1);
  });
});

describe("count.ts", () => {
  it("a thing's label: hours, half hours, minutes, a night; a label that does not start with its time counts 2 hours", () => {
    expect(labelled("12 h from the coast")).toBe(720);
    expect(labelled("2½ h")).toBe(150);
    expect(labelled("30 min")).toBe(30);
    expect(labelled("1 night")).toBe(0);
    expect(labelled("up to 3 h")).toBe(120);
    expect(labelled("3h")).toBe(180);
    expect(labelled("30min")).toBe(30);
    expect(labelled("about 30 min")).toBe(120);
  });

  it("a Yala safari from a Yala hotel is 5 hours with 1 hour of driving", () => {
    const at = k.things.yala.driveStop!;
    expect(at).toBeTruthy();
    expect(thingCost("yala", at, k)).toEqual({ total: 300, drive: 60 });
  });
});

// made-up stops and things with a map point (labelled samples, never in the knowledge)
const sample = (o: Partial<KThing> = {}): KThing =>
  ({ minutes: 60, timeText: "1 h", lat: 7, lng: 81, driveStop: null, driveMinutes: null, ...o }) as KThing;
const map = (things: Record<string, KThing>): Knowledge =>
  ({ stops: { a: { lat: 7, lng: 80 }, b: { lat: 7, lng: 80 } }, legs: [], things }) as unknown as Knowledge;

describe("count.ts: a thing's side trip", () => {
  it("with no measured drive: the straight line × 1.35 at 45 km/h, there and back", () => {
    // 1° of longitude at 7° north is 110.4 km; × 1.35 = 149 km; at 45 km/h = 199 minutes each way
    expect(thingCost("x", "a", map({ x: sample() }))).toEqual({ total: 458, drive: 398 });
  });

  it("the train, a Yala safari from elsewhere and a road-included thing count their label only", () => {
    const m = map({ train: sample(), yala: sample({ driveStop: "b" }), x: sample({ roadIncluded: true }) });
    for (const id of ["train", "yala", "x"]) expect(thingCost(id, "a", m), id).toEqual({ total: 60, drive: 0 });
  });

  it("half a map point gives no estimate", () => {
    const m = map({ noLat: sample({ lat: null }), noLng: sample({ lng: null }) });
    for (const id of ["noLat", "noLng"]) expect(thingCost(id, "a", m), id).toEqual({ total: 60, drive: 0 });
  });

  it("a thing the knowledge does not hold counts 2 hours and no driving, also on a day that moves", () => {
    for (const id of ["unknown", "yala"]) expect(thingCost(id, "a", map({}), "b"), id).toEqual({ total: 120, drive: 0 });
  });
});

const moving = (from: string | null, stop: string, items: { thing: string; kind: string }[]) =>
  ({ from, stop, items }) as unknown as ItineraryDay;

describe("count.ts: the train day, the day's sum and stops without a full map point", () => {
  const train = [{ thing: "train", kind: "included" }];

  it("the train day is a move into Ella with the train planned, and nothing else", () => {
    expect(trainDay(moving("kandy", "ella", train))).toBe(true);
    expect(trainDay(moving(null, "ella", train))).toBe(false);
    expect(trainDay(moving("ella", "ella", train))).toBe(false);
    expect(trainDay(moving("kandy", "nuwara", train))).toBe(false);
    expect(trainDay(moving("kandy", "ella", [{ thing: "train", kind: "free" }]))).toBe(false);
  });

  it("a day adds up its planned things and their driving; free time adds nothing", () => {
    const m = map({ x: sample() });
    const items = [{ thing: "x", kind: "included" }, { thing: "x", kind: "free" }];
    expect(dayCost(moving(null, "a", items), m)).toEqual({ total: 458, drive: 398 });
  });

  it("a measured drive from tonight's stop wins over the map estimate; with no minutes the estimate is used", () => {
    expect(thingCost("x", "a", map({ x: sample({ driveStop: "a", driveMinutes: 20 }) })).drive).toBe(40);
    // longer than the estimate (398) too: the measured drive is used, not the smaller of the two
    expect(thingCost("x", "a", map({ x: sample({ driveStop: "a", driveMinutes: 250 }) })).drive).toBe(500);
    expect(thingCost("x", "a", map({ x: sample({ driveStop: "a" }) })).drive).toBe(398);
  });

  it("on a moving day a thing on the road costs only its small detour", () => {
    const m = map({ x: sample() });
    m.stops.b.lng = 82;
    expect(thingCost("x", "b", m, "a")).toEqual({ total: 61, drive: 1 });
  });

  it("a stop with no full map point gives no estimate and no detour", () => {
    for (const half of [{ lat: null }, { lng: null }]) {
      const m = map({ x: sample() });
      Object.assign(m.stops.b, half);
      expect(thingCost("x", "b", m), "tonight's stop").toEqual({ total: 60, drive: 0 });
      expect(thingCost("x", "b", m, "a"), "tonight's stop, moving").toEqual({ total: 60, drive: 0 });
      expect(thingCost("x", "a", m, "b"), "the stop just left").toEqual({ total: 458, drive: 398 });
    }
  });
});
