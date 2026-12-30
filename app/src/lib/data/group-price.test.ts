import { describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";

// Home "Plan your kind of trip" shows the price for the group picked (Dulan, 2026-12-07):
// Solo and Slow and easy for 1, Families 2 adults + 1 child (sample age 8), else 2. Simple hotels, like every "from" price.
describe("group prices on Kotiya's picks", () => {
  it("prices every listed trip for 1, for 2 and for 2 adults + 1 child", async () => {
    const c = await getCatalog();
    expect(c.trips.length).toBeGreaterThan(0);
    for (const x of c.trips) {
      const one = x.totalForGroup.one, two = x.totalFor2.Simple, fam = x.totalForGroup.family;
      expect(Number.isInteger(one) && Number.isInteger(fam)).toBe(true);
      // One person pays no more in all than two (the same when no ticket is per person, decisions.md 2026-12-11), but more than half of two (car and driver-guide are not shared).
      expect(one).toBeLessThanOrEqual(two);
      expect(one).toBeGreaterThan(two / 2);
      // A child adds to the price for 2.
      expect(fam).toBeGreaterThan(two);
    }
    // Reads the whole catalog from the database, like the site-map test: it can take over 5 s on CI.
  }, 60_000);
});

// The catalog marks the Ayurveda trips (Dulan, 2026-12-10; Kotiya 1's match data that copied it was deleted in switchover S8).
describe("Ayurveda trips in the catalog", () => {
  it("marks every trip with Ayurveda treatments", async () => {
    const c = await getCatalog();
    const marked = c.trips.filter((x) => x.treatment).map((x) => x.slug);
    expect(marked.length).toBeGreaterThan(0);
    expect(marked).toContain("ayurveda-retreat");
  }, 60_000);
});
