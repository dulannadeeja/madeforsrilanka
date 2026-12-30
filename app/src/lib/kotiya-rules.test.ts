import { describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { listedData } from "@/lib/data/listed-trips.testdata";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { RULES, resetRules, setRules } from "@/lib/kotiya-rules";
import MAIN_FEEL from "@/db/seed/main-feel.json";
import GOOD_FOR from "@/db/seed/good-for.json";

// The rules clean-up (Dulan, 2026-12-14): one rules table.
describe("Kotiya's rules table", () => {
  it("every rule says what it does and who decided it", () => {
    for (const [k, r] of Object.entries(RULES)) {
      expect(r.says.length, k).toBeGreaterThan(10);
      expect(r.decided, k).toMatch(/2026-1[12]-\d\d/);
    }
  });

  it("a rule's words follow its number, and setRules changes the number everywhere at once (review, 2026-12-15)", () => {
    const stop = RULES.addedPerStop;
    expect(stop.says).toContain("3 nights");
    try {
      setRules({ addedPerStop: 2, beachStay: 5 });
      expect(RULES.addedPerStop.value).toBe(2);
      expect(stop.says).toContain("2 nights");
      expect(RULES.beachStay.says).toContain("5 nights");
      expect(() => setRules({ nope: 1 } as never)).toThrow(/Unknown Kotiya rule/);
    } finally { resetRules(); }
    expect(RULES.addedPerStop.value).toBe(3);
    expect(RULES.beachStay.value).toBe(6);
  });

  it("no file keeps its own copy of a rule's number (review, 2026-12-15): code reads RULES.<name>.value where it uses it", () => {
    const files = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []; });
    const copies = files(join(__dirname, "..")).flatMap((f) => (readFileSync(f, "utf8").match(/^(?:export )?(?:const|let|var) .*\b\w+(?::[^=,]+)? = RULES\.\w+\.value\b.*$/gm) ?? []).map((l) => `${f}: ${l}`));
    expect(copies).toEqual([]);
  });

  it("the main feelings and the \"good for\" list name real trips and tiles (Dulan, 2026-12-14)", async () => {
    const listed = (await listedData()).trips, trips = (await getCatalog()).trips.filter((t) => listed[t.slug]);
    const slugs = new Set(trips.map((t) => t.slug)), tiles = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
    for (const [slug, f] of Object.entries(MAIN_FEEL)) if (!slug.startsWith("_")) { expect(slugs.has(slug), slug).toBe(true); expect(tiles).toContain(f); }
    for (const e of GOOD_FOR.entries) { expect(slugs.has(e.trip), e.trip).toBe(true); expect([...tiles, "honeymoon"]).toContain(e.for); }
    for (const t of trips) for (const e of t.goodFor ?? []) expect(GOOD_FOR.entries[e.rank].trip, t.slug).toBe(t.slug); // the database matches the list
  });
});
