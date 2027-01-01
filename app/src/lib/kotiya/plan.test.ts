import { SOFT } from "./rules/soft";
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import en from "../../../messages/en.json";
import { loadKnowledge, type Db } from "./knowledge/load";
import { kidsOk, type Knowledge } from "./knowledge/types";
import { guestOf, toProfile, type Answers } from "./profile/profile";
import { validate } from "./validate/validate";
import { timelineOk } from "./validate/rules";
import { assignSlots } from "./schedule/timeline";
import { dayCost } from "./validate/count";
import { expectFast } from "./testing/speed";
import { CHIPS_SHOWN, chipsFor, reasons, type Reason } from "./explain/explain";
import { planTrips, type PlanResult } from "./plan";
import { scoreItinerary } from "./rank/score";
import { candidateRoutes } from "./routing/routes";
import { OTHER_NAME, actsPlanned, buildItinerary, falseClaims } from "./repair/repair";

let k: Knowledge;
beforeAll(async () => {
  const d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  k = await loadKnowledge(d as unknown as Db);
}, 60_000);

const couple: Answers = { who: "couple", ages: [35, 33], tiles: ["beach", "hist"], nights: 14, month: 1, start: null };
const ROLES = ["best", "slower", "alternative"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TEXT: Record<string, string> = en.Kotiya2.reason;
const things = (r: PlanResult["options"][number]) => r.itinerary.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));

/** The key is under Kotiya2.reason and every {param} of its text is given. */
function expectReason(r: Reason) {
  expect(TEXT[r.key], r.key).toBeTypeOf("string");
  for (const [, name] of TEXT[r.key].matchAll(/\{(\w+)\}/g)) expect(r.params[name], `${r.key}.${name}`).toBeDefined();
}

/** Each option passes the checker for the guest at its own nights, and carries 2 reasons. */
function expectChecked(a: Answers, res: PlanResult) {
  const seen = res.options.map((o) => o.role);
  expect(seen).toEqual(ROLES.filter((x) => seen.includes(x as never)));
  for (const o of res.options) {
    const g = guestOf({ ...toProfile({ ...a, nights: null }), nights: o.itinerary.totalNights });
    expect(validate(o.itinerary, k, g)).toEqual([]);
    expect(o.reasons).toHaveLength(2);
    o.reasons.forEach(expectReason);
  }
  if (res.closest) expectReason(res.closest);
  res.conflicts.forEach(expectReason);
}

