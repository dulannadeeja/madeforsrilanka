// Regression WP1-07 (R12.04, Q12.2, audits A10 and N5; reproduced in research/kotiya-2/wp0/evidence/audit-A10.test.ts): the checker
// read no day count, day numbers, day/stay order, continuity, duplicates, free or departure days, hotel ids, month range or drive
// minutes, and it counted an unknown road as 0. It also counted days with the builder's own helpers (day-load.ts, loadData, roadOf),
// so a bug there passed both. Each corrupted copy of a real, checked trip (history, a couple, 7 nights, January) must now fail with
// its own rule id; the checker counts on its own (validate/count.ts) and agrees with the builder's count on real data.
import { readFileSync, readdirSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { thingLoad } from "@/lib/trips/day-load";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { loadData, roadOf } from "../schedule/load";
import type { Itinerary } from "../types";
import { roadMinutes, thingCost } from "../validate/count";
import { validate } from "../validate/validate";

let k: Knowledge, good: Itinerary;
const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null };
const g = () => guestOf({ ...toProfile(a), nights: 7 });
beforeAll(async () => {
  k = await loadKnowledge(await getDb());
  good = planTrips(a, k).options[0].itinerary;
}, 120_000);

/** Corrupt a copy of the good trip with `f`; the checker must give `rule`. */
const caught = (rule: string, name: string, f: (it: Itinerary) => void, kk?: () => Knowledge) =>
  it(`${rule}: ${name}`, () => {
    const it0 = structuredClone(good);
    f(it0);
    expect(validate(it0, kk ? kk() : k, g()).map((v) => v.rule)).toContain(rule);
  });

describe("WP1-07 the checker rejects a broken trip with the right rule (A10)", () => {
  it("the trip itself passes: airport, Sigiriya 3, Nuwara Eliya 2, airport, 8 days", () => {
    expect(good.stays.map((s) => `${s.stop} ${s.nights}`)).toEqual(["airport 1", "sigiriya 3", "nuwara 2", "airport 1"]);
    expect(good.days).toHaveLength(8);
    expect(validate(good, k, g())).toEqual([]);
  });
  caught("dayCount", "a day is missing (7 nights, 7 days)", (it) => { it.days.splice(3, 1); });
  caught("dayCount", "an extra day (7 nights, 9 days)", (it) => { it.days.splice(4, 0, { ...it.days[3], n: 99 }); });
  caught("dayNumbers", "day numbers repeat (two day 3)", (it) => { it.days[3].n = 3; });
  caught("continuity", "teleport: a full Sigiriya day starts in Kandy", (it) => {
    it.days.find((x) => x.n > 2 && x.from === x.stop && x.stop === "sigiriya")!.from = "kandy";
  });
  caught("daysFollowStays", "the days go to Sigiriya first, the stays say Nuwara Eliya first", (it) => {
    it.stays = [it.stays[0], it.stays[2], it.stays[1], it.stays[3]];
  });
  caught("oneEachDay", "the same thing twice on one day (Seetha Amman temple, N5)", (it) => {
    it.days.find((x) => x.items.some((i) => i.thing === "seetha-amman"))!.items.push({ thing: "seetha-amman", slot: "afternoon", minutes: 60, kind: "included" });
  });
  caught("freeDayFree", "things planned on a protected free day", (it) => {
    const d = it.days.find((x) => x.stop === "sigiriya" && x.from === "sigiriya")!;
    d.items = [{ thing: "free", slot: "any", minutes: 0, kind: "free" }, ...d.items];
  });
  caught("departureDayEmpty", "a Colombo tuk-tuk tour on the departure day", (it) => {
    it.days[it.days.length - 1].items = [{ thing: "colombo-tuk-tuk-tour", slot: "morning", minutes: 90, kind: "included" }];
  });
  caught("roadKnown", "the train day Kandy -> Ella when the Kandy - Nuwara Eliya leg is unknown (was counted as 0)", (it) => {
    it.stays = [{ stop: "airport", nights: 1, transport: "driver", hotel: null }, { stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 2, transport: "driver", hotel: null }, { stop: "airport", nights: 1, transport: "driver", hotel: null }];
    it.days = [
      { n: 1, stop: "airport", from: "airport", driveMin: 0, items: [] },
      { n: 2, stop: "kandy", from: "airport", driveMin: 0, items: [] },
      { n: 3, stop: "kandy", from: "kandy", driveMin: 0, items: [] },
      { n: 4, stop: "kandy", from: "kandy", driveMin: 0, items: [] },
      { n: 5, stop: "ella", from: "kandy", driveMin: 0, items: [{ thing: "train", slot: "morning", minutes: 210, kind: "included" }] },
      { n: 6, stop: "ella", from: "ella", driveMin: 0, items: [] },
      { n: 7, stop: "airport", from: "ella", driveMin: 0, items: [] },
      { n: 8, stop: "airport", from: "airport", driveMin: 0, items: [] },
    ];
  }, () => { const kk = structuredClone(k); kk.legs = kk.legs.filter((l) => !([l.a, l.b].includes("kandy") && [l.a, l.b].includes("nuwara"))); return kk; });
  caught("knownHotel", "a stay names a hotel we do not know", (it) => { it.stays[1].hotel = "no-such-hotel"; });
  caught("monthRange", "the month is 13", (it) => { it.month = 13; });
  caught("driveMinTrue", "drive minutes written as 0 on every day (a 340-minute move day)", (it) => { for (const d of it.days) d.driveMin = 0; });
});

describe("WP1-07 the checker counts on its own", () => {
  it("validate/ imports none of the builder's counting (day-load.ts, trips/days.ts, schedule/, legOf)", () => {
    const dir = new URL("../validate/", import.meta.url);
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts"))) {
      const src = readFileSync(new URL(f, dir), "utf8");
      const imports = [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      expect(imports.filter((x) => /day-load|trips\/days|schedule\/|knowledge\/load/.test(x)), f).toEqual([]);
    }
  });

  it("the checker's count of each thing agrees with the builder's at every stop, on a stay day and on a move day", () => {
    const data = loadData(k);
    const stops = Object.keys(k.stops).sort();
    const diff: string[] = [];
    for (const id of Object.keys(k.things).sort()) for (const at of stops) {
      for (const from of [undefined, ...stops.filter((s) => s !== at)]) {
        const mine = thingCost(id, at, k, from), theirs = thingLoad(id, at, data, from);
        if (mine.total !== theirs.total || mine.drive !== theirs.drive) diff.push(`${id} at ${at} from ${from}: ${JSON.stringify(mine)} vs ${JSON.stringify(theirs)}`);
      }
    }
    expect(diff.slice(0, 10)).toEqual([]);
  }, 120_000);

  it("the checker's road of each planned day agrees with the builder's (WP0 grid)", () => {
    const diff: string[] = [];
    for (const tiles of [["hist"], ["tea", "adv"], ["wild", "beach"], ["coastal"]]) for (const nights of [5, 10, 14]) for (const month of [0, 7]) {
      for (const o of planTrips({ ...a, tiles, nights, month }, k).options) for (const d of o.itinerary.days) {
        if (roadMinutes(d, k) !== roadOf(d, k)) diff.push(`${tiles}/${nights}/${month} day ${d.n} ${d.from}->${d.stop}`);
      }
    }
    expect(diff).toEqual([]);
  }, 300_000);
});
