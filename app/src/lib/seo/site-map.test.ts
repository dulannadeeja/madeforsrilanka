import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { getThings } from "@/lib/data/things";
import { FIXED_PAGES, PRIVATE_PATHS, robotsRules, sitemapEntries } from "./site-map";

/** Step 8.1: what Google may read. */
const site = "https://www.madeforsrilanka.com";
const app = new URL("../../app/", import.meta.url).pathname;
const pages = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? pages(p) : f === "page.tsx" ? [p] : []; });
const route = (file: string) => "/" + file.slice(app.length).replace(/\/?page\.tsx$/, "");

describe("the sitemap", () => {
  it("lists the fixed pages and one address per trip, thing to do, area and place", () => {
    const e = sitemapEntries(site + "/", { trips: ["first-love"], things: ["falls"], areas: ["south"], places: ["kandy"] }).map((x) => x.url);
    expect(e.slice(0, 2)).toEqual([site, site + "/trips"]);
    expect(e.slice(FIXED_PAGES.length)).toEqual([`${site}/trips/first-love`, `${site}/things-to-do/falls`, `${site}/things-to-do/area/south`, `${site}/places/kandy`]);
  });
  it("lists no address twice", () => {
    const e = sitemapEntries(site, { trips: ["a", "a"], things: [], areas: [], places: [] });
    expect(e.length).toBe(FIXED_PAGES.length + 1);
  });
  it("every fixed page exists and is not a guest page", () => {
    const routes = pages(app).map(route).map((r) => r || "/");
    for (const p of FIXED_PAGES) expect(routes).toContain(p);
    for (const p of FIXED_PAGES) expect(PRIVATE_PATHS.some((x) => p.startsWith(x))).toBe(false);
  });
  it("lists every trip, thing to do, area and place page in the database", async () => {
    const [c, d] = await Promise.all([getCatalog(), getThings()]);
    const e = new Set(sitemapEntries(site, { trips: c.trips.map((t) => t.slug), things: d.things.map((x) => x.id), areas: d.areas.map((a) => a.slug), places: d.pages.map((p) => p.id) }).map((x) => x.url));
    expect(c.trips.length).toBeGreaterThan(0);
    for (const t of c.trips) expect(e.has(`${site}/trips/${t.slug}`)).toBe(true);
    for (const p of d.pages) expect(e.has(`${site}/places/${p.id}`)).toBe(true);
  }, 60_000);
});

describe("robots.txt", () => {
  it("the live site points to the sitemap and keeps guest pages out", () => {
    const r = robotsRules(site, true), rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(r.sitemap).toBe(`${site}/sitemap.xml`);
    expect(rule.disallow).toEqual(expect.arrayContaining(["/book", "/basket", "/pay/", "/my-booking", "/api/"]));
  });
  it("a test site is shut", () => {
    const r = robotsRules(site, false), rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect([rule.disallow, r.sitemap]).toEqual(["/", undefined]);
  });
  it("every guest page also says noindex", () => {
    const guest = pages(app).filter((f) => PRIVATE_PATHS.some((x) => route(f).startsWith(x)));
    expect(guest.length).toBeGreaterThanOrEqual(6);
    for (const f of guest) expect(readFileSync(f, "utf8"), route(f)).toMatch(/index: false/);
  });
});

describe("each public page has one main address", () => {
  it("so a link with ?adults=… or a filter counts as the same page", () => {
    const pub = pages(app).filter((f) => FIXED_PAGES.includes((route(f) || "/") as never) || /\[(slug|id)\]/.test(f));
    const mine = pub.filter((f) => !PRIVATE_PATHS.some((x) => route(f).startsWith(x)));
    expect(mine.length).toBe(FIXED_PAGES.length + 4);
    for (const f of mine) expect(readFileSync(f, "utf8"), route(f)).toContain("alternates: canonical(");
  });
});
