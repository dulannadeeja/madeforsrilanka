import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { getCatalog } from "@/lib/data/catalog";

// Kotiya explains each pick with a hand-written line per trip and card type (Dulan, 2026-12-07; DRAFT lines).
describe("Kotiya's lines for her picks", () => {
  it("every listed trip has a line for each card type, naming the trip and fitting her bubble", async () => {
    const c = await getCatalog(), ex = en.PlanKind.explain as Record<string, Record<string, string>>;
    for (const x of c.trips) for (const role of ["best", "shorter", "longer", "also"]) {
      const line = ex[x.slug]?.[role];
      expect(line, `${x.slug}.${role}`).toBeTruthy();
      expect(line).toContain(x.name);
      expect(line.length).toBeGreaterThanOrEqual(60);
      expect(line.length).toBeLessThanOrEqual(120);
    }
    // No lines for trips that are not listed.
    expect(Object.keys(ex).every((s) => c.trips.some((x) => x.slug === s))).toBe(true);
  }, 60_000);
});
