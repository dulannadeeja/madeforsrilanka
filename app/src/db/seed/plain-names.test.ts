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
    const sql = readFileSync(new URL("../migrations/0008_trip_plain_names.sql", import.meta.url), "utf8");
    for (const [slug, n] of Object.entries(names)) expect(sql).toContain(`SET "plain_name" = '${n.replace(/'/g, "''")}' WHERE "slug" = '${slug}'`);
  });
  it("the phone menu uses the same names", () => {
    for (const [slug, n] of Object.entries(en.Header.tripNames)) expect(n).toBe(names[slug]);
  });
});
