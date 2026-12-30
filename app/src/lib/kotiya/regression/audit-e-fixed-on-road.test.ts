// Regression audit E (independent mid-implementation audit, 2026-12-28): fixed-time things on the road were never checked against
// each other. The scheduler gave each the first allowed slot before arrival on its own (two fixed "morning" things on the road both
// got the morning), and the checker's timeline rule skipped things on the road. Latent today (such a day is over the day limit, and
// no leg stops exist yet), but a small data change would make it real.
// Fix: the scheduler gives fixed times on the road slots of their own (none shared, none overlapping, each starting before the
// guest arrives), and the checker counts them on its own.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import type { ItineraryDay } from "../types";
import { planTrips } from "../plan";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { assignSlots, type TimeItem } from "../schedule/timeline";
import { timelineOk } from "../validate/rules";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const road = (id: string, slot: string, alt: string | null = null, minutes = 90): TimeItem => ({ id, minutes, slot, alt, fixed: true, dest: false });

describe("audit E: fixed times on the road", () => {
  it("the scheduler never gives two fixed times on the road the same slot", () => {
    // two fixed mornings on the road, nothing else: they cannot both be at 9 am
    expect(assignSlots([road("a", "morning"), road("b", "morning")], 16)).toBeNull();
    // one of them may move to its other slot, still before arriving
    const got = assignSlots([road("a", "morning"), road("b", "morning", "midday")], 16);
    expect(got).toEqual({ a: "morning", b: "midday" });
    // a long morning thing (4 h) runs into midday: a fixed midday thing on the road cannot start then
    expect(assignSlots([road("a", "morning", null, 240), road("b", "midday")], 16)).toBeNull();
    // the other slot must start before the guest arrives
    expect(assignSlots([road("a", "morning"), road("b", "morning", "afternoon")], 14)).toBeNull();
  });

  const trainDay = (pinna: string): ItineraryDay => ({
    n: 3, stop: "ella", from: "nuwara",
    items: [{ thing: "train", slot: "morning", minutes: 0, kind: "included" }, { thing: "pinnawala", slot: pinna, minutes: 0, kind: "included" }],
  } as ItineraryDay);

  it("the checker refuses two fixed times on the road in one slot (the Ella train and Pinnawala, both at 9 am)", () => {
    expect(k.things.train.slotFixed && k.things.pinnawala.slotFixed).toBe(true);
    expect(timelineOk(trainDay("morning"), k)).toBe(false);
    // control: Pinnawala in its other slot (the afternoon, before arriving in Ella) is a real time line
    expect(timelineOk(trainDay("afternoon"), k)).toBe(true);
  });

  it("a corrupted plan (a second fixed morning thing on the train day) fails the timeline rule", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["tea"], nights: 7, month: 1, start: null };
    const o = planTrips(a, k).options.find((x) => x.itinerary.days.some((d) => d.items.some((i) => i.thing === "train")));
    expect(o, "a tea trip with the Ella train").toBeTruthy();
    const it0 = o!.itinerary;
    const g = guestOf({ ...toProfile(a), nights: it0.totalNights });
    expect(validate(it0, k, g).map((v) => v.rule)).not.toContain("timeline");
    const days = it0.days.map((d) => d.items.some((i) => i.thing === "train")
      // the day keeps only the train, so nothing else on the day can be what fails
      ? { ...d, items: [...d.items.filter((i) => i.thing === "train"), { thing: "pinnawala", slot: d.items.find((i) => i.thing === "train")!.slot, minutes: 0, kind: "included" as const }] }
      : d);
    const bad = validate({ ...it0, days }, k, g).filter((v) => v.rule === "timeline");
    expect(bad.length).toBeGreaterThan(0);
  });
});
