import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "./mockup-data.json";
import PLAIN from "./plain-names.json";
import en from "../../../messages/en.json";

/** Plain, search-friendly trip names (Dulan, 2026-12-03): plain name first, feeling name second. */
const names = PLAIN as Record<string, string>;
const visible = (data.TRIPS as { slug: string; hide?: number }[]).filter((t) => !t.hide && t.slug !== "island-to-island").map((t) => t.slug);

describe("plain trip names", () => {
  it("every visible trip has one, and no two are the same", () => {
    expect(visible.filter((s) => !names[s])).toEqual([]);
    expect(new Set(Object.values(names)).size).toBe(Object.keys(names).length);
  });
  it("the Google title (name | MadeForSriLanka) fits in 60 characters", () => {
    expect(Object.values(names).filter((n) => `${n} | MadeForSriLanka`.length > 60)).toEqual([]);
  });
  it("the migration fills the live database with the same names", () => {
    // 0032 renames Heart of the Island (11 nights) and adds Misty Hills & Sea Breeze (decisions.md 2026-12-11).
    // 0042 names Culture & Temples, 0043 Little Trackers (Dulan, 2026-12-12).
    const sql = ["0008_trip_plain_names", "0032_slow_trip_routes", "0042_culture_temples", "0043_little_trackers"].map((f) => readFileSync(new URL(`../migrations/${f}.sql`, import.meta.url), "utf8")).join("\n");
    // 0047 renames 3 slow trips with the search expert's titles (answer 8, Dulan 2026-12-13).
    const sql47 = readFileSync(new URL("../migrations/0047_slow_no_one_night.sql", import.meta.url), "utf8");
    const sql52 = readFileSync(new URL("../migrations/0052_new_trips.sql", import.meta.url), "utf8"), NEW52 = ["kings-temples-tea", "slow-coast-healing", "rapids-peaks-mist"];
    for (const [slug, n] of Object.entries(names)) {
      const q = n.replace(/'/g, "''");
      if (slug === "giants-at-the-water" || slug === "big-kids-island") expect(readFileSync(new URL(`../migrations/${slug === "big-kids-island" ? "0059_teen_family_trip" : "0058_new_wildlife_trip"}.sql`, import.meta.url), "utf8")).toContain(`"plain_name":${JSON.stringify(n).replace(/'/g, "''")}`); // 0058 (Dulan, 2026-12-15)
      else if (NEW52.includes(slug)) expect(sql52, slug).toContain(`'${q}'`); // 0052: the three new trips (Dulan, 2026-12-13)
      else if (sql47.includes(`WHERE "slug" = '${slug}'`)) expect(sql47).toMatch(new RegExp(`SET "plain_name" = '${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}'::text, [^;]*WHERE "slug" = '${slug}'`));
      else expect(sql).toContain(`SET "plain_name" = '${q}' WHERE "slug" = '${slug}'`);
    }
  });
  it("the phone menu uses the same names", () => {
    for (const [slug, n] of Object.entries(en.Header.tripNames)) expect(n).toBe(names[slug]);
  });
});
