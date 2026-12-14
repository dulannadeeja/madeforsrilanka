import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { chooseTrip, fitsFor, kotiyaNights, nightsDelta, nightsNote, thingsFor, tripsFor, type Answers } from "@/lib/planner";
import { beachRoom, BEACH, MAX_BEACH_STAY } from "@/lib/trips/days";

// The last Kotiya review before the freeze (Dulan, 2026-12-14, decisions.md).
describe("last Kotiya review (2026-12-14)", () => {
  it("when no trip fits the nights, a family gets the closest trip for families, never Winter Sun (builder, to confirm)", async () => {
    const P = await getPlannerData();
    for (const mon of [0, 2, 6, 10]) for (const len of [3, 4, 29, 32, 35]) for (const ages of ["u5", "teen"]) {
      const a = { who: "family", ages, kids: 1, pace: [], mon, len, feel: ["wild"], level: "Boutique" } as unknown as Answers;
      const t = chooseTrip(a, P.trips, P.match, P.things), mt = P.match.trips.find((x) => x.slug === t.slug)!;
      expect(mt.whoFor, `${mon} ${len} ${ages}: ${t.slug}`).toContain("families");
    }
  }, 300_000);

  it("Ayurveda first, fewer nights than any Ayurveda trip: the shortest one, with the line that says its length", async () => {
    const P = await getPlannerData();
    for (const mon of [1, 6]) for (const len of [3, 4, 5]) {
      const a = { who: "couple", pace: [], mon, len, feel: ["ayur"], level: "Boutique" } as unknown as Answers, t = chooseTrip(a, P.trips, P.match, P.things);
      expect(t.slug, `${mon} ${len}`).toBe("slow-coast-healing");
      expect(nightsNote(t.nights + nightsDelta(a, t), len, undefined, t.slug)).toBe("fixed"); // Plan.fixedMin: "{trip} needs at least {n} nights."
    }
    // Ayurveda as a second tile does not change the first tile's trip
    expect(chooseTrip({ who: "couple", pace: [], mon: 6, len: 4, feel: ["tea", "ayur"] } as Answers, P.trips, P.match, P.things).slug).not.toBe("slow-coast-healing");
  }, 120_000);

  it("a slow traveller who answers the pace question gets what they answered (builder, to confirm)", async () => {
    const P = await getPlannerData(), t = P.trips["deep-dive"], hard = (ids: string[]) => ids.filter((id) => P.things[id]?.effort === "Hard");
    const base = { who: "slow", ssize: 2, mon: 1, len: 10, feel: ["hist"], level: "Boutique" } as unknown as Answers;
    expect(hard(thingsFor(base, t, P.things).list.map((x) => x.id))).toEqual([]); // before the pace question: easy things only
    expect(hard(thingsFor({ ...base, pace: ["noclimb"] }, t, P.things).list.map((x) => x.id))).toEqual([]);
    const free = thingsFor({ ...base, pace: [] }, t, P.things).list.map((x) => x.id);
    expect(free.length).toBeGreaterThan(thingsFor(base, t, P.things).list.length); // answered "none": more to choose from
  }, 120_000);

  it("the first tile's own trip follows the at-most-double and fewer-hotel-changes rules like any trip", async () => {
    const P = await getPlannerData();
    // Tea first, May–Nov: the Blue Train trip (4 nights) up to 8 nights only
    expect(chooseTrip({ who: "couple", pace: [], mon: 6, len: 9, feel: ["tea"] } as Answers, P.trips, P.match, P.things).slug).not.toBe("tea-hills-trains");
    // every first-tile pick is a trip fitsFor would also offer at those nights
    for (const f of ["wild", "tea"] as const) for (const mon of [0, 6, 11]) for (const len of [5, 7, 9, 12]) for (const pace of [[], ["fewer"]]) {
      const a = { who: "couple", pace, mon, len, feel: [f], level: "Boutique" } as unknown as Answers, t = chooseTrip(a, P.trips, P.match, P.things);
      if (["wildlife-whales", "wildlife-birds", "hills-sea-breeze", "tea-hills-trains"].includes(t.slug))
        expect(fitsFor(a, tripsFor(P.trips, mon), P.match).some((r) => r.slug === t.slug), `${f} ${mon} ${len} ${pace}`).toBe(true);
    }
  }, 300_000);

  it("Kotiya never puts more than 6 nights in one beach; a long trip still reaches the nights through the other stops", async () => {
    const P = await getPlannerData();
    for (const mon of [1, 6]) for (const len of [28, 32, 35]) for (const feel of [[], ["beach"], ["hist"]]) {
      const a = { who: "couple", pace: [], mon, len, feel, level: "Boutique" } as unknown as Answers, t = chooseTrip(a, P.trips, P.match, P.things);
      const k = kotiyaNights(a, t), own: Record<string, number> = { ...k.xn };
      for (const s of t.stays!) own[s.place] = (own[s.place] ?? 0) + s.nights;
      expect(k.nd, `${mon} ${len} ${feel}`).toBeLessThanOrEqual(beachRoom(own, t.east));
      for (const b of BEACH) if (k.xn[b]) expect(own[b], `${mon} ${len} ${feel}: ${b}`).toBeLessThanOrEqual(MAX_BEACH_STAY); // a beach stop Kotiya adds to
      expect(t.nights + nightsDelta(a, t), `${mon} ${len} ${feel}: ${t.slug}`).toBe(len);
    }
  }, 300_000);
});
