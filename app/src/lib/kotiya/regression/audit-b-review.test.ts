// Regression audit B review (2026-12-28): the checker's noFit proof (validate/rules.ts dayTakes) read a day differently from the
// scheduler (schedule/days.ts), so it refused honest trips and accepted forged records.
// IMPORTANT: on a moving day a named must-do listed at the night's stop from far away was counted on the road (no room check in
// its slot), where the scheduler counts it at the stop. Family 40/38/14, Local life + Adventure, 21 nights, December, Kandy and
// Sigiriya asked for, must-do Wilpattu: the checker said Wilpattu fits day 19 Kandy -> Anuradhapura and refused 124 honest trips.
// MINOR 1: Relaxed keeps its free hour only on a full day at a stop (not day 1 at the airport), as the scheduler does.
// MINOR 2: open or closed is judged per day of the trip, not by the arrival month.
// MINOR 3: after the final check drops the option with the first tile's stop, Best match does not say "no trip ... fits".
import { beforeAll, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import { guestOf, toProfile, type Answers } from "@/lib/kotiya/profile/profile";
import type { Itinerary, Unresolved } from "@/lib/kotiya/types";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

const refused = vi.hoisted(() => [] as { rule: string; at: string }[]);
vi.mock("@/lib/kotiya/validate/validate", async (io) => {
  const real = await io<typeof import("@/lib/kotiya/validate/validate")>();
  return { ...real, validate: (...args: Parameters<typeof real.validate>) => { const v = real.validate(...args); refused.push(...v); return v; } };
});
const { planTrips } = await import("@/lib/kotiya/plan");
const { validate } = await import("@/lib/kotiya/validate/validate");

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
const prim = (tile: string) => (id: string) => k.things[id]?.tags[tile] === "primary";
function forgeTile(it: Itinerary, tile: string): Itinerary {
  const u: Unresolved = { kind: "tile", ref: tile, reason: "noFit" };
  return { ...it, days: it.days.map((d) => ({ ...d, items: d.items.filter((i) => !prim(tile)(i.thing)) })), unresolved: [...it.unresolved, u] };
}

describe("audit B review: the noFit proof reads a day as the scheduler does", () => {
  it("IMPORTANT: a named must-do listed far from the night's stop is counted at the stop on a moving day; no honest trip is refused", () => {
    refused.length = 0;
    const a = { who: "family", ages: [40, 38, 14], tiles: ["loc", "adv"], nights: 21, month: 11, start: null, include: ["kandy", "sigiriya"], mustDo: ["wilpattu-leopard-safari"], chips: [] } as Answers;
    const r = planTrips(a, k);
    expect(r.options.length).toBeGreaterThan(0);
    expect(refused.filter((v) => v.rule === "mustDoKept")).toEqual([]);
  }, 60_000);

  it("MINOR 1: day 1 at the airport has no free hour; a slow guest's forged Local life noFit is refused when day 1 takes the thing", () => {
    const a = { who: "slow", ages: [70, 68], tiles: ["loc"], nights: 7, month: 0, start: null } as Answers;
    const it = planTrips(a, k).options[0].itinerary;
    const day1 = it.days[0].items.filter((i) => i.kind !== "free").map((i) => i.thing);
    expect(day1.some(prim("loc")), JSON.stringify(day1)).toBe(true);
    // only day 1 could take a Local life thing: every other day is made full
    const full = (d: Itinerary["days"][number]) => (d.n === 1 ? d : { ...d, items: [...d.items, { thing: "x", slot: "any", minutes: 0, kind: "free" as const }] });
    const forged = forgeTile({ ...it, days: it.days.map(full) }, "loc");
    // the Colombo tuk-tuk tour is the one Local life thing: day 1 with it counts 360 min, the Relaxed cap with no free hour
    expect(day1).toContain("colombo-tuk-tuk-tour");
    const kk = structuredClone(k);
    for (const [id, t] of Object.entries(kk.things)) if (id !== "colombo-tuk-tuk-tour" && t.tags.loc === "primary") kk.things[id] = { ...t, tags: { ...t.tags, loc: "secondary" } };
    expect(validate(forged, kk, guestAt(a, it.totalNights)).map((v) => v.rule)).toContain("tileServed");
  });

  it("MINOR 2: a thing closed in the arrival month but open on the trip's later days is not 'closed' for the whole trip", () => {
    const a = { who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null } as Answers;
    const it = planTrips(a, k).options[0].itinerary;
    const hist = it.days.flatMap((d) => d.items).map((i) => i.thing).filter(prim("hist"));
    // arrival on 28 January: the hist things are closed in January only (day 5 on is February)
    const kk = structuredClone(k);
    for (const id of Object.keys(kk.things)) if (prim("hist")(id)) kk.things[id] = { ...kk.things[id], monthScores: {}, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
    const later = { ...it, start: "2027-01-28", month: 0 };
    const forged = forgeTile(later, "hist");
    const g = guestAt({ ...a, start: "2027-01-28" } as Answers, it.totalNights);
    const fits = later.days.some((d) => d.n >= 5 && d.items.some((i) => hist.includes(i.thing)));
    expect(fits, "a hist thing planned on a February day").toBe(true);
    expect(validate(forged, kk, g).map((v) => v.rule)).toContain("tileServed");
  });
});
