// Regression WP1-12 (tourism correctness; research/kotiya-2/wp0/05-plan.md §4, 06-tourism-panel.md §2 C, 07-defects.md N9). The panel
// was AI reviewers, not people. Each test uses the panel's own answers and failed before the fix:
// F-17 a second tile dropped (no stay for it), status still "exact", no conflict;
// F-16 a one-tile guest: the trip has things for the tile, or a typed reason the checker tests;
// F-18 the reason line counted side tags ("Tea hills on 6 days" with 2 days in the hills);
// F-19 "Leopards and Lagoons: Wilpattu safari and Kalpitiya lagoon days" with no safari or lagoon thing planned (review: a busy
// day in the region was not enough);
// N9 a trip of a route type out of season in the month said "June is a good month".
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import type { Itinerary } from "../types";
import { tileServed } from "../validate/rules";
import { validate } from "../validate/validate";
import { fitExtras } from "../repair/repair";
import { dayCost } from "../validate/count";
import { SOFT } from "../rules/soft";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple: Pick<Answers, "who" | "ages" | "start"> = { who: "couple", ages: [35, 33], start: null };
const S09: Answers = { who: "honeymoon", ages: [30, 29], tiles: ["beach", "tea"], nights: 9, month: 11, start: null };
const S14: Answers = { ...couple, tiles: ["beach", "hist"], nights: 7, month: null, start: "2026-12-28" };
const S01: Answers = { ...couple, tiles: [], nights: 10, month: 0 };
const S07: Answers = { who: "family", ages: [45, 43, 16, 14], tiles: ["adv"], nights: 8, month: 3, start: null };
const ONE_TILE: Answers[] = [
  { ...couple, tiles: ["ayur"], nights: 14, month: 2 }, // S11
  { who: "slow", ages: [68, 66], tiles: ["ayur"], nights: 14, month: 11, start: null }, // B1
  { ...couple, tiles: ["beach"], nights: 7, month: 5 }, // S05
  S07,
  { ...couple, tiles: ["coastal"], nights: 21, month: 0 }, // S15
  { ...couple, tiles: ["loc"], nights: 10, month: 7 },
  { who: "family", ages: [40, 38, 10, 7], tiles: ["adv"], nights: 7, month: 5, start: null },
  // from the WP1-07 grid: nothing for the tile planned (before WP1-12 "exact", with no word about it)
  { ...couple, tiles: ["tea"], nights: 3, month: 0 }, // a night in the hills and nothing for tea planned; now it says "noFit" (nothing fits at the pace; Dulan 2026-12-27)
  { who: "family", ages: [40, 38, 10, 7], tiles: ["ayur"], nights: 5, month: 0, start: null }, // "noneNear": nothing for Ayurveda near the stays suits this family
];
const thingDays = (it: Itinerary, tile: string) => it.days.filter((d) => d.items.some((i) => i.kind !== "free" && k.things[i.thing]?.tags[tile] === "primary")).length;
const checked = (r: PlanResult, a: Answers) => r.options.map((o) => validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights })).map((v) => `${v.rule} ${v.at}`));

/** Every tile the guest picked is served by Best match, or has a typed record and a conflict, and then the status is not "exact". */
function expectTilesHonest(a: Answers, r: PlanResult) {
  const best = r.options[0].itinerary;
  const missing = a.tiles.filter((t) => !tileServed(best, k, t));
  for (const t of missing) {
    expect(best.unresolved.some((u) => u.kind === "tile" && u.ref === t), `${t}: typed record`).toBe(true);
    expect(r.conflicts.some((c) => c.params.tile === k.tags[t].name), `${t}: conflict`).toBe(true);
  }
  if (missing.length) expect(r.status).not.toBe("exact");
  expect(checked(r, a).flat()).toEqual([]);
  return missing;
}

