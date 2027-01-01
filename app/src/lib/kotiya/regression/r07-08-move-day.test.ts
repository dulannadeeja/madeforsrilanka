// R07.08 (spec S07-08: one shared daily schedule across transfers and adjacent stays). The register (WP1 gate, 2026-12-29) had it
// Implemented-untested: the scheduler lets a move day take a thing of the stop it leaves and one of the stop it reaches, but no test
// showed one day holding both within the day's limits. Couple, Tea hills, 7 nights, January, active pace: the day from the airport to
// Kandy holds the Negombo lagoon trip (the airport stop) and the Peradeniya gardens (Kandy), and the trip passes the checker.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { listedAt } from "../schedule/days";
import { validate } from "../validate/validate";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

describe("R07.08: one schedule across a move day", () => {
  it("a move day holds a thing of the stop it leaves and one of the stop it reaches, within the day's limits", () => {
    const a = { who: "couple", ages: [35, 33], tiles: ["tea"], nights: 7, month: 0, start: null, pace: "active" } as Answers;
    const it0 = planTrips(a, k).options[0].itinerary;
    const only = (x: string, here: string, not: string) => !!k.things[x] && listedAt(k.things[x], here) && !listedAt(k.things[x], not);
    const both = it0.days.filter((d) => d.from && d.from !== d.stop && d.n > 1 && d.n < it0.days.length).filter((d) => {
      const th = d.items.filter((i) => i.kind !== "free").map((i) => i.thing);
      return th.some((x) => only(x, d.from!, d.stop)) && th.some((x) => only(x, d.stop, d.from!));
    });
    expect(both.length).toBeGreaterThan(0);
    // the checker counts that day's load (dayLimit, timeline) on its own
    expect(validate(it0, k, guestOf({ ...toProfile({ ...a, nights: null }), nights: it0.totalNights }))).toEqual([]);
  }, 120_000);
});