describe("planTrips (plan 2026-12-17 phase 3 task 9)", () => {
  it("14 nights, February, couple, beach + hist: 2 or 3 checked options in role order; Best match has no night in the old cities, so the status is alternatives (WP1-12, F-17)", () => {
    const res = planTrips(couple, k);
    expect(res.options.length).toBeGreaterThanOrEqual(2);
    expect(res.options.length).toBeLessThanOrEqual(3);
    expect(res.options[0].role).toBe("best");
    expectChecked(couple, res);
    for (const o of res.options) expect(o.itinerary.totalNights).toBe(14);
    // the second tile (Temples and kings) has no stay in Best match: said, and not "exact" (WP1-12, tourism panel F-17)
    expect(res.options[0].itinerary.unresolved).toContainEqual({ kind: "tile", ref: "hist", reason: "noStop" });
    expect(res.status).toBe("alternatives");
    expect(res).toMatchObject({ asked: 14, nights: 14, closest: null, conflicts: [{ key: "tileNoStop", params: { tile: "Temples and kings" } }] });
    expect(res.versions.data).toBe(k.version);
    expect(res.trace).toMatchObject({ who: "couple", tiles: ["beach", "hist"], month: 1, nights: 14 });
    expect(res.trace.passed).toBeGreaterThan(0);
    expect(res.trace.passed).toBeLessThanOrEqual(res.trace.built);
    expect(res.trace.built).toBeLessThanOrEqual(res.trace.routesTried);
    // a standard request: within the work budget (about 2 s, S12-16; seconds only with KOTIYA_TIMING=1)
    expectFast(res, "standard");
  });

  it("firstTileLead: hist then beach, January, 10 nights: Best match stays in the ancient cities or Kandy (final review I1)", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 10, month: 0, start: null };
    const res = planTrips(a, k);
    expectChecked(a, res);
    expect(res.options[0].itinerary.stays.some((s) => k.stops[s.stop]?.region === "culture")).toBe(true);
  });

  it("firstTileStop: hist then beach, January, 7 and 10 nights: every option has a night in the old cities (Dulan 2026-12-19, answer 2)", () => {
    for (const nights of [7, 10]) {
      const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights, month: 0, start: null };
      const res = planTrips(a, k);
      expect(res.options.length, `${nights} N`).toBeGreaterThan(0);
      expectChecked(a, res);
      expect(res.status, `${nights} N`).toBe("exact");
      for (const o of res.options) expect(o.itinerary.stays.some((s) => k.stops[s.stop]?.region === "culture"), `${nights} N ${o.role}`).toBe(true);
    }
  });

  it("firstTileStop: wild then beach, January, 7 nights: every option has a night at a safari base (Dulan 2026-12-19, answer 2)", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["wild", "beach"], nights: 7, month: 0, start: null };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    for (const o of res.options) expect(o.itinerary.stays.some((s) => k.stops[s.stop]?.roles.includes("safari-base")), o.role).toBe(true);
  });

  it("firstTileStop: beach then hist, January, 10 nights: Best match is still led by the beach (Dulan 2026-12-19, answer 2)", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["beach", "hist"], nights: 10, month: 0, start: null };
    const res = planTrips(a, k);
    expectChecked(a, res);
    const best = res.options[0].itinerary;
    const beach = best.stays.filter((s) => k.stops[s.stop]?.kind === "beach").reduce((n, s) => n + s.nights, 0);
    expect(beach * 2).toBeGreaterThan(best.totalNights);
  });

  it("firstTileStop: a route list cut at candidateLimit is searched again with a first-tile stop needed (hist + beach, January, 7 nights, a whale or surf must-do; review I-1)", () => {
    for (const m of ["whales", "weligama-surf"]) {
      const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 7, month: 0, start: null, mustDo: [m] };
      const res = planTrips(a, k);
      expectChecked(a, res);
      expect(res.conflicts.map((c) => c.key), m).not.toContain("firstTileMissing");
      expect(res.status, m).toBe("exact");
      for (const o of res.options) {
        expect(o.itinerary.stays.some((s) => k.stops[s.stop]?.region === "culture"), `${m} ${o.role}`).toBe(true);
        expect(things(o), `${m} ${o.role}`).toContain(m);
      }
      expectFast(res, "complex", m); // a must-do: complex request
    }
  });

  it("firstTileStop: the first choice wins over the season: wildlife first in June gets a safari stop and an honest season reason (Dulan 2026-12-19, N-1)", () => {
    const cases: Answers[] = [];
    for (const tiles of [["wild"], ["wild", "beach"]]) {
      cases.push({ who: "couple", ages: [35, 33], tiles, nights: 7, month: 5, start: null });
      cases.push({ who: "family", ages: [40, 38, 10, 7], tiles, nights: 7, month: 5, start: null });
    }
    for (const a of cases) {
      const why = JSON.stringify(a);
      const res = planTrips(a, k);
      expectChecked(a, res);
      expect(res.conflicts.map((c) => c.key), why).not.toContain("firstTileMissing");
      const best = res.options[0];
      expect(best.itinerary.stays.some((s) => k.stops[s.stop]?.roles.includes("safari-base")), why).toBe(true);
      // the route type may be out of season in June: then the season reason says so (WP1-12, defect N9)
      expect(best.reasons.some((r) => r.key === "season" || r.key === "seasonPoor" || r.key === "seasonRoute"), why).toBe(true);
      expectFast(res, "standard", why);
    }
  });

  it("firstTileStop: tea then beach, October, 5 nights: Best match has a night in the hills (Dulan 2026-12-19, N-1)", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["tea", "beach"], nights: 5, month: 9, start: null };
    const res = planTrips(a, k);
    expectChecked(a, res);
    expect(res.conflicts.map((c) => c.key)).not.toContain("firstTileMissing");
    expect(res.options[0].itinerary.stays.some((s) => k.stops[s.stop]?.region === "hills")).toBe(true);
    expectFast(res, "standard");
  });

  it("firstTileStop: when no trip has a stop for the first tile, the trips say why, the guest is told, status alternatives (Dulan 2026-12-19, answer 2)", () => {
    const kk: Knowledge = structuredClone(k);
    for (const s of Object.values(kk.stops)) if (s.region === "culture") s.months[0] = { score: 0, closed: true };
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "beach"], nights: 7, month: 0, start: null };
    const res = planTrips(a, kk);
    expect(res.options.length).toBeGreaterThan(0);
    for (const o of res.options) {
      const g = guestOf({ ...toProfile({ ...a, nights: null }), nights: o.itinerary.totalNights });
      expect(validate(o.itinerary, kk, g)).toEqual([]);
      expect(o.itinerary.provisional.some((x) => x.startsWith("first hist: "))).toBe(true);
    }
    expect(res.conflicts).toContainEqual({ key: "firstTileMissing", params: { tile: "Temples and kings" } });
    res.conflicts.forEach(expectReason);
    expect(res.status).toBe("alternatives");
    // with the stop open, no trip carries the line
    for (const o of planTrips(a, k).options) expect(o.itinerary.provisional.some((x) => x.startsWith("first "))).toBe(false);
  });

  it("the Ella train (3.5 h, Dulan 2026-12-19, answer 5): tea then history, February, 7 nights: Best match goes into Ella by the train", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["tea", "hist"], nights: 7, month: 1, start: null };
    const res = planTrips(a, k);
    expectChecked(a, res);
    const best = res.options[0].itinerary;
    const day = best.days.find((d) => d.items.some((i) => i.thing === "train"));
    expect(day?.stop).toBe("ella");
    expect(day?.from).not.toBe("ella");
    expect(best.provisional).toContain("train: tickets to confirm");
  });

  it("Summer on the Other Shore (new order, Dulan 2026-12-19, answer 6): beach first in June to August, 10 to 14 nights, it builds checked trips with an east coast stay", () => {
    const EAST = (s: string) => k.stops[s]?.region === "east-coast";
    expect(k.skeletons["summer-on-the-other-coast"].stages.map((g) => g.region)).toEqual(["gateway", "culture", "east-coast", "hills", "wildlife"]);
    let shown = 0;
    for (const month of [5, 6, 7]) for (const nights of [10, 12, 14]) {
      const a: Answers = { who: "couple", ages: [35, 33], tiles: ["beach"], nights, month, start: null };
      const p = toProfile(a);
      // the route type itself builds at least one trip that passes the checker, with a night on the east coast
      const built = candidateRoutes(p, k).filter((r) => r.skeleton === "summer-on-the-other-coast").map((r) => buildItinerary(r, p, k)).filter((b) => b != null);
      expect(built.length, `${MONTHS_EN[month]} ${nights} N`).toBeGreaterThan(0);
      for (const b of built) {
        expect(validate(b!.itinerary, k, guestOf(p))).toEqual([]);
        expect(b!.itinerary.stays.some((s) => EAST(s.stop))).toBe(true);
      }
      const res = planTrips(a, k);
      expectChecked(a, res);
      shown += res.options.filter((o) => o.itinerary.source.kind === "built" && o.itinerary.source.skeleton === "summer-on-the-other-coast").length;
    }
    // and guests see it
    expect(shown).toBeGreaterThan(0);
  }, 120_000);

  it("kidsOnly: a family with a 2-year-old (adventure + wildlife, February, 10 nights) gets only things good with kids (final review I2)", () => {
    const a: Answers = { who: "family", ages: [38, 36, 2], tiles: ["adv", "wild"], nights: 10, month: 1, start: null };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    for (const o of res.options) for (const id of things(o)) expect(k.things[id].kids === true || (k.things[id].minAge ?? Infinity) <= 2, id).toBe(true);
    // the extras offered are good with kids too
    for (const o of res.options) for (const id of Object.values(o.extras).flat()) expect(k.things[id].kids === true || (k.things[id].minAge ?? Infinity) <= 2, id).toBe(true);
  });

  it("name and plain line are true: nights inside the route type's range and hotels that fit its text, or a line made from the regions (final review I3)", () => {
    let generated = 0;
    for (const month of [0, 6]) for (const nights of [5, 8, 13, 15, 22]) for (const tiles of [["beach"], ["hist", "tea"]]) {
      const res = planTrips({ who: "couple", ages: [35, 33], tiles, nights, month, start: null }, k);
      for (const o of res.options) {
        const it = o.itinerary, src = it.source;
        const sk = src.kind === "built" ? k.skeletons[src.skeleton] : undefined;
        const why = `${src.kind === "built" ? src.skeleton : ""} ${it.totalNights} N ${it.stays.map((s) => s.stop).join(",")}: ${it.name} / ${it.plainLine}`;
        const hotels = new Set(it.stays.map((s) => s.stop).filter((s) => s !== "airport")).size;
        const inRange = !!sk && it.totalNights >= sk.nights.min && it.totalNights <= sk.nights.max;
        const fits = !!sk && inRange && (!/one or two/.test(sk.plainLine) || hotels <= 2);
        if (fits && it.plainLine === sk!.plainLine) { expect(it.name, why).toBe(sk!.name); continue; }
        // the same trip as an option above it names its own stops (WP3 fix 5, Dulan 2026-12-31, "Same trip, new name line")
        if (it.plainLine.startsWith("The same kind of trip, with ")) {
          expect(res.options.slice(0, res.options.indexOf(o)).some((x) => x.itinerary.name === it.name), why).toBe(true);
          expect(it.plainLine, why).toMatch(/^The same kind of trip, with [A-Z][A-Za-z ]+(, [A-Z][A-Za-z ]+)*( and [A-Z][A-Za-z ]+)?\.$/);
          continue;
        }
        // a line that fits the nights and hotels is left out only when the trip has no stay in one of its optional regions (answer 3)
        // (answer 3), or when it promises something to do that nothing planned does (WP1-12 review, F-19)
        const stayed = new Set(it.stays.map((x) => k.stops[x.stop]?.region).filter((x): x is string => !!x));
        if (fits) expect(sk!.stages.some((g) => !g.required && !stayed.has(g.region)) || falseClaims(sk!.plainLine, stayed, actsPlanned(it.days, k)).length > 0, why).toBe(true);
        generated++;
        // plain words (Dulan 2026-12-19, answer 3: "8 nights in the hills and the south coast.")
        expect(it.plainLine, why).toMatch(new RegExp(`^${it.totalNights} nights (in|on) (the [a-z]|[A-Z])`));
        expect(it.plainLine, why).not.toMatch(/Wildlife|Rainforest|Triangle|Country|and rivers/);
        if (sk && !inRange) expect(it.name, why).not.toBe(sk.name);
        if (sk && inRange) expect(it.name, why).toBe(falseClaims(sk.name, stayed, actsPlanned(it.days, k)).length ? OTHER_NAME : sk.name);
      }
    }
    expect(generated).toBeGreaterThan(0);
  }, 120_000);

  it("name and plain line: a route type's line that names a region its trip has no stay in is not used (Dulan 2026-12-19, answer 3)", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["wild"], nights: 7, month: 7, start: null };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    for (const o of res.options) {
      const it = o.itinerary;
      const coast = it.stays.some((s) => ["south-coast", "east-coast"].includes(k.stops[s.stop]?.region ?? ""));
      if (!coast) expect(it.plainLine, `${o.role}: ${it.plainLine}`).not.toMatch(/coast|beach|surf|sea\b/i);
    }
    // one of them has no coast stay (the case the reviewer found), so the rule is tested
    expect(res.options.some((o) => !o.itinerary.stays.some((s) => k.stops[s.stop]?.region === "south-coast"))).toBe(true);
  });

  it("name and plain line: the line made from the regions reads naturally (Dulan 2026-12-19, answer 3)", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["wild"], nights: 5, month: 4, start: null };
    const lines = planTrips(a, k).options.map((o) => o.itinerary.plainLine);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      // a region whose word promises something to do is named by its stops when nothing there does it ("in Kitulgala"; WP1-12 review)
      // in or on (a coast: "on the south coast"), as regionLine writes it
      expect(l).toMatch(/^5 nights (in|on) (the [a-z]|[A-Z][a-z])/);
      expect(l).not.toMatch(/the Wildlife|and rivers and|Rainforest/);
    }
    // the regions in trip order, joined by "and" (since WP1-13 a 5-night Wildlife-first trip is a short trip in the areas of the
    // interest: Wilpattu in the north-west and the old cities; Dulan 2026-12-27, "Always, few stops")
    expect(lines.some((l) => /^5 nights (in|on) (the [a-z -]+|[A-Z][a-z]+) and (in |on )?(the [a-z -]+|[A-Z][a-z]+)\.$/.test(l)), lines.join(" | ")).toBe(true);
    expect(lines.every((l) => !/ and the [a-z-]+ and /.test(l))).toBe(true);
  });

  it("include: a stop both asked for and excluded is refused (final review I4)", () => {
    expect(() => planTrips({ ...couple, include: ["kandy"], exclude: ["kandy"] }, k)).toThrow(RangeError);
  });

  it("include: home in May with wildlife and Hikkaduwa, home in May with Haputale, 10 nights in January with Wilpattu all give trips (final review I4)", () => {
    const cases: Answers[] = [
      { who: "couple", ages: [35, 33], tiles: ["wild"], nights: null, month: 4, start: null, include: ["hikkaduwa"] },
      { who: "couple", ages: [35, 33], tiles: ["beach"], nights: null, month: 4, start: null, include: ["haputale"] },
      { ...couple, nights: 10, month: 0, include: ["wilpattu"] },
    ];
    for (const a of cases) {
      const res = planTrips(a, k);
      expect(res.status, JSON.stringify(a)).not.toBe("needs-assistance");
      expectChecked(a, res);
      const stop = a.include![0];
      for (const o of res.options) {
        const kept = o.itinerary.stays.some((s) => s.stop === stop);
        expect(kept || o.itinerary.provisional.some((x) => x.startsWith(`stop ${stop}: `)), `${stop} ${JSON.stringify(a)}`).toBe(true);
      }
    }
  }, 120_000);

  it("include: a stop no trip can stay at is left out with a why line, a conflict and status alternatives (final review I4)", () => {
    const kk: Knowledge = structuredClone(k);
    kk.stops.hikkaduwa.months[0] = { score: 0, closed: true };
    const a: Answers = { ...couple, nights: 10, month: 0, include: ["hikkaduwa"] };
    const res = planTrips(a, kk);
    expect(res.options.length).toBeGreaterThan(0);
    for (const o of res.options) {
      const g = guestOf({ ...toProfile({ ...a, nights: null }), nights: o.itinerary.totalNights });
      expect(validate(o.itinerary, kk, g)).toEqual([]);
      expect(o.itinerary.provisional.some((x) => x.startsWith("stop hikkaduwa: "))).toBe(true);
    }
    // the guest sees the stop's name, not its id (Dulan 2026-12-19, answer 4)
    expect(res.conflicts).toContainEqual({ key: "includeMissing", params: { stop: "Hikkaduwa" } });
    res.conflicts.forEach(expectReason);
    expect(res.status).toBe("alternatives");
    expectFast(res, "complex");
  }, 120_000);

  it("a must-do we no longer offer: no route needs its stop, the trip says so, the guest is told it is not offered (final review M2)", () => {
    const a: Answers = { ...couple, nights: 10, month: 0, mustDo: ["kandy-dance-show"] };
    expect(k.things["kandy-dance-show"].live).toBe(false);
    // the route search is the same as without it
    expect(candidateRoutes(toProfile({ ...a, nights: 10 }), k)).toEqual(candidateRoutes(toProfile({ ...couple, nights: 10, month: 0 }), k));
    const res = planTrips(a, k);
    expectChecked(a, res);
    for (const o of res.options) expect(o.itinerary.provisional).toContain("kandy-dance-show: no longer offered");
    // the guest sees the thing's name, not its id (Dulan 2026-12-19, answer 4)
    expect(k.things["kandy-dance-show"].name).not.toBe("kandy-dance-show");
    expect(res.conflicts).toContainEqual({ key: "mustDoNotOffered", params: { thing: k.things["kandy-dance-show"].name } });
    expect(res.conflicts.some((c) => c.key === "mustDoMissing")).toBe(false);
  });

  it("names, not ids: a must-do that does not fit and one we do not know are named for the guest (Dulan 2026-12-19, answer 4)", () => {
    const kk: Knowledge = structuredClone(k);
    kk.things["kalpitiya-dolphins"].monthScores[0] = { score: 0, closed: true };
    kk.things["kalpitiya-dolphins"].openInstead = [];
    const a: Answers = { ...couple, nights: 10, month: 0, mustDo: ["kalpitiya-dolphins", "no-such-thing"] };
    const res = planTrips(a, kk);
    // closed in the trip's month, with no stand-in: the line names the true cause (gate review I2)
    expect(res.conflicts).toContainEqual({ key: "mustDoClosed", params: { thing: kk.things["kalpitiya-dolphins"].name } });
    // a must-do we do not know has no name: its id is all we have
    expect(res.conflicts).toContainEqual({ key: "mustDoNotOffered", params: { thing: "no-such-thing" } });
    res.conflicts.forEach(expectReason);
  });

  it("searchComplete is false when the route search hit candidateLimit, and the truncation says why (WP1-06)", () => {
    const cut = planTrips(couple, k); // 14 nights: 300 routes found, the list was cut
    expect(cut.searchComplete).toBe(false);
    expect(cut.truncation).toContain("candidateLimit");
    const small = planTrips({ ...couple, nights: 3 }, k);
    expect(small.truncation).not.toContain("candidateLimit");
    expect(small.searchComplete).toBe(small.truncation.length === 0);
  });

  it("edge nights: 3, 4, 22 and 35 nights each give that exact night count or a closest reason", () => {
    for (const nights of [3, 4, 22, 35]) {
      const a = { ...couple, nights };
      const res = planTrips(a, k);
      expect(res.options.length, `${nights} nights`).toBeGreaterThan(0);
      expectChecked(a, res);
      for (const o of res.options) {
        if (o.itinerary.totalNights !== nights) expect(res.closest).toEqual({ key: "closestNights", params: { asked: nights, nights: o.itinerary.totalNights } });
        // the nights always add up
        expect(o.itinerary.stays.reduce((s, x) => s + x.nights, 0)).toBe(o.itinerary.totalNights);
      }
      // complex request (21+ nights): within the cap (about 5 s); else within the budget (about 2 s)
      expectFast(res, nights >= 21 ? "complex" : "standard", `${nights} nights`);
    }
  });

  it("far must-do: 5 nights with Kalpitiya dolphins keeps it or says why (mustDoMissing); left out = alternatives", () => {
    const a: Answers = { ...couple, nights: 5, month: 0, mustDo: ["kalpitiya-dolphins"] };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    const missing = res.conflicts.some((c) => c.key === "mustDoMissing" && c.params.thing === k.things["kalpitiya-dolphins"].name);
    for (const o of res.options) expect(things(o).includes("kalpitiya-dolphins") || missing).toBe(true);
    if (missing) expect(res.status).toBe("alternatives");
    // kept: exact or provisional, unless a picked tile is not served, which says so (WP1-12); since WP1-13 the 5 nights keep the
    // must-do with a beach stop and Kalpitiya, so "Temples and kings" says it has no stop (before: the must-do was left out)
    else if (res.conflicts.length && res.conflicts.every((c) => c.key.startsWith("tile"))) expect(res.status).toBe("alternatives");
    else expect(["exact", "provisional"]).toContain(res.status);
    expectFast(res, "complex");
  });

  it("a must-do that fits stays in every option and the status is not alternatives", () => {
    const a: Answers = { ...couple, nights: 10, month: 0, mustDo: ["kalpitiya-dolphins"] };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    for (const o of res.options) expect(things(o)).toContain("kalpitiya-dolphins");
    expect(res.conflicts).toEqual([]);
    expect(["exact", "provisional"]).toContain(res.status);
  });

  it("no nights (home), January, beach: each option's nights lie inside its route type's range; same result twice", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["beach"], nights: null, month: 0, start: null };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    for (const o of res.options) {
      const src = o.itinerary.source;
      expect(src.kind).toBe("built");
      const sk = src.kind === "built" ? k.skeletons[src.skeleton] : undefined;
      expect(sk, JSON.stringify(src)).toBeDefined();
      expect(o.itinerary.totalNights).toBeGreaterThanOrEqual(sk!.nights.min);
      expect(o.itinerary.totalNights).toBeLessThanOrEqual(sk!.nights.max);
      expect(sk!.months).toContain(0);
    }
    expect(res.asked).toBeNull();
    expect(res.nights).toBe(res.options[0].itinerary.totalNights);
    expect(res.closest).toBeNull();
    expect(["exact", "provisional"]).toContain(res.status);
    expect(planTrips(a, k)).toEqual(res);
    expectFast(res, "complex");
  });

  it("month null: provisional holds 'month: unknown' and the status is provisional", () => {
    // one tile, so no unserved second tile makes the status "alternatives" (WP1-12)
    const a = { ...couple, tiles: ["beach"], month: null };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    for (const o of res.options) expect(o.itinerary.provisional).toContain("month: unknown");
    expect(res.status).toBe("provisional");
    expect(res.conflicts).toContainEqual({ key: "provisionalMonth", params: {} });
  });

  it("chipsFor: a 10-night January south-coast trip offers surf; diving is never offered", () => {
    expect(CHIPS_SHOWN).toEqual(["surf", "snorkel", "birds", "train"]);
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "tea"], nights: 10, month: 0, start: null };
    const res = planTrips(a, k);
    const p = toProfile(a);
    const south = res.options.filter((o) => o.itinerary.stays.some((s) => k.stops[s.stop]?.region === "south-coast"));
    expect(south.length).toBeGreaterThan(0);
    for (const o of south) expect(chipsFor(o.itinerary, p, k)).toContain("surf");
    for (const x of [res, planTrips(couple, k), planTrips({ ...couple, month: 6 }, k)]) {
      for (const o of x.options) {
        const c = chipsFor(o.itinerary, p, k);
        expect(c).not.toContain("diving");
        for (const id of c) expect(CHIPS_SHOWN).toContain(id);
      }
    }
  });

  it("chipsFor leaves out a chip whose thing is already in the trip", () => {
    const a: Answers = { who: "couple", ages: [35, 33], tiles: ["hist", "tea"], nights: 10, month: 0, start: null, chips: ["surf"] };
    const res = planTrips(a, k);
    for (const o of res.options) {
      const hasSurf = things(o).some((id) => k.things[id]?.chip === "surf");
      if (hasSurf) expect(chipsFor(o.itinerary, toProfile(a), k)).not.toContain("surf");
    }
  });

  it("chips: ['surf'] in July: trips with a surf thing, or a chipMissing reason", () => {
    const a: Answers = { ...couple, nights: 12, month: 6, chips: ["surf"] };
    const res = planTrips(a, k);
    expect(res.options.length).toBeGreaterThan(0);
    expectChecked(a, res);
    const missing = res.conflicts.find((c) => c.key === "chipMissing");
    for (const o of res.options) expect(things(o).some((id) => k.things[id]?.chip === "surf") || !!missing).toBe(true);
    if (missing) {
      expect(missing.params).toEqual({ chip: "Surf", month: "July" });
      expect(res.status).toBe("alternatives");
    }
  });

  it("same answers twice: the same PlanResult, byte for byte (no clock value, WP2-03)", () => {
    const a: Answers = { ...couple, mustDo: ["kalpitiya-dolphins"], nights: 5, month: 0 };
    expect(JSON.stringify(planTrips(couple, k))).toBe(JSON.stringify(planTrips(couple, k)));
    expect(JSON.stringify(planTrips(a, k))).toBe(JSON.stringify(planTrips(a, k)));
  });

  it("trace: the input hash is stable and changes with the answers; no personal data", () => {
    const r = planTrips(couple, k);
    expect(r.trace.inputHash).toMatch(/^[0-9a-f]{12}$/);
    expect(planTrips({ ...couple }, k).trace.inputHash).toBe(r.trace.inputHash);
    expect(planTrips({ ...couple, nights: 13 }, k).trace.inputHash).not.toBe(r.trace.inputHash);
    expect(Object.keys(r.trace).sort()).toEqual(["built", "checks", "inputHash", "longer", "month", "nights", "passed", "routeNights", "routesTried", "schedules", "searchSteps", "searches", "tiles", "who", "work"]);
  });

  it("no trip at all: needs-assistance, no options, a diagnostic", () => {
    const none: Knowledge = { ...k, legs: [] };
    const res = planTrips(couple, none);
    expect(res.status).toBe("needs-assistance");
    expect(res.options).toEqual([]);
    expect(res.diagnostics.length).toBeGreaterThan(0);
    expect(res.diagnostics[0].stage).toBe("routing");
  });

  it("bad nights are refused, not changed", () => {
    expect(() => planTrips({ ...couple, nights: 2 }, k)).toThrow(RangeError);
    expect(() => planTrips({ ...couple, nights: 36 }, k)).toThrow(RangeError);
  });

  it("an excluded airport is refused, not planned around (every trip starts and ends there; research §21)", () => {
    expect(() => planTrips({ ...couple, exclude: ["airport"] }, k)).toThrow(RangeError);
    // another stop may be excluded
    expect(planTrips({ ...couple, exclude: ["kandy"] }, k).options.length).toBeGreaterThan(0);
  });
});

