import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import data from "./mockup-data.json";
import NEW from "./things-new.json";
import TADD from "./trip-addons.json";

// Researched things as add-ons on trip days, with an "On your trip" price (Dulan, 2026-12-05).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
type Opt = { experienceId: string; position: number; priceFor2Usd: number; extraPersonUsd: number; isSample: boolean; onTrip?: boolean };
const O = NEW.options as Opt[], X = NEW.experiences as unknown as { id: string; ticketAdultUsd: number | null }[];
const A = TADD.days as Record<string, Record<string, Record<string, string[]>>>;
const daysOf = (slug: string, v: string): unknown[][] => slug === "the-classic"
  ? D.STOPS.map((s: { d: string; n: string }, i: number) => [s.d, s.n, "", "", D.CINC[i], D.CADDS[i]])
  : D.TRIPS.find((t: { slug: string }) => t.slug === slug).alt?.[v]?.d ?? D.TDAYS[slug];
const nights = (lab: string) => { const m = /Day (\d+)(?:[–-](\d+))?/.exec(lab); return m?.[2] ? +m[2] - +m[1] + 1 : 1; };

describe("researched things as trip add-ons", () => {
  it("only on stay days, up to 3 a day (2 a night on longer stops, at most 6), each thing once per trip", () => {
    for (const [slug, vs] of Object.entries(A)) for (const [v, ps] of Object.entries(vs)) {
      const days = daysOf(slug, v), seen = new Set<string>(days.flatMap((d) => [...(d[4] as string[]), ...(d[5] as string[])]));
      for (const [p, ids] of Object.entries(ps)) {
        const d = days[+p] as [string, string, string, string, string[], string[]];
        expect(d[1], `${slug} ${d[0]}`).not.toMatch(/ to /);
        expect(d[5].length + ids.length, `${slug} ${d[0]}`).toBeLessThanOrEqual(nights(d[0]) === 1 ? 3 : Math.min(6, 2 * nights(d[0])));
        for (const id of ids) { expect(seen.has(id), `${slug}: ${id} twice or also included`).toBe(false); seen.add(id); } // seen starts with every included thing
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
  it("the live database gets the same add-ons and prices (migration 0022)", () => {
    const sql = readFileSync(new URL("../migrations/0022_thing_trip_addons.sql", import.meta.url), "utf8");
    // The experts' small fixes (Dulan, 2026-12-13): Hurulu joins The Full Island's day 2 in migration 0049, with its "On your trip" price.
    const sql49 = readFileSync(new URL("../migrations/0049_expert_small_fixes.sql", import.meta.url), "utf8");
    for (const o of O.filter((y) => y.onTrip)) expect(o.experienceId === "hurulu" ? sql49 : sql, o.experienceId).toContain(`SELECT '${o.experienceId}', ${o.position}, 'On your trip'`);
    // Trips rebuilt in migration 0032 (decisions.md 2026-12-11) get their add-ons there, with the day's own add-ons first.
    const sql32 = readFileSync(new URL("../migrations/0032_slow_trip_routes.sql", import.meta.url), "utf8"), REBUILT = ["tea-hills-trains", "deep-dive", "hills-sea-breeze"];
    // The thing each trip is named for left these days' add-ons in migration 0038 (now included, Dulan 2026-12-12).
    const sql38 = readFileSync(new URL("../migrations/0038_named_thing_included.sql", import.meta.url), "utf8");
    const NAMED: Record<string, string> = { "wildlife-birds main 3": "bundala", "kandy-perahera main 2": "esala-perahera", "surf-chill w 3": "weligama-surf", "grand-island main 1": "anuradhapura" };
    // Trips without Elpitiya are rebuilt whole in migration 0044 (Dulan, 2026-12-12); no-elpitiya-migration.test.ts checks them against the seed.
    const sql44 = readFileSync(new URL("../migrations/0044_no_elpitiya.sql", import.meta.url), "utf8");
    // The wildlife trips are rebuilt whole in 0046 (Dulan, 2026-12-13); south-wildlife.test.ts checks them against the seed.
    const sql46 = readFileSync(new URL("../migrations/0046_south_wildlife_trips.sql", import.meta.url), "utf8");
    // The slow trips are rebuilt whole in 0047 (answer 8, Dulan 2026-12-13); slow-stays.test.ts checks them against the seed.
    const sql47 = readFileSync(new URL("../migrations/0047_slow_no_one_night.sql", import.meta.url), "utf8");
    for (const [slug, vs] of Object.entries(A)) for (const [v, ps] of Object.entries(vs)) for (const [p, ids] of Object.entries(ps))
      if (sql44.includes(`DELETE FROM "trip_days" WHERE "trip_slug" IN (`) && new RegExp(`DELETE FROM "trip_days" WHERE "trip_slug" IN \\([^)]*'${slug}'`).test(sql44)) continue;
      else if (new RegExp(`DELETE FROM "trip_days" WHERE "trip_slug" IN \\([^)]*'${slug}'`).test(sql46)) continue;
      else if (new RegExp(`DELETE FROM "trip_days" WHERE "trip_slug" IN \\([^)]*'${slug}'`).test(sql47)) continue;
      else if (`${slug} ${v} ${p}` === "full-island main 2") expect(sql49).toContain(`"add_ons" = ARRAY[${ids.map((i) => `'${i}'`).join(",")}]::text[]`);
      else if (REBUILT.includes(slug)) expect(sql32, `${slug} ${p}`).toContain(`ARRAY[${[...(daysOf(slug, v)[+p][5] as string[]), ...ids].map((i) => `'${i}'`).join(",")}]::text[])`);
      else if (NAMED[`${slug} ${v} ${p}`]) expect(sql38, `${slug} ${p}`).toContain(`"add_ons" = array_remove("add_ons", '${NAMED[`${slug} ${v} ${p}`]}') WHERE "trip_slug" = '${slug}' AND "variant" = '${v}' AND "position" = ${p};`);
      else expect(sql, `${slug} ${p}`).toContain(`unnest(ARRAY[${ids.map((i) => `'${i}'`).join(",")}]::text[]) WITH ORDINALITY u(x, n) WHERE NOT x = ANY("add_ons") ORDER BY n) WHERE "trip_slug" = '${slug}' AND "variant" = '${v}' AND "position" = ${p};`);
  });
});
