import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { applyPick, chooseTrip, cleanAnswers, kotiyaNights, planQuery, todayOf, type Answers, type PlannerTrip } from "@/lib/planner";
import { MAX_BEACH_STAY, stayNights, tripFacts } from "@/lib/trips/days";
import { derive, firstPlan, planFromQuery, planToQuery } from "@/lib/trips/plan";

// Faults proven in the third Kotiya review (2026-12-14: a local guide, a guest expert and a code expert, all AI reviewers).
describe("third Kotiya review (2026-12-14)", () => {
  it("on a train day the longest drive is the road to the station, not Kandy to Ella (5 h 30)", async () => {
    const P = await getPlannerData();
    let trains = 0;
    for (const slug of Object.keys(P.trips)) {
      const td = (await getTripDetail(slug)) as TripDetail;
      for (const r of td.routes) {
        if (!r.days.some((d) => d.included.includes("train"))) continue;
        trains++;
        const f = tripFacts(r.days, td.legs, td.coords);
        expect(f.longest && [f.longest.from, f.longest.to], `${slug} ${r.variant}`).not.toEqual(["kandy", "ella"]);
      }
    }
    expect(trains).toBeGreaterThan(5);
  }, 300_000);

  it("an extra beach night goes back into a beach stop with room, never after the trip with a long drive back (plans 6 and 41)", async () => {
    const P = await getPlannerData();
    const cases: Answers[] = [
      { who: "solo", mon: 6, len: 14, feel: ["beach"], sp: ["birds"], level: "Boutique", do: [] } as Answers,
      { who: "friends", size: 4, mon: 7, len: 21, feel: ["loc"], level: "Boutique", do: [] } as Answers,
    ];
    for (const a of cases) {
      const t = chooseTrip(a, P.trips, P.match, P.things), k = kotiyaNights(a, t, P.things);
      expect(t.slug).toBe("summer-island");
      expect(k.nd, JSON.stringify(k)).toBe(0); // nothing after Ella: Trincomalee holds it
      const td = (await getTripDetail(t.slug)) as TripDetail, d = derive(td, planFromQuery(td, planQuery(a, t, P.things).toString()));
      expect(d.beachParts).toEqual([]);
      expect(d.nights).toBe(a.len);
    }
  }, 120_000);

  it("a Couple on a honeymoon trip keeps Couple in the link, so Book charges what the page shows", async () => {
    for (const slug of ["honeymoon", "summer-honeymoon"]) {
      const td = (await getTripDetail(slug)) as TripDetail, p = { ...firstPlan(td), style: "Couple" as const };
      const back = planFromQuery(td, planToQuery(p).toString());
      expect(back.style, slug).toBe("Couple");
      expect(derive(td, back).price.total, slug).toBe(derive(td, p).price.total);
    }
  }, 120_000);

  it("extras that only a month's route or the Sep–Oct swapped trip offers are kept, not asked again", async () => {
    const P = await getPlannerData(), today = todayOf(P.trips);
    const all = (t: PlannerTrip): PlannerTrip[] => [t, ...(t.routes ?? []).map((r) => r.trip), ...(t.swapped ? [t.swapped.trip] : [])];
    for (const t of Object.values(P.trips)) for (const x of all(t)) for (const id of x.adds) expect(today.extras.has(id), `${t.slug}: ${id}`).toBe(true);
    const id = Object.values(P.trips).flatMap((t) => (t.routes ?? []).flatMap((r) => r.trip.adds)).find((x) => !Object.values(P.trips).some((t) => t.adds.includes(x)));
    if (id) expect(cleanAnswers({ who: "couple", do: [id] } as Answers, today).do).toEqual([id]);
  }, 120_000);

  it("ticking an extra keeps the trip tapped under \"Also good\"; another answer forgets it", async () => {
    const P = await getPlannerData(), a = { who: "couple", mon: 1, len: 10, feel: ["wild"], level: "Boutique", tpick: "wildlife-birds" } as Answers;
    const t = chooseTrip(a, P.trips, P.match, P.things);
    expect(t.slug).toBe("wildlife-birds");
    const id = t.adds[0];
    expect(applyPick(a, { do: [id] }, P.trips, P.match, P.things).tpick).toBe("wildlife-birds");
    expect(applyPick(a, { mon: 2 }, P.trips, P.match, P.things).tpick).toBeUndefined();
  }, 120_000);

  it("a hand-made link can't put more than 6 nights in one beach (nd above the beach room)", async () => {
    const td = (await getTripDetail("full-island")) as TripDetail, d = derive(td, planFromQuery(td, "adults=2&nd=14"));
    const own = stayNights(td.routes[0].days); // no xn or cut in this link
    for (const [b, n] of d.beachParts) expect((own[b] ?? 0) + n, `${b} +${n}`).toBeLessThanOrEqual(MAX_BEACH_STAY);
    expect(d.nights).toBe(td.nights + d.seaMax);
  }, 120_000);
});