describe("reasons (S10-16)", () => {
  it("exactly 2: the strongest tile, then the season (month known) or the pace (month unknown)", () => {
    for (const [a, second] of [[couple, /^season/], [{ ...couple, month: null }, /^pace$/]] as const) {
      const p = toProfile(a);
      const r = candidateRoutes(p, k)[0];
      const b = buildItinerary(r, p, k)!;
      const rs = reasons(b.itinerary, scoreItinerary(b.itinerary, r, p, k), p, k);
      expect(rs).toHaveLength(2);
      expect(rs[0].key).toBe("tiles");
      expect(["Beaches", "Temples and kings"]).toContain(rs[0].params.tile);
      expect(Number(rs[0].params.days)).toBeGreaterThan(0);
      expect(rs[1].key).toMatch(second);
      rs.forEach(expectReason);
    }
  });

  it("the pace reason says the trip's real longest drive, rounded up to whole hours, not the pace cap (final review M4)", () => {
    const a = { ...couple, month: null };
    const p = toProfile(a);
    const r = candidateRoutes(p, k)[0];
    const b = buildItinerary(r, p, k)!;
    const rs = reasons(b.itinerary, scoreItinerary(b.itinerary, r, p, k), p, k);
    const pace = rs.find((x) => x.key === "pace")!;
    // the road between stops and the side trips to the things, as the checker counts a day's driving (gate review I3)
    const longest = Math.max(...b.itinerary.days.map((d) => dayCost(d, k).drive));
    expect(pace.params.hours).toBe(Math.max(1, Math.ceil(longest / 60)));
    expect(TEXT.pace).toContain("on any day");
    // a trip with short days only says so, whatever the cap
    const short = { ...b.itinerary, days: b.itinerary.days.map((d) => ({ ...d, driveMin: Math.min(d.driveMin, 50), items: [] })) };
    expect(reasons(short, scoreItinerary(short, r, p, k), { ...p, driveCap: 300 }, k).find((x) => x.key === "pace")!.params.hours).toBe(1);
  });

  it("a poor season says so (seasonPoor)", () => {
    const p = toProfile(couple);
    const r = candidateRoutes(p, k)[0];
    const b = buildItinerary(r, p, k)!;
    const s = scoreItinerary(b.itinerary, r, p, k);
    const rs = reasons(b.itinerary, { ...s, parts: { ...s.parts, season: 0.3 } }, p, k);
    expect(rs[1]).toEqual({ key: "seasonPoor", params: { month: "February" } });
  });
});

