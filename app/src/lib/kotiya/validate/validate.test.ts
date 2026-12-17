import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge, KThing } from "../knowledge/types";
import type { Itinerary, ItineraryDay, DayItem } from "../types";
import { HARD } from "./rules";
import { validate, type Guest } from "./validate";

let seeded: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  seeded = await loadKnowledge(d as never);
}, 60_000);

const thing = (id: string, over: Partial<KThing> = {}): KThing => ({
  id, live: true, stop: null, minutes: null, timeText: "2 h", months: null, effort: "Easy", minAge: null, driveStop: null, driveMinutes: null, lat: null, lng: null, monthScores: {}, tags: {},
  offer: "paid", facts: "checked", parent: null, needsBooking: false, pillar: null, drives: {}, popularity: 0, iconic: false, slot: null, slotFixed: false, kids: false, chip: null, openInstead: [], dayTrip: false, feelings: [], ...over,
});
// seeded knowledge plus a few test things (own ids, so the seed does not matter)
const know = (): Knowledge => {
  const k = structuredClone(seeded);
  // These tests set the nights and months they need; the approved Phase 2 data (nights, month scores) is checked by the property test and Task 6b's data check.
  for (const st of Object.values(k.stops)) { st.minNights = null; st.maxNights = null; st.months = {}; }
  for (const th of Object.values(k.things)) th.monthScores = {};
  for (const x of [thing("t-short"), thing("t-nine", { timeText: "9 h" }), thing("t-hour", { timeText: "1 h" }), thing("t-70", { timeText: "70 min" }),
    thing("t-summer", { months: [6, 7] }), thing("t-kids", { minAge: 8 }), thing("train", { timeText: "3 h" })]) k.things[x.id] = x;
  return k;
};
const item = (id: string): DayItem => ({ thing: id, slot: "morning", minutes: 120, kind: "included" });
const day = (n: number, stop: string, from: string | null, items: string[] = ["t-short"]): ItineraryDay => ({ n, stop, from, driveMin: 0, items: items.map(item) });

// airport -> kandy (3 nights) -> ella (4 nights) -> airport: 7 nights, 8 days
const trip = (over: Partial<Itinerary> = {}): Itinerary => ({
  id: "it-1", source: { kind: "built", skeleton: "test" }, name: "Test", plainLine: "Test trip", start: null, month: 0, totalNights: 7,
  stays: [{ stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 4, transport: "driver", hotel: null }],
  days: [day(1, "kandy", "airport"), day(2, "kandy", null), day(3, "kandy", null), day(4, "ella", "kandy"), day(5, "ella", null), day(6, "ella", null), day(7, "ella", null), day(8, "airport", "ella", [])],
  provisional: [], rulesVersion: "r", dataVersion: "d", algoVersion: "a", ...over,
});
const guest = (over: Partial<Guest> = {}): Guest => ({ ages: [35, 33], month: 0, nights: 7, mustDo: [], ...over });
const rules = (it: Itinerary, k: Knowledge, g: Guest) => validate(it, k, g).map((v) => v.rule);
const withDays = (days: ItineraryDay[]) => trip({ days });

