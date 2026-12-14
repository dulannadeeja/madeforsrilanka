import { describe, expect, it } from "vitest";
import { getMatchData } from "@/lib/data/match";
import { RULES } from "@/lib/kotiya-rules";
import { BANS, rankTrips } from "@/lib/match";
import type { Feel } from "@/lib/trips/tiles";

// The rules clean-up (Dulan, 2026-12-14): one rules table, and one filter stage before the scores.
describe("Kotiya's rules table and filter", () => {
  it("every rule says what it does and who decided it", () => {
    for (const [k, r] of Object.entries(RULES)) {
      expect(r.says.length, k).toBeGreaterThan(10);
      expect(r.decided, k).toMatch(/2026-1[12]-\d\d/);
    }
    for (const b of BANS) expect(b.decided, b.id).toMatch(/2026-1[12]-\d\d/);
    expect(new Set(BANS.map((b) => b.id)).size).toBe(BANS.length);
  });

  it("a banned trip is never ranked, at any score", async () => {
    const M = await getMatchData();
    const feels: Feel[] = ["tea", "wild", "beach", "hist", "loc", "adv", "ayur"];
    for (const f of feels) for (const who of [null, "families", "couples", "honeymoon"]) for (const when of [null, [6], [0]] as const) {
      const r = rankTrips({ feel: [f], who, when: when ? [...when] : null }, M.trips, M.things);
      for (const x of r) {
        if (who === "families") expect(x.T.whoFor, x.T.slug).toContain("families");
        if (f === "tea") expect(x.D.some((d) => /Nuwara|Ella|Haputale/.test(d.place)), x.T.slug).toBe(true);
        if (who !== "honeymoon") expect(["honeymoon", "summer-honeymoon"]).not.toContain(x.T.slug);
        expect(x.score).toBeGreaterThan(0);
      }
    }
  }, 120_000);
});

// Step 3 (Dulan, 2026-12-14): Kotiya returns her reasons with the trip; guests see a short "Why this trip" line.
describe("Kotiya's reasons", () => {
  it("names how she chose, the tiles the trip has and the month", async () => {
    const { getPlannerData } = await import("@/lib/data/planner");
    const { chooseTrip, whyTrip, AYUR_TRIPS } = await import("@/lib/planner");
    const P = await getPlannerData();
    const ask = (x: object) => ({ level: "Boutique", do: [], ...x }) as import("@/lib/planner").Answers;
    const ayur = whyTrip(ask({ who: "couple", mon: 0, len: 12, feel: ["ayur"] }), P.trips, P.match);
    expect([ayur.slug, ayur.how]).toEqual([AYUR_TRIPS.mid, "fixed"]);
    expect(ayur.tiles).toEqual(["ayur"]);
    const tea = whyTrip(ask({ who: "couple", mon: 1, len: 10, feel: ["tea", "wild"] }), P.trips, P.match);
    expect(tea.tiles[0]).toBe("tea");
    expect(["best", "fixed"]).toContain(tea.how);
    expect(whyTrip(ask({ who: "couple", feel: ["tea"] }), P.trips, P.match).how).toBe("start");
    const other = P.trips[tea.slug === "the-classic" ? "first-love" : "the-classic"].slug;
    const picked = ask({ who: "couple", mon: 1, len: 10, feel: ["tea", "wild"], tpick: other });
    if (chooseTrip(picked, P.trips, P.match).slug === other) expect(whyTrip(picked, P.trips, P.match).how).toBe("pick");
    // The reasons are always for the trip Kotiya shows.
    for (const feel of [["beach"], ["hist", "loc"], ["wild", "adv", "tea"]]) for (const mon of [0, 5, 9]) for (const len of [5, 9, 14, 21]) {
      const a = ask({ who: "friends", mon, len, feel });
      const w = whyTrip(a, P.trips, P.match);
      expect(w.slug).toBe(chooseTrip(a, P.trips, P.match).slug);
      expect(w.tiles.every((f) => feel.includes(f))).toBe(true);
    }
  }, 300_000);
});