describe("hard climbs for the Slow and easy group (WP3; Dulan 2026-12-31, \"Offer as an extra\")", () => {
  const slow: Answers = { who: "slow", ages: [68, 66], tiles: ["hist", "tea"], nights: 12, month: 1, start: null };
  const hard = (id: string) => k.things[id]?.effort === "Hard";
  const extras = (o: PlanResult["options"][number]) => Object.values(o.extras).flat();

  it("plans no Hard climb in the days, and offers one as an extra", () => {
    const r = planTrips(slow, k);
    expect(r.options.length).toBeGreaterThan(0);
    for (const o of r.options) expect(things(o).filter(hard), o.role).toEqual([]);
    expect(r.options.some((o) => extras(o).some(hard))).toBe(true);
    // the same trip for a couple plans the climb: the rule is the group's, not the route's
    expect(planTrips({ ...slow, who: "couple", ages: [35, 33] }, k).options.some((o) => things(o).some(hard))).toBe(true);
  });

  it("plans it when the guest asks for it (a must-do), and never offers it with no climbing", () => {
    const must = planTrips({ ...slow, mustDo: ["sigiriya"] }, k).options;
    expect(must.length).toBeGreaterThan(0);
    for (const o of must) expect(things(o)).toContain("sigiriya");
    const none = planTrips({ ...slow, needs: ["noclimb"] }, k).options;
    expect(none.length).toBeGreaterThan(0);
    for (const o of none) expect([...things(o), ...extras(o)].filter(hard)).toEqual([]);
  });

  it("the checker knows it: where only Hard things serve a tile, 'does not fit' is true and the route still builds (review)", () => {
    // data where every Adventure thing that is not Hard is gone: before the checker knew the rule, 131 of 540 routes
    // were refused for a "noFit" record it called false
    const k2: Knowledge = {
      ...k,
      things: Object.fromEntries(Object.entries(k.things).filter(([, t]) => t.tags.adv !== "primary" || t.effort === "Hard")),
    };
    const p = toProfile({ ...slow, tiles: ["adv"], nights: 4, month: 0 });
    const routes = candidateRoutes(p, k2);
    expect(routes.length).toBeGreaterThan(0);
    const built = routes.map((r) => buildItinerary(r, p, k2));
    expect(built.filter((b) => b == null).length).toBe(0);
    for (const b of built) expect(b!.itinerary.days.flatMap((d) => d.items.map((i) => i.thing)).filter((id) => k2.things[id]?.effort === "Hard")).toEqual([]);
  });
});