describe("WP1-12 honest tiles, status and reasons", () => {
  it("F-17: S09 (honeymoon, beach + tea, 9 N December) has no night in the hills: Tea hills is said and the status is not exact", () => {
    const r = planTrips(S09, k);
    expect(expectTilesHonest(S09, r)).toEqual(["tea"]);
    expect(r.conflicts).toContainEqual({ key: "tileNoStop", params: { tile: "Tea hills" } });
    expect(r.status).toBe("alternatives");
  });

  it("F-17: S14 (beach + history, 7 N from 28 December) has no night in the old cities: Temples and kings is said", () => {
    const r = planTrips(S14, k);
    expect(expectTilesHonest(S14, r)).toContain("hist");
  });

  it("F-16: one-tile guests get things for their tile, or a typed reason the checker tests", () => {
    for (const a of ONE_TILE) {
      const r = planTrips(a, k);
      for (const o of r.options) {
        const t = a.tiles[0], it = o.itinerary;
        const why = `${JSON.stringify(a)} ${o.role}`;
        if (tileServed(it, k, t)) expect(it.unresolved.filter((u) => u.kind === "tile"), why).toEqual([]);
        else expect(it.unresolved.some((u) => u.kind === "tile" && u.ref === t), why).toBe(true);
        // a non-beach tile served means at least one day with a thing for it
        if (t !== "beach" && tileServed(it, k, t)) expect(thingDays(it, t), why).toBeGreaterThan(0);
      }
      expectTilesHonest(a, r);
    }
  });

  it("F-18: the reason's tile and days are the days with a thing whose main tag is that tile (S01, S09, S14)", () => {
    for (const a of [S01, S09, S14, ...ONE_TILE]) {
      const r = planTrips(a, k);
      for (const o of r.options) {
        const tr = o.reasons.find((x) => x.key === "tiles");
        if (!tr) continue;
        const tile = Object.keys(k.tags).find((id) => k.tags[id].name === tr.params.tile)!;
        expect(tr.params.days, `${JSON.stringify(a)} ${o.role} ${tile}`).toBe(thingDays(o.itinerary, tile));
      }
    }
    // S01's Slower pace said "Tea hills on 6 days" with 2 days in the hills
    const slower = planTrips(S01, k).options.find((o) => o.role === "slower")!;
    const tr = slower.reasons.find((x) => x.key === "tiles")!;
    expect(tr).toBeDefined();
    expect(tr.params.tile === "Tea hills" && tr.params.days === 6).toBe(false);
  });

  it("F-19: a name or plain line says safari, leopards, elephants, wildlife, rainforest, Wilpattu or lagoon only with a planned thing that does it", () => {
    // the review's own lists (review 2: a whale trip, Sinharaja or the baby elephant home is no safari), written here again
    const SAFARI = ["yala", "udawalawe", "minneriya", "kaudulla", "wasgamuwa", "kumana-safari", "gal-oya-boat-safari", "hurulu", "wilpattu-leopard-safari", "bundala"];
    const LEOPARD = ["yala", "wilpattu-leopard-safari", "kumana-safari"];
    const promises = (it: Itinerary) => {
      const items = it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => ({ id: i.thing, region: k.stops[d.stop]?.region, words: `${i.thing} ${k.things[i.thing]?.name ?? ""}` })));
      const has = (f: (x: (typeof items)[number]) => boolean) => items.some(f);
      const txt = `${it.name} | ${it.plainLine}`, bad: string[] = [];
      if (/\bsafaris?\b/i.test(txt) && !has((x) => SAFARI.includes(x.id))) bad.push("safari");
      if (/\bleopards?\b/i.test(txt) && !has((x) => LEOPARD.includes(x.id))) bad.push("leopards");
      if (/\belephants?\b/i.test(txt) && !has((x) => /elephant|udawalawe|minneriya|kaudulla|pinnawala/i.test(x.words))) bad.push("elephants");
      if (/\bwildlife\b/i.test(txt) && !has((x) => k.things[x.id]?.tags.wild === "primary")) bad.push("wildlife");
      if (/\brainforest\b/i.test(txt) && !has((x) => /rainforest/i.test(x.words) || x.region === "rainforest")) bad.push("rainforest");
      if (/\bwilpattu\b/i.test(txt) && !has((x) => x.id === "wilpattu-leopard-safari")) bad.push("Wilpattu");
      if (/\blagoons?\b/i.test(txt) && !has((x) => /lagoon/i.test(x.words) && x.region === "north-west")) bad.push("lagoon");
      return bad;
    };
    const cases: Answers[] = [
      S07, { ...couple, tiles: ["hist"], nights: 8, month: 5 },
      // review 1's two Best matches: Kalpitiya and Sigiriya with only birds and kitesurfing planned in the north-west ("Leopards and
      // Lagoons: Wilpattu safari and Kalpitiya lagoon days"), and "The Whole Island, Slowly" ("... safari ...") with no safari planned
      { ...couple, tiles: [], nights: 8, month: 4 },
      { who: "honeymoon", ages: [30, 29], tiles: ["loc"], nights: 18, month: 0, start: null },
      // review 2's three: "... safari ..." with only whales planned; with only Sinharaja and the baby elephant home; "Into the Wild:
      // Safaris, elephants and rainforest" with only Sinharaja and Kataragama
      { who: "honeymoon", ages: [30, 29], tiles: ["beach"], nights: 18, month: 0, start: null },
      { who: "family", ages: [40, 38, 10, 7], tiles: ["wild"], nights: 18, month: 0, start: null },
      { who: "family", ages: [40, 38, 10, 7], tiles: ["hist", "wild", "beach"], nights: 10, month: 6, start: null },
    ];
    for (const a of cases) for (const o of planTrips(a, k).options) {
      expect(promises(o.itinerary), `${JSON.stringify(a)} ${o.role}: ${o.itinerary.name} / ${o.itinerary.plainLine}`).toEqual([]);
    }
    // Kalpitiya 3 nights with no lagoon thing planned: slow travellers, Ayurveda, 7 nights, January (S07's Slower pace was such a trip,
    // with nothing for Adventure there; since WP1-15 review another trip takes its place)
    const kal = planTrips({ who: "slow", ages: [68, 66], tiles: ["ayur"], nights: 7, month: 0, start: null }, k).options
      .find((o) => o.itinerary.stays.some((s) => s.stop === "kalpitiya") && !o.itinerary.days.some((d) => d.items.some((i) => i.thing?.includes("lagoon"))));
    expect(kal).toBeDefined();
    expect(kal!.itinerary.name).not.toBe("Leopards and Lagoons");
  });

  it("Keep Relaxed limits (Dulan 2026-12-27): a thing for an unserved tile never takes a day past the guest's pace", () => {
    // the review's case: a family on Relaxed, Temples and kings + Wildlife + Beaches, 10 N January got Horton Plains "for Wildlife" at
    // Nuwara Eliya on a 520-minute day (Relaxed: 360 planned, 1 h of it free, 180 of road then; 240 since 2026-12-31) and still no safari base ("noStop")
    for (const month of [0, 2]) {
      const a: Answers = { who: "family", ages: [40, 38, 10, 7], tiles: ["hist", "wild", "beach"], nights: 10, month, start: null };
      const p = toProfile(a);
      expect(p.pace).toBe("relaxed");
      for (const o of planTrips(a, k).options) {
        const it = o.itinerary;
        const free = SOFT.relaxedFreeMinutes.value;
        for (const d of it.days) {
          const c = dayCost(d, k);
          const things = d.items.filter((i) => i.kind !== "free").map((i) => i.thing);
          // one thing alone keeps no free hour (WP3; Dulan 2026-12-31, "Yes, let the safari go over")
          const cap = Math.min(p.dayCap, 600) - (d.from === d.stop && things.length > 1 ? free : 0);
          if (c.total > cap || c.drive > p.driveCap) expect(things.filter((id) => p.tiles.some((t) => t !== "beach" && k.things[id]?.tags[t] === "primary")), `${month} ${o.role} day ${d.n}`).toEqual([]);
        }
      }
    }
  });

  it("repaired and unrepaired trips offer the same extras: an extra that serves a tile said not to fit is kept (fitExtras; review 2)", () => {
    // before: repair's fitExtras checked an extra against the trip's "noFit" tile record, which the extra makes false, and dropped it
    // only stops in the hills: the one-night Nuwara Eliya trip plans nothing for Tea hills (noFit) and is the only trip left (WP1-13
    // review 2: a thin trip is shown only when no other trip is left)
    const hillsOnly = Object.keys(k.stops).filter((s) => s !== "airport" && k.stops[s].region !== "hills");
    const cases: Answers[] = [{ ...couple, tiles: ["tea"], nights: 3, month: 0, exclude: hillsOnly }, S09, ...ONE_TILE];
    let serving = 0;
    for (const a of cases) for (const o of planTrips(a, k).options) {
      const it = o.itinerary, g = guestOf({ ...toProfile(a), nights: it.totalNights });
      const misses = it.unresolved.filter((u) => u.kind === "tile" && u.reason !== "noStop");
      serving += Object.values(o.extras).flat().filter((id) => misses.some((u) => k.things[id]?.tags[u.ref] === "primary")).length;
      // every stop checked again, as after a repair round that changed all days
      expect(fitExtras({ itinerary: it, extras: o.extras }, { ...it, days: [] }, k, g), `${JSON.stringify(a)} ${o.role}`).toEqual(o.extras);
    }
    expect(serving).toBeGreaterThan(0);
  });

  it("N9: a trip of a route type out of season in the month says so in its season reason", () => {
    // the WP1-09 fixture: only Leopards and Lagoons is in season, and every road into the north-west is refused, so the June trip
    // comes from a route type out of season (07-defects.md N9: it said "June is a good month")
    const kn: Knowledge = JSON.parse(JSON.stringify(k));
    for (const [id, s] of Object.entries(kn.skeletons)) if (id !== "leopards-and-lagoons") s.months = [];
    const NW = ["kalpitiya", "wilpattu"];
    kn.legs = [...kn.legs.filter((l) => NW.includes(l.a) || NW.includes(l.b)).map((l) => ({ ...l, allowed: false })), ...kn.legs];
    const a: Answers = { ...couple, tiles: ["hist"], nights: 8, month: 5 };
    const r = planTrips(a, kn);
    expect(r.options.length).toBeGreaterThan(0);
    for (const o of r.options) {
      const src = o.itinerary.source;
      const sk = src.kind === "built" ? kn.skeletons[src.skeleton] : undefined;
      if (sk && !sk.months.includes(5)) expect(o.reasons.map((x) => x.key), o.role).toContain("seasonRoute");
      expect(o.reasons.map((x) => x.key)).not.toContain(sk && !sk.months.includes(5) ? "season" : "none");
    }
    // on today's data: wildlife first in June uses a route type out of season, and says so
    const w = planTrips({ ...couple, tiles: ["wild"], nights: 7, month: 5 }, k);
    for (const o of w.options) {
      const src = o.itinerary.source;
      const sk = src.kind === "built" ? k.skeletons[src.skeleton] : undefined;
      if (sk && !sk.months.includes(5)) expect(o.reasons.map((x) => x.key)).toContain("seasonRoute");
    }
  }, 300_000);
});
