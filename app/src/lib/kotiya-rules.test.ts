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
