import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge, KThing } from "../knowledge/types";
import type { Itinerary, ItineraryDay, DayItem, Substitution, Unresolved } from "../types";
import { HARD } from "./rules";
import { validate as check, type Guest } from "./validate";
import { roadMinutes, trainMinutes } from "./count";
import { guestOf, toProfile } from "../profile/profile";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let seeded: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  seeded = await loadKnowledge(d as never);
}, 60_000);

const thing = (id: string, over: Partial<KThing> = {}): KThing => ({
  id, name: id, live: true, stop: null, minutes: null, timeText: "2 h", months: null, effort: "Easy", minAge: null, driveStop: null, driveMinutes: null, lat: null, lng: null, monthScores: {}, tags: {},
  offer: "paid", facts: "checked", parent: null, needsBooking: false, pillar: null, drives: {}, popularity: 0, iconic: false, slot: null, slotFixed: false, slotAlt: null, kids: false, chip: null, openInstead: [], dayTrip: false, feelings: [], ...over,
});
// seeded knowledge plus a few test things (own ids, so the seed does not matter)
const know = (): Knowledge => {
  const k = structuredClone(seeded);
  // These tests set the nights and months they need; the approved Phase 2 data (nights, month scores) is checked by the property test and Task 6b's data check.
  for (const st of Object.values(k.stops)) { st.minNights = null; st.maxNights = null; st.months = {}; }
  for (const th of Object.values(k.things)) th.monthScores = {};
  // Airport days are judged too (Dulan 2026-12-18): the test trip's airport roads are short unless a test sets them
  for (const l of k.legs) if (l.a === "airport" || l.b === "airport") l.minutes = 150;
  for (const x of [thing("t-short", { kids: true }), thing("t-nine", { timeText: "9 h" }), thing("t-hour", { timeText: "1 h", slot: "evening" }), thing("t-70", { timeText: "70 min", slot: "evening" }),
    thing("t-summer", { months: [6, 7] }), thing("t-kids", { minAge: 8 }), thing("train", { timeText: "3 h" })]) k.things[x.id] = x;
  return k;
};
const EVENING = new Set(["t-hour", "t-70"]);
const item = (id: string): DayItem => ({ thing: id, slot: EVENING.has(id) ? "evening" : "morning", minutes: 120, kind: "included" });
const day = (n: number, stop: string, from: string | null, items: string[] = ["t-short"]): ItineraryDay => ({ n, stop, from, driveMin: 0, items: items.map(item) });

// airport -> kandy (3 nights) -> ella (4 nights) -> airport: 7 nights, 8 days
const trip = (over: Partial<Itinerary> = {}): Itinerary => ({
  id: "it-1", source: { kind: "built", skeleton: "test" }, name: "Test", plainLine: "Test trip", start: null, month: 0, totalNights: 7,
  stays: [{ stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 4, transport: "driver", hotel: null }],
  // t-short once (on day 2): no thing is planned on two days of one trip (onceATrip, WP1-10 gaps)
  days: [day(1, "kandy", "airport", []), day(2, "kandy", null), day(3, "kandy", null, []), day(4, "ella", "kandy", []), day(5, "ella", null, []), day(6, "ella", null, []), day(7, "ella", null, []), day(8, "airport", "ella", [])],
  provisional: [], substitutions: [], unresolved: [], rulesVersion: "r", dataVersion: "d", algoVersion: "a", revision: 0, ops: [], ...over,
});
const guest = (over: Partial<Guest> = {}): Guest => ({ ages: [35, 33], month: 0, nights: 7, mustDo: [], ...over });
/** The hand-built trips write each day's drive and train minutes as the checker counts them (driveMinTrue and trainMinTrue have
 * their own tests, on `check`). */
const withRoads = (it: Itinerary, k: Knowledge): Itinerary => ({ ...it, days: it.days.map((d) => {
  const out: ItineraryDay = { ...d, driveMin: roadMinutes(d, k) ?? 0 };
  delete out.trainMin;
  const train = trainMinutes(d, k);
  return train ? { ...out, trainMin: train } : out;
}) });
const validate = (it: Itinerary, k: Knowledge, g: Guest) => check(withRoads(it, k), k, g);
const rules = (it: Itinerary, k: Knowledge, g: Guest) => validate(it, k, g).map((v) => v.rule);
const withDays = (days: ItineraryDay[]) => trip({ days });

