import { describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { getMatchData } from "@/lib/data/match";

// Home "Plan your kind of trip" shows the price for the group picked (Dulan, 2026-12-07):
// Solo and Slow and easy for 1, Families 2 adults + 1 child (sample age 8), else 2. Simple hotels, like every "from" price.
describe("group prices on Kotiya's picks", () => {
  it("prices every listed trip for 1, for 2 and for 2 adults + 1 child", async () => {
    const [c, m] = await Promise.all([getCatalog(), getMatchData()]);
    expect(c.trips.length).toBeGreaterThan(0);
    for (const x of c.trips) {
      const one = x.totalForGroup.one, two = x.totalFor2.Simple, fam = x.totalForGroup.family;
      expect(Number.isInteger(one) && Number.isInteger(fam)).toBe(true);
      // One person pays less in all than two, but more than half of two (car and driver-guide are not shared).
      expect(one).toBeLessThan(two);
      expect(one).toBeGreaterThan(two / 2);
      // A child adds to the price for 2.
      expect(fam).toBeGreaterThan(two);
      const info = m.info[x.slug];
      if (info) expect([info.totalFor1, info.totalFor2, info.totalForFamily]).toEqual([one, two, fam]);
    }
    // Reads the whole catalog from the database, like the site-map test: it can take over 5 s on CI.
  }, 60_000);
});
