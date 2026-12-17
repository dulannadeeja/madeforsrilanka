import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import data from "./mockup-data.json";
import NEW from "./things-new.json";
import TADD from "./trip-addons.json";
import ADDED from "./things-added.json";

// Researched things as add-ons on trip days, with an "On your trip" price (Dulan, 2026-12-05).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
type Opt = { experienceId: string; position: number; priceFor2Usd: number; extraPersonUsd: number; isSample: boolean; onTrip?: boolean };
const O = [...NEW.options, ...ADDED.options] as Opt[], X = NEW.experiences as unknown as { id: string; ticketAdultUsd: number | null }[];
const A = TADD.days as Record<string, Record<string, Record<string, string[]>>>;
const daysOf = (slug: string, v: string): unknown[][] => slug === "the-classic"
  ? D.STOPS.map((s: { d: string; n: string }, i: number) => [s.d, s.n, "", "", D.CINC[i], D.CADDS[i]])
  : D.TRIPS.find((t: { slug: string }) => t.slug === slug).alt?.[v]?.d ?? D.TDAYS[slug];
const nights = (lab: string) => { const m = /Day (\d+)(?:[–-](\d+))?/.exec(lab); return m?.[2] ? +m[2] - +m[1] + 1 : 1; };

describe("researched things as trip add-ons", () => {
  it("near the stop and along the way (Dulan, 2026-12-13): never the landing day or the flight home, never Pinnawala or hidden things, up to 3 a day (2 a night on longer stops, at most 6), each thing once per trip", () => {
    // The 3 removed on 2026-12-18 (migration 0063) stay on the days they were on, so a saved plan still shows and prices them; the planner never offers them new (hidden-removed-migration.test.ts).
    const removed = ["spice-garden-matale", "lotus-tower", "kandy-dance-show"], hidden = new Set<string>([...ADDED.hidden.filter((x: string) => !removed.includes(x)), "pinnawala"]);
    for (const [slug, vs] of Object.entries(A)) for (const [v, ps] of Object.entries(vs)) {
      const days = daysOf(slug, v), seen = new Set<string>(days.flatMap((d) => [...(d[4] as string[]), ...(d[5] as string[])]));
      for (const [p, ids] of Object.entries(ps)) {
        const d = days[+p] as [string, string, string, string, string[], string[]];
        expect(+p, `${slug} ${d[0]}`).toBeGreaterThan(0);
        expect(d[1], `${slug} ${d[0]}`).not.toMatch(/airport$/i);
        expect(d[5].length + ids.length, `${slug} ${d[0]}`).toBeLessThanOrEqual(nights(d[0]) === 1 ? 3 : Math.min(6, 2 * nights(d[0])));
        for (const id of ids) { expect(hidden.has(id), `${slug}: ${id}`).toBe(false); expect(seen.has(id), `${slug}: ${id} twice or also included`).toBe(false); seen.add(id); } // seen starts with every included thing
      }
    }
  });
  it("every add-on has one sample 'On your trip' price, after the day-trip option, whole dollars rounded up to 5", () => {
    const placed = new Set(Object.values(A).flatMap((vs) => Object.values(vs).flatMap((ps) => Object.values(ps).flat())));
    for (const id of placed) {
      const o = O.filter((y) => y.experienceId === id && y.onTrip);
      expect(o.length, id).toBe(1);
      expect(o[0].isSample).toBe(true);
      expect([o[0].priceFor2Usd % 5, o[0].extraPersonUsd % 5], id).toEqual([0, 0]);
      expect(o[0].position, id).toBeGreaterThan(Math.max(...O.filter((y) => y.experienceId === id && !y.onTrip).map((y) => y.position)));
    }
  });
  it("a ticket-only thing costs its ticket on a trip; a free walk or view costs nothing", () => {
    const at = (id: string) => O.find((y) => y.experienceId === id && y.onTrip)!;
    const tk = (id: string) => X.find((x) => x.id === id)!.ticketAdultUsd!;
    expect(at("pidurangala").priceFor2Usd).toBe(Math.ceil((2 * tk("pidurangala")) / 5) * 5);
    expect(at("horton-plains").priceFor2Usd).toBe(Math.ceil((2 * tk("horton-plains")) / 5) * 5);
    expect([at("ella-rock").priceFor2Usd, at("ella-rock").extraPersonUsd]).toEqual([0, 0]);
  });
  it("the live database gets the same add-ons (migration 0051, every trip day's full list) and their prices (0022, Hurulu 0049)", () => {
    const sql = readFileSync(new URL("../migrations/0022_thing_trip_addons.sql", import.meta.url), "utf8");
    const sql49 = readFileSync(new URL("../migrations/0049_expert_small_fixes.sql", import.meta.url), "utf8");
    for (const o of (NEW.options as Opt[]).filter((y) => y.onTrip)) expect(o.experienceId === "hurulu" ? sql49 : sql, o.experienceId).toContain(`SELECT '${o.experienceId}', ${o.position}, 'On your trip'`);
    const sql51 = readFileSync(new URL("../migrations/0051_open_answers.sql", import.meta.url), "utf8");
    const sql52 = readFileSync(new URL("../migrations/0052_new_trips.sql", import.meta.url), "utf8"), NEW52 = ["kings-temples-tea", "slow-coast-healing", "rapids-peaks-mist"], sql53 = readFileSync(new URL("../migrations/0053_audit_fixes.sql", import.meta.url), "utf8"), sql58 = readFileSync(new URL("../migrations/0058_new_wildlife_trip.sql", import.meta.url), "utf8"), sql59 = readFileSync(new URL("../migrations/0059_teen_family_trip.sql", import.meta.url), "utf8"); // 0052 adds the three new trips with their full lists (Dulan, 2026-12-13)
    for (const t of D.TRIPS as { slug: string; alt?: Record<string, unknown> }[]) for (const v of t.alt ? Object.keys(t.alt) : ["main"]) {
      if (t.slug !== "the-classic" && !t.alt && !D.TDAYS[t.slug]) continue;
      daysOf(t.slug, v).forEach((d, p) => {
        const ids = [...(d[5] as string[]), ...(A[t.slug]?.[v]?.[String(p)] ?? [])];
        if (t.slug === "surf-chill" && p === 0) return void expect(sql53).toContain(`"add_ons" = '{}' WHERE "trip_slug" = 'surf-chill'`); // no extra on the landing day (0053, 2026-12-14)
        if (t.slug === "giants-at-the-water" || t.slug === "big-kids-island") return void expect(t.slug === "big-kids-island" ? sql59 : sql58, `${t.slug} ${v} ${p}`).toMatch(new RegExp(`"position":${p},[^}]*"add_ons":${JSON.stringify(ids).replace(/[[\]]/g, "\\$&")}`)); // 0058 adds the summer wildlife trip (Dulan, 2026-12-15)
        if (NEW52.includes(t.slug)) return void expect(sql52, `${t.slug} ${v} ${p}`).toContain(`,ARRAY[${ids.map((i) => `'${i}'`).join(",")}]::text[])`);
        expect(sql51, `${t.slug} ${v} ${p}`).toContain(`UPDATE "trip_days" SET "add_ons" = ARRAY[${ids.map((i) => `'${i}'`).join(",")}]::text[] WHERE "trip_slug" = '${t.slug}' AND "variant" = '${v}' AND "position" = ${p};`);
      });
    }
  });
});