describe("validate", () => {
  it("valid: a hand-built 7-night trip over seeded knowledge has no violations", () => {
    expect(validate(trip(), know(), guest())).toEqual([]);
  });

  it("nightsAddUp: stays must add up to totalNights", () => {
    const it = trip({ totalNights: 8 });
    expect(rules(it, know(), guest({ nights: 8 }))).toEqual(["nightsAddUp"]);
  });

  it("askedNights: the trip has the nights the guest asked for", () => {
    expect(rules(trip(), know(), guest({ nights: 8 }))).toEqual(["askedNights"]);
    expect(rules(trip(), know(), guest({ nights: 7 }))).toEqual([]);
  });

  it("knownStops: every stay and day stop is in the knowledge", () => {
    const it = trip({ stays: [{ stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "atlantis", nights: 4, transport: "driver", hotel: null }] });
    expect(validate(it, know(), guest()).filter((v) => v.rule === "knownStops").map((v) => v.at)).toContain("atlantis");
    expect(rules(trip(), know(), guest())).not.toContain("knownStops");
  });

  it("stopNights: within min and max; over max only when not strict and the stay says why", () => {
    const k = know();
    k.stops.ella.minNights = 2; k.stops.ella.maxNights = 4;
    expect(rules(trip(), k, guest())).toEqual([]); // 4 = max: passes
    k.stops.ella.maxNights = 3;
    expect(rules(trip(), k, guest())).toEqual(["stopNights"]); // 4 > 3, no reason
    k.stops.ella.maxStrict = true;
    expect(rules(trip({ provisional: ["ella: guest asked to stay longer"] }), k, guest())).toEqual(["stopNights"]); // strict: a reason does not help
    k.stops.ella.maxStrict = false;
    expect(rules(trip({ provisional: ["ella: guest asked to stay longer"] }), k, guest())).toEqual([]); // not strict + reason
    expect(rules(trip({ provisional: ["ella:"] }), k, guest())).toEqual(["stopNights"]); // empty reason
    k.stops.ella.maxNights = 4; k.stops.ella.minNights = 5;
    expect(rules(trip(), k, guest())).toEqual(["stopNights"]); // under min
  });

  it("legAllowed: each move needs an allowed road leg", () => {
    const k = know();
    expect(rules(trip(), k, guest())).toEqual([]);
    const l = k.legs.find((x) => (x.a === "ella" && x.b === "kandy") || (x.a === "kandy" && x.b === "ella"))!;
    l.allowed = false;
    expect(rules(trip(), k, guest())).toEqual(["legAllowed"]);
    k.legs.splice(k.legs.indexOf(l), 1); // no leg at all
    expect(rules(trip(), k, guest())).toEqual(["legAllowed"]);
  });

  it("dayLimit: at most 600 minutes a day: 600 passes, 610 fails", () => {
    expect(rules(withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-nine", "t-hour"]) : d))), know(), guest())).toEqual([]);
    expect(rules(withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-nine", "t-70"]) : d))), know(), guest())).toEqual(["dayLimit"]);
  });

  it("dayLimit: at most 360 minutes of driving: 360 passes, 370 fails; a day from or to the airport is exempt", () => {
    const k = know();
    const set = (m: number) => { const l = k.legs.find((x) => (x.a === "ella" && x.b === "kandy") || (x.a === "kandy" && x.b === "ella"))!; l.minutes = m; };
    set(360);
    expect(rules(trip(), k, guest())).toEqual([]);
    set(370);
    expect(rules(trip(), k, guest())).toEqual(["dayLimit"]);
    // airport -> ella is 420 minutes and the trip above has it on day 8: exempt, so it was never a violation
    expect(k.legs.find((x) => (x.a === "airport" && x.b === "ella"))!.minutes).toBeGreaterThan(360);
  });

  it("dayLimit: a side trip is counted with coordinates like the trip page (Adam's Peak on the Kandy to Ella day is not over)", () => {
    const k = know(), a = k.things.adams;
    expect(a).toBeDefined();
    expect(typeof a.lat).toBe("number"); // the thing's map point
    expect(typeof k.stops.ella.lat).toBe("number"); // the stop's map point
    // trip page: dayLoad({ from: kandy, to: ella }, ["adams"]) with coordinates is 456 min with 336 driving: not over
    const days = trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["adams"]) : d));
    expect(rules(withDays(days), k, guest())).toEqual([]);
  });

  it("dayLimit: the Ella train replaces the drive, like the trip page; and the airport exemption is real", () => {
    const k = know();
    const l = k.legs.find((x) => (x.a === "ella" && x.b === "kandy") || (x.a === "kandy" && x.b === "ella"))!;
    l.minutes = 400;
    expect(rules(trip(), k, guest())).toEqual(["dayLimit"]); // 400 min of road, no train
    const withTrain = trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d));
    expect(rules(withDays(withTrain), k, guest())).toEqual([]); // the train day: no road counted
    // airport exemption: the same 400-minute move fails between two stops and passes from the airport
    const al = k.legs.find((x) => x.a === "airport" && x.b === "kandy")!;
    al.minutes = 400;
    expect(rules(trip(), k, guest())).toEqual(["dayLimit"]); // day 4 still 400 (kandy to ella)
    const noEllaMove = trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d));
    expect(rules(withDays(noEllaMove), k, guest())).toEqual([]); // day 1 airport -> kandy is 400 but exempt
    const fromKandy = noEllaMove.map((d) => (d.n === 1 ? day(1, "kandy", "ella") : d));
    expect(validate(withDays(fromKandy), k, guest()).some((v) => v.rule === "dayLimit" && v.at === "day 1")).toBe(true); // same day, not the airport: fails
  });

  it("openInMonth: no thing in a month it is closed; no stop in a month it is closed", () => {
    const k = know();
    const it = withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-summer"]) : d)));
    expect(rules(it, k, guest())).toEqual(["openInMonth"]); // month 0, thing runs Jul-Aug
    expect(rules({ ...it, month: 6 }, k, guest())).toEqual([]); // 6 = July runs
    expect(rules({ ...it, month: null }, k, guest())).toEqual([]); // no month: skipped
    k.stops.ella.months = { 0: { score: 0, closed: true } };
    expect(rules(trip(), k, guest())).toEqual(["openInMonth"]);
  });

  it("openInMonth: a thing with month rows uses them, not Kotiya 1 months (rafting open all year)", () => {
    const k = know();
    const open12 = Object.fromEntries(Array.from({ length: 12 }, (_, m) => [m, { score: 70, closed: false }]));
    k.things["t-summer"].months = [4, 5, 6, 7, 8, 9, 10, 11];
    k.things["t-summer"].monthScores = open12;
    const it = withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-summer"]) : d)));
    expect(rules(it, k, guest())).toEqual([]); // January: months says closed, month rows say open
    k.things["t-summer"].monthScores = { ...open12, 0: { score: 0, closed: true } };
    expect(rules(it, k, guest())).toEqual(["openInMonth"]);
  });

  it("ageLimit: a guest younger than a thing's minimum age is a violation", () => {
    const it = withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-kids"]) : d)));
    expect(rules(it, know(), guest({ ages: [35, 7] }))).toEqual(["ageLimit"]);
    expect(rules(it, know(), guest({ ages: [35, 8] }))).toEqual([]);
  });

  it("beachStay: at most 6 nights in one beach stop: 6 passes, 7 fails", () => {
    const beach = (n: number) => trip({ totalNights: n, stays: [{ stop: "mirissa", nights: n, transport: "driver", hotel: null }],
      days: [day(1, "mirissa", "airport", []), ...Array.from({ length: n - 1 }, (_, i) => day(i + 2, "mirissa", null, [])), day(n + 1, "airport", "mirissa", [])] });
    expect(rules(beach(6), know(), guest({ nights: 6 }))).toEqual([]);
    expect(rules(beach(7), know(), guest({ nights: 7 }))).toEqual(["beachStay"]);
  });

  it("mustDoKept: each must-do appears, or the itinerary says why it does not", () => {
    expect(rules(trip(), know(), guest({ mustDo: ["t-short"] }))).toEqual([]);
    expect(rules(trip(), know(), guest({ mustDo: ["t-nine"] }))).toEqual(["mustDoKept"]);
    expect(rules(trip({ provisional: ["t-nine: closed in January"] }), know(), guest({ mustDo: ["t-nine"] }))).toEqual([]);
  });

  it("registry: every HARD id has a test here, named at the start of its title; kinds are hard or conditional", () => {
    const named = new Set([...readFileSync(new URL(import.meta.url).pathname, "utf8").matchAll(/^\s*it\("([^"]+?):\s/gm)].flatMap((m) => m[1].split(/,\s*/)));
    expect(HARD.map((r) => r.id).filter((id) => !named.has(id))).toEqual([]);
    expect(HARD.map((r) => r.id).sort()).toEqual(["ageLimit", "askedNights", "beachStay", "dayLimit", "knownStops", "legAllowed", "mustDoKept", "nightsAddUp", "openInMonth", "stopNights"]);
    expect(HARD.find((r) => r.id === "stopNights")!.kind).toBe("conditional");
    expect(HARD.filter((r) => r.kind === "hard")).toHaveLength(9);
    for (const r of HARD) expect(r.decided).toMatch(/^(S\d\d-\d\d|decisions\.md 20\d\d-\d\d-\d\d)/);
  });
});
