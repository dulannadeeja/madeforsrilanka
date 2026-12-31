// Regression WP1-15 (defect N3; reproduced in research/kotiya-2/wp0/evidence/new-fullday-label.test.ts): a thing whose label is 6 h
// or more counted as a full day "road included" with 0 driving, in the scheduler (Kotiya 1's day-load.ts thingLoad) and in the
// checker (count.ts). So must-do Delft/Nainativu ("9 h", 540 minutes from Anuradhapura) was planned on one day as 540 minutes with
// no driving, and the trip was "exact". Now every thing counts its road there and back (on a moving day its detour); the day then
// keeps the day limits and the guest's pace, or the thing is left out with a typed reason. Only the Ella train and Yala keep their
// own counts.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { thingLoad as pageThingLoad } from "@/lib/trips/day-load";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { loadData, thingLoad } from "../schedule/load";
import { DAY_MAX, DRIVE_MAX, dayCost, ownMinutes, thingCost } from "../validate/count";
import { validate } from "../validate/validate";
import type { ItineraryDay } from "../types";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const base = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
/** The things with a label of 6 hours or more (not the Ella train, not Yala: they keep their own counts). */
const longOnes = () => Object.values(k.things).filter((t) => ownMinutes(t) >= 360 && t.id !== "train" && t.id !== "yala").map((t) => t.id).sort();

