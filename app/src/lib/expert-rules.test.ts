import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { matchTrips } from "@/lib/match";
import { canCut, chooseTrip, kotiyaNights, tripsFor, type Answers } from "@/lib/planner";

// The local experts' review, big findings 1–3 (Dulan, 2026-12-13; decisions.md).
const WHOS = ["couple", "friends", "solo", "slow"] as const;
const EAST = ["green-season-east", "summer-island", "summer-family"]; // trips with east-coast beach nights (best Jun–Sep)

describe("first tile and October rules (Dulan, 2026-12-13)", () => {
  it("Wildlife first in Nov–Apr: Leopards & Whales for 5–8 nights, Wings & Wild for 9–14", async () => {
    const P = await getPlannerData();
    for (const who of ["couple", "friends", "solo"] as const) for (const mon of [10, 0, 3]) {
      for (const len of [5, 7, 8]) expect(chooseTrip({ who, mon, len, feel: ["wild"] } as Answers, P.trips, P.match, P.things).slug, `${who} ${mon} ${len}`).toBe("wildlife-whales");
      for (const len of [9, 10, 14]) expect(chooseTrip({ who, mon, len, feel: ["wild"] } as Answers, P.trips, P.match, P.things).slug, `${who} ${mon} ${len}`).toBe("wildlife-birds");
    }
    // Other months: no "good for" entry, so the best Wildlife trip by score (the first-tile rule, Dulan 2026-12-14).
    const june = chooseTrip({ who: "couple", mon: 6, len: 7, feel: ["wild"] } as Answers, P.trips, P.match, P.things).slug;
    expect(P.match.trips.find((x) => x.slug === june)?.main).toBe("wild");
  }, 120_000);

  it("Tea Hills first, 5–9 nights: Misty Hills & Sea Breeze in Dec–Apr, Misty Hills & the Blue Train in May–Nov (up to 8 nights)", async () => {
    const P = await getPlannerData();
    for (const who of WHOS) for (const len of [5, 7, 9]) {
      for (const mon of [11, 0, 3]) expect(chooseTrip({ who, mon, len, feel: ["tea"] } as Answers, P.trips, P.match, P.things).slug, `${who} ${mon} ${len}`).toBe("hills-sea-breeze");
      // The Blue Train trip has 4 nights: at most double, so up to 8 (Dulan, 2026-12-14; it no longer takes 9).
      for (const mon of [4, 6, 9]) { const slug = chooseTrip({ who, mon, len, feel: ["tea"] } as Answers, P.trips, P.match, P.things).slug; if (len <= 8) expect(slug, `${who} ${mon} ${len}`).toBe("tea-hills-trains"); else expect(slug, `${who} ${mon} ${len}`).not.toBe("tea-hills-trains"); }
    }
  }, 120_000);

  it("home: the same first-tile trips as Best fit", async () => {
    const M = await getMatchData();
    const best = (feel: "tea" | "wild", who: string, when: "dec-mar" | "jun-sep") => matchTrips({ feel: [feel], who, when }, M.trips, M.things)[0].slug;
    expect(best("tea", "couples", "dec-mar")).toBe("hills-sea-breeze");
    expect(best("tea", "couples", "jun-sep")).toBe("tea-hills-trains");
    expect(best("wild", "couples", "dec-mar")).toBe("wildlife-birds");
    expect(best("wild", "families", "dec-mar")).toBe("wildlife-whales"); // Wings & Wild is not for families
  }, 120_000);

  it("October: a guest who did not pick Beaches gets no east-coast beach trip", async () => {
    const P = await getPlannerData(), M = await getMatchData();
    for (const who of [...WHOS, "family"] as const) for (const feel of [["hist"], ["loc"], ["wild"]] as const) for (const len of [7, 10, 14]) {
      const a = { who, mon: 9, len, feel: [...feel], ...(who === "family" ? { kids: "2,1", ages: "5-12" } : {}) } as unknown as Answers;
      expect(EAST, `${who} ${feel} ${len}`).not.toContain(chooseTrip(a, P.trips, P.match, P.things).slug);
    }
    for (const who of ["couples", "slow", "solo", "friends"]) expect(EAST).not.toContain(matchTrips({ feel: ["hist"], who, when: [9] }, M.trips, M.things)[0].slug);
  }, 300_000);

  it("a tea guest keeps every Nuwara Eliya night stop: Kotiya cuts nights, never a stop", async () => {
    const P = await getPlannerData();
    for (const mon of [0, 6]) for (const t of Object.values(tripsFor(P.trips, mon)).filter((x) => x.stays?.some((s) => s.place === "nuwara"))) {
      const a = { who: "couple", mon, feel: ["tea"] } as unknown as Answers, len = t.nights - canCut({ ...a, len: t.nights } as Answers, t);
      const { cut } = kotiyaNights({ ...a, len, tpick: t.slug } as Answers, t);
      for (const s of t.stays!.filter((x) => x.place === "nuwara")) expect(s.nights - (cut[s.day] ?? 0), `${t.slug} ${mon}`).toBeGreaterThanOrEqual(1);
    }
  }, 120_000);
});
