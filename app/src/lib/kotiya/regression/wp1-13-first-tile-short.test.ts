// Regression WP1-13 (defects N1 and A14; research/kotiya-2/wp0/07-defects.md, evidence/new-first-tile-gap.test.ts). A couple with
// "history first", 5 nights in January or February, got no night in the old cities, and "wildlife first", 3 nights, no night at a
// safari base: short routes existed only up to 4 nights and only in the culture, south-coast and hills regions "near the airport"
// (Dulan 2026-12-17, Q2), and the 5-7 night route type with old cities needs 6 nights once the two airport nights are added.
// Dulan 2026-12-27 ("I think we can offer better trips for short time travelers by limited stops to interested areas"; "Always, few
// stops"): a short trip (3 to SOFT.shortTripMax nights) of a guest with tiles has one or two stops in the areas of the guest's
// interests, with a planned thing for the first tile; a guest with no tile keeps the 3-4 night trips near the airport.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { OTHER_NAME, SHORT_NAME } from "../repair/repair";
import { SOFT } from "../rules/soft";
import { validate } from "../validate/validate";
import en from "../../../../messages/en.json";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 5, month: 0, start: null, ...o });
/** The test's own reading of the first-tile stops (Dulan 2026-12-19, answer 2), from the stop data, not the engine's helper. */
const OWN: Record<string, (s: Knowledge["stops"][string]) => boolean> = {
  hist: (s) => s.region === "culture",
  wild: (s) => s.roles.includes("safari-base"),
  tea: (s) => s.region === "hills",
  beach: (s) => s.kind === "beach",
};
const hasStop = (stays: { stop: string; nights: number }[], tile: string) => stays.some((s) => s.nights > 0 && OWN[tile](k.stops[s.stop]));
const planned = (o: PlanResult["options"][number]) => o.itinerary.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));
const isShort = (o: PlanResult["options"][number]) => o.itinerary.source.kind === "built" && o.itinerary.source.skeleton.startsWith("short:");
/** The test's own "near": at the stop, or a side trip of at most sideTripMax. */
const near = (id: string, s: string) => {
  const t = k.things[id] ?? Object.values(k.things).find((x) => x.id === id)!;
  return t.stop === s || (t.driveStop === s && (t.driveMinutes ?? Infinity) <= SOFT.sideTripMax.value) || (t.drives[s] ?? Infinity) <= SOFT.sideTripMax.value;
};
/** A stop in the area of one of the tiles: a thing near it whose main tag is a tile (Beaches: a beach stop). */
const interestStop = (s: string, tiles: string[]) =>
  (tiles.includes("beach") && k.stops[s].kind === "beach") ||
  Object.values(k.things).some((t) => tiles.some((tile) => t.tags[tile] === "primary") && near(t.id, s));