describe("Ayurveda as the 2nd or 3rd tile (Dulan, 2026-12-14)", () => {
  it("the first tile's trip wins: no trip with treatments, on home and in Kotiya; the Ayurveda extra is still in the price", async () => {
    const { matchTrips, tripAllowed } = await import("@/lib/match"), { planPrice } = await import("@/lib/planner");
    const P = await getPlannerData();
    for (const first of ["adv", "wild", "tea", "beach"] as const) for (const mon of [1, 9]) for (const len of [8, 10, 14, 16, 24]) {
      const a = { who: "solo", mon, len, feel: [first, "ayur"], level: "Boutique", pace: [] } as unknown as Answers;
      const t = chooseTrip(a, P.trips, P.match, P.things), at = `${first} ${mon} ${len}: ${t.slug}`;
      expect(!t.treatment || t.slug === "winter-sun", at).toBe(true); // A Month in the Sun's treatments are an option (ticked here)
      if (!t.treatment) expect(planPrice(a, t, P.settings, P.prices, P.vehicles).lines.some((l) => /ayurveda/i.test(l.key)), at).toBe(true);
    }
    expect(matchTrips({ feel: ["adv", "ayur"], when: [1] }, P.match.trips, P.match.things)[0].slug).not.toBe("ayurveda-retreat");
    expect(tripAllowed({ slug: "ayurveda-retreat", treatment: {} }, { feel: ["wild", "ayur"] })).toBe(false);
    expect(tripAllowed({ slug: "ayurveda-retreat", treatment: {} }, { feel: ["ayur", "wild"] })).toBe(true);
  }, 300_000);
});

describe("south-west beaches in May–Sep (Dulan, 2026-12-14)", () => {
  it("a trip with 4 or more south-west beach nights scores half, so the summer trips win; Oct–Apr unchanged", async () => {
    const { rankTrips, SW_ROUGH } = await import("@/lib/match");
    const P = await getPlannerData(), score = (slug: string, m: number) => rankTrips({ feel: ["beach"], who: "couples", when: [m] }, P.match.trips, P.match.things).find((r) => r.T.slug === slug)?.score ?? 0;
    const may = score("full-island", 4), jan = score("full-island", 0), okJan = 0.7; // Two Weeks in Paradise: 5 nights in Mirissa
    expect(may).toBeGreaterThan(0);
    expect(may).toBeLessThanOrEqual(jan * okJan * SW_ROUGH + 1e-9);
    for (const m of [4, 5, 6, 7, 8]) {
      const a = { who: "couple", mon: m, len: 14, feel: ["beach"], level: "Boutique", pace: [] } as unknown as Answers;
      expect(chooseTrip(a, P.trips, P.match, P.things).slug, `month ${m}`).not.toBe("full-island");
    }
  }, 300_000);
});

describe("Tea Hills first (Dulan, 2026-12-14)", () => {
  it("only a trip that sleeps in the hills, at any length, on home and in Kotiya (plan 60)", async () => {
    const { rankTrips } = await import("@/lib/match");
    const P = await getPlannerData(), hill = (slug: string) => P.trips[slug].stays!.some((s) => ["nuwara", "ella"].includes(s.place));
    for (const who of ["couple", "slow", "solo", "friends"]) for (const mon of [0, 5, 9]) for (const len of [3, 5, 10, 14, 21, 28]) {
      const a = { who, mon, len, feel: ["tea", "hist"], sp: ["train"], pace: ["noclimb"], level: "Boutique" } as unknown as Answers;
      const t = chooseTrip(a, P.trips, P.match, P.things);
      expect(hill(t.slug), `${who} ${mon} ${len}: ${t.slug}`).toBe(true);
    }
    for (const r of rankTrips({ feel: ["tea"], when: [5] }, P.match.trips, P.match.things)) expect(hill(r.T.slug), r.T.slug).toBe(true);
  }, 300_000);
});
