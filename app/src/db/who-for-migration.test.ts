import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "@/db/seed/mockup-data.json";

// Who each trip is for (Dulan, 2026-12-11): the live database (migration 0034) gets the same lists as the seed.
describe("who-for lists", () => {
  const sql = readFileSync(new URL("./migrations/0034_who_for_groups.sql", import.meta.url), "utf8");
  const TG = (data as unknown as { TG: Record<string, string[]> }).TG;
  it("0034 sets the seed's list for each changed trip", () => {
    const rows = [...sql.matchAll(/ARRAY\[([^\]]*)\]::text\[\] WHERE "slug" = '([^']+)'/g)];
    expect(rows.length).toBe(8);
    for (const [, list, slug] of rows) expect(list.split(",").map((x) => x.replace(/'/g, "")), slug).toEqual(TG[slug]);
  });
  it("uses only the 5 trip groups (Honeymooners count as couples)", () => {
    for (const [slug, g] of Object.entries(TG)) for (const x of g) expect(["couples", "families", "friends", "slow", "solo"], slug).toContain(x);
  });
});
