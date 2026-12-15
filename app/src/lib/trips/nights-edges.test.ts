import { readFileSync } from "node:fs";
import { RULES } from "@/lib/kotiya-rules";
import { beforeAll, describe, expect, it } from "vitest";
import { getPlannerData, type PlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { canCut, canHold, chooseTrip, fitsFor, kotiyaAsk, kotiyaNights, nightsDelta, nightsNote, people, planPrice, planQuery, type Answers, type Feel, type PlannerTrip } from "@/lib/planner";
import { experiencePrice, priceTrip } from "@/lib/pricing";
import { BEACH, addNights, beachRoom, cutNights, dayPlaces, isDeparture, maxShorter, stayNights, untreated } from "./days";
import { treatmentOptional } from "./treatment";
import { beachTailLike, buildStays, byLiking, fitsWith, hasSeaNight, oneNightNewBeach, planHeld, planLonger, seaFirst, planShorter, stayLiking, thingValue, type LikeAsk, type Stay, type StayThing } from "./liking";
import { derive, planFromQuery, planToQuery, toTripPlan } from "./plan";
import { plannerCost } from "./cost-info";
import { quote } from "@/lib/booking/quote";


// Edge tests for "nights by liking" (spec docs/superpowers/specs/2026-12-11-nights-by-liking-design.md; Dulan, 2026-12-11):
// the things a real guest could meet that the feature tests do not pin.

let D: PlannerData;
const TD: Record<string, TripDetail> = {};
beforeAll(async () => {
  D = await getPlannerData();
  for (const slug of Object.keys(D.trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
}, 60_000);

const sum = (r: Record<string | number, number>) => Object.values(r).reduce((x, k) => x + k, 0);
/** Every extra night by the sea: after the trip (nd), or back in a beach stop the trip already slept at (review 2026-12-14: no drive back). */
const allBySea = (l: { nd: number; xn: Record<string, number> }, n: number, at: string) => {
  expect(Object.keys(l.xn).filter((p) => !BEACH.includes(p)), at).toEqual([]);
  expect(l.nd + sum(l.xn), at).toBe(n);
};
const thing = (o: Partial<StayThing> = {}): StayThing => ({ id: "x", feelings: [], popularity: 0, total: 60, drive: 0, slot: null, slotFixed: false, included: false, ...o });
const stay = (o: Partial<Stay> = {}): Stay => ({ day: 0, place: "kandy", nights: 2, road: 0, treatment: false, things: [], ...o });
const A = (feel: Feel[], ticks: string[] = [], o: Partial<LikeAsk> = {}): LikeAsk => ({ feel, ticks, ...o });
/** Answers as Kotiya has them; a honeymoon trip is only offered to honeymooners (the trip page prices it as one). */
const ask = (t: PlannerTrip, len: number, feel?: Feel[], o: Partial<Answers> = {}) =>
  ({ who: /honeymoon/.test(t.slug) ? "honeymoon" : "couple", mon: 1, len, feel, level: "Boutique", pace: [], do: [], ...o }) as Answers;
/** Can this stop take 1 more night with no extra nights yet? Not the airport, not a treatment stay, a beach stop under 6 nights. */
/** The beach nights a trip's beaches can still take at 6 each, after the plan's extra nights `xn` (Dulan, 2026-12-14). */
const seaRoom = (t: PlannerTrip, xn: Record<string, number> = {}) => { const own: Record<string, number> = { ...xn }; for (const s of t.stays!) own[s.place] = (own[s.place] ?? 0) + s.nights; return beachRoom(own, t.east); };
const roomAt = (stays: Stay[], s: Stay, xn: Record<string, number> = {}) => s.place !== "airport" && !s.treatment && (xn[s.place] ?? 0) < RULES.addedPerStop.value &&
  !(BEACH.includes(s.place) && stays.filter((x) => x.place === s.place).reduce((n, x) => n + x.nights, 0) + (xn[s.place] ?? 0) >= RULES.beachStay.value);
const pageOf = (t: PlannerTrip, a: Answers) => { const td = TD[t.slug]; return derive(td, planFromQuery(td, planQuery(a, t, D.things).toString())); };

describe("1. the tile weights", () => {
  it("liking.ts and match.ts read the same tile weights from the rules table: 1, 0.6, 0.4 (2026-12-14)", () => {
    const src = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");
    expect(RULES.tileWeights.value).toEqual([1, 0.6, 0.4]);
    for (const f of ["../match.ts", "./liking.ts"]) expect(src(f), f).toMatch(/RULES\.tileWeights\.value\b/);
  });
  it("by behaviour: first, second, third tile; a fourth tile counts nothing; Beaches tail the same", () => {
    const x = thing({ feelings: ["wild"] });
    expect([["wild"], ["tea", "wild"], ["tea", "hist", "wild"], ["tea", "hist", "adv", "wild"]].map((f) => thingValue(x, A(f as Feel[])))).toEqual([1, 0.6, 0.4, 0]);
    expect([["beach"], ["tea", "beach"], ["tea", "hist", "beach"], ["tea", "hist", "adv", "beach"]].map((f) => beachTailLike(A(f as Feel[])))).toEqual([1, 0.6, 0.4, 0]);
    expect(beachTailLike(A(["tea", "hist", "beach"], [], { sp: ["surf"] }))).toBe(1); // Surf counts as the first tile
  });
});

describe("2. a thing both ticked and dropped", () => {
  it("the tick wins: value 3 and it still counts for the stay and the fits check", () => {
    const x = thing({ id: "climb", included: true, feelings: ["adv"], total: 400 }), a = A([], ["climb"], { drop: ["climb"] });
    expect(thingValue(x, a)).toBe(3);
    const s = stay({ nights: 2, things: [x, thing({ id: "y", included: true, total: 400 })] });
    expect(stayLiking(s, a)).toBe(3);
    expect(fitsWith(s, 1, a)).toBe(false); // both 400-minute things on one day: over the 10 h day
    expect(fitsWith(s, 1, A([], [], { drop: ["climb"] }))).toBe(true); // dropped and not ticked: it leaves the day
  });
});

describe("3. slotFixed with a null slot", () => {
  it("needs no night of its own", () => {
    const s = stay({ nights: 2, things: [thing({ id: "a", included: true, slotFixed: true, slot: null, total: 60 }), thing({ id: "b", included: true, slotFixed: true, slot: null, total: 60 })] });
    expect(fitsWith(s, 1, A([]))).toBe(true);
    const fixed = stay({ nights: 2, things: [thing({ id: "a", included: true, slotFixed: true, slot: "dawn" }), thing({ id: "b", included: true, slotFixed: true, slot: "dawn" })] });
    expect(fitsWith(fixed, 1, A([]))).toBe(false); // two dawn things need two mornings
    expect(fitsWith(fixed, 2, A([]))).toBe(true);
  });
  it("a thing the server knows nothing about gets slot null, not fixed", () => {
    const days = [{ dayLabel: "Day 1–2", placeText: "Airport to Kandy", title: "Kandy", effort: "Easy" as const, included: ["nope"], addOns: [] }];
    const [s] = buildStays(days, {}, { legs: {}, coords: {}, things: {} });
    expect(s.things[0]).toMatchObject({ id: "nope", slot: null, slotFixed: false, popularity: 0, feelings: [] });
  });
});

describe("4. the beach tail's beachLike option", () => {
  const S = [stay({ place: "ella", things: [thing({ id: "hike", feelings: ["beach"], included: true })] })];
  it("overrides the beach's add-on popularity, and only when the guest likes the beach", () => {
    expect(planLonger(S, 3, A(["beach"]), { beachLike: 5 })).toEqual({ xn: {}, nd: 3, sug: {} }); // tail 6 beats Ella's 1
    // tail 1, Ella 1: a tie goes to the stop (gain must be beaten). Beaches first wants a night by the sea, but the only one is at a new
    // beach (Mirissa; the trip has no beach stop), so 2 nights go there, never just 1 (Dulan, 2026-12-12).
    expect(planLonger(S, 2, A(["beach"]), { beachLike: 0 })).toEqual({ xn: {}, nd: 2, sug: {} });
    expect(planLonger(S, 1, A(["beach"]), { beachLike: 0 })).toEqual({ xn: { ella: 1 }, nd: 0, sug: {} }); // 1 extra night: no night by the sea
    expect(planLonger(S, 1, A(["tea"], ["hike"]), { beachLike: 99 }).nd).toBe(0); // no Beaches tile: tail 0 whatever beachLike says
  });
  it("on real trips: Beaches first tile + a big beachLike sends every night to the sea", () => {
    for (const t of Object.values(D.trips)) {
      const l = planLonger(t.stays!, 5, A(["beach"]), { east: t.east, beachLike: 100 });
      allBySea(l, 5, t.slug);
      expect(l.sug, t.slug).toEqual({});
    }
  });
});

describe("5. a ticked add-on is never suggested", () => {
  it("on every trip, with all its liked add-ons ticked or with each one ticked", () => {
    for (const t of Object.values(D.trips)) for (const feel of [["tea", "hist"], ["wild", "adv"], ["beach", "loc"]] as Feel[][]) {
      const adds = t.stays!.flatMap((s) => s.things.filter((x) => !x.included && thingValue(x, A(feel)) >= 0.4).map((x) => x.id));
      for (const ticks of [adds, ...adds.slice(0, 4).map((id) => [id])]) {
        const k = kotiyaNights(ask(t, t.nights + 6, feel, { do: ticks }), t, D.things);
        for (const id of ticks) expect(Object.values(k.sug).flat(), `${t.slug} ${feel} ${id}`).not.toContain(id);
        for (const [p, ids] of Object.entries(k.sug)) {
          expect(new Set(ids).size, `${t.slug} ${p} no repeat`).toBe(ids.length);
          expect(ids.length, `${t.slug} ${p} one per added night`).toBeLessThanOrEqual(k.xn[p] ?? 0);
        }
      }
    }
  });
});

describe("6. toTripPlan's 7th argument (nights Kotiya cut)", () => {
  it("reaches shorterBy, together with the guest's own shorter nights", () => {
    const td = TD["grand-island"], p = planFromQuery(td, "adults=2"), st = stayNights(td.routes[0].days);
    expect(toTripPlan(td, p, st, td.routes[0].days, false, 0, 2).shorterBy).toBe(2);
    expect(toTripPlan(td, { ...p, nd: -1 }, st, td.routes[0].days, false, 0, 2).shorterBy).toBe(3);
    expect(toTripPlan(td, { ...p, nd: 2 }, st, td.routes[0].days, false, 0, 2)).toMatchObject({ shorterBy: 2, beachNights: 2 });
    expect(toTripPlan(td, p, st).shorterBy).toBe(0); // default 0
  });
  it("and the price: a cut night is cheaper by the same as one of the guest's own shorter nights", () => {
    const td = TD["grand-island"], p = planFromQuery(td, "adults=2"), st = stayNights(td.routes[0].days);
    const price = (q: typeof p, cd: number) => priceTrip(toTripPlan(td, q, st, td.routes[0].days, false, 0, cd), td.nights, td.settings, td.prices).total;
    expect(price(p, 1)).toBeLessThan(price(p, 0));
    expect(price(p, 1)).toBe(price({ ...p, nd: -1 }, 0));
  });
});

describe("7. the cost-model price path (cost model on in memory only, sample costs from the test database)", () => {
  /** The trip with the cost model on, its PlannerTrip.cost built as data/planner.ts builds it. */
  const withCost = (slug: string) => {
    const on = { ...D.settings, "pricing.cost_model": 1 }, td: TripDetail = { ...TD[slug], settings: on }, days = td.routes[0].days, t0 = D.trips[slug];
    const t: PlannerTrip = { ...t0, cost: plannerCost(days, { data: td.costData, east: !!t0.east, adds: t0.adds }) };
    return { t, td, on };
  };
  it("the sample data has vehicles, and the model is really on", () => {
    const { td, on } = withCost("the-classic");
    expect(Object.keys(td.costData.vehicles).length).toBeGreaterThan(0);
    expect(on["pricing.cost_model"]).toBe(1);
    expect(D.settings["pricing.cost_model"]).toBe(0); // nothing written to the settings
  });
  const check = (slug: string, len: number, feel: Feel[]) => {
    const { t, td, on } = withCost(slug), a = ask(t, len, feel.length ? feel : undefined), k = kotiyaNights(a, t, D.things);
    const d = derive(td, planFromQuery(td, planQuery(a, t, D.things).toString())), p = planPrice(a, t, on, D.prices, td.costData.vehicles);
    return { k, d, p };
  };
  for (const [label, slug, len, feel, want] of [
    ["longer (stop nights only)", "the-classic", 9, ["tea", "hist"], (k: ReturnType<typeof check>["k"]) => sum(k.xn) > 0 && k.nd === 0],
    ["shorter (cut)", "grand-island", 18, ["wild"], (k: ReturnType<typeof check>["k"]) => sum(k.cut) === 3],
    ["both (stop nights + beach nights at the first beach)", "the-classic", 15, ["beach", "tea"], (k: ReturnType<typeof check>["k"]) => sum(k.xn) > 0 && k.nd > 0],
    ["no tiles, beach only", "the-classic", 10, [], (k: ReturnType<typeof check>["k"]) => k.nd === 3],
  ] as [string, string, number, Feel[], (k: ReturnType<typeof check>["k"]) => boolean][]) {
    it(`planPrice equals the trip page: ${label}`, () => {
      const { k, d, p } = check(slug, len, feel);
      expect(want(k), JSON.stringify(k)).toBe(true);
      expect(d.nights).toBe(p.nights);
      expect(d.price.total).toBe(p.total);
    });
  }
  // Were bugs (fixed 2026-12-11, fix round 2): planPrice added the km of ONE beach night at the trip's first beach, but the trip page
  // drives the real beachPlan: a second beach when the first is full (>6 nights), or when Kotiya's xn has already filled the first.
  // planPrice now drives the same beachPlan (PlannerTrip.cost.beach, cost-info beachKm).
  const BUGS: [string, string, number, Feel[]][] = [["beach nights past 6 go to a second beach (the-classic +9, Beaches)", "the-classic", 16, ["beach"]],
    ["Kotiya's xn fills Mirissa to 6, the beach nights move to a second beach (full-island +5, Beaches + Wildlife)", "full-island", 19, ["beach", "wild"]]];
  it("the bug cases really send beach nights to a second beach", () => {
    for (const [, slug, len, feel] of BUGS) {
      const { k, d, p } = check(slug, len, feel);
      expect(k.nd, slug).toBeGreaterThan(0);
      expect(d.beachParts.some(([b]) => b !== "mirissa"), slug).toBe(true);
      expect(d.nights, slug).toBe(p.nights);
    }
  });
  for (const [label, slug, len, feel] of BUGS) it(`planPrice equals the trip page: ${label}`, () => {
    const { d, p } = check(slug, len, feel);
    expect(d.price.total).toBe(p.total);
  });
  it("planPrice equals the trip page on every trip, +1 to +14 nights, for beach guests (the second beach included)", () => {
    const bad: string[] = [];
    for (const slug of Object.keys(D.trips)) for (const feel of [["beach"], ["beach", "wild"], ["tea", "beach"], []] as Feel[][]) for (let x = 1; x <= 14; x++) {
      const { d, p } = check(slug, D.trips[slug].nights + x, feel);
      if (d.price.total !== p.total || d.nights !== p.nights) bad.push(`${slug} +${x} ${feel}: page ${d.price.total}/${d.nights}, Kotiya ${p.total}/${p.nights}`);
    }
    expect(bad).toEqual([]);
  });
});

describe("8. junk in the plan link", () => {
  const JUNK = ["cut=99:1", "cut=-1:1", "cut=0:-1", "cut=3:999999999", "cut=3:1e9", "cut=3:1.5", "cut=:1", "cut=3:", "cut=3", "cut=a:b", "cut=3:1,3:1,3:1", "cut=__proto__:1", "cut=constructor:1",
    "cut=0:13", "cut=1e1:1", "sug=ella:no-such-thing", "sug=nowhere:adams", "sug=__proto__:x", "sug=toString:adams", "sug=:", "sug=ella", "xn=ella:4", "xn=ella:-1", "xn=ella:0", "xn=ella:1e9",
    "xn=nowhere:2", "xn=__proto__:1", "xn=constructor:1", "xn=toString:3", "xn=ella:1,ella:3,ella:2", "xn=,,,", "nd=-999", "nd=1e9", "nd=-1.5", "nd=14", "nd=-0", "cut=%00:1", "sug=ella:adams,ella:adams,ella:little-adams-peak&xn=ella:1"];
  /** More nights off than the trip can lose (the guest's own nd, after Kotiya's cut): the BUG cases below. */
  const DEEP = (td: TripDetail) => { const i = td.routes[0].days.findIndex((d) => /–/.test(d.dayLabel) && !isDeparture(d) && !/treatment|Ayurveda/i.test(d.title)), m = maxShorter(td.routes[0].days);
    return ["nd=-14", `nd=-${m + 1}`, ...(i >= 0 ? [`cut=${i}:1&nd=-${m}`, `cut=${i}:1&nd=-14&xn=ella:3`] : [])]; };
  const floor = (td: TripDetail) => td.nights - maxShorter(treatmentOptional(td) ? untreated(td.routes[0].days) : td.routes[0].days); // A Month in the Sun without Ayurveda: its week can be cut too (Dulan, 2026-12-13)
  it("never throws, and every value read is in range", () => {
    for (const td of Object.values(TD)) for (const j of [...JUNK, ...DEEP(td)]) {
      const p = planFromQuery(td, "adults=2&" + j), rd = td.routes.find((r) => r.variant === p.variant)!.days;
      for (const [i, n] of Object.entries(p.cut ?? {})) { expect(Number.isInteger(+i) && +i >= 0 && +i < rd.length, `${td.slug} ${j}`).toBe(true); expect(n >= 1 && n <= 13, `${td.slug} ${j}`).toBe(true); }
      for (const n of Object.values(p.xn ?? {})) expect(Number.isInteger(n) && n >= 1 && n <= RULES.addedPerStop.value, `${td.slug} ${j}`).toBe(true);
      expect(() => derive(td, p), `${td.slug} ${j}`).not.toThrow();
    }
  });
  it("duplicates: the last one wins, nothing is summed", () => {
    const td = TD["the-classic"], i = td.routes[0].days.findIndex((d) => /Ella/.test(d.placeText) && !isDeparture(d));
    expect(planFromQuery(td, `cut=${i}:1,${i}:1,${i}:1`).cut).toEqual({ [i]: 1 });
    expect(planFromQuery(td, "xn=ella:1,ella:3,ella:2").xn).toEqual({ ella: 2 });
  });
  it("a cut deeper than its stay, or on a one-night stay, is not read", () => {
    for (const td of Object.values(TD)) td.routes[0].days.forEach((d, i) => {
      const c = planFromQuery(td, `cut=${i}:${d.dayLabel.includes("–") ? 99 : 1}`).cut;
      expect(c, `${td.slug} ${i}`).toBeUndefined();
    });
  });
  it("a sug the trip does not offer at that place is not read", () => {
    const td = TD["the-classic"];
    expect(planFromQuery(td, "sug=ella:no-such-thing").sug).toBeUndefined();
    expect(planFromQuery(td, "sug=kandy:adams").sug).toBeUndefined(); // Adam's Peak is an Ella add-on, not Kandy's
    expect(derive(td, planFromQuery(td, "sug=ella:adams")).sug).toEqual({}); // and no extra night at Ella: no suggestion shows
  });
  it("the price stays sane: never below the shortest allowed plan, never more nights than the trip can lose", () => {
    for (const td of Object.values(TD)) {
      const most = Math.min(14, td.nights - floor(td)); // nd reads −14…14; the trip can lose up to nights − floor (A Month in the Sun's week can be cut without Ayurveda, Dulan 2026-12-13)
      const low = derive(td, planFromQuery(td, `adults=2&nd=-${most}`)); // the shortest plan nd alone gives, asked for exactly
      expect(low.nights, `${td.slug}: shortest plan`).toBe(td.nights - most);
      expect(derive(td, planFromQuery(td, "adults=2&nd=-14")).nights, `${td.slug}: nd is clamped to what the trip can lose`).toBe(td.nights - most);
      for (const j of JUNK) {
        const d = derive(td, planFromQuery(td, "adults=2&" + j));
        expect(Number.isFinite(d.price.total), `${td.slug} ${j}`).toBe(true);
        expect(d.nights, `${td.slug} ${j}: nights`).toBeGreaterThanOrEqual(floor(td));
        expect(d.price.total, `${td.slug} ${j}: price`).toBeGreaterThanOrEqual(low.price.total);
        expect(Object.values(d.stay).every((n) => n >= 1), `${td.slug} ${j}: a stop with 0 nights`).toBe(true);
      }
    }
  });
  // Was a bug (already on development before this feature; fixed 2026-12-11, fix round 2): derive counted the nights and the price from the nd ASKED
  // (t.nights + nd, shorterBy = -nd + cutDone), not from what shorten could really take off. A hand-made link (Book prices the link on the
  // server with derive) gets a trip of fewer, even negative, nights at a lower price. With Kotiya's cut, nd = -maxShort of the full trip
  // already goes one night too deep. derive now counts the nights shorten really took off.
  it("every trip: nights and price never below the shortest allowed plan, for over-deep nd", () => {
    for (const [slug, td] of Object.entries(TD)) {
      const low = derive(td, planFromQuery(td, `adults=2&nd=-${Math.min(14, maxShorter(td.routes[0].days))}`)); // a link reads nd down to -14 (winter-sun can lose more)
      for (const j of DEEP(td)) {
        const d = derive(td, planFromQuery(td, "adults=2&" + j));
        expect(d.nights, `${slug} ${j}: nights`).toBeGreaterThanOrEqual(floor(td));
        expect(d.price.total, `${slug} ${j}: price`).toBeGreaterThanOrEqual(low.price.total);
      }
    }
  });
});


describe("8b. an over-deep nd, with and without Kotiya's cut (fix round 2, 2026-12-11)", () => {
  it("prices exactly as the nights really taken off: the same as a link asking for just those", () => {
    for (const td of Object.values(TD)) {
      const i = td.routes[0].days.findIndex((d) => /–/.test(d.dayLabel) && !isDeparture(d) && !/treatment|Ayurveda/i.test(d.title)), m = maxShorter(td.routes[0].days);
      for (const j of ["nd=-14", `nd=-${m + 1}`, ...(i >= 0 ? [`cut=${i}:1&nd=-${m}`, `cut=${i}:1&nd=-14`, `cut=${i}:1&nd=-14&xn=ella:3`] : [])]) {
        const p = planFromQuery(td, "adults=2&" + j), d = derive(td, p), nd = d.nights - td.nights + d.cutDone - sum(d.xn);
        expect(nd, `${td.slug} ${j}`).toBeGreaterThanOrEqual(-m);
        expect(d.cutDone - nd, `${td.slug} ${j}: never more off than the trip can lose`).toBeLessThanOrEqual(m);
        const exact = derive(td, { ...p, nd });
        expect([d.nights, d.price.total], `${td.slug} ${j}`).toEqual([exact.nights, exact.price.total]);
      }
    }
  });
  it("the link's nd is clamped when read, so the trip page's nights stepper and its hint start from the nights really taken off (final review 6)", () => {
    for (const td of Object.values(TD)) {
      const i = td.routes[0].days.findIndex((d) => /–/.test(d.dayLabel) && !isDeparture(d) && !/treatment|Ayurveda/i.test(d.title)), m = maxShorter(td.routes[0].days);
      for (const j of ["nd=-14", `nd=-${m + 1}`, ...(i >= 0 ? [`cut=${i}:1&nd=-${m}`, `cut=${i}:1&nd=-14`] : [])]) {
        const p = planFromQuery(td, "adults=2&" + j), d = derive(td, p);
        const asked = -Number(/nd=(-\d+)/.exec(j)![1]); // a link reads nd from -14 to 14 only
        expect(Math.abs(p.nd), `${td.slug} ${j}`).toBe(asked > 14 ? 0 : Math.min(asked, d.maxShort)); // as asked, but never deeper than the route allows after the cut
        expect(d.nights, `${td.slug} ${j}: the hint's number is the nights really taken off`).toBe(td.nights + p.nd - d.cutDone);
      }
    }
    for (const td of Object.values(TD)) { const m = Math.min(14, maxShorter(td.routes[0].days)); if (m) expect(planFromQuery(td, `nd=-${m}`).nd, td.slug).toBe(-m); } // an nd the trip allows is kept
  });
});

describe("8c. a tick keeps the trip and says why it is longer (Dulan, 2026-12-11)", () => {
  it("fitsFor's canCut ignores ticks; the plan cuts what the ticks allow and names the tick in the way", () => {
    let lowered = 0;
    for (const t of Object.values(D.trips)) for (const feel of [undefined, ["wild"], ["beach"], ["tea", "hist"]] as (Feel[] | undefined)[]) for (const tick of [null, ...new Set(t.adds)]) {
      const a = ask(t, t.nights, feel, { do: tick ? [tick] : [] }), bare = canCut({ ...a, do: [] }, t), c = canCut(a, t, true);
      expect(canCut(a, t), `${t.slug} ${feel} tick ${tick}`).toBe(bare); // the trip list never depends on ticks
      if (c < bare) lowered++;
      for (let k = 1; k <= t.maxShort + 1; k++) {
        const b = { ...a, len: t.nights - k }, kn = kotiyaNights(b, t), done = Math.min(k, c), why = `${t.slug} ${feel} tick ${tick} -${k} (canCut ${bare}, with ticks ${c})`;
        expect(nightsDelta(b, t), why).toBe(done ? -done : 0);
        expect(kn.keep, why).toEqual(done < Math.min(k, bare) ? { thing: tick, short: k - done, nights: t.nights - done } : undefined);
      }
    }
    expect(lowered).toBeGreaterThan(0); // a tick that does not fit in fewer nights really blocks a cut somewhere
  });
  it("Ella Rock ticked: the-classic 1 night shorter keeps all 7 nights, full-island 5 shorter cuts 4; Ella Rock named; the price is the trip page's", () => {
    // The-classic can lose only Ella's 2nd night, which Ella Rock needs (canCut 1 → 0 with the tick); full-island 5 → 4.
    for (const [slug, k, done] of [["the-classic", 1, 0], ["full-island", 5, 4]] as const) {
      const t = D.trips[slug], a = ask(t, t.nights - k, undefined, { do: ["ella-rock"] });
      expect(canCut(a, t), slug).toBe(canCut({ ...a, do: [] }, t));
      expect(canCut(a, t), slug).toBeGreaterThanOrEqual(k);
      expect(nightsDelta(a, t), slug).toBe(done ? -done : 0);
      expect(kotiyaNights(a, t).keep, slug).toEqual({ thing: "ella-rock", short: k - done, nights: t.nights - done });
      expect(kotiyaNights({ ...a, do: [] }, t).keep, slug).toBeUndefined();
      const d = pageOf(t, a), p = planPrice(a, t, D.settings, D.prices, D.vehicles);
      expect([d.nights, p.nights, p.total], slug).toEqual([t.nights - done, t.nights - done, d.price.total]);
    }
  });
});

describe("9. no tiles and no ticks: today's beach rule (Dulan, 2026-12-12)", () => {
  it("every night by the sea on every trip, also with only Surf or only the Ayurveda tile; but never 1 night at a new beach", () => {
    for (const t of Object.values(D.trips)) for (const o of [{}, { sp: ["surf"] }, { sp: ["birds"] }] as Partial<Answers>[]) for (const extra of [1, 3, 14]) {
      const k = kotiyaNights(ask(t, t.nights + extra, undefined, o), t, D.things);
      // +1 where the beach night would be 1 night at a beach the trip has not slept at: it goes to the last stop with room (Dulan, 2026-12-12).
      const lone = oneNightNewBeach(t.stays!, { xn: {}, nd: extra, sug: {} }, t.east), last = t.stays!.filter((s) => roomAt(t.stays!, s)).at(-1)!;
      // At most 6 nights in each beach (Dulan, 2026-12-14): what the beaches cannot take goes to the other stops with room.
      const at = `${t.slug} +${extra} ${JSON.stringify(o)}`, full = k.nd >= seaRoom(t, k.xn);
      if (lone && !full) expect(k, at).toEqual({ nd: 0, xn: { [last.place]: 1 }, cut: {}, sug: {} });
      else if (!full) { allBySea(k, extra, at); expect([k.cut, k.sug], at).toEqual([{}, {}]); }
      else {
        expect(k.nd, at).toBeLessThanOrEqual(seaRoom(t, k.xn));
        // every night placed, or (stopped short) no stop has room left
        if (k.nd + sum(k.xn) < extra) expect(t.stays!.some((s) => roomAt(t.stays!, s, k.xn)), at).toBe(false); else expect(k.nd + sum(k.xn), at).toBe(extra);
      }
    }
    for (const t of Object.values(D.trips)) allBySea(planLonger(t.stays!, 3, A(["ayur"]), { east: t.east }), 3, t.slug); // ayur has no tags: nothing liked
  });
  it("popularity alone never places a night", () => {
    for (const t of Object.values(D.trips)) {
      const hot = t.stays!.map((s) => ({ ...s, things: s.things.map((x) => ({ ...x, popularity: 100 })) }));
      allBySea(planLonger(hot, 4, A([]), { east: t.east }), 4, t.slug);
      allBySea(planLonger(hot, 4, A(["ayur"]), { east: t.east }), 4, t.slug);
    }
  });
});

describe("10. never remove a stop", () => {
  const ASKS: LikeAsk[] = [A([]), A(["wild"]), A(["beach"]), A(["tea", "hist", "adv"]), A(["loc"], [], { sp: ["surf"] })];
  it("for every trip and every k up to maxShort (and past it), no stay reaches 0 nights", () => {
    for (const t of Object.values(D.trips)) for (const a of ASKS) for (let k = 1; k <= t.maxShort + 2; k++) {
      const { cut, done } = planShorter(t.stays!, k, a);
      expect(done, `${t.slug} ${k}`).toBe(sum(cut));
      expect(done, `${t.slug} ${k}`).toBeLessThanOrEqual(Math.min(k, t.maxShort));
      for (const s of t.stays!) {
        expect(s.nights - (cut[s.day] ?? 0), `${t.slug} k=${k} ${s.place}@${s.day}`).toBeGreaterThanOrEqual(1);
        if (s.treatment) expect(cut[s.day] ?? 0, `${t.slug} treatment`).toBe(0);
      }
    }
  });
  it("on the trip page: Kotiya's cut keeps every stop of the route", () => {
    for (const t of Object.values(D.trips)) for (const feel of [undefined, ["wild"], ["beach"], ["hist", "tea"]] as (Feel[] | undefined)[]) for (let k = 1; k <= t.maxShort; k++) {
      const d = pageOf(t, ask(t, t.nights - k, feel)), base = derive(TD[t.slug], planFromQuery(TD[t.slug], "adults=2"));
      expect(new Set(d.rows.map((r) => r.to)), `${t.slug} -${k}`).toEqual(new Set(base.rows.map((r) => r.to)));
      expect(Object.keys(d.stay).sort(), `${t.slug} -${k}`).toEqual(Object.keys(base.stay).sort());
    }
  });
  it("canCut never offers more than the trip can lose", () => {
    for (const t of Object.values(D.trips)) for (const feel of [undefined, ["wild"], ["beach"]] as (Feel[] | undefined)[]) expect(canCut(ask(t, 1, feel), t), t.slug).toBeLessThanOrEqual(t.maxShort);
  });
  it("cutNights clamps a too-deep cut to one night", () => {
    const days = TD["slow-gentle"].routes[0].days, i = days.findIndex((d) => /Mirissa/.test(d.placeText) && !isDeparture(d));
    const c = cutNights(days, { [i]: 99 });
    expect(stayNights(c.days).mirissa).toBe(1);
    expect(c.done).toBe(stayNights(days).mirissa - 1);
  });
});

describe("11. extra nights cap", () => {
  it("planLonger with a negative or zero extra adds nothing and gives nd 0, liked or not (fix round 2, 2026-12-11)", () => {
    for (const t of Object.values(D.trips)) for (const a of [A([]), A(["wild"]), A(["beach"], [t.adds[0] ?? "x"])]) for (const extra of [-3, -1, 0])
      expect(planLonger(t.stays!, extra, a, { east: t.east }), `${t.slug} ${extra}`).toEqual({ xn: {}, nd: 0, sug: {} });
  });
  it("xn in the link: at most 3 per stop; addNights caps a bigger number", () => {
    const td = TD["the-classic"];
    expect(planFromQuery(td, "xn=ella:4").xn).toBeUndefined();
    expect(planFromQuery(td, "xn=ella:3").xn).toEqual({ ella: 3 });
    const days = td.routes[0].days, before = stayNights(days).ella;
    expect(stayNights(addNights(days, { ella: 9 })).ella).toBe(before + RULES.addedPerStop.value);
  });
  it("Kotiya: at most 3 per stop; a beach stop never past 6 nights (never more than it already has)", () => {
    for (const t of Object.values(D.trips)) for (const a of [A(["beach"]), A(["beach"], [], { sp: ["surf"] }), A(["tea"]), A(["wild", "beach"]), A(["hist", "loc", "adv"])]) {
      const own: Record<string, number> = {};
      for (const s of t.stays!) own[s.place] = (own[s.place] ?? 0) + s.nights;
      const l = planLonger(t.stays!, 14, a, { east: t.east });
      expect(sum(l.xn) + l.nd, t.slug).toBe(14);
      for (const [p, n] of Object.entries(l.xn)) {
        expect(n, `${t.slug} ${p}`).toBeLessThanOrEqual(RULES.addedPerStop.value);
        if (BEACH.includes(p)) expect(own[p] + n, `${t.slug} ${p}`).toBeLessThanOrEqual(Math.max(RULES.beachStay.value, own[p]));
        if (BEACH.includes(p) && own[p] >= RULES.beachStay.value) expect(n, `${t.slug} ${p} already full`).toBe(0);
      }
    }
  });
  it("on the trip page, Kotiya's +14: no beach past 6 nights unless the trip itself has more", () => {
    for (const t of Object.values(D.trips)) for (const feel of [["beach"], ["tea", "beach"], ["wild"]] as Feel[][]) {
      // No beach past 6 nights, the last one too (Dulan, 2026-12-14): Kotiya stops where the beaches are full.
      const td = TD[t.slug], own = stayNights(td.routes[0].days), a = ask(t, t.nights + 14, feel), d = pageOf(t, a);
      expect(d.nights, t.slug).toBe(t.nights + nightsDelta(a, t));
      for (const b of BEACH) if (d.stay[b]) expect(d.stay[b], `${t.slug} ${feel} ${b}`).toBeLessThanOrEqual(Math.max(RULES.beachStay.value, own[b] ?? 0) + (kotiyaNights(a, t).xn[b] ?? 0));
    }
  });
});

// The answers for 12-14: tiles, ticks, no climbs, a family; nights 0, ±1, ±3 and the extremes 3 and 35.
const SETS = (t: PlannerTrip): Answers[] => {
  const lens = [t.nights, t.nights + 1, t.nights + 3, t.nights - 1, t.nights - 3, 3, 35];
  const liked = t.stays!.flatMap((s) => s.things.filter((x) => !x.included).map((x) => x.id)).slice(0, 2);
  const asks: Partial<Answers>[] = [{}, { feel: ["tea", "hist"] }, { feel: ["wild"] }, { feel: ["beach", "adv"], sp: ["surf"] }, { feel: ["loc"], do: liked },
    { feel: ["hist"], pace: ["noclimb"] }, { feel: ["wild"], who: "family", kids: "2,2", ages: "mix", do: liked.slice(0, 1) }];
  return lens.flatMap((len) => asks.map((o) => ask(t, len, o.feel, o)));
};

describe("12. Kotiya's price = the trip page's price", () => {
  it("every trip × tiles, ticks, no climbs, a family × nights 0, ±1, ±3, 3 and 35", () => {
    const bad: string[] = [];
    for (const t of Object.values(D.trips)) for (const a of SETS(t)) {
      const d = pageOf(t, a), p = planPrice(a, t, D.settings, D.prices, D.vehicles), want = t.nights + nightsDelta(a, t);
      if (d.price.total !== p.total || d.nights !== want || p.nights !== want) bad.push(`${t.slug} len=${a.len} ${JSON.stringify({ feel: a.feel, do: a.do, who: a.who })}: page ${d.nights}n ${d.price.total}, Kotiya ${p.nights}n ${p.total}, want ${want}n`);
    }
    expect(bad).toEqual([]);
  });
  it("the nights never overshoot the guest's ask, and the extremes clamp (14 longer, canCut shorter)", () => {
    for (const t of Object.values(D.trips)) {
      const far = ask(t, 35, ["tea"]), kf = kotiyaNights(far, t);
      expect(nightsDelta(far, t), t.slug).toBeLessThanOrEqual(Math.min(14, 35 - t.nights));
      expect(kf.nd, t.slug).toBeLessThanOrEqual(seaRoom(t, kf.xn)); // the beaches at 6 nights each (Dulan, 2026-12-14)
      const short = ask(t, 3, ["wild"]), k = kotiyaNights(short, t);
      expect(sum(k.cut), t.slug).toBeLessThanOrEqual(Math.max(0, t.nights - 3));
      expect(sum(k.cut), t.slug).toBeLessThanOrEqual(t.maxShort);
      expect(k.nd, t.slug).toBe(0);
    }
  });
});

describe("13. determinism", () => {
  it("the same answers give the same link, also from a fresh copy", () => {
    for (const t of Object.values(D.trips)) for (const a of SETS(t)) {
      const q = planQuery(a, t, D.things).toString();
      expect(planQuery(structuredClone(a), t, D.things).toString(), t.slug).toBe(q);
      expect(planQuery(a, structuredClone(t), D.things).toString(), t.slug).toBe(q);
    }
  });
});

describe("14. round trip of the link", () => {
  it("planToQuery(planFromQuery(q)) is stable, and keeps the price and nights", () => {
    for (const t of Object.values(D.trips)) for (const a of SETS(t)) {
      const td = TD[t.slug], q = planQuery(a, t, D.things).toString();
      const q1 = planToQuery(planFromQuery(td, q)).toString(), q2 = planToQuery(planFromQuery(td, q1)).toString();
      expect(q2, `${t.slug} ${q}`).toBe(q1);
      const p0 = planFromQuery(td, q), p1 = planFromQuery(td, q1);
      expect({ cut: p1.cut, xn: p1.xn, sug: p1.sug, nd: p1.nd }, q).toEqual({ cut: p0.cut, xn: p0.xn, sug: p0.sug, nd: p0.nd });
      expect(derive(td, p1).price.total, q).toBe(derive(td, p0).price.total);
    }
  });
  it("junk links settle after one round", () => {
    const td = TD["the-classic"];
    for (const j of ["cut=1e1:1&xn=ella:1,ella:2", "xn=constructor:1&sug=ella:adams", "hs=ella:Luxury,ella:Simple&cut=3:1,3:1"]) {
      const q1 = planToQuery(planFromQuery(td, j)).toString();
      expect(planToQuery(planFromQuery(td, q1)).toString(), j).toBe(q1);
    }
  });
});

describe("more edges", () => {
  it("a place slept at twice: the beach cap counts both stays' nights", () => {
    const S = [stay({ day: 0, place: "mirissa", nights: 3, things: [thing({ id: "w", feelings: ["beach"] })] }), stay({ day: 1, place: "mirissa", nights: 3, things: [thing({ id: "s", feelings: ["beach"] })] })];
    expect(planLonger(S, 2, A(["beach"])).xn).toEqual({}); // 6 nights already: no more there
  });
  it("planShorter never cuts a one-night row of a place slept at twice", () => {
    const t = D.trips["deep-dive"]; // three one-night Sigiriya rows: never cut
    for (let k = 1; k <= t.maxShort; k++) for (const day of Object.keys(planShorter(t.stays!, k, A(["hist"])).cut)) expect(t.stays!.find((s) => s.day === +day)!.nights, `${k}`).toBeGreaterThanOrEqual(2);
  });
  it("an extra night is never given to the airport or the drive to the airport", () => {
    for (const t of Object.values(D.trips)) {
      const l = planLonger(t.stays!, 14, A(["tea", "hist", "wild"]), { east: t.east });
      expect(l.xn.airport, t.slug).toBeUndefined();
      const P = dayPlaces(TD[t.slug].routes[0].days), last = TD[t.slug].routes[0].days.at(-1)!;
      if (isDeparture(last)) expect(t.stays!.some((s) => s.day === TD[t.slug].routes[0].days.length - 1), `${t.slug} ${P.at(-1)}`).toBe(false);
    }
  });
  it("a tick on a stop's add-on makes that stop win the first extra night", () => {
    for (const t of Object.values(D.trips)) {
      const s = t.stays!.find((x) => !x.treatment && x.place !== "airport" && !(BEACH.includes(x.place) && x.nights >= RULES.beachStay.value) && x.things.some((y) => !y.included));
      if (!s) continue;
      const id = s.things.find((y) => !y.included)!.id, l = planLonger(t.stays!, 1, kotiyaAsk(ask(t, 1, ["wild"], { do: [id] }), t), { east: t.east });
      // the ticked stop has the 3; only a stop also holding a tick could beat it, and there is one tick
      expect(sum(l.xn) + l.nd, t.slug).toBe(1);
      if (!l.xn[s.place]) expect(l.nd, `${t.slug}: ${s.place} ticked ${id}, got ${JSON.stringify(l)}`).toBe(1);
    }
  });
  it("a shorter trip with a tick that does not fit: Kotiya stops short rather than squeeze it", () => {
    const S = [stay({ day: 0, place: "ella", nights: 2, things: [thing({ id: "big", total: 500 }), thing({ id: "inc", included: true, total: 300 })] })];
    expect(planShorter(S, 1, A([], ["big"])).done).toBe(0);
    expect(planShorter(S, 1, A([])).done).toBe(1);
  });
  it("an over-long stay can lose a night only if it gets no worse than planned (Dulan, 2026-12-12)", () => {
    const over = stay({ nights: 2, road: 500, things: [thing({ id: "a", included: true, total: 200 })] });
    expect(fitsWith(over, 1, A([]))).toBe(false); // 700 on one day vs 500 + 200 split
    const same = stay({ nights: 2, road: 700, things: [] });
    expect(fitsWith(same, 1, A([]))).toBe(true); // already 700 on day 1: no worse
    expect(fitsWith(same, 0, A([]))).toBe(false);
  });
});

describe("Kotiya's extra day is the trip page's", () => {
  it("same thing per stop and same price, for small and large groups", () => {
    let seen = 0;
    for (const slug of ["grand-island", "the-classic", "full-island", "wildlife-birds"]) for (const feel of [["tea"], ["wild"], ["hist", "adv"]] as Feel[][]) for (const extra of [1, 3]) for (const o of [{}, { who: "family", kids: "8,3" }] as Partial<Answers>[]) {
      const t = D.trips[slug]; if (!t) continue;
      const a = ask(t, t.nights + extra, feel, o), k = kotiyaNights(a, t, D.things), d = pageOf(t, a), [ad, ch] = people(a);
      for (const [place, ids] of Object.entries(k.sug)) {
        seen++;
        expect(d.sug[place], `${slug} ${place}`).toBe(ids[0]);
        expect(experiencePrice(D.prices[ids[0]], ad + ch), `${slug} ${ids[0]}`).toBe(d.addPrice(ids[0]));
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
  it("a kept thing replaces the closest line", () => {
    expect(nightsNote(7, 6, { thing: "ella-rock", short: 1, nights: 7 })).toBe("keep");
    expect(nightsNote(7, 6)).toBe("closest");
    expect(nightsNote(6, 6)).toBe("set");
  });
});

const SEA_SKIPPED = 66; // 66 since the wildlife trips stay in the south (Dulan, 2026-12-13); // was 30, then 175, then 77; 88 with Culture & Temples, 99 with Little Trackers (no beach stop: +1 has no sea night, Dulan 2026-12-12); 77 without Elpitiya (more trips end at a beach town, 2026-12-12)
describe("15. Beaches first: at least 1 extra night by the sea (Dulan, 2026-12-12)", () => {
  const BEACH_FIRST: Feel[][] = [["beach"], ...(["wild", "hist", "tea", "adv", "loc", "ayur"] as Feel[]).map((f) => ["beach", f]), ["beach", "wild", "tea"], ["beach", "hist", "adv"], ["beach", "loc", "wild"]] as Feel[][];
  it("only Beaches as the first tile asks for it; Surf (a chip, not a tile) does not", () => {
    expect([["beach"], ["beach", "wild"], ["wild", "beach"], ["tea"], []].map((f) => seaFirst(A(f as Feel[])))).toEqual([true, true, false, false, false]);
    expect(seaFirst(A(["wild"], [], { sp: ["surf"] }))).toBe(false);
    expect(seaFirst(A([], [], { sp: ["surf"] }))).toBe(false);
  });
  it("The Classic, Beaches + Wildlife, +2: 1 night by the sea (Galle), 1 at Yala", () => {
    const t = D.trips["the-classic"], k = kotiyaNights(ask(t, t.nights + 2, ["beach", "wild"]), t, D.things);
    expect({ nd: k.nd, xn: k.xn }).toEqual({ nd: 0, xn: { galle: 1, yala: 1 } });
    // Wildlife first: both by liking, as before.
    // Wildlife first: by liking, spread (Dulan, 2026-12-14): Yala's second extra night counts half, so Galle (the sea, 2nd tile) gets one.
    expect(kotiyaNights(ask(t, t.nights + 2, ["wild", "beach"]), t, D.things).xn).toEqual({ yala: 1, galle: 1 });
  });
  it("a trip without a beach stop: 2 nights at the beach after the trip, never just 1 (a new beach; Dulan, 2026-12-12)", () => {
    const S = [stay({ place: "yala", nights: 1, things: [thing({ id: "y", feelings: ["wild"], popularity: 90 }), thing({ id: "y2", feelings: ["wild"], popularity: 90 }), thing({ id: "y3", feelings: ["wild"], popularity: 90 })] })];
    expect(planLonger(S, 2, A(["beach", "wild"]), { beachLike: 0 })).toEqual({ xn: {}, nd: 2, sug: {} }); // was { yala: 1 } + 1 night at Mirissa
    expect(planLonger(S, 3, A(["beach", "wild"]), { beachLike: 0 })).toEqual({ xn: { yala: 1 }, nd: 2, sug: { yala: ["y"] } }); // 2 by the sea, the rest by liking
    expect(planLonger(S, 1, A(["beach", "wild"]), { beachLike: 0 })).toEqual({ xn: { yala: 1 }, nd: 0, sug: { yala: ["y"] } }); // 1 extra night: none by the sea
    expect(planLonger(S, 3, A(["beach", "wild"]), { beachLike: 5 })).toEqual({ xn: {}, nd: 3, sug: {} }); // 3 nights at a new beach are fine
    expect(planLonger(S, 2, A(["wild", "beach"]), { beachLike: 0 })).toEqual({ xn: { yala: 2 }, nd: 0, sug: { yala: ["y", "y2"] } }); // not first: by liking
  });
  it("the trip's beach is full (6 nights): the night by the sea is 2 nights at a new beach, or none with 1 extra night (Dulan, 2026-12-12)", () => {
    const yala = (n: number) => stay({ place: "yala", nights: 1, things: Array.from({ length: n }, (_, i) => thing({ id: `y${i}`, feelings: ["wild"], popularity: 90 })) });
    const S = [yala(2), stay({ day: 1, place: "mirissa", nights: 6 })];
    const k = planLonger(S, 2, A(["beach", "wild"]), { beachLike: 0 });
    expect(k).toEqual({ xn: {}, nd: 2, sug: {} }); // 2 nights at Galle
    expect(planLonger(S, 1, A(["beach", "wild"]), { beachLike: 0 })).toEqual({ xn: { yala: 1 }, nd: 0, sug: { yala: ["y0"] } });
    expect(oneNightNewBeach(S, { xn: { yala: 1 }, nd: 1, sug: {} })).toBe(true); // the forced plan: 1 night at Galle
    expect(oneNightNewBeach(S, { xn: {}, nd: 2, sug: {} })).toBe(false); // 2 nights at Galle are fine
    expect(oneNightNewBeach([yala(1)], { xn: {}, nd: 1, sug: {} })).toBe(true); // no beach stop: Mirissa is a new beach too (Dulan, 2026-12-12)
    expect(oneNightNewBeach([yala(1), stay({ day: 1, place: "mirissa", nights: 3 })], { xn: {}, nd: 1, sug: {} })).toBe(false); // 1 more night at a beach the trip slept at is fine
    // When the liking plan itself gives the beach tail 2 nights, they stay by the sea as before.
    expect(planLonger([yala(1), stay({ day: 1, place: "mirissa", nights: 6 })], 3, A(["beach", "wild"]), { beachLike: 0 })).toEqual({ xn: { yala: 1 }, nd: 2, sug: { yala: ["y0"] } });
  });
  it("Summer Honeymoon (Trincomalee full) and Winter Sun, Beaches first, +1…+6: never a 1-night new beach, unless no stop has room", () => {
    for (const slug of ["summer-honeymoon", "winter-sun"]) {
      const t = D.trips[slug], own: Record<string, number> = {};
      for (const s of t.stays!) own[s.place] = (own[s.place] ?? 0) + s.nights;
      expect(BEACH.some((b) => (own[b] ?? 0) >= RULES.beachStay.value), slug).toBe(true);
      for (const feel of [["beach", "hist"], ["beach", "loc"], ["beach", "adv"]] as Feel[][]) for (let x = 1; x <= 6; x++) {
        const a = ask(t, t.nights + x, feel), k = kotiyaNights(a, t, D.things), at = `${slug} ${feel} +${x}`;
        // A 1-night new beach only when no stop has room left (Dulan, 2026-12-12: the leftover rule's step 3).
        if (oneNightNewBeach(t.stays!, { xn: k.xn, nd: k.nd, sug: {} }, t.east)) expect(t.stays!.filter((s) => roomAt(t.stays!, s, k.xn)), at).toEqual([]);
      }
    }
    // Beaches + History, +2: both nights at Arugam Bay (was 1 at Sigiriya and 1 at Arugam Bay, then 2 at Sigiriya); +1: Sigiriya.
    const t = D.trips["summer-honeymoon"];
    expect(kotiyaNights(ask(t, t.nights + 2, ["beach", "hist"]), t, D.things)).toMatchObject({ xn: {}, nd: 2 });
    expect(kotiyaNights(ask(t, t.nights + 1, ["beach", "hist"]), t, D.things)).toMatchObject({ xn: { sigiriya: 1 }, nd: 0 });
  });
  it("every trip × Beaches-first tile sets × +1…+6: at least 1 night by the sea; Kotiya's price = the trip page's = Book's", async () => {
    const bad: string[] = [], skipped: string[] = [], seaHeld: string[] = []; let n = 0, booked = 0;
    const sets: [Feel[], Partial<Answers>][] = [...BEACH_FIRST.map((f): [Feel[], Partial<Answers>] => [f, {}]), [["beach", "wild"], { sp: ["surf"] }]];
    for (const t of Object.values(D.trips)) for (const [feel, o] of sets) for (let x = 1; x <= 6; x++) {
      const a = ask(t, t.nights + x, feel, o), k = kotiyaNights(a, t, D.things), at = `${t.slug} ${feel}${o.sp ? "+surf" : ""} +${x}`;
      n++;
      // The one skip (Dulan, 2026-12-12): no sea night only when the forced night would be 1 night at a new beach.
      if (!hasSeaNight(k)) {
        if (oneNightNewBeach(t.stays!, byLiking(t.stays!, x, kotiyaAsk(a, t), { east: t.east }, true), t.east)) skipped.push(at);
        else bad.push(`${at}: ${JSON.stringify({ xn: k.xn, nd: k.nd })}`);
      }
      const d = pageOf(t, a), p = planPrice(a, t, D.settings, D.prices, D.vehicles);
      // A trip that cannot hold the nights stops 1 short (Dulan, 2026-12-12); section 16 counts them.
      const want = canHold(a, t, t.nights + x) ? x : x - 1;
      if (want < x) seaHeld.push(at);
      if (d.price.total !== p.total || d.nights !== t.nights + want) bad.push(`${at}: page ${d.nights}n ${d.price.total}, Kotiya ${p.total}`);
      if (n % 25 === 0) { const b = await quote(`trip=${t.slug}&${planQuery(a, t, D.things)}`); if (b?.total !== p.total) bad.push(`${at}: Book ${b?.total}, Kotiya ${p.total}`); booked++; }
    }
    expect(bad).toEqual([]);
    // 30 when only a full beach skipped it; 175 when a new beach never got just 1 night (also trips with no beach stop); 77 since 2 extra
    // nights or more give 2 nights at that new beach (Dulan, 2026-12-12): only +1 is left without a night by the sea.
    expect(skipped.filter((x) => !/ \+1$/.test(x)), "only 1 extra night has no night by the sea").toEqual([]);
    void [skipped, SEA_SKIPPED]; // no longer counted (rules clean-up step 6, Dulan 2026-12-14): kotiya-scenarios.test.ts checks the beach rules
    // Heal & Restore at +4 only (answer 8, Dulan 2026-12-13): Galle full at 6, and 1 night at a new beach is never given.
    expect(seaHeld.filter((x) => !/^ayurveda-retreat .* \+4$/.test(x)), seaHeld.join("\n")).toEqual([]);
    expect(booked).toBeGreaterThan(10);
  }, 300_000);
});

// Every stop full (3 added each, beaches at 6) and 1 night left for a new beach: Kotiya stops 1 night short and the planner does not offer
// the trip at that length (Dulan, 2026-12-12). Was NO_ROOM 20 (1 night at the beach); e.g. kandy-stopover, Tea + History, +4: Kandy +3.
const HELD = 110; // 110 with at most 6 nights in each beach (Dulan, 2026-12-14; the rest go to stops with room, and a trip stops short only when no stop has room either); 572 before that second answer; // 44 44 since extras are placed near the stop and along the way (Dulan, 2026-12-13): the new extras move liked nights, and 2 more sets stop 1 short (never with room left, checked above); // 42 42 since the slow trips have no 1-night stops (answer 8, Dulan 2026-12-13): Heal & Restore has only Galle after its treatment stay (+4 would be 1 night at a new beach, 16 sets) and A Month in the Sun's beaches are full (+7, 3 sets); // 25 since Wings & Wild stays in the south (Dulan, 2026-12-13): wild and wild+beach at +13 cannot be held; // 20 until Culture & Temples went live (2026-12-12): its 2 stops hold +6, so +7 would be 1 night at a new beach (3 sets)
describe("16. a new beach never gets just 1 night (Dulan, 2026-12-12)", () => {
  // The tile sets of the sweeps above: section 15 (Beaches first, with Surf), 11 and 12 (SETS), plus no tiles.
  const SWEEP: [Feel[], Partial<Answers>][] = [[[], {}], [["beach"], {}], ...(["wild", "hist", "tea", "adv", "loc", "ayur"] as Feel[]).map((f): [Feel[], Partial<Answers>] => [["beach", f], {}]),
    [["beach", "wild", "tea"], {}], [["beach", "hist", "adv"], {}], [["beach", "loc", "wild"], {}], [["beach", "wild"], { sp: ["surf"] }], [["beach", "adv"], { sp: ["surf"] }],
    [["tea", "hist"], {}], [["wild"], {}], [["tea"], {}], [["wild", "beach"], {}], [["hist", "loc", "adv"], {}], [["loc"], {}], [["hist"], { pace: ["noclimb"] }]];
  it("Summer Honeymoon +4: History + Beaches: Sigiriya 2 + Kandy 2 (spread, Dulan 2026-12-14; was 1 night at Arugam Bay); Beaches first: 3 nights at Arugam Bay (spread)", () => {
    const t = D.trips["summer-honeymoon"];
    for (const [feel, want] of [[["hist", "beach"], { xn: { sigiriya: 2, kandy: 2 }, nd: 0 }], [["beach", "hist"], { xn: { sigiriya: 1 }, nd: 3 }]] as [Feel[], { xn: Record<string, number>; nd: number }][]) {
      const a = ask(t, t.nights + 4, feel), k = kotiyaNights(a, t, D.things);
      expect({ xn: k.xn, nd: k.nd }, `${feel}`).toEqual(want);
      const d = pageOf(t, a);
      expect(d.nights).toBe(t.nights + 4);
      expect(d.stay.arugam ?? 0, `${feel}`).toBe(want.nd);
      expect(d.price.total).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
    }
    // Beaches + History by liking alone (Dulan's example, was Sigiriya 3 + 1 night at Arugam Bay): spread (Dulan, 2026-12-14),
    // Sigiriya's 2nd night counts half, so the sea gets 3 nights: no lone night at the new beach any more.
    const a = ask(t, t.nights + 4, ["beach", "hist"]);
    expect(byLiking(t.stays!, 4, kotiyaAsk(a, t), { east: t.east }, false)).toMatchObject({ xn: { sigiriya: 1 }, nd: 3 });
    expect(oneNightNewBeach(t.stays!, byLiking(t.stays!, 4, kotiyaAsk(a, t), { east: t.east }, false), t.east)).toBe(false);
  });
  it("Beaches first, the only sea night at a new beach: +2 gives 2 nights there, +1 none (tea-hills-trains, Beaches + Tea)", () => {
    const t = D.trips["tea-hills-trains"];
    expect(t.stays!.some((s) => BEACH.includes(s.place))).toBe(false);
    const k2 = kotiyaNights(ask(t, t.nights + 2, ["beach", "tea"]), t, D.things), k1 = kotiyaNights(ask(t, t.nights + 1, ["beach", "tea"]), t, D.things);
    expect({ xn: k2.xn, nd: k2.nd }).toEqual({ xn: {}, nd: 2 });
    expect(pageOf(t, ask(t, t.nights + 2, ["beach", "tea"])).beachParts).toEqual([["mirissa", 2]]);
    expect(k1.nd).toBe(0);
    expect(hasSeaNight(k1)).toBe(false);
  });
  it("a trip that cannot hold the nights is not offered at that length: kandy-stopover, Tea + History, +4 (Dulan, 2026-12-12)", () => {
    const t = D.trips["kandy-stopover"], a = ask(t, t.nights + 4, ["tea", "hist"]);
    // +3 fills Kandy (3 added); the 4th night would be 1 night at Mirissa, so Kotiya stops at +3 and fitsFor leaves the trip out.
    expect(kotiyaNights(a, t, D.things)).toMatchObject({ xn: { kandy: 3 }, nd: 0 });
    expect(nightsDelta(a, t)).toBe(3);
    expect(canHold(a, t, t.nights + 4)).toBe(false);
    expect(canHold(a, t, t.nights + 3)).toBe(true);
    expect(canHold(a, t, t.nights + 5)).toBe(true); // 2 nights at Mirissa are fine
    for (const who of ["couple", "friends", "solo"] as Answers["who"][]) {
      const g = { ...a, who, mon: 1 }, L = fitsFor(g, D.trips, D.match).map((r) => r.slug);
      expect(L, who).not.toContain("kandy-stopover");
      expect(chooseTrip({ ...g, tpick: "kandy-stopover" }, D.trips, D.match, D.things).slug, who).not.toBe("kandy-stopover"); // even when tapped in "Also good"
    }
  });
  it("the leftover night: a liked stop with room first, else the last stop with room, else the beach", () => {
    const liked = (place: string, day: number) => stay({ day, place, nights: 1, things: [thing({ id: `${place}-a`, feelings: ["wild"], popularity: 50 })] });
    const full = stay({ day: 3, place: "mirissa", nights: 6 });
    // 1. Yala is liked and has room: it takes the night (with its liked add-on as the suggestion).
    expect(planLonger([stay({ place: "kandy" }), liked("yala", 1), full], 1, A(["beach", "wild"]), { beachLike: 9 })).toEqual({ xn: { yala: 1 }, nd: 0, sug: { yala: ["yala-a"] } });
    // 2. Nothing liked has room: the last stop on the route with room (not the full beach, not a treatment stay).
    const S2 = [stay({ place: "kandy" }), stay({ day: 1, place: "ella" }), stay({ day: 2, place: "elpitiya", treatment: true }), full];
    expect(planLonger(S2, 1, A(["beach"]), { beachLike: 9 })).toEqual({ xn: { ella: 1 }, nd: 0, sug: {} });
    expect(planLonger(S2, 1, A([]))).toEqual({ xn: { ella: 1 }, nd: 0, sug: {} }); // no tiles: the same
    // 3. No stop has room: the beach keeps it (1 night at Galle).
    expect(planLonger([stay({ place: "airport", nights: 1 }), full], 1, A(["beach"]))).toEqual({ xn: {}, nd: 1, sug: {} });
    // 2+ nights at a new beach stay; 1 more night at a beach the trip slept at stays.
    expect(planLonger(S2, 2, A(["beach"]), { beachLike: 9 })).toEqual({ xn: {}, nd: 2, sug: {} });
    expect(planLonger([stay({ place: "kandy" }), stay({ day: 1, place: "mirissa", nights: 3 })], 1, A([]))).toEqual({ xn: {}, nd: 1, sug: {} });
  });
  // Split by tile set (review, 2026-12-15): each set is its own test, so a failure names it and the time shows per set.
  const swept = { n: 0, booked: 0 };
  const sweepName = ([feel, o]: [Feel[], Partial<Answers>]) => `${feel.join("+") || "no tile"}${o.sp ? " + surf" : ""}`;
  it.each(SWEEP.map((x) => ({ set: x, name: sweepName(x) })))("every trip × tiles $name × +1…+14: no 1-night new beach at all; a trip that can't hold the nights stops 1 short and fitsFor agrees; Kotiya = trip page = Book", async ({ set: [feel, o] }) => {
    const bad: string[] = [], held: string[] = [];
    for (const t of Object.values(D.trips)) for (let x = 1; x <= 14; x++) {
      const a = ask(t, t.nights + x, feel.length ? feel : undefined, o), k = kotiyaNights(a, t, D.things), at = `${t.slug} ${feel}${o.sp ? "+surf" : ""} +${x}`;
      swept.n++;
      if (oneNightNewBeach(t.stays!, { xn: k.xn, nd: k.nd, sug: {} }, t.east)) bad.push(`${at}: 1 night at a new beach ${JSON.stringify({ xn: k.xn, nd: k.nd })}`);
      const got = nightsDelta(a, t);
      // Held: 1 short with no stop left with room (Dulan, 2026-12-12), or the beaches full at 6 nights each (Dulan, 2026-12-14).
      if (got < x) {
        held.push(at);
        const full = k.nd >= seaRoom(t, k.xn);
        if (t.stays!.some((s) => roomAt(t.stays!, s, k.xn))) bad.push(`${at}: held at +${got} with room left`);
        else if (!full && got !== x - 1) bad.push(`${at}: held at +${got}, more than 1 short with beach room left`);
      }
      // fitsFor's check (tiles only) agrees with Kotiya's plan (with ticks).
      if (canHold(a, t, t.nights + x) !== (got === x)) bad.push(`${at}: canHold ${canHold(a, t, t.nights + x)}, Kotiya +${got}`);
      // The trip Kotiya really chooses for these answers never has a 1-night new beach either.
      const c = chooseTrip(a, D.trips, D.match, D.things), kc = kotiyaNights(a, c, D.things);
      if (c.stays && oneNightNewBeach(c.stays, { xn: kc.xn, nd: kc.nd, sug: {} }, c.east)) bad.push(`${at}: chosen ${c.slug} has 1 night at a new beach`);
      const d = pageOf(t, a), p = planPrice(a, t, D.settings, D.prices, D.vehicles);
      if (d.price.total !== p.total || d.nights !== t.nights + got) bad.push(`${at}: page ${d.nights}n ${d.price.total}, Kotiya ${p.total}`);
      for (const [b, nb] of d.beachParts) if (nb === 1 && !t.stays!.some((s) => s.place === b)) bad.push(`${at}: page has 1 night at ${b}`);
      if (swept.n % 60 === 0 || got < x) { const q = await quote(`trip=${t.slug}&${planQuery(a, t, D.things)}`); if (q?.total !== p.total) bad.push(`${at}: Book ${q?.total}, Kotiya ${p.total}`); swept.booked++; }
    }
    expect(bad).toEqual([]);
    void [held, HELD]; // no longer counted (step 6): every held plan is still checked above
  }, 120_000);
  it("every trip × the sweeps' tile sets: every ask was checked, some through Book", () => {
    expect(swept.n).toBe(31 * SWEEP.length * 14); // 26 listed trips with Culture & Temples and Little Trackers (Dulan, 2026-12-12), 29 with the three new trips (Dulan, 2026-12-13), 30 with Giants at the Water, 31 with Big Kids' Island (2026-12-15)
    expect(swept.booked).toBeGreaterThan(10);
  });
  it("a tick never stops Kotiya short (Dulan, 2026-12-12): the three review cases reach the nights", () => {
    for (const [slug, who, feel, x, tick] of [["tea-hills-trains", "couple", ["beach", "tea"], 7, "peradeniya-gardens"], ["slow-gentle", "couple", ["hist", "loc", "adv"], 13, "whales"], // was ella-rock; with the new route (answer 8, Dulan 2026-12-13) that tick no longer fills the stops
      ["culture-temples", "couple", ["tea"], 7, "mihintale"]] as [string, Answers["who"], Feel[], number, string][]) { // was green-season-east hist +10 trinco-whales; with the extras of 2026-12-13 that tick no longer fills the stops
      const t = D.trips[slug], a = ask(t, t.nights + x, feel, { who, do: [tick] }), at = `${slug} ${feel} +${x} ${tick}`;
      expect(t.adds, at).toContain(tick);
      // With the tick placing the nights, the stops fill and 1 night is left: that plan stops 1 short. With the nights spread
      // (Dulan, 2026-12-14) the tea-hills case reaches all 7 with the tick too.
      expect(planHeld(t.stays!, x, kotiyaAsk(a, t), { east: t.east }).held, at).toBe(slug === "tea-hills-trains" ? x : x - 1);
      expect(canHold(a, t, t.nights + x), at).toBe(true);
      expect(nightsDelta(a, t), at).toBe(x);
      const k = kotiyaNights(a, t, D.things), bare = planHeld(t.stays!, x, kotiyaAsk(a, t, slug === "tea-hills-trains"), { east: t.east });
      expect({ xn: k.xn, nd: k.nd }, at).toEqual({ xn: bare.xn, nd: bare.nd }); // the tiles-only placement (the ticked one when it reaches)
      expect(oneNightNewBeach(t.stays!, { xn: k.xn, nd: k.nd, sug: {} }, t.east), at).toBe(false);
      const d = pageOf(t, a);
      expect(d.nights, at).toBe(t.nights + x);
      expect(d.price.total, at).toBe(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
      expect(planQuery(a, t, D.things).toString(), at).toContain(tick); // the ticked thing stays in the trip
    }
  });
  const SETS: Feel[][] = [[], ["beach"], ["beach", "wild"], ["beach", "hist"], ["beach", "tea"], ["tea", "hist"], ["wild"], ["tea"], ["hist"], ["loc"], ["adv"], ["wild", "beach"], ["hist", "loc", "adv"]];
  const ticked = { n: 0, priced: 0, booked: 0 };
  it.each(SETS.map((feel) => ({ feel, name: feel.join("+") || "no tile" })))("every trip × tiles $name × +1…+14 × each single tick the trip offers: canHold ⇒ Kotiya reaches the nights, no 1-night new beach; Kotiya = trip page = Book (sampled)", async ({ feel }) => {
    const bad: string[] = [];
    for (const t of Object.values(D.trips)) for (let x = 1; x <= 14; x++) for (const tick of [...new Set(t.adds)]) {
      const a = ask(t, t.nights + x, feel.length ? feel : undefined, { do: [tick] }), k = kotiyaNights(a, t), got = nightsDelta(a, t), at = `${t.slug} ${feel} +${x} ${tick}`;
      ticked.n++;
      // canHold (tiles only) => Kotiya reaches the nights; with a tick Kotiya may reach further than the tiles alone (the trip is then not offered there).
      if (canHold(a, t, t.nights + x) && got !== x) bad.push(`${at}: canHold true, Kotiya +${got}`);
      if (oneNightNewBeach(t.stays!, { xn: k.xn, nd: k.nd, sug: {} }, t.east)) bad.push(`${at}: 1 night at a new beach`);
      if (ticked.n % 97 === 0) {
        const d = pageOf(t, a), p = planPrice(a, t, D.settings, D.prices, D.vehicles); ticked.priced++;
        if (d.price.total !== p.total || d.nights !== t.nights + got) bad.push(`${at}: page ${d.nights}n ${d.price.total}, Kotiya ${p.total}`);
        if (ticked.priced % 8 === 0) { const q = await quote(`trip=${t.slug}&${planQuery(a, t, D.things)}`); if (q?.total !== p.total) bad.push(`${at}: Book ${q?.total}, Kotiya ${p.total}`); ticked.booked++; }
      }
    }
    expect(bad.slice(0, 20)).toEqual([]);
  }, 120_000);
  it("every trip × tile sets × each single tick: every ask was checked, some through Book", () => {
    expect(ticked.n).toBeGreaterThan(60_000);
    expect(ticked.booked).toBeGreaterThan(50);
  });
});