describe("one big activity on a Relaxed day (WP3; Dulan 2026-12-31, \"Yes, let the safari go over\")", () => {
  // panel scenario S06: a family with a child of 4 (Relaxed) got "baby elephants" but no safari: 320 minutes did not
  // fit the 300 a Relaxed full day planned (360 less the free hour)
  // the child is 5 since the safaris start at 5 (WP3 fix 8; S06 had a child of 4)
  const s06: Answers = { who: "family", ages: [38, 36, 5], tiles: ["wild", "beach"], nights: 12, month: 7, start: null };

  it("the Udawalawe safari fits a Relaxed day on its own, and a day with it holds nothing else", () => {
    expect(toProfile(s06).pace).toBe("relaxed");
    const r = planTrips(s06, k);
    expect(r.options.some((o) => things(o).includes("udawalawe"))).toBe(true);
    for (const o of r.options)
      for (const d of o.itinerary.days) {
        const ts = d.items.filter((i) => i.kind !== "free").map((i) => i.thing);
        if (ts.includes("udawalawe") && d.from === d.stop) expect(ts, `${o.role} day ${d.n}`).toEqual(["udawalawe"]);
      }
  });
});

describe("an empty day at a stop that is not a beach gets the place's highlight (WP3; Dulan 2026-12-31)", () => {
  // "Beach free is fine", then "Add the place's highlight": a beach guest in Kandy got nothing, not even the Temple of
  // the Tooth, because only things for the guest's tiles were planned
  const friends: Answers = { who: "friends", ages: [30, 31], tiles: ["beach"], nights: 14, month: 0, start: null };
  const emptyAway = (o: PlanResult["options"][number]) =>
    o.itinerary.days.filter(
      (d, i, all) =>
        i > 0 && i < all.length - 1 && d.from === d.stop && d.stop !== "airport" && k.stops[d.stop]?.kind !== "beach" && d.items.length === 0,
    );

  it("a beach-only group has no empty full day away from the beach, and a free beach day may stay", () => {
    const r = planTrips(friends, k);
    expect(r.options.length).toBeGreaterThan(0);
    for (const o of r.options) expect(emptyAway(o).map((d) => `${d.n} ${d.stop}`), o.role).toEqual([]);
    expect(r.options.some((o) => o.itinerary.stays.some((s) => k.stops[s.stop]?.kind !== "beach" && s.stop !== "airport"))).toBe(true);
  });
});

