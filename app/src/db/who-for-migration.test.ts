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
  it("0035 gives Elephants & Sandcastles the seed's softer lines (Dulan, 2026-12-11)", () => {
    const D = data as unknown as { TWHY: Record<string, string>; TNAME: Record<string, string[]>; TRIPS: { slug: string; best: string; lead: string }[] };
    const t = D.TRIPS.find((x) => x.slug === "summer-family")!, q = (x: string) => x.replace(/'/g, "''");
    const sql35 = readFileSync(new URL("./migrations/0035_sandcastles_wording.sql", import.meta.url), "utf8");
    expect(sql35).toContain(`SET "pick_this_if" = '${q(D.TWHY["summer-family"])}', "best_for" = '${q(t.best)}', "lead" = '`);
    // 0047 gives it the new route's lead and plain line (answer 8, Dulan 2026-12-13).
    const sql47 = readFileSync(new URL("./migrations/0047_slow_no_one_night.sql", import.meta.url), "utf8");
    expect(sql47).toContain(`"plain_line" = '${q(D.TNAME["summer-family"][1])}'::text, "pick_this_if" = '${q(D.TWHY["summer-family"])}'::text, "lead" = '${q(t.lead)}'::text`);
    expect(D.TWHY["summer-family"]).toContain("or simply want easy days");
  });
});