describe("WP1-15 a long label counts its road (N3)", () => {
  it("the data still has the long things this test is about", () => {
    expect(longOnes()).toEqual(expect.arrayContaining(["adams-peak", "delft-nainativu-islands", "jaffna-city-temples", "knuckles-trek", "mannar-baobab-adams-bridge", "ratnapura-gem-mining"]));
    const d = k.things["delft-nainativu-islands"];
    expect([d.timeText, d.driveStop, d.driveMinutes]).toEqual(["9 h", "anuradhapura", 540]);
  });

  it("builder and checker: Delft from Anuradhapura is 540 + 2 x 540 minutes, all of the road driving (was 540, 0 driving)", () => {
    expect(pageThingLoad("delft-nainativu-islands", "anuradhapura", loadData(k))).toEqual({ total: 540, drive: 0 }); // Kotiya 1, unchanged
    expect(thingLoad("delft-nainativu-islands", "anuradhapura", loadData(k))).toEqual({ total: 1620, drive: 1080 });
    expect(thingCost("delft-nainativu-islands", "anuradhapura", k)).toEqual({ total: 1620, drive: 1080 });
    expect(thingCost("adams-peak", "nuwara", k)).toEqual({ total: 800, drive: 380 });
  });

  it("review: the 4 day trips whose label is the whole day from the pickup town add no road (interim until Dulan gives their times)", () => {
    const data = loadData(k);
    const flagged = Object.values(k.things).filter((t) => t.roadIncluded).map((t) => t.id).sort();
    expect(flagged).toEqual(["falls", "knuckles-trek", "mannar-baobab-adams-bridge", "ratnapura-gem-mining"]);
    // label as the whole day, no driving, in the builder and in the checker (each reads the data flag itself)
    expect(thingLoad("ratnapura-gem-mining", "sinharaja", data)).toEqual({ total: 360, drive: 0 });
    expect(thingCost("ratnapura-gem-mining", "sinharaja", k)).toEqual({ total: 360, drive: 0 });
    expect(thingCost("knuckles-trek", "kandy", k)).toEqual({ total: 480, drive: 0 });
    // the same thing without the flag counts its road (the checker reads the flag, not the scheduler)
    const kk = structuredClone(k);
    kk.things["ratnapura-gem-mining"].roadIncluded = false;
    expect(thingCost("ratnapura-gem-mining", "sinharaja", kk)).toEqual({ total: 560, drive: 200 });
    expect(thingLoad("ratnapura-gem-mining", "sinharaja", loadData(kk))).toEqual({ total: 560, drive: 200 });
    // and a thing that is time at the place keeps its road
    expect(k.things["adams-peak"].roadIncluded).toBe(false);
  });

  it("the Ella train and Yala keep their own counts", () => {
    const data = loadData(k);
    expect(thingLoad("train", "ella", data, "nuwara")).toEqual(thingCost("train", "ella", k, "nuwara"));
    expect(thingCost("train", "ella", k, "nuwara").drive).toBe(0);
    expect(thingLoad("yala", "yala", data)).toEqual({ total: 300, drive: 60 });
    expect(thingCost("yala", "yala", k)).toEqual({ total: 300, drive: 60 });
    expect(thingCost("yala", "tangalle", k)).toEqual({ total: 720, drive: 0 });
  });

  it("each long thing: builder and checker count the same at every stop, on a stay day and on a move day", () => {
    const data = loadData(k), stops = Object.keys(k.stops).sort(), diff: string[] = [];
    for (const id of longOnes()) for (const at of stops) for (const from of [undefined, ...stops.filter((s) => s !== at)]) {
      const a = thingLoad(id, at, data, from), b = thingCost(id, at, k, from);
      if (a.total !== b.total || a.drive !== b.drive) diff.push(`${id} at ${at} from ${from}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`);
      if (b.total < ownMinutes(k.things[id])) diff.push(`${id} at ${at}: less than its own time`);
    }
    expect(diff.slice(0, 10)).toEqual([]);
  });

  it("must-do Delft (7 nights, history, January): no option plans it on one day; each says it does not fit, and the trip is not exact", () => {
    const r = planTrips(base({ mustDo: ["delft-nainativu-islands"] }), k);
    expect(r.options.length).toBeGreaterThan(0);
    for (const o of r.options) {
      expect(o.itinerary.days.flatMap((d) => d.items.map((i) => i.thing))).not.toContain("delft-nainativu-islands");
      expect(o.itinerary.unresolved).toContainEqual({ kind: "mustDo", ref: "delft-nainativu-islands", reason: "noFit" });
    }
    expect(r.status).not.toBe("exact");
  }, 120_000);

  it("the checker refuses a day with Delft from Anuradhapura (it passed before)", () => {
    const day: ItineraryDay = { n: 3, stop: "anuradhapura", from: "anuradhapura", driveMin: 0, items: [{ thing: "delft-nainativu-islands", slot: "sunrise", minutes: 540, kind: "included" }] };
    const c = dayCost(day, k);
    expect(c).toEqual({ total: 1620, drive: 1080 });
    expect(c.total > DAY_MAX && c.drive > DRIVE_MAX).toBe(true);
  });

  it("must-dos with long labels: every planned day keeps 10 h / 6 h by the checker's count, and every option passes the checker", () => {
    const answers: Answers[] = [];
    for (const mustDo of [["adams-peak"], ["knuckles-trek"], ["ratnapura-gem-mining"], ["jaffna-city-temples"], ["mannar-baobab-adams-bridge"], ["ella-jeep"], ["falls"]]) {
      for (const [tiles, nights, who, ages] of [[["adv"], 10, "couple", [35, 33]], [["loc", "tea"], 8, "slow", [68, 66]], [["hist"], 12, "friends", [28, 29, 30]]] as [string[], number, Answers["who"], number[]][]) {
        answers.push(base({ mustDo, tiles, nights, who, ages }));
      }
    }
    const bad: string[] = [];
    let planned = 0;
    for (const a of answers) {
      const r = planTrips(a, k);
      for (const o of r.options) {
        const it = o.itinerary;
        for (const d of it.days) {
          if (!d.items.some((i) => longOnes().includes(i.thing))) continue;
          planned++;
          const c = dayCost(d, k);
          if (c.total > DAY_MAX || c.drive > DRIVE_MAX) bad.push(`${a.mustDo} ${o.role} day ${d.n}: ${JSON.stringify(c)}`);
        }
        const v = validate(it, k, guestOf({ ...toProfile(a), nights: it.totalNights }));
        if (v.length) bad.push(`${a.mustDo} ${o.role}: ${v.map((x) => `${x.rule} ${x.at}`).join(", ")}`);
        // a must-do not planned is said, with a typed reason
        for (const m of a.mustDo ?? []) {
          const inTrip = it.days.some((d) => d.items.some((i) => i.thing === m)) || (it.substitutions ?? []).some((s) => s.ref === m);
          if (!inTrip && !it.unresolved.some((u) => u.kind === "mustDo" && u.ref === m)) bad.push(`${m} ${o.role}: left out with no reason`);
        }
      }
    }
    console.log(`WP1-15: ${answers.length} answers, ${planned} planned days with a long thing`);
    expect(bad).toEqual([]);
  }, 300_000);

  it("Relaxed pace: a long thing the guest did not insist on stays within the pace (no day over the Relaxed limits for it)", () => {
    // slow travellers are Relaxed: 360 minutes a day, 60 of them free on a full day, 240 minutes of driving
    const bad: string[] = [];
    for (const [tiles, nights, month] of [[["adv"], 10, 0], [["loc"], 8, 7], [["hist", "adv"], 12, 1], [["adv", "tea"], 9, 3]] as [string[], number, number][]) {
      const a: Answers = { who: "slow", ages: [68, 66], tiles, nights, month, start: null };
      const p = toProfile(a);
      expect(p.pace).toBe("relaxed");
      for (const o of planTrips(a, k).options) for (const d of o.itinerary.days) {
        if (!d.items.some((i) => longOnes().includes(i.thing))) continue;
        const c = dayCost(d, k);
        if (c.total > p.dayCap || c.drive > p.driveCap) bad.push(`${tiles} ${nights} ${o.role} day ${d.n}: ${JSON.stringify(c)}`);
      }
    }
    expect(bad).toEqual([]);
  }, 300_000);
});