describe("a highlight is never a second safari (Dulan 2026-12-31, \"No second safari\")", () => {
  it("guests without the wildlife tile get at most one safari (the review's case: 21 nights in July, Yala and then Udawalawe)", async () => {
    const { SAFARI_THINGS } = await import("./knowledge/safari");
    for (const who of ["slow", "family"] as const) {
      const a: Answers = { who, ages: who === "family" ? [40, 38, 12] : [68, 66], tiles: ["tea"], nights: 21, month: 6, start: null };
      const r = planTrips(a, k);
      expect(r.options.length).toBeGreaterThan(0);
      for (const o of r.options) expect(things(o).filter((id) => SAFARI_THINGS.includes(id)).length, `${who} ${o.role}`).toBeLessThanOrEqual(1);
    }
  });
});

describe("options are really different (WP3 fix 5; Dulan 2026-12-31, \"Same trip, new name line\")", () => {
  it("no option but Slower pace repeats an earlier option's name and line; the same trip again names its own stops", () => {
    const cases: Answers[] = [
      // two of the golden answers with such a line (since the 4 h airport days, WP3 fix 6)
      { who: "honeymoon", ages: [30, 29], tiles: ["ayur"], nights: 10, month: 0, start: null },
      { who: "slow", ages: [68, 66], tiles: ["hist", "wild", "beach"], nights: 12, month: 0, start: null },
    ];
    let own = 0;
    for (const a of cases) {
      const r = planTrips(a, k);
      expect(r.options.length, a.who).toBeGreaterThan(1);
      r.options.forEach((o, i) => {
        if (o.role === "slower") return;
        const line = `${o.itinerary.name}|${o.itinerary.plainLine}`;
        for (const x of r.options.slice(0, i)) expect(`${x.itinerary.name}|${x.itinerary.plainLine}`, a.who).not.toBe(line);
        if (o.itinerary.plainLine.startsWith("The same kind of trip, with ")) own++;
      });
    }
    expect(own).toBeGreaterThan(0);
  });
});