describe("validate", () => {
  it("valid: a hand-built 7-night trip over seeded knowledge has no violations", () => {
    expect(validate(trip(), know(), guest())).toEqual([]);
  });

  it("nightsAddUp: stays must add up to totalNights", () => {
    const it = trip({ totalNights: 8 });
    expect(rules(it, know(), guest({ nights: 8 }))).toEqual(["nightsAddUp", "dayCount"]); // 8 nights also need 9 days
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
    const long: Unresolved[] = [{ kind: "stopNights", ref: "ella", reason: "longStay" }];
    expect(rules(trip({ unresolved: long }), k, guest())).toEqual(["stopNights"]); // strict: a reason does not help
    k.stops.ella.maxStrict = false;
    expect(rules(trip({ unresolved: long }), k, guest())).toEqual([]); // not strict + typed reason
    expect(rules(trip({ provisional: ["stop ella: guest asked to stay longer"] }), k, guest())).toEqual(["stopNights"]); // free text never counts (WP1-05)
    expect(rules(trip({ unresolved: [{ kind: "stopNights", ref: "ella", reason: "noFit" }] }), k, guest())).toEqual(["stopNights"]); // a reason of another kind
    k.stops.ella.maxNights = 4; k.stops.ella.minNights = 5;
    expect(rules(trip(), k, guest())).toEqual(["stopNights"]); // under min
  });

  it("stopNights: the airport is checked per stay (a night at both ends passes; 2 nights in one airport stay fails)", () => {
    const k = know();
    k.stops.airport.minNights = 0; k.stops.airport.maxNights = 1; k.stops.airport.maxStrict = true;
    const stays = (first: number) => [{ stop: "airport", nights: first, transport: "driver" as const, hotel: null }, { stop: "kandy", nights: 3, transport: "driver" as const, hotel: null },
      { stop: "ella", nights: 2, transport: "driver" as const, hotel: null }, { stop: "airport", nights: 1, transport: "driver" as const, hotel: null }];
    const both = trip({ totalNights: 7, stays: stays(1) });
    expect(validate(both, k, guest()).filter((v) => v.rule === "stopNights")).toEqual([]);
    const two = trip({ totalNights: 8, stays: stays(2) });
    expect(validate(two, k, guest({ nights: 8 })).filter((v) => v.rule === "stopNights").map((v) => v.at)).toEqual(["airport"]);
  });

  it("legAllowed: each move needs an allowed road leg", () => {
    const k = know();
    expect(rules(trip(), k, guest())).toEqual([]);
    const l = k.legs.find((x) => (x.a === "ella" && x.b === "kandy") || (x.a === "kandy" && x.b === "ella"))!;
    l.allowed = false;
    expect(rules(trip(), k, guest())).toEqual(["legAllowed"]);
    k.legs.splice(k.legs.indexOf(l), 1); // no leg at all: also an unknown road, never 0 minutes
    expect(rules(trip(), k, guest())).toEqual(["roadKnown", "legAllowed"]);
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
    // an airport day is no longer exempt (Dulan 2026-12-18): ella -> airport at 370 minutes is over 360
    const ea = k.legs.find((x) => (x.a === "airport" && x.b === "ella") || (x.a === "ella" && x.b === "airport"))!;
    set(360); ea.minutes = 370;
    expect(validate(trip(), k, guest()).filter((v) => v.rule === "dayLimit").map((v) => v.at)).toEqual(["day 8"]);
  });

  it("dayLimit: a side trip is counted with coordinates like the trip page (Adam's Peak on the Kandy to Ella day is not over)", () => {
    const k = know(), a = k.things.adams;
    expect(a).toBeDefined();
    expect(typeof a.lat).toBe("number"); // the thing's map point
    expect(typeof k.stops.ella.lat).toBe("number"); // the stop's map point
    // trip page: dayLoad({ from: kandy, to: ella }, ["adams"]) with coordinates is 456 min with 336 driving: not over
    const days = trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["adams"]) : d));
    // not over the day's limits; only the time line fails (Adam's Peak is a sunrise walk, and on this day the guest arrives late)
    expect(rules(withDays(days), k, guest())).toEqual(["timeline"]);
  });

  it("dayLimit: on the day into Ella the train replaces the drive after the station near Nuwara Eliya; an airport day is judged like any day", () => {
    const k = know();
    const l = k.legs.find((x) => (x.a === "ella" && x.b === "kandy") || (x.a === "kandy" && x.b === "ella"))!;
    l.minutes = 400;
    expect(rules(trip(), k, guest())).toEqual(["dayLimit"]); // 400 min of road, no train
    const withTrain = trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d));
    expect(rules(withDays(withTrain), k, guest())).toEqual([]); // the train day: only Kandy -> Nuwara Eliya counted
    const kn = k.legs.find((x) => (x.a === "kandy" && x.b === "nuwara") || (x.a === "nuwara" && x.b === "kandy"))!;
    kn.minutes = 400;
    expect(rules(withDays(withTrain), k, guest())).toEqual(["dayLimit"]); // the drive to the station counts
    kn.minutes = 190;
    // an airport day counts too: airport -> kandy at 400 minutes fails on day 1
    const al = k.legs.find((x) => x.a === "airport" && x.b === "kandy")!;
    al.minutes = 400;
    const noEllaMove = trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d));
    expect(validate(withDays(noEllaMove), k, guest()).some((v) => v.rule === "dayLimit" && v.at === "day 1")).toBe(true);
  });

  it("dayLimit: a train on a day not into Ella replaces nothing (train on Airport -> Nuwara Eliya)", () => {
    const k = know();
    const an = k.legs.find((x) => (x.a === "airport" && x.b === "nuwara") || (x.a === "nuwara" && x.b === "airport"))!;
    an.minutes = 400;
    const nu = trip({
      totalNights: 7, stays: [{ stop: "nuwara", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 4, transport: "driver", hotel: null }],
      days: [day(1, "nuwara", "airport", ["train"]), day(2, "nuwara", null), day(3, "nuwara", null), day(4, "ella", "nuwara"), day(5, "ella", null), day(6, "ella", null), day(7, "ella", null), day(8, "airport", "ella", [])],
    });
    expect(validate(nu, k, guest()).filter((v) => v.rule === "dayLimit").map((v) => v.at)).toEqual(["day 1"]);
  });

  it("openInMonth: no thing in a month it is closed; no stop in a month it is closed", () => {
    const k = know();
    const it = withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-summer"]) : d)));
    expect(rules(it, k, guest())).toEqual(["openInMonth"]); // month 0, thing runs Jul-Aug
    expect(rules({ ...it, month: 6 }, k, guest({ month: 6 }))).toEqual([]); // 6 = July runs
    // no month: a thing of 3 months or fewer a year (a festival) is refused (WP3 finish check, 2027-01-01); one of 4
    // months or more is not judged
    expect(rules({ ...it, month: null }, k, guest({ month: null }))).toEqual(["openInMonth"]);
    k.things["t-summer"] = { ...k.things["t-summer"], months: [5, 6, 7, 8], monthScores: {} };
    expect(rules({ ...it, month: null }, k, guest({ month: null }))).toEqual([]);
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
    // t-kids is not marked good with kids: under its minimum age kidsOnly fails too (final review I2)
    expect(rules(it, know(), guest({ ages: [35, 7] }))).toEqual(["ageLimit", "kidsOnly"]);
    expect(rules(it, know(), guest({ ages: [35, 8] }))).toEqual([]);
  });

  it("kidsOnly: with a guest under 12 only things good with kids, or with a minimum age the youngest meets (final review I2)", () => {
    const k = know();
    k.things["t-adult"] = thing("t-adult", { kids: false });
    k.things["t-unknown"] = { ...thing("t-unknown"), kids: null as unknown as boolean };
    const on2 = (id: string) => withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, [id]) : d)));
    expect(rules(on2("t-adult"), k, guest({ ages: [38, 36, 2] }))).toEqual(["kidsOnly"]);
    expect(validate(on2("t-adult"), k, guest({ ages: [38, 36, 11] }))).toEqual([{ rule: "kidsOnly", at: "t-adult" }]);
    // 12 and over: no check; no ages: no check
    expect(rules(on2("t-adult"), k, guest({ ages: [38, 36, 12] }))).toEqual([]);
    expect(rules(on2("t-adult"), k, guest({ ages: [] }))).toEqual([]);
    // good with kids passes; unknown is never safe
    expect(rules(on2("t-short"), k, guest({ ages: [38, 2] }))).toEqual([]);
    expect(rules(on2("t-unknown"), k, guest({ ages: [38, 2] }))).toEqual(["kidsOnly"]);
    // a set minimum age the youngest meets passes (t-kids: from 8)
    expect(rules(on2("t-kids"), k, guest({ ages: [38, 9] }))).toEqual([]);
    expect(rules(on2("t-kids"), k, guest({ ages: [38, 7] }))).toEqual(["ageLimit", "kidsOnly"]);
  });

  it("mustDoKept and includedStops: a thing and a stop with the same id (yala) never stand in for each other (final review M1)", () => {
    const k = know();
    k.things["yala"] ??= thing("yala", { kids: true });
    // stays at the stop yala, the thing yala is not planned
    const atYala = trip({ stays: [{ stop: "yala", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 4, transport: "driver", hotel: null }],
      days: trip().days.map((d) => (d.stop === "kandy" ? { ...d, stop: "yala" } : d.from === "kandy" ? { ...d, from: "yala" } : d)) });
    const has = (it: Itinerary, g: Guest, r: string) => rules(it, k, g).includes(r);
    expect(has(atYala, guest({ mustDo: ["yala"] }), "mustDoKept")).toBe(true);
    expect(has(atYala, guest({ include: ["yala"] }), "includedStops")).toBe(false);
    // a stop's record does not explain a must-do thing, and a thing's record does not explain an asked stop
    const stopMiss: Unresolved[] = [{ kind: "include", ref: "yala", reason: "noTripFits" }];
    const thingMiss: Unresolved[] = [{ kind: "mustDo", ref: "yala", reason: "noFit" }];
    expect(has(trip({ unresolved: stopMiss }), guest({ mustDo: ["yala"] }), "mustDoKept")).toBe(true);
    expect(has(trip({ unresolved: thingMiss }), guest({ mustDo: ["yala"] }), "mustDoKept")).toBe(false);
    expect(has(trip({ unresolved: thingMiss }), guest({ include: ["yala"] }), "includedStops")).toBe(true);
    expect(has(trip({ unresolved: stopMiss }), guest({ include: ["yala"] }), "includedStops")).toBe(false);
  });

  it("beachStay: at most 6 nights in one beach stop: 6 passes, 7 fails", () => {
    const beach = (n: number) => trip({ totalNights: n, stays: [{ stop: "mirissa", nights: n, transport: "driver", hotel: null }],
      days: [day(1, "mirissa", "airport", []), ...Array.from({ length: n - 1 }, (_, i) => day(i + 2, "mirissa", null, [])), day(n + 1, "airport", "mirissa", [])] });
    expect(rules(beach(6), know(), guest({ nights: 6 }))).toEqual([]);
    expect(rules(beach(7), know(), guest({ nights: 7 }))).toEqual(["beachStay"]);
  });

  it("mustDoKept: each must-do appears, or the itinerary gives a typed reason that holds", () => {
    expect(rules(trip(), know(), guest({ mustDo: ["t-short"] }))).toEqual([]);
    expect(rules(trip(), know(), guest({ mustDo: ["t-nine"] }))).toEqual(["mustDoKept"]);
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "noFit" }] }), know(), guest({ mustDo: ["t-nine"] }))).toEqual([]);
  });

  it("mustDoKept: free text never keeps a must-do; a reason must hold (WP1-05, audit A04)", () => {
    const k = know();
    const g = guest({ mustDo: ["t-nine"] });
    // A04: any "<id>: <words>" line, or an "instead" line naming a thing not in the trip
    expect(rules(trip({ provisional: ["t-nine: x"] }), k, g)).toEqual(["mustDoKept"]);
    expect(rules(trip({ provisional: ["t-nine: closed in the trip's month, no-such-thing instead"] }), k, g)).toEqual(["mustDoKept"]);
    // a typed reason that is false: t-nine is open in January, has no minimum age, is good for the guests and is not Hard
    for (const reason of ["closed", "age", "kids", "tooHard", "ayurTileOnly", "notOffered"] as const) {
      expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason }] }), k, g), reason).toEqual(["mustDoKept"]);
    }
    // a reason of another kind
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "noTripFits" }] }), k, g)).toEqual(["mustDoKept"]);
    // the same reasons when they hold
    k.things["t-nine"].monthScores = { 0: { score: 0, closed: true } };
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "closed" }] }), k, g)).toEqual([]);
    k.things["t-nine"].monthScores = {};
    k.things["t-nine"].minAge = 40;
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "age" }] }), k, g)).toEqual([]);
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "no-such-thing", reason: "notOffered" }] }), k, guest({ mustDo: ["no-such-thing"] }))).toEqual([]);
    // alreadyIn: the other thing must be planned and be its parent or child
    k.things["t-nine"].minAge = null; k.things["t-nine"].parent = "t-short";
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "alreadyIn", other: "t-short" }] }), k, g)).toEqual([]);
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "alreadyIn", other: "t-hour" }] }), k, g)).toEqual(["mustDoKept"]);
    // via: only an open alternative of a closed must-do (here t-nine is open, and t-short is not its alternative)
    k.things["t-nine"].parent = null;
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "kids", via: "t-short" }] }), k, g)).toEqual(["mustDoKept"]);
    // known limit (builder choice, decisions.md 2026-12-20): "does not fit" and the route reasons are taken as given
    expect(rules(trip({ unresolved: [{ kind: "mustDo", ref: "t-nine", reason: "noFit" }] }), k, g)).toEqual([]);
  });

  it("mustDoKept: a substitution counts only when its stand-in is planned, is an open alternative, and its reason holds (WP1-05)", () => {
    const k = know();
    const g = guest({ mustDo: ["t-nine"] });
    const swap = (replacedBy: string, reason: Substitution["reason"] = "closed"): Substitution[] => [{ kind: "mustDo", ref: "t-nine", replacedBy, reason, authority: "rule" }];
    k.things["t-nine"].monthScores = { 0: { score: 0, closed: true } };
    k.things["t-nine"].openInstead = ["t-short"];
    expect(rules(trip({ substitutions: swap("t-short") }), k, g)).toEqual([]); // t-short is planned on every day
    expect(rules(trip({ substitutions: swap("no-such-thing") }), k, g)).toEqual(["mustDoKept"]); // not in the trip
    expect(rules(trip({ substitutions: swap("t-short", "age") }), k, g)).toEqual(["mustDoKept"]); // reason false
    k.things["t-nine"].openInstead = [];
    expect(rules(trip({ substitutions: swap("t-short") }), k, g)).toEqual(["mustDoKept"]); // not one of its alternatives
    k.things["t-nine"].openInstead = ["t-short"]; k.things["t-nine"].monthScores = {};
    expect(rules(trip({ substitutions: swap("t-short") }), k, g)).toEqual(["mustDoKept"]); // open after all
  });

  it("noHardClimbs: noclimb allows Easy and Moderate, easy allows only Easy; Hard fails both", () => {
    const k = know();
    k.things["t-mod"] = thing("t-mod", { effort: "Moderate" }); k.things["t-hard"] = thing("t-hard", { effort: "Hard" });
    const on = (id: string) => withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, [id]) : d)));
    expect(rules(on("t-short"), k, guest({ needs: ["easy"] }))).toEqual([]); // Easy passes easy
    expect(rules(on("t-mod"), k, guest({ needs: ["easy"] }))).toEqual(["noHardClimbs"]); // Moderate fails easy
    expect(rules(on("t-mod"), k, guest({ needs: ["noclimb"] }))).toEqual([]); // and passes noclimb
    expect(rules(on("t-hard"), k, guest({ needs: ["noclimb"] }))).toEqual(["noHardClimbs"]);
    expect(rules(on("t-hard"), k, guest({ needs: ["easy"] }))).toEqual(["noHardClimbs"]);
    expect(rules(on("t-hard"), k, guest())).toEqual([]); // no needs: no check
  });

  it("excludedStops: a stop the guest excluded is not in the trip", () => {
    expect(rules(trip(), know(), guest({ exclude: ["ella"] }))).toEqual(["excludedStops"]);
    expect(rules(trip(), know(), guest({ exclude: ["galle"] }))).toEqual([]);
    expect(rules(trip(), know(), guest({ exclude: [] }))).toEqual([]);
  });

  it("includedStops: each included stop has a night, or the trip gives the typed reason", () => {
    expect(rules(trip(), know(), guest({ include: ["ella", "kandy"] }))).toEqual([]);
    expect(rules(trip(), know(), guest({ include: ["galle"] }))).toEqual(["includedStops"]);
    expect(rules(trip({ unresolved: [{ kind: "include", ref: "galle", reason: "noTripFits" }] }), know(), guest({ include: ["galle"] }))).toEqual([]);
    expect(rules(trip({ provisional: ["stop galle: too far for 7 nights"] }), know(), guest({ include: ["galle"] }))).toEqual(["includedStops"]);
  });

  it("firstTileStop: hist, wild, tea and beach first need a night at their kind of stop, or the trip says why (Dulan 2026-12-19, answer 2)", () => {
    const k = know();
    // the test trip (kandy 3, ella 4) with kandy in place of ella, or another stop in place of kandy
    const swap = (from: string, to: string) => trip({ stays: trip().stays.map((x) => ({ ...x, stop: x.stop === from ? to : x.stop })), days: trip().days.map((d) => ({ ...d, stop: d.stop === from ? to : d.stop, from: d.from === from ? to : d.from })) });
    const at = (stop: string) => (stop === "kandy" ? swap("ella", "kandy") : swap("kandy", stop));
    // hist: a night in the old cities (region culture); kandy is one
    expect(rules(trip(), k, guest({ firstTile: "hist" }))).toEqual([]);
    expect(rules(at("ella"), k, guest({ firstTile: "hist" }))).toEqual(["firstTileStop"]);
    expect(validate(at("ella"), k, guest({ firstTile: "hist" })).map((v) => v.at)).toEqual(["hist"]);
    // the trip gives the typed reason (WP1-05); free text does not count
    expect(rules({ ...at("ella"), unresolved: [{ kind: "firstTile", ref: "hist", reason: "noTripFits" }] }, k, guest({ firstTile: "hist" }))).toEqual([]);
    expect(rules({ ...at("ella"), provisional: ["first hist: no trip with a night here fits the answers"] }, k, guest({ firstTile: "hist" }))).toEqual(["firstTileStop"]);
    // another kind's record does not count (a must-do "hist", an asked stop "hist")
    expect(rules({ ...at("ella"), unresolved: [{ kind: "mustDo", ref: "hist", reason: "noFit" }, { kind: "include", ref: "hist", reason: "noTripFits" }] }, k, guest({ firstTile: "hist" }))).toEqual(["firstTileStop"]);
    // wild: a safari base (yala, udawalawe, wilpattu)
    expect(rules(trip(), k, guest({ firstTile: "wild" }))).toEqual(["firstTileStop"]);
    expect(rules(at("yala"), k, guest({ firstTile: "wild" }))).toEqual([]);
    // tea: the hills (ella is one); beach: a beach stop
    expect(rules(trip(), k, guest({ firstTile: "tea" }))).toEqual([]);
    expect(rules(at("kandy"), k, guest({ firstTile: "tea" }))).toEqual(["firstTileStop"]);
    expect(rules(trip(), k, guest({ firstTile: "beach" }))).toEqual(["firstTileStop"]);
    expect(rules(at("mirissa"), k, guest({ firstTile: "beach" }))).toEqual([]);
    // the airport is no stop for any tile; other tiles and no tile ask nothing
    expect(rules(at("ella"), k, guest({ firstTile: "adv" }))).toEqual([]);
    expect(rules(at("ella"), k, guest({ firstTile: null }))).toEqual([]);
    expect(rules(at("ella"), k, guest())).toEqual([]);
  });

  it("tileServed: every picked tile is served (its kind of stop, and a planned thing whose main tag is the tile; Beaches: the stop), or the trip gives a true typed reason (WP1-12, tourism panel F-16/F-17)", () => {
    const k = know();
    k.things["t-hist"] = thing("t-hist", { tags: { hist: "primary" } });
    k.things["t-side-tea"] = thing("t-side-tea", { tags: { loc: "primary", tea: "secondary" } });
    const tile = (ref: string, reason: Unresolved["reason"]): Unresolved => ({ kind: "tile", ref, reason });
    const on2 = (id: string, over: Partial<Itinerary> = {}) => ({ ...withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, [id]) : d))), ...over });
    // hist: Kandy is in the old cities, but nothing planned has hist as its main tag
    expect(rules(trip(), k, guest({ tiles: ["hist"] }))).toEqual(["tileServed"]);
    expect(validate(trip(), k, guest({ tiles: ["hist"] })).map((v) => v.at)).toEqual(["hist"]);
    expect(rules(on2("t-hist"), k, guest({ tiles: ["hist"] }))).toEqual([]);
    // a served tile never has a record ("does not fit" would be false)
    expect(rules(on2("t-hist", { unresolved: [tile("hist", "noFit")] }), k, guest({ tiles: ["hist"] }))).toEqual(["tileServed"]);
    // tea: Ella is in the hills; a side tag (secondary) does not serve the tile (F-18 counted those)
    expect(rules(on2("t-side-tea"), k, guest({ tiles: ["tea"] }))).toEqual(["tileServed"]);
    // "noFit" is tested on the trip's days (audit B, 2026-12-28): a tea thing near Ella fits a day of this trip, so it is false;
    // with every tea thing too long for a day at the guest's pace it holds
    expect(rules(trip({ unresolved: [tile("tea", "noFit")] }), k, guest({ tiles: ["tea"] }))).toEqual(["tileServed"]);
    const longTea = know();
    for (const th of Object.values(longTea.things)) if (th.tags.tea === "primary") longTea.things[th.id] = { ...th, minutes: 590 };
    expect(rules(trip({ unresolved: [tile("tea", "noFit")] }), longTea, guest({ tiles: ["tea"] }))).toEqual([]);
    // "noneNear" is checked: things for tea are near Ella in the seed; "noStop" is false with a night in the hills
    expect(rules(trip({ unresolved: [tile("tea", "noneNear")] }), k, guest({ tiles: ["tea"] }))).toEqual(["tileServed"]);
    expect(rules(trip({ unresolved: [tile("tea", "noStop")] }), k, guest({ tiles: ["tea"] }))).toEqual(["tileServed"]);
    const noTea = know();
    for (const th of Object.values(noTea.things)) if (th.tags.tea === "primary") delete th.tags.tea;
    expect(rules(trip({ unresolved: [tile("tea", "noneNear")] }), noTea, guest({ tiles: ["tea"] }))).toEqual([]);
    // a thing whose main tag is also Ayurveda counts only for a guest who picked Ayurveda, as the scheduler plans it (WP1-12 review)
    noTea.things["t-ayur-tea"] = thing("t-ayur-tea", { stop: "ella", tags: { tea: "primary", ayur: "primary" } });
    expect(rules(trip({ unresolved: [tile("tea", "noneNear")] }), noTea, guest({ tiles: ["tea"] }))).toEqual([]);
    // with the Ayurveda tile it is near (tea "noneNear" is false) and it fits a day (ayur "noFit" is false too, audit B)
    expect(validate(trip({ unresolved: [tile("tea", "noneNear"), tile("ayur", "noFit")] }), noTea, guest({ tiles: ["tea", "ayur"] })).map((v) => v.at)).toEqual(["tea", "ayur"]);
    // beach: the beach stop is enough; with none, only "noStop" is true
    expect(rules(trip(), k, guest({ tiles: ["beach"] }))).toEqual(["tileServed"]);
    expect(rules(trip({ unresolved: [tile("beach", "noStop")] }), k, guest({ tiles: ["beach"] }))).toEqual([]);
    expect(rules(trip({ unresolved: [tile("beach", "noFit")] }), k, guest({ tiles: ["beach"] }))).toEqual(["tileServed"]);
    // every tile, not only the first (F-17); another kind's record and free text do not count
    expect(rules(on2("t-hist"), k, guest({ tiles: ["hist", "beach"] }))).toEqual(["tileServed"]);
    expect(validate(on2("t-hist"), k, guest({ tiles: ["hist", "beach"] })).map((v) => v.at)).toEqual(["beach"]);
    expect(rules(on2("t-hist", { unresolved: [tile("beach", "noStop")] }), k, guest({ tiles: ["hist", "beach"] }))).toEqual([]);
    expect(rules(on2("t-hist", { unresolved: [{ kind: "firstTile", ref: "beach", reason: "noTripFits" }] }), k, guest({ tiles: ["hist", "beach"] }))).toEqual(["tileServed"]);
    expect(rules(on2("t-hist", { provisional: ["tile beach: no beach on this route"] }), k, guest({ tiles: ["hist", "beach"] }))).toEqual(["tileServed"]);
    // a tile with no stop kind (adv) cannot be "noStop"; no tiles (old callers, surprise) ask nothing
    expect(rules(trip({ unresolved: [tile("adv", "noStop")] }), k, guest({ tiles: ["adv"] }))).toEqual(["tileServed"]);
    expect(rules(trip(), k, guest({ tiles: [] }))).toEqual([]);
    expect(rules(trip(), k, guest())).toEqual([]);
  });

  it("chipKept: each chip's thing is in the trip, or the trip gives a typed chip reason (chips are the Profile's chip-x tags)", () => {
    const k = know();
    k.things["t-surf"] = thing("t-surf", { chip: "surf" });
    expect(rules(trip(), k, guest({ chips: ["chip-surf"] }))).toEqual(["chipKept"]);
    expect(validate(trip(), k, guest({ chips: ["chip-surf"] })).map((v) => v.at)).toEqual(["chip-surf"]);
    const with_ = withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-surf"]) : d)));
    expect(rules(with_, k, guest({ chips: ["chip-surf"] }))).toEqual([]);
    expect(rules(trip({ unresolved: [{ kind: "chip", ref: "chip-surf", reason: "noPlaceOnRoute" }] }), k, guest({ chips: ["chip-surf"] }))).toEqual([]);
    expect(rules(trip({ provisional: ["chip-surf: no surf on this route in January"] }), k, guest({ chips: ["chip-surf"] }))).toEqual(["chipKept"]);
    expect(rules(trip({ unresolved: [{ kind: "chip", ref: "chip-surf", reason: "closed" }] }), k, guest({ chips: ["chip-surf"] }))).toEqual(["chipKept"]);
    expect(rules(trip(), k, guest({ chips: [] }))).toEqual([]);
  });

  it("chipKept: guestOf(toProfile(...chips: ['train'])) with the train planned passes", () => {
    const k = know();
    k.things.train.chip = "train";
    const g = guestOf(toProfile({ who: "couple", ages: [35, 33], tiles: ["tea"], nights: 7, month: 0, start: null, chips: ["train"] }));
    expect(g.chips).toEqual(["chip-train"]);
    const with_ = withDays(trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d)));
    expect(validate(with_, k, g).filter((v) => v.rule === "chipKept")).toEqual([]);
    expect(validate(trip(), k, g).filter((v) => v.rule === "chipKept").map((v) => v.at)).toEqual(["chip-train"]);
  });

  it("airportDays: the arrival day and the departure day have at most 180 minutes of road; an early flight needs the last night at the airport", () => {
    const k = know();
    const set = (a: string, m: number) => { k.legs.find((x) => (x.a === "airport" && x.b === a) || (x.a === a && x.b === "airport"))!.minutes = m; };
    set("kandy", 180); set("ella", 180);
    expect(rules(trip(), k, guest())).toEqual([]); // 180 passes
    set("kandy", 190);
    expect(rules(trip(), k, guest())).toEqual(["airportDays"]); // arrival day 190 fails (under the 360 limit)
    set("kandy", 150); set("ella", 190);
    expect(validate(trip(), k, guest()).filter((v) => v.rule === "airportDays").map((v) => v.at)).toEqual(["day 8"]);
    set("ella", 150);
    expect(rules(trip(), k, guest({ earlyFlight: true }))).toEqual(["airportDays"]); // last night is not at the airport
    const nearAirport = trip({ stays: [{ stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 3, transport: "driver", hotel: null }, { stop: "airport", nights: 1, transport: "driver", hotel: null }],
      days: [...trip().days.slice(0, 6), day(7, "airport", "ella", []), day(8, "airport", null, [])] });
    expect(rules(nearAirport, k, guest({ earlyFlight: true }))).toEqual([]);
    expect(rules(nearAirport, k, guest({ earlyFlight: false }))).toEqual([]);
    // Arrival and departure days only (controller ruling 2026-12-18): a night at the airport, then a 210-minute day 2 to Kandy passes,
    // and so does a 210-minute drive into a last night at the airport; day 1 and the last day have no road.
    set("kandy", 210); set("ella", 210);
    const airportNights = trip({
      stays: [{ stop: "airport", nights: 1, transport: "driver", hotel: null }, { stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 2, transport: "driver", hotel: null }, { stop: "airport", nights: 1, transport: "driver", hotel: null }],
      days: [day(1, "airport", "airport", []), day(2, "kandy", "airport"), day(3, "kandy", null), day(4, "kandy", null), day(5, "ella", "kandy"), day(6, "ella", null), day(7, "airport", "ella", []), day(8, "airport", null, [])],
    });
    expect(validate(airportNights, k, guest({ earlyFlight: true })).filter((v) => v.rule === "airportDays")).toEqual([]);
    // without the airport nights the same 210-minute roads fail on day 1 and on the last day
    expect(validate(trip(), k, guest()).filter((v) => v.rule === "airportDays").map((v) => v.at)).toEqual(["day 1", "day 8"]);
  });

  it("plannableOnly: every included or extra item is plannable (live, checked, paid or discovery)", () => {
    const k = know();
    k.things["t-draft"] = thing("t-draft", { facts: "draft" }); k.things["t-edit"] = thing("t-edit", { offer: "editorial" }); k.things["t-off"] = thing("t-off", { live: false });
    const on = (id: string, kind: DayItem["kind"] = "included") => withDays(trip().days.map((d) => (d.n === 2 ? { ...d, items: [{ ...item(id), kind }] } : d)));
    expect(rules(on("t-short"), k, guest())).toEqual([]);
    expect(rules(on("t-draft"), k, guest())).toEqual(["plannableOnly"]);
    expect(rules(on("t-edit", "extra"), k, guest())).toEqual(["plannableOnly"]);
    expect(rules(on("t-off"), k, guest())).toEqual(["plannableOnly"]);
    expect(rules(on("free", "free"), k, guest())).toEqual([]); // free time is not a thing
    // WP1-10: a thing marked as free time is still a thing (the other rules skip free time, so freeDayFree refuses it)
    expect(rules(on("t-draft", "free"), k, guest())).toEqual(["freeDayFree"]);
    expect(rules(on("not-a-thing"), k, guest()).includes("plannableOnly")).toBe(true); // unknown is never plannable
  });

  it("variantOnce: a thing and its parent are never both in one trip", () => {
    const k = know();
    k.things["t-var"] = thing("t-var", { parent: "t-short" });
    const both = withDays(trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-short"]) : d.n === 3 ? day(3, "kandy", null, ["t-var"]) : d)));
    expect(rules(both, k, guest())).toEqual(["variantOnce"]);
    const only = withDays(trip().days.map((d) => day(d.n, d.stop, d.from, d.n === 3 ? ["t-var"] : [])));
    expect(rules(only, k, guest())).toEqual([]); // the parent is not in the trip
  });

  it("timeline: two fixed-time evening things on one day, or a fixed evening thing written at sunrise, fail; one fixed thing passes", () => {
    const k = know();
    k.things["t-eve"] = thing("t-eve", { timeText: "2 h", slot: "evening", slotFixed: true });
    k.things["t-eve2"] = thing("t-eve2", { timeText: "2 h", slot: "evening", slotFixed: true });
    const on = (items: DayItem[]) => withDays(trip().days.map((d) => (d.n === 2 ? { ...day(2, "kandy", null, []), items } : d)));
    const it = (id: string, slot: string): DayItem => ({ thing: id, slot, minutes: 120, kind: "included" });
    expect(rules(on([it("t-eve", "evening")]), k, guest())).toEqual([]);
    expect(validate(on([it("t-eve", "evening"), it("t-eve2", "evening")]), k, guest()).filter((v) => v.rule === "timeline").map((v) => v.at)).toEqual(["day 2"]);
    expect(rules(on([it("t-eve", "sunrise")]), k, guest())).toEqual(["timeline"]);
    // a fixed thing with another slot (slot_alt, a safari's afternoon drive) may be written in either
    k.things["t-eve"].slotAlt = "afternoon";
    expect(rules(on([it("t-eve", "afternoon")]), k, guest())).toEqual([]);
  });

  it("timeline: a thing planned twice on one day, or a slot holding more than its minutes, fails; a morning wish may move later", () => {
    const k = know();
    k.things["t-2h"] = thing("t-2h", { timeText: "2 h", slot: "morning" });
    k.things["t-2h-b"] = thing("t-2h-b", { timeText: "2 h", slot: "morning" });
    const on = (items: DayItem[]) => withDays(trip().days.map((d) => (d.n === 2 ? { ...day(2, "kandy", null, []), items } : d)));
    const it = (id: string, slot: string): DayItem => ({ thing: id, slot, minutes: 120, kind: "included" });
    expect(rules(on([it("t-2h", "morning"), it("t-2h", "afternoon")]), k, guest())).toEqual(["oneEachDay"]); // its own rule since WP1-07
    expect(rules(on([it("t-2h", "morning"), it("t-2h-b", "morning")]), k, guest())).toEqual(["timeline"]); // 240 > 180 minutes
    expect(rules(on([it("t-2h", "morning"), it("t-2h-b", "afternoon")]), k, guest())).toEqual([]);
    expect(rules(on([it("t-2h", "sunrise")]), k, guest())).toEqual(["timeline"]); // never earlier than its slot
  });

  it("timeline: a thing at the night's stop does not start before the guest arrives (8 am + the road); things on the road are not judged so", () => {
    const k = know();
    const l = k.legs.find((x) => (x.a === "ella" && x.b === "kandy") || (x.a === "kandy" && x.b === "ella"))!;
    l.minutes = 240; // arrive in Ella at 12
    k.things["t-ella-dawn"] = thing("t-ella-dawn", { timeText: "1 h", slot: "sunrise", stop: "ella" });
    k.things["t-ella-pm"] = thing("t-ella-pm", { timeText: "1 h", slot: "morning", stop: "ella" });
    k.things["t-road"] = thing("t-road", { timeText: "1 h", slot: "sunrise" });
    const on = (items: DayItem[]) => withDays(trip().days.map((d) => (d.n === 4 ? { ...day(4, "ella", "kandy", []), items } : d)));
    const it = (id: string, slot: string): DayItem => ({ thing: id, slot, minutes: 60, kind: "included" });
    expect(rules(on([it("t-ella-dawn", "sunrise")]), k, guest())).toEqual(["timeline"]);
    expect(rules(on([it("t-ella-pm", "morning")]), k, guest())).toEqual(["timeline"]); // 9 am, but the guest is free at 12
    expect(rules(on([it("t-ella-pm", "midday")]), k, guest())).toEqual([]);
    expect(rules(on([it("t-road", "sunrise")]), k, guest())).toEqual([]); // not at Ella: done on the way, part of the drive
  });

  // WP1-07 (audit A10, N5): the trip's shape, counted by the checker itself
  it("dayCount: N nights have N + 1 days", () => {
    expect(rules(trip(), know(), guest())).toEqual([]);
    const short = trip({ days: trip().days.slice(0, 7) });
    expect(validate(short, know(), guest()).filter((v) => v.rule === "dayCount").map((v) => v.at)).toEqual(["days"]);
  });

  it("dayNumbers: days are numbered 1 … N + 1 in order, no gap, no double", () => {
    const two3 = trip({ days: trip().days.map((d) => (d.n === 4 ? { ...d, n: 3 } : d)) });
    expect(validate(two3, know(), guest()).filter((v) => v.rule === "dayNumbers").map((v) => v.at)).toEqual(["day 3"]);
  });

  it("daysFollowStays: each night's day sleeps at its stay, in order; the last day ends at the airport; no stay of 0 nights", () => {
    const k = know();
    const swapped = trip({ stays: [trip().stays[1], trip().stays[0]], days: trip().days });
    expect(validate(swapped, k, guest()).filter((v) => v.rule === "daysFollowStays").map((v) => v.at)).toEqual(["day 1", "day 2", "day 3", "day 5", "day 6", "day 7"]); // day 4 sleeps in Ella either way
    const zero = trip({ stays: [...trip().stays, { stop: "galle", nights: 0, transport: "driver", hotel: null }] });
    expect(validate(zero, k, guest()).filter((v) => v.rule === "daysFollowStays").map((v) => v.at)).toEqual(["stay galle"]);
    const notHome = trip({ days: trip().days.map((d) => (d.n === 8 ? day(8, "ella", null, []) : d)) });
    expect(validate(notHome, k, guest()).filter((v) => v.rule === "daysFollowStays").map((v) => v.at)).toEqual(["day 8"]);
  });

  it("continuity: each day starts where the day before slept, day 1 at the airport", () => {
    const k = know();
    const jump = trip({ days: trip().days.map((d) => (d.n === 5 ? day(5, "ella", "kandy") : d)) });
    expect(validate(jump, k, guest()).filter((v) => v.rule === "continuity").map((v) => v.at)).toEqual(["day 5"]);
    const first = trip({ days: trip().days.map((d) => (d.n === 1 ? day(1, "kandy", "galle") : d)) });
    expect(validate(first, k, guest()).filter((v) => v.rule === "continuity").map((v) => v.at)).toEqual(["day 1"]);
  });

  it("oneEachDay: the same thing twice on one day fails (N5)", () => {
    const twice = trip({ days: trip().days.map((d) => (d.n === 2 ? day(2, "kandy", null, ["t-short", "t-hour", "t-short"]) : d)) });
    expect(validate(twice, know(), guest()).filter((v) => v.rule === "oneEachDay").map((v) => v.at)).toEqual(["day 2"]);
  });

  it("onceATrip: no thing is planned on two days of one trip; free time may repeat (WP1-10 gaps)", () => {
    const k = know();
    const free: DayItem = { thing: "free", slot: "any", minutes: 0, kind: "free" };
    expect(rules(trip({ days: trip().days.map((d) => (d.n === 3 || d.n === 6 ? { ...d, items: [free] } : d)) }), k, guest())).toEqual([]);
    const twice = trip({ days: trip().days.map((d) => (d.n === 5 ? day(5, "ella", null, ["t-short"]) : d)) });
    expect(validate(twice, k, guest()).map((v) => `${v.rule} ${v.at}`)).toEqual(["onceATrip t-short"]);
  });

  it("startMonth: a start date is a real date in the trip's month, the guest's date, and the trip is in the guest's month (WP1-10 gaps)", () => {
    const k = know();
    expect(rules(trip({ start: "2027-01-05" }), k, guest({ start: "2027-01-05" }))).toEqual([]);
    expect(rules(trip({ start: "2027-01-05" }), k, guest())).toEqual([]); // the guest's date not given: not compared
    const at = (it: Itinerary, g: Guest) => validate(it, k, g).filter((v) => v.rule === "startMonth").map((v) => v.at);
    expect(at(trip({ start: "2027-03-05" }), guest())).toEqual(["month"]); // March date, January trip
    expect(at(trip({ start: "2027-02-30", month: 1 }), guest({ month: 1 }))).toEqual(["start"]); // no such date
    expect(at(trip({ start: "2027-01-06" }), guest({ start: "2027-01-05" }))).toEqual(["start date"]);
    expect(at(trip({ month: 1 }), guest())).toEqual(["month"]); // a February trip for a January guest
    expect(at(trip({ month: null }), guest({ month: null }))).toEqual([]);
  });

  it("landingAfternoon: on the landing day the first thing starts from 12 noon (Dulan 2026-12-29, \"Nothing before afternoon\", then \"From 12 noon\")", () => {
    const k = know();
    const at = (slot: string) => validate(trip({ days: trip().days.map((d) => (d.n === 1 ? { ...d, items: [{ ...item("t-hour"), slot }] } : d)) }), k, guest())
      .filter((v) => v.rule === "landingAfternoon").map((v) => v.at);
    for (const s of ["midday", "afternoon", "evening"]) expect(at(s), s).toEqual([]);
    for (const s of ["sunrise", "morning"]) expect(at(s), s).toEqual(["day 1 t-hour"]);
    // any other day may start at sunrise
    expect(validate(trip({ days: trip().days.map((d) => (d.n === 3 ? { ...d, items: [{ ...item("t-hour"), slot: "sunrise" }] } : d)) }), k, guest())
      .filter((v) => v.rule === "landingAfternoon")).toEqual([]);
  });

  it("freeDayFree: a protected free day holds no thing", () => {
    const free: DayItem = { thing: "free", slot: "any", minutes: 0, kind: "free" };
    const ok = trip({ days: trip().days.map((d) => (d.n === 3 ? { ...d, items: [free] } : d)) });
    expect(rules(ok, know(), guest())).toEqual([]);
    const bad = trip({ days: trip().days.map((d) => (d.n === 3 ? { ...d, items: [free, item("t-hour")] } : d)) });
    expect(rules(bad, know(), guest())).toEqual(["freeDayFree"]);
  });

  it("departureDayEmpty: nothing is planned on the last day", () => {
    const bad = trip({ days: trip().days.map((d) => (d.n === 8 ? day(8, "airport", "ella", ["t-short"]) : d)) });
    expect(validate(bad, know(), guest()).filter((v) => v.rule === "departureDayEmpty").map((v) => v.at)).toEqual(["day 8"]);
  });

  it("knownHotel: a stay's hotel is none, or a hotel we know at that stop", () => {
    const k = know();
    const named = trip({ stays: [{ ...trip().stays[0], hotel: "h-kandy" }, trip().stays[1]] });
    expect(rules(named, k, guest())).toEqual(["knownHotel"]); // no hotels loaded yet
    k.hotels = { "h-kandy": { stop: "kandy" }, "h-ella": { stop: "ella" } };
    expect(rules(named, k, guest())).toEqual([]);
    const wrong = trip({ stays: [{ ...trip().stays[0], hotel: "h-ella" }, trip().stays[1]] });
    expect(validate(wrong, k, guest()).map((v) => `${v.rule} ${v.at}`)).toEqual(["knownHotel h-ella"]);
  });

  it("monthRange: the month is not set or 0–11", () => {
    expect(rules(trip({ month: null }), know(), guest({ month: null }))).toEqual([]);
    expect(rules(trip({ month: 11 }), know(), guest({ month: 11 }))).toEqual([]);
    for (const m of [12, 13, -1, 1.5]) expect(validate(trip({ month: m }), know(), guest()).filter((v) => v.rule === "monthRange").map((v) => v.at)).toEqual(["month"]);
  });

  it("roadKnown: a move on a road leg we do not know fails, also the drive to the station on the train day", () => {
    const k = know();
    k.legs = k.legs.filter((l) => !([l.a, l.b].includes("kandy") && [l.a, l.b].includes("nuwara")));
    const train = trip({ days: trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d)) });
    expect(validate(train, k, guest()).filter((v) => v.rule === "roadKnown").map((v) => v.at)).toEqual(["day 4"]);
    expect(validate(trip(), k, guest()).filter((v) => v.rule === "roadKnown")).toEqual([]); // no train: Kandy -> Ella is known
  });

  it("driveMinTrue: each day's drive minutes are the checker's own road minutes; on the train day into Ella only the drive to the station (WP1-08)", () => {
    const k = know();
    expect(check(withRoads(trip(), k), k, guest())).toEqual([]);
    const zero = { ...withRoads(trip(), k) };
    zero.days = zero.days.map((d) => (d.n === 4 ? { ...d, driveMin: 0 } : d));
    expect(check(zero, k, guest()).map((v) => `${v.rule} ${v.at}`)).toEqual(["driveMinTrue day 4"]);
    const whole = (k.legs.find((l) => [l.a, l.b].includes("kandy") && [l.a, l.b].includes("ella")))!.minutes;
    const station = (k.legs.find((l) => [l.a, l.b].includes("kandy") && [l.a, l.b].includes("nuwara")))!.minutes;
    const trainDay = (driveMin: number) => ({ ...withRoads(trip(), k), days: withRoads(trip(), k).days.map((d) => (d.n === 4 ? { ...day(4, "ella", "kandy", ["train"]), driveMin, trainMin: 180 } : d)) });
    expect(check(trainDay(station), k, guest()).filter((v) => v.rule === "driveMinTrue")).toEqual([]);
    // the whole road to Ella is no longer accepted on the train day (the exception TRAIN_DAY_WHOLE_ROAD is gone, audit A08)
    for (const m of [whole, whole + 10, 0]) expect(check(trainDay(m), k, guest()).filter((v) => v.rule === "driveMinTrue").map((v) => v.at)).toEqual(["day 4"]);
  });

  it("trainMinTrue: the train minutes are the train's own minutes on the train day into Ella and none on any other day", () => {
    const k = know(); // the test train: "3 h" = 180 minutes
    const at = (it: Itinerary) => check(it, k, guest()).filter((v) => v.rule === "trainMinTrue").map((v) => v.at);
    const train = withRoads(trip({ days: trip().days.map((d) => (d.n === 4 ? day(4, "ella", "kandy", ["train"]) : d)) }), k);
    expect(train.days[3].trainMin).toBe(180);
    expect(at(train)).toEqual([]);
    const set = (n: number, trainMin: number | undefined) => ({ ...train, days: train.days.map((d) => (d.n === n ? { ...d, trainMin } : d)) });
    expect(at(set(4, undefined))).toEqual(["day 4"]); // the train day without its train time
    expect(at(set(4, 210))).toEqual(["day 4"]); // not the train's own minutes
    expect(at(set(5, 180))).toEqual(["day 5"]); // train time on a day with no train
    expect(at(set(5, 0))).toEqual([]); // 0 is no train time
  });

  it("registry: every HARD id has a test here, named at the start of its title; kinds are hard or conditional", () => {
    const named = new Set([...readFileSync(new URL(import.meta.url).pathname, "utf8").matchAll(/^\s*it\("([^"]+?):\s/gm)].flatMap((m) => m[1].split(/,\s*/)));
    expect(HARD.map((r) => r.id).filter((id) => !named.has(id))).toEqual([]);
    expect(HARD.map((r) => r.id).sort()).toEqual(["ageLimit", "airportDays", "askedNights", "beachStay", "chipKept", "continuity", "dayCount", "dayLimit", "dayNumbers", "daysFollowStays", "departureDayEmpty", "driveMinTrue", "excludedStops", "firstTileStop", "freeDayFree", "includedStops", "kidsOnly", "knownHotel", "knownStops", "landingAfternoon", "legAllowed", "monthRange", "mustDoKept", "nightsAddUp", "noHardClimbs", "onceATrip", "oneEachDay", "openInMonth", "plannableOnly", "roadKnown", "startMonth", "stopNights", "tileServed", "timeline", "trainMinTrue", "variantOnce"]);
    expect(HARD.find((r) => r.id === "stopNights")!.kind).toBe("conditional");
    expect(HARD.filter((r) => r.kind === "conditional").map((r) => r.id).sort()).toEqual(["chipKept", "firstTileStop", "stopNights", "tileServed"]);
    for (const r of HARD) expect(r.decided).toMatch(/^(S\d\d-\d\d|decisions\.md 20\d\d-\d\d-\d\d)/);
    for (const r of HARD) expect(r.ref, r.id).toMatch(/^(—|[HCS]\d\d(, [HCS]\d\d)*)$/);
  });
});
