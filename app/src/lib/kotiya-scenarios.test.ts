import { beforeAll, describe, expect, it } from "vitest";
import { getPlannerData, type PlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { matchTrips, type MatchTrip } from "@/lib/match";
import { SCORE } from "@/lib/match";
import { chooseTrip, kotiyaNights, whyTrip, type Answers } from "@/lib/planner";
import { BEACH, MAX_ADDED_NIGHTS, MAX_BEACH_STAY, beachPlan } from "@/lib/trips/days";
import { NIGHT_STEPS, oneNightNewBeach } from "@/lib/trips/liking";

/**
 * Kotiya's rule book as scenarios (rules clean-up step 5, Dulan 2026-12-14): each test is one rule, written as "these answers → this trip"
 * or "these answers → never that". They replace the count tests ("275 sets differ"), which said that something changed but not what is right.
 * A change that moves many answers is checked with `node scripts/baseline.mjs compare DIR` (every grid answer, in groups), not with counts.
 * Rules: decisions.md; numbers: kotiya-rules.ts; bans: BANS in match.ts; the first-tile rule: seed/main-feel.json and seed/good-for.json.
 */
let P: PlannerData, M: Awaited<ReturnType<typeof getMatchData>>;
beforeAll(async () => { P = await getPlannerData(); M = await getMatchData(); }, 120_000);

const ask = (x: Partial<Answers>) => ({ level: "Boutique", do: [], pace: [], sp: [], ...x }) as Answers;
const trip = (x: Partial<Answers>) => chooseTrip(ask(x), P.trips, P.match, P.things).slug;
const main = (slug: string) => M.trips.find((t: MatchTrip) => t.slug === slug)?.main;
const best = (feel: string[], who: string | null, when: string | number[] | null) => matchTrips({ feel, who, when } as never, M.trips, M.things)[0].slug;
const FAMILY = { who: "family", kids: "2,1", ages: "5-12" } as const;
const MONTHS = [0, 3, 6, 9];
const EAST = ["green-season-east", "summer-island", "summer-family", "summer-honeymoon"];

describe("Kotiya's rules, as scenarios (Dulan, 2026-12-14)", () => {
  describe("the filter (BANS)", () => {
    it("ayurveda: Ayurveda trips only with Ayurveda as the first tile", () => {
      for (const feel of [["beach", "ayur"], ["hist", "tea", "ayur"], ["wild"]] as const) for (const mon of MONTHS) for (const len of [8, 12, 16])
        expect(["ayurveda-retreat", "culture-calm", "slow-coast-healing"], `${feel} ${mon} ${len}`).not.toContain(trip({ who: "couple", mon, len, feel: [...feel] }));
    });
    it("honeymoon: honeymoon trips only for Honeymooners", () => {
      for (const who of ["couple", "friends", "solo", "slow"] as const) for (const mon of MONTHS) for (const len of [7, 10, 14])
        expect(["honeymoon", "summer-honeymoon"], `${who} ${mon} ${len}`).not.toContain(trip({ who, mon, len, feel: ["beach"] }));
    });
    it("winterSunSummer: with Ayurveda in May–Sep, A Month in the Sun only from 29 nights", () => {
      expect(trip({ who: "couple", mon: 6, len: 24, feel: ["ayur"] })).not.toBe("winter-sun");
      expect(trip({ who: "couple", mon: 6, len: 30, feel: ["ayur"] })).toBe("winter-sun");
    });
    it("teaHills: Tea hills first, every trip sleeps in the hills", () => {
      for (const who of ["couple", "slow", "solo"] as const) for (const mon of MONTHS) for (const len of [5, 10, 14]) {
        const t = trip({ who, mon, len, feel: ["tea"] });
        expect(P.trips[t].stays?.some((s) => /nuwara|ella|haputale/.test(s.place)) ?? true, `${who} ${mon} ${len}: ${t}`).toBe(true);
      }
    });
    it("families: only trips listed for families, never the Ayurveda Retreat", () => {
      for (const feel of [["beach"], ["wild"], ["hist"], ["ayur"]] as const) for (const mon of MONTHS) {
        const t = trip({ ...FAMILY, mon, len: 10, feel: [...feel] });
        expect(M.trips.find((x) => x.slug === t)?.whoFor ?? ["families"], `${feel} ${mon}: ${t}`).toContain("families");
      }
    });
  });

  describe("family-named trips (Dulan, 2026-12-15)", () => {
    const FAMILY_NAMED = ["family-adventure", "family-island", "summer-family", "little-trackers"];
    it("solo and friends get a family-named trip only when no other trip fits; families and couples keep them", () => {
      for (const who of ["solo", "friends"] as const) for (const mon of [0, 3, 4, 6, 9]) for (const len of [8, 12, 18, 24]) for (const feel of [["wild"], ["wild", "beach"]] as const)
        expect(FAMILY_NAMED, `${who} ${feel} ${mon} ${len}`).not.toContain(trip({ who, mon, len, feel: [...feel] }));
      expect(FAMILY_NAMED).toContain(trip({ ...FAMILY, mon: 6, len: 14, feel: ["wild"] }));
      for (const who of ["solo", "friends"] as const) for (const when of ["dec-mar", "jun-sep", null]) expect(FAMILY_NAMED).not.toContain(best(["wild"], who, when));
    });
  });

  describe("the first-tile rule (good-for list, then main feeling)", () => {
    it("Ayurveda first by nights: 3 → Slow Coast Healing, 8–9 → Temples, Tea & Calm, 10–20 → Heal & Restore, 21+ → A Month in the Sun", () => {
      expect(trip({ who: "couple", mon: 0, len: 3, feel: ["ayur"] })).toBe("slow-coast-healing");
      expect(trip({ who: "couple", mon: 0, len: 8, feel: ["ayur"] })).toBe("culture-calm");
      for (const len of [10, 14, 20]) expect(trip({ who: "couple", mon: 0, len, feel: ["ayur"] })).toBe("ayurveda-retreat");
      expect(trip({ who: "couple", mon: 0, len: 24, feel: ["ayur"] })).toBe("winter-sun");
    });
    it("Honeymooners: Barefoot South Coast up to 6 nights, Honeymoon Bliss for 7–14, the summer honeymoon in May–Sep", () => {
      expect(trip({ who: "honeymoon", mon: 0, len: 5, feel: ["beach"] })).toBe("beach-romance");
      expect(trip({ who: "honeymoon", mon: 0, len: 10, feel: ["beach"] })).toBe("honeymoon");
      expect(trip({ who: "honeymoon", mon: 6, len: 10, feel: ["beach"] })).toBe("summer-honeymoon");
    });
    it("Ayurveda first goes before the honeymoon trips", () => {
      expect(trip({ who: "honeymoon", mon: 0, len: 12, feel: ["ayur"] })).toBe("ayurveda-retreat");
    });
    it("Wildlife first in Nov–Apr: Leopards & Whales for 5–8 nights, Wings & Wild for 9–14", () => {
      expect(trip({ who: "couple", mon: 0, len: 7, feel: ["wild"] })).toBe("wildlife-whales");
      expect(trip({ who: "couple", mon: 0, len: 10, feel: ["wild"] })).toBe("wildlife-birds");
    });
    it("Tea hills first, 4–9 nights: Misty Hills & Sea Breeze in Dec–Apr, Misty Hills & the Blue Train in May–Nov", () => {
      expect(trip({ who: "couple", mon: 1, len: 6, feel: ["tea"] })).toBe("hills-sea-breeze");
      expect(trip({ who: "couple", mon: 6, len: 6, feel: ["tea"] })).toBe("tea-hills-trains");
    });
    it("no good-for entry: a trip with the first tile's main feeling", () => {
      for (const [feel, mon, len] of [["wild", 6, 10], ["tea", 1, 12], ["hist", 0, 7], ["beach", 1, 10], ["adv", 1, 10]] as const)
        expect(main(trip({ who: "couple", mon, len, feel: [feel] })), `${feel} ${mon} ${len}`).toBe(feel);
    });
    it("Tea hills + Wildlife, February, 10 nights: Gentle Island, not the surf trip (the case found on 2026-12-14)", () => {
      expect(trip({ who: "couple", mon: 1, len: 10, feel: ["tea", "wild"] })).toBe("slow-gentle");
    });
    it("October without Beaches: no east-coast beach trip, even for its own main feeling", () => {
      for (const feel of ["hist", "wild", "loc"] as const) for (const len of [7, 10, 14]) for (const who of ["couple", "slow", "solo"] as const)
        expect(EAST, `${who} ${feel} ${len}`).not.toContain(trip({ who, mon: 9, len, feel: [feel] }));
    });
    it("home's Best fit follows the same rule (home asks no nights)", () => {
      expect(best(["ayur"], "couples", null)).toBe("ayurveda-retreat");
      expect(best(["beach"], "honeymoon", "dec-mar")).toBe("honeymoon");
      expect(best(["beach"], "honeymoon", "jun-sep")).toBe("summer-honeymoon");
      expect(best(["tea"], "couples", "dec-mar")).toBe("hills-sea-breeze");
      expect(best(["tea"], "couples", "jun-sep")).toBe("tea-hills-trains");
      expect(best(["wild"], "couples", "dec-mar")).toBe("wildlife-birds");
      expect(best(["wild"], "families", "dec-mar")).toBe("wildlife-whales");
    });
  });

  describe("what never changes the trip", () => {
    it("a chip under \"Anything special?\" or a ticked thing keeps the trip", () => {
      for (const feel of [["beach"], ["hist", "tea"], ["wild"]] as const) for (const mon of [0, 6]) {
        const a = { who: "couple" as const, mon, len: 10, feel: [...feel] }, t = trip(a);
        expect(trip({ ...a, sp: ["surf", "birds", "vegan"] as Answers["sp"] }), `${feel} ${mon}`).toBe(t);
        expect(trip({ ...a, do: P.trips[t].adds.slice(0, 2) }), `${feel} ${mon}`).toBe(t);
      }
    });
  });

  describe("limits", () => {
    it("stretch: a trip is set to at most double its own nights, unless no trip reaches the nights", () => {
      for (const feel of [["beach"], ["hist"], ["wild"], ["tea"]] as const) for (const len of [12, 18, 24]) {
        const a = ask({ who: "couple", mon: 1, len, feel: [...feel] }), w = whyTrip(a, P.trips, P.match);
        if (w.how !== "closest") expect(P.trips[w.slug].nights * 2, `${feel} ${len}: ${w.slug}`).toBeGreaterThanOrEqual(len);
      }
    });
    it("shrink: a trip is cut to at least half its own nights, unless no trip fits (Dulan, 2026-12-15)", () => {
      expect(trip({ who: "couple", mon: 5, len: 13, feel: ["beach", "wild"] })).not.toBe("winter-sun"); // was cut from 28 to 13
      for (const feel of [["beach"], ["hist"], ["wild"], ["tea"], ["beach", "wild"]] as const) for (const mon of MONTHS) for (const len of [4, 6, 9, 13]) {
        const a = ask({ who: "couple", mon, len, feel: [...feel] }), w = whyTrip(a, P.trips, P.match);
        if (w.how !== "closest") expect(P.trips[w.slug].nights, `${feel} ${mon} ${len}: ${w.slug}`).toBeLessThanOrEqual(len * 2);
      }
    });
    it("the reasons are always for the trip shown, and name only tiles the guest picked", () => {
      for (const feel of [["beach"], ["hist", "loc"], ["ayur"]] as const) for (const mon of MONTHS) {
        const a = ask({ who: "couple", mon, len: 10, feel: [...feel] }), w = whyTrip(a, P.trips, P.match);
        expect(w.slug).toBe(chooseTrip(a, P.trips, P.match, P.things).slug);
        expect(w.tiles.every((f) => (feel as readonly string[]).includes(f))).toBe(true);
        expect(w.lower.every((id) => SCORE.some((s) => s.id === id) && id !== "tiles" && id !== "focus"), `${feel} ${mon}: ${w.lower}`).toBe(true);
      }
    });
  });

  describe("where the nights go (liking.ts, NIGHT_STEPS; step 6)", () => {
    // Every chosen trip for these answers, set to the guest's nights by Kotiya.
    const plans = () => {
      const out: { at: string; a: Answers; t: ReturnType<typeof chooseTrip>; k: ReturnType<typeof kotiyaNights> }[] = [];
      for (const feel of [["beach"], ["hist", "beach"], ["wild"], ["tea"], ["loc"]] as const) for (const mon of [0, 6]) for (const len of [9, 14, 21])
        for (const who of ["couple", "slow"] as const) {
          const a = ask({ who, mon, len, feel: [...feel] }), t = chooseTrip(a, P.trips, P.match, P.things);
          out.push({ at: `${who} ${feel} ${mon} ${len}: ${t.slug}`, a, t, k: kotiyaNights(a, t, P.things) });
        }
      return out;
    };
    it("the checks run in this order: a full beach, the way back to a beach, a lone night at a new beach", () => {
      expect(NIGHT_STEPS.map((x) => x.id)).toEqual(["beachFull", "beachHome", "noLoneNewBeach"]);
    });
    it("at most 3 nights added at a stop, never at the airport, at most 6 nights in one beach, never 1 night at a new beach", () => {
      for (const { at, t, k } of plans()) {
        for (const [place, n] of Object.entries(k.xn)) { expect(n, at).toBeLessThanOrEqual(MAX_ADDED_NIGHTS); expect(place, at).not.toBe("airport"); }
        if (!t.stays) continue;
        const own: Record<string, number> = {};
        for (const st of t.stays) own[st.place] = (own[st.place] ?? 0) + st.nights;
        for (const [p, n] of Object.entries(k.xn)) own[p] = (own[p] ?? 0) + n;
        const after = beachPlan(own, k.nd, t.east);
        for (const [b, n] of after) expect((BEACH.includes(b) ? own[b] ?? 0 : 0) + n, `${at} ${b}`).toBeLessThanOrEqual(MAX_BEACH_STAY);
        expect(oneNightNewBeach(t.stays, { xn: k.xn, nd: k.nd, sug: {} }, t.east), at).toBe(false);
      }
    });
    it("Beaches first with nights added: at least 1 of them by the sea", () => {
      for (const { at, a, t, k } of plans()) {
        if (a.feel?.[0] !== "beach" || (a.len as number) <= t.nights || k.keep) continue;
        expect(k.nd > 0 || Object.entries(k.xn).some(([p, n]) => n > 0 && BEACH.includes(p)), at).toBe(true);
      }
    });
  });
});