describe("arrival and flight-home days allow 4 h of road (WP3 fix 6; Dulan 2026-12-31, \"4 h, airport night if over\")", () => {
  it("a first stop within 4 h of the airport (Kandy 3 h 30, Sigiriya 3 h 50) needs no night by the airport", () => {
    const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null }, k);
    expect(r.options.length).toBeGreaterThan(0);
    const air = (s: string) => k.legs.find((l) => (l.a === "airport" && l.b === s) || (l.b === "airport" && l.a === s))?.minutes ?? 0;
    for (const o of r.options) {
      const stays = o.itinerary.stays.filter((s) => s.nights > 0);
      const first = stays[0], firstReal = stays.find((s) => s.stop !== "airport")!;
      // a night by the airport only when the first real stop is further than 4 h
      expect(first.stop === "airport", `${o.role} ${stays.map((s) => s.stop).join(",")}`).toBe(air(firstReal.stop) > SOFT.airportDrive.value);
      for (const d of [o.itinerary.days[0], o.itinerary.days.at(-1)!]) expect(d.driveMin).toBeLessThanOrEqual(SOFT.airportDrive.value);
    }
    expect(r.options.some((o) => o.itinerary.stays[0].stop !== "airport")).toBe(true);
  });
});

describe("summer beach on the east coast (WP3 fix 7; Dulan 2026-12-31, \"East coast first\", \"Widen it\")", () => {
  const coastOf = (o: { itinerary: { stays: { stop: string; nights: number }[] } }) =>
    o.itinerary.stays.filter((s) => s.nights > 0 && k.stops[s.stop]?.kind === "beach").map((s) => k.stops[s.stop]?.coast);
  it("May to September, a Beaches guest's Best fit sleeps on the east coast, also for 7 to 9 nights", () => {
    for (const [nights, month] of [[8, 6], [7, 4], [12, 7]] as const) {
      const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["beach"], nights, month, start: null }, k);
      expect(r.options[0]?.role, `${nights}N m${month}`).toBe("best");
      expect(coastOf(r.options[0]), `${nights}N m${month}`).toContain("east");
    }
  });
  it("the rule is only for summer and only for Beaches guests", () => {
    const jan = planTrips({ who: "couple", ages: [35, 33], tiles: ["beach"], nights: 8, month: 0, start: null }, k);
    expect(coastOf(jan.options[0])).not.toContain("east");
  });
});