describe("WP1-13 short trips go to the guest's interests (N1, A14; Dulan 2026-12-27)", () => {
  it("couple, January and February, 3-7 nights: every option has a stop for the first tile, at the asked nights, and passes the checker", () => {
    const bad: string[] = [], missing: string[] = [];
    for (const tile of ["hist", "wild", "tea", "beach"]) for (const month of [0, 1]) for (let nights = 3; nights <= 7; nights++) {
      const a = couple({ tiles: [tile], nights, month });
      const r = planTrips(a, k);
      const tag = `${tile} ${nights}N m${month}`;
      if (!r.options.length) { bad.push(`${tag}: no option`); continue; }
      if (r.nights !== nights) bad.push(`${tag}: ${r.nights} nights`);
      const best = r.options[0];
      // Tea hills in 3 nights: one night in the hills leaves no time for a tea thing, so that thin trip is not shown (Dulan
      // 2026-12-27, "Park only if activity"); the nearer trip plans a tea thing near Kandy and says the hills are missing
      if (r.conflicts.some((c) => c.key === "firstTileMissing")) {
        missing.push(tag);
        if (r.status !== "alternatives" || !planned(best).some((id) => k.things[id]?.tags[tile] === "primary")) bad.push(`${tag}: firstTileMissing, ${r.status}`);
        continue;
      }
      // a short trip serves the first tile with a planned thing (Beaches: the stop), or says why (tileNoFit / tileNoneNear)
      if (tile !== "beach" && !planned(best).some((id) => k.things[id]?.tags[tile] === "primary") && !r.conflicts.some((c) => c.key === "tileNoFit" || c.key === "tileNoneNear"))
        bad.push(`${tag}: nothing for ${tile} planned and not said`);
      for (const o of r.options) {
        if (!hasStop(o.itinerary.stays, tile)) bad.push(`${tag} ${o.role}: ${o.itinerary.stays.map((s) => s.stop + s.nights).join(">")}`);
        const v = validate(o.itinerary, k, guestOf({ ...toProfile(a), nights: o.itinerary.totalNights }));
        if (v.length) bad.push(`${tag} ${o.role}: ${v.map((x) => x.rule).join(",")}`);
      }
    }
    expect(bad).toEqual([]);
    expect(missing).toEqual(["tea 3N m0", "tea 3N m1"]);
  }, 120_000);

  it("Relaxed guests, Wildlife first, 3 nights: no park without a wildlife activity; the nearer trip plans one (Dulan 2026-12-27, \"Park only if activity\")", () => {
    // before: airport > Udawalawe > airport (680 min of driving) or Hikkaduwa > Udawalawe > airport (710 min) with nothing for
    // Wildlife planned, and the Bentota trip with a wildlife thing dropped
    const bad: string[] = [];
    for (const g of [{ who: "family" as const, ages: [40, 38, 10, 7] }, { who: "slow" as const, ages: [68, 66] }])
      for (const tiles of [["wild"], ["wild", "beach"]]) for (const month of [0, 5, 10, null]) {
        const r = planTrips(couple({ ...g, tiles, nights: 3, month }), k);
        const tag = `${g.who} ${tiles.join("+")} m${month}`;
        if (!r.options.length) { bad.push(`${tag}: no option`); continue; }
        if (!planned(r.options[0]).some((id) => k.things[id]?.tags.wild === "primary")) bad.push(`${tag}: Best plans nothing for Wildlife`);
        for (const o of r.options) if (hasStop(o.itinerary.stays, "wild") && !planned(o).some((id) => k.things[id]?.tags.wild === "primary"))
          bad.push(`${tag} ${o.role}: ${o.itinerary.stays.map((s) => s.stop + s.nights).join(">")} without a wildlife activity`);
      }
    expect(bad).toEqual([]);
  }, 120_000);

  it("a far stop in a short trip plans a thing for the guest's tiles (Dulan 2026-12-27, \"Park only if activity\"; review 3)", () => {
    // before: slow pair, Beaches first, May, 5 and 6 nights: Best airport > Polonnaruwa 2 N (nothing planned; it counted as an
    // interest area for water sports at Pasikudah, within 2 h, never planned) > Bentota, 770 min of driving
    const air = (s: string) => k.legs.find((l) => (l.a === "airport" && l.b === s) || (l.b === "airport" && l.a === s))?.minutes ?? Infinity;
    const bad: string[] = [];
    const cases: Answers[] = [];
    for (const nights of [3, 4, 5, 6]) for (const month of [0, 4, 5, 10]) {
      cases.push(couple({ who: "slow", ages: [68, 66], tiles: ["beach"], nights, month }));
      cases.push(couple({ who: "family", ages: [40, 38, 10, 7], tiles: ["wild", "beach"], nights, month }));
      cases.push(couple({ tiles: ["tea", "hist"], nights, month }));
    }
    for (const a of cases) for (const o of planTrips(a, k).options) {
      if (!isShort(o)) continue;
      for (const { stop, nights } of o.itinerary.stays) {
        if (!nights || stop === "airport" || air(stop) <= SOFT.airportDrive.value || (a.tiles.includes("beach") && k.stops[stop].kind === "beach")) continue;
        const ok = o.itinerary.days.some((d) => (d.stop === stop || d.from === stop) && d.items.some((i) => i.kind !== "free" && a.tiles.some((t) => k.things[i.thing]?.tags[t] === "primary")));
        if (!ok) bad.push(`${a.who} ${a.tiles.join("+")} ${a.nights}N m${a.month} ${o.role}: ${o.itinerary.stays.map((x) => x.stop + x.nights).join(">")} (${stop})`);
      }
    }
    expect(bad).toEqual([]);
  }, 180_000);

  it("a stopover is not an idle interest stop: Relaxed Tea 5 N keeps Kandy 1 > Nuwara Eliya (review 4)", () => {
    // after review 3: Kandy (210 min from the airport, 1 night, nothing for Tea hills) on the way to Nuwara Eliya (airport to Nuwara
    // Eliya 330 min, over the 180 min airport day) made the trip thin; the guests got Kandy 3, no hills, firstTileMissing
    const bad: string[] = [];
    for (const g of [{ who: "family" as const, ages: [40, 38, 10, 7] }, { who: "slow" as const, ages: [68, 66] }]) for (const month of [4, 5, 10]) {
      const r = planTrips(couple({ ...g, tiles: ["tea"], nights: 5, month }), k);
      const best = r.options[0];
      if (!best || !hasStop(best.itinerary.stays, "tea") || r.conflicts.some((c) => c.key === "firstTileMissing"))
        bad.push(`${g.who} m${month}: ${r.status} ${best?.itinerary.stays.map((x) => x.stop + x.nights).join(">")}`);
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("a stopover must be on the way: no airport > Wilpattu 1 (nothing planned) > Sigiriya for History (review 5)", () => {
    // after review 4: airport to Sigiriya is 230 min (over the 180 min airport day), so Wilpattu counted as a stopover, though going
    // through it is 400 min (170 more); a 1-night far stop the guest did not ask for, with nothing planned for a tile, off the way
    const air = (a: string, b: string) => k.legs.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))?.minutes ?? Infinity;
    const bad: string[] = [];
    for (const g of [{ who: "family" as const, ages: [40, 38, 10, 7] }, { who: "slow" as const, ages: [68, 66] }]) for (const nights of [5, 6]) for (const month of [0, 5, 10]) {
      const a = couple({ ...g, tiles: ["hist"], nights, month });
      for (const o of planTrips(a, k).options) {
        if (!isShort(o)) continue;
        const st = o.itinerary.stays;
        st.forEach(({ stop, nights: n }, i) => {
          if (n !== 1 || stop === "airport" || air("airport", stop) <= SOFT.airportDrive.value) return;
          const prev = st[i - 1]?.stop ?? "airport", next = st[i + 1]?.stop ?? "airport";
          const detour = air(prev, stop) + air(stop, next) - air(prev, next);
          const used = o.itinerary.days.some((d) => (d.stop === stop || d.from === stop) && d.items.some((x) => x.kind !== "free" && a.tiles.some((t) => k.things[x.thing]?.tags[t] === "primary")));
          if (!used && detour > SOFT.stopoverDetour.value) bad.push(`${g.who} ${nights}N m${month} ${o.role}: ${st.map((x) => x.stop + x.nights).join(">")} (${stop} +${detour} min)`);
        });
      }
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("a thin trip is dropped while another trip is left, also when no trip serves the first tile (review 4)", () => {
    // after review 3: Relaxed Tea 3 N, May: airport > Nuwara Eliya 1 > airport (660 min, nothing for Tea hills) was the Alternative
    const bad: string[] = [];
    for (const g of [{ who: "family" as const, ages: [40, 38, 10, 7] }, { who: "slow" as const, ages: [68, 66] }]) for (const month of [0, 4, 5, 10]) {
      const r = planTrips(couple({ ...g, tiles: ["tea"], nights: 3, month }), k);
      const idle = r.options.filter((o) => hasStop(o.itinerary.stays, "tea") && !planned(o).some((id) => k.things[id]?.tags.tea === "primary"));
      if (idle.length && idle.length < r.options.length) for (const o of idle) bad.push(`${g.who} m${month} ${o.role}: ${o.itinerary.stays.map((x) => x.stop + x.nights).join(">")}`);
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("a short trip of a guest with tiles has one or two stops, each in the area of a tile", () => {
    const bad: string[] = [];
    let shorts = 0;
    const cases: Answers[] = [];
    for (const tiles of [["wild"], ["tea"], ["adv"], ["ayur"], ["hist", "beach"], ["wild", "beach"]]) for (const nights of [3, 4, 5, 6]) cases.push(couple({ tiles, nights, month: 2 }));
    for (const a of cases) for (const o of planTrips(a, k).options) {
      if (!isShort(o)) continue;
      shorts++;
      const stops = [...new Set(o.itinerary.stays.map((s) => s.stop).filter((s) => s !== "airport"))];
      if (stops.length > 2) bad.push(`${a.tiles} ${a.nights}N: ${stops.length} stops`);
      for (const s of stops) if (!interestStop(s, a.tiles)) bad.push(`${a.tiles} ${a.nights}N ${o.role}: ${s} is not in the area of ${a.tiles}`);
    }
    expect(shorts).toBeGreaterThan(20);
    expect(bad).toEqual([]);
  }, 120_000);

  it("Adventure first, 3 nights: the short trip goes to the interest, not only near the airport (before: old cities only)", () => {
    // before WP1-13 the short regions were culture, south-coast and hills only; Kitulgala (rafting) is in the rainforest region
    const r = planTrips({ who: "friends", ages: [28, 29, 30], tiles: ["adv"], nights: 3, month: 0, start: null }, k);
    expect(r.options.some((o) => o.itinerary.stays.some((s) => k.stops[s.stop]?.region === "rainforest"))).toBe(true);
  }, 60_000);

  it("no tile: short trips stay 3-4 nights near the airport (Q2), and 5 nights is not a short trip", () => {
    const near = ["culture", "south-coast", "hills"];
    for (const nights of [3, 4]) for (const o of planTrips(couple({ tiles: [], nights }), k).options) {
      if (!isShort(o)) continue;
      for (const s of o.itinerary.stays) if (s.stop !== "airport") expect(near).toContain(k.stops[s.stop].region);
    }
    for (const o of planTrips(couple({ tiles: [], nights: 5 }), k).options) expect(isShort(o)).toBe(false);
  }, 60_000);

  it("history first, 5 nights, January: a night in the old cities; a 5-6 night short trip is named as a trip no route type fits", () => {
    const r = planTrips(couple({}), k);
    expect(hasStop(r.options[0].itinerary.stays, "hist")).toBe(true);
    expect(r.options[0].itinerary.totalNights).toBe(5);
    const shorts = r.options.filter(isShort);
    expect(shorts.length).toBeGreaterThan(0);
    // "A Short Escape" is for 3-4 nights (Dulan 2026-12-19, question 3)
    for (const o of shorts) expect(o.itinerary.name).toBe(OTHER_NAME);
  }, 60_000);

  it("wildlife first, 3 nights, January: a night at a safari base, named A Short Escape", () => {
    const r = planTrips(couple({ tiles: ["wild"], nights: 3 }), k);
    expect(r.nights).toBe(3);
    expect(hasStop(r.options[0].itinerary.stays, "wild")).toBe(true);
    expect(r.options[0].itinerary.name).toBe(SHORT_NAME);
  }, 60_000);

  it("a trip that cannot have the stop says so: typed firstTileMissing, not exact, a guest line", () => {
    const culture = Object.values(k.stops).filter((s) => s.region === "culture").map((s) => s.id);
    const r = planTrips(couple({ exclude: culture }), k);
    expect(r.options.length).toBeGreaterThan(0);
    expect(r.status).toBe("alternatives");
    expect(r.conflicts.some((c) => c.key === "firstTileMissing")).toBe(true);
    for (const o of r.options) {
      expect(hasStop(o.itinerary.stays, "hist")).toBe(false);
      expect(o.itinerary.unresolved.some((u) => u.kind === "firstTile" && u.ref === "hist")).toBe(true);
    }
    expect((en as { Kotiya2: { reason: Record<string, string> } }).Kotiya2.reason.firstTileMissing).toMatch(/first choice/);
  }, 60_000);
});