describe("WP3 finish check (2027-01-01): one dawn a day; a festival needs the month", () => {
  const dawns = (r: PlanResult) =>
    r.options.flatMap((o) => o.itinerary.days.filter((d) => d.items.filter((i) => i.slot === "sunrise").length > 1).map((d) => `${o.role} day ${d.n}`));
  it("the day planner gives a day at most one sunrise thing, at the stop and on the road; a fixed dawn trip keeps its dawn", () => {
    const x = (id: string, o: Partial<{ fixed: boolean; dest: boolean; alt: string | null }> = {}) => ({ id, minutes: 60, slot: "sunrise", alt: null, fixed: false, dest: true, ...o });
    expect(assignSlots([x("a"), x("b")], 0)).toBeNull(); // two 60-minute dawn things fitted the 180-minute slot before
    expect(assignSlots([x("a"), x("b", { alt: "evening" })], 0)).toEqual({ a: "sunrise", b: "evening" });
    // on a moving day: the fixed dawn trip on the road wins; the other dawn thing takes its other slot or the day fails
    expect(assignSlots([x("whale", { fixed: true, dest: false }), x("hill", { dest: false })], 14)).toBeNull();
    expect(assignSlots([x("whale", { fixed: true, dest: false }), x("stilt", { dest: false, alt: "evening" })], 14)).toEqual({ whale: "sunrise", stilt: "evening" });
  });
  it("the checker refuses a day with two sunrise things (its own copy of the rule)", () => {
    const day = { n: 9, stop: "ahangama", from: "ahangama", driveMin: 0, items: [
      { thing: "coconut-tree-hill", slot: "sunrise", minutes: 60, kind: "included" as const },
      { thing: "stilt-fishermen", slot: "sunrise", minutes: 60, kind: "included" as const },
    ] };
    expect(timelineOk(day, k)).toBe(false);
    expect(timelineOk({ ...day, items: [day.items[0]] }, k)).toBe(true);
  });
  it("the panel guests with two dawn things (S02 July, S14 from 28 December) now have one a day", () => {
    const a = { who: "couple", ages: [35, 33], start: null } as const;
    expect(dawns(planTrips({ ...a, ages: [35, 33], tiles: [], nights: 10, month: 6 }, k))).toEqual([]);
    expect(dawns(planTrips({ ...a, ages: [35, 33], tiles: ["beach", "hist"], nights: 7, month: null, start: "2026-12-28" }, k))).toEqual([]);
  });
  it("with no month no festival is planned (Esala Perahera, the Vesak lanterns); with its month it may be", () => {
    const fest = (r: PlanResult) => r.options.flatMap((o) => o.itinerary.days.flatMap((d) => d.items.map((i) => i.thing))).filter((id) => ["esala-perahera", "vesak-lantern-festival"].includes(id));
    expect(fest(planTrips({ who: "slow", ages: [68, 66], tiles: ["hist"], nights: 5, month: null, start: null }, k))).toEqual([]);
    const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: null, start: null }, k);
    expect(fest(r)).toEqual([]);
  });
  it("the checker refuses a festival on a trip with no month (openInMonth)", () => {
    const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 5, month: 6, start: null }, k);
    const it0 = r.options[0].itinerary;
    const kandy = it0.days.find((d) => d.stop === "kandy" && d.from === "kandy") ?? it0.days[1];
    const forged = { ...it0, month: null, days: it0.days.map((d) => (d === kandy ? { ...d, items: [...d.items, { thing: "esala-perahera", slot: "evening", minutes: 180, kind: "included" as const }] } : d)) };
    expect(validate(forged, k, guestOf(toProfile({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 5, month: null, start: null }))).map((v) => v.rule)).toContain("openInMonth");
  });
});

describe("east-coast short trips (N10; Dulan 2027-01-01, \"Yes, 6-9 nights, Apr-Sep\", \"Beaches as first tile\", \"Not Relaxed unless asked\")", () => {
  const NEW = ["temples-to-the-tide", "over-the-hills-to-the-bay"];
  const kindOf = (o: { itinerary: { source: { kind: string; skeleton?: string } } }) =>
    o.itinerary.source.kind === "built" ? (o.itinerary.source.skeleton ?? "") : "ready";
  const sleepsAt = (o: { itinerary: { stays: { stop: string; nights: number }[] } }, s: string) =>
    o.itinerary.stays.some((x) => x.stop === s && x.nights > 0);
  it("an asked Trincomalee, Pasikudah or Arugam Bay fits in 6 nights in July (before: 10 to 16)", () => {
    for (const stop of ["trinco", "pasikudah", "arugam"]) {
      const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["beach"], nights: 6, month: 6, start: null, include: [stop] }, k);
      expect(r.options[0]?.itinerary.totalNights, stop).toBe(6);
      expect(sleepsAt(r.options[0], stop), stop).toBe(true);
      expect(NEW, stop).toContain(kindOf(r.options[0]));
    }
  });
  it("never for a guest whose first tile is not Beaches, nor for a Relaxed guest who did not ask for the east coast", () => {
    for (const a of [
      { who: "couple", ages: [35, 33], tiles: ["ayur"], nights: 8, month: 5 },
      { who: "solo", ages: [30], tiles: ["wild", "beach"], nights: 7, month: 3 },
      { who: "slow", ages: [68, 66], tiles: ["beach"], nights: 7, month: 6 },
    ] as const) {
      const r = planTrips({ ...a, ages: [...a.ages], tiles: [...a.tiles], start: null }, k);
      for (const o of r.options) expect(NEW, `${a.tiles} ${o.role}`).not.toContain(kindOf(o));
    }
  });
  it("a Relaxed guest who asks for Arugam Bay may get one", () => {
    const r = planTrips({ who: "slow", ages: [68, 66], tiles: ["beach"], nights: 7, month: 6, start: null, include: ["arugam"] }, k);
    expect(sleepsAt(r.options[0], "arugam")).toBe(true);
  });
});

describe("child minimum ages (WP3 fix 8; Dulan 2026-12-31, \"Use it, higher age\", \"Leave it out, say why\")", () => {
  it("a family with a 7-year-old gets no thing whose minimum age is over 7, even one marked good with kids", () => {
    const r = planTrips({ who: "family", ages: [40, 38, 10, 7], tiles: ["adv", "wild"], nights: 12, month: 0, start: null }, k);
    expect(r.options.length).toBeGreaterThan(0);
    expect(k.things.pidurangala).toMatchObject({ kids: true, minAge: 16 }); // the case the old check let through
    for (const o of r.options)
      for (const d of o.itinerary.days)
        for (const s of d.items) {
          const a = k.things[s.thing]?.minAge;
          if (a != null) expect(a, `${o.role} day ${d.n} ${s.thing}`).toBeLessThanOrEqual(7);
        }
  });
  it("a minimum age wins over the kids flag and the under-12 line", () => {
    const t = { ...k.things.pidurangala, kids: true, minAge: 16 };
    expect(kidsOk(t, [40, 7])).toBe(false);
    expect(kidsOk({ ...t, minAge: 14 }, [40, 12])).toBe(false);
    expect(kidsOk({ ...t, minAge: 14 }, [40, 14])).toBe(true);
    expect(kidsOk({ ...t, minAge: null }, [40, 7])).toBe(true);
  });
});
