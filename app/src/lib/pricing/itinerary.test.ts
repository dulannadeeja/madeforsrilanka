// Switchover S3 (Dulan 2026-12-30, "Same rates"): a Kotiya 2.0 trip is priced with the same rates as a ready trip.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { getCatalog, getItineraryRates } from "@/lib/data/catalog";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { derive, firstPlan, type Plan } from "@/lib/trips/plan";
import { treatmentOptional } from "@/lib/trips/treatment";
import { fromReadyTrip } from "@/lib/kotiya/adapters/ready-trip";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import type { Itinerary } from "@/lib/kotiya/types";
import { planTrips } from "@/lib/kotiya/plan";
import { activityKm } from "@/lib/trips/cost-info";
import { leg } from "@/lib/trips/days";
import { priceTrip } from "./trip";
import { itineraryKm, itineraryPlan, priceItinerary, type ItineraryRates } from "./itinerary";

let K: Knowledge;
const details = new Map<string, TripDetail>();
const detail = async (slug: string) =>
  details.get(slug) ?? (details.set(slug, (await getTripDetail(slug)) as TripDetail), details.get(slug)!);
const ratesOf = (td: TripDetail): ItineraryRates => ({
  settings: td.settings,
  experiences: td.prices,
  tickets: { ...td.tickets, ...td.lockedTickets },
  cost: td.costData,
  treatments: td.treatment ? { [td.slug]: { treatment: td.treatment, optional: treatmentOptional(td) } } : {},
  readyIncluded: { [td.slug]: [...new Set(td.routes.flatMap((x) => x.days.flatMap((d) => d.included)))] },
});
beforeAll(async () => {
  K = await loadKnowledge((await getDb()) as never);
}, 120_000);

/** A ready trip's plan for a group: adults 30 years old, children by age (as Book asks). */
const groupPlan = (td: TripDetail, adults: number, kids: number[], level: Plan["level"], more: Partial<Plan> = {}): Plan => ({
  ...firstPlan(td), adults, kids, level, ...more,
});
const ages = (p: Plan) => [...Array(p.adults).fill(30), ...p.kids];

describe("S3 a made-to-measure trip costs what the same days cost as a ready trip", () => {
  it("S3: every ready trip, as a Kotiya 2.0 trip, has the ready trip's price, for 2 adults and for a family", async () => {
    const differ: string[] = [];
    for (const tr of (await getCatalog()).trips) {
      const td = await detail(tr.slug);
      // Ayurveda ticked only on trips with a treatment package: elsewhere the trip page adds Kotiya 1's 3-day add-on,
      // which Kotiya 2.0 does not use (Dulan 2026-12-30: each planned treatment at its own price; next test)
      for (const p of [firstPlan(td), groupPlan(td, 2, [8, 15], "Boutique"), groupPlan(td, 1, [], "Luxury", { ayx: !!td.treatment }),
        // extensions after the trip (E2b): the same stays and tickets on both sides
        groupPlan(td, 2, [], "Simple", { ext: [{ kind: "wild", nights: 2 }, { kind: "coast", nights: 5 }] }),
        groupPlan(td, 3, [9], "Boutique", { ext: [{ kind: "well", nights: 5 }, { kind: "coast", nights: 3 }] }),
        // extras the guest added and extensions together (money review): nothing paid twice
        groupPlan(td, 2, [], "Simple", { adds: [...new Set(td.routes[0].days.flatMap((d) => d.addOns))].slice(0, 3), ext: [{ kind: "wild", nights: 2 }, { kind: "hill", nights: 3 }] })]) {
        const ready = derive(td, p).price;
        const it = fromReadyTrip(td, p, null, K);
        const mine = priceItinerary(it, { ages: ages(p), level: p.level, honeymoon: p.style === "Honeymoon", ayurveda: !!p.ayx }, ratesOf(td));
        // the extras' names in any order: Kotiya 2.0 lists them by day, the trip page in the link's order
        const same = (ls: typeof ready.lines) => JSON.stringify(ls.map((l) => (l.names ? { ...l, names: [...l.names].sort() } : l)));
        if (mine.total !== ready.total || same(mine.lines) !== same(ready.lines))
          differ.push(`${tr.slug} ${p.adults}+${p.kids} ${p.level}: ${mine.total} vs ${ready.total}`);
      }
    }
    expect(differ).toEqual([]);
  }, 300_000);

  it("S3: Christmas-New Year nights from the arrival date cost the same as on a ready trip", async () => {
    const td = await detail("the-classic");
    const p = firstPlan(td);
    const it = { ...fromReadyTrip(td, p, null, K), start: "2027-12-22" };
    const ready = derive(td, p, "2027-12-22").price;
    const mine = priceItinerary(it, { ages: [30, 30], level: p.level }, ratesOf(td));
    expect(mine.lines.find((l) => l.key === "hotels")?.peakNights).toBeGreaterThan(0);
    expect(mine.total).toBe(ready.total);
  }, 60_000);
});

describe("S3 the price rules of a Kotiya 2.0 trip", () => {
  const day = (n: number, stop: string, from: string | null, items: Itinerary["days"][0]["items"]) => ({ n, stop, from, driveMin: 0, items });
  const sample = (): Itinerary => ({
    id: "sample", source: { kind: "built", skeleton: "sample" }, name: "Sample", plainLine: "", start: null, month: 0,
    totalNights: 3, stays: [{ stop: "sigiriya", nights: 3, transport: "driver", hotel: null }],
    days: [
      day(1, "sigiriya", "airport", [{ thing: "sigiriya", slot: "morning", minutes: 180, kind: "included" }]),
      day(2, "sigiriya", null, [
        { thing: "sigiriya", slot: "morning", minutes: 180, kind: "included" },
        { thing: "ayurveda", slot: "afternoon", minutes: 90, kind: "extra" },
        { thing: "free", slot: "any", minutes: 0, kind: "free" },
      ]),
      day(3, "sigiriya", null, []),
      day(4, "airport", "sigiriya", []),
    ],
    provisional: [], substitutions: [], unresolved: [], rulesVersion: "", dataVersion: "", algoVersion: "", revision: 0, ops: [],
  });
  let r: ItineraryRates;
  beforeAll(async () => {
    r = ratesOf(await detail("the-classic"));
  }, 60_000);

  it("S3: a planned thing costs its ticket once, else its 'On your trip' price; free time costs nothing", () => {
    const p = itineraryPlan(sample(), { ages: [30, 30], level: "Simple" }, r);
    expect(p.tickets).toEqual([r.tickets.sigiriya]);
    expect(p.addOnIds).toEqual(["ayurveda"]);
    const price = priceItinerary(sample(), { ages: [30, 30], level: "Simple" }, r);
    expect(price.lines.find((l) => l.key === "addOns")).toMatchObject({ names: [r.experiences.ayurveda.name] });
    expect(price.total).toBe(priceTrip(p, 3, r.settings, r.experiences).total);
    expect(price.lines.reduce((a, l) => a + l.amount, 0)).toBe(price.total);
    expect(price.total % 5).toBe(0);
  });

  it("S3: in a built trip 'included' means planned: a planned thing with no ticket costs its 'On your trip' price (review 2026-12-30)", () => {
    const it0 = sample();
    it0.days[1].items[1] = { thing: "ayurveda", slot: "afternoon", minutes: 90, kind: "included" }; // as the planner marks it
    expect(r.tickets.ayurveda).toBeUndefined();
    const p = itineraryPlan(it0, { ages: [30, 30], level: "Simple" }, r);
    expect([p.tickets, p.addOnIds]).toEqual([[r.tickets.sigiriya], ["ayurveda"]]);
    // a thing with neither a ticket nor a price costs nothing
    it0.days[2].items = [{ thing: "no-such-thing", slot: "any", minutes: 30, kind: "included" }];
    expect(itineraryPlan(it0, { ages: [30, 30], level: "Simple" }, r).addOnIds).toEqual(["ayurveda"]);
  });

  it("S3: 0-17 is a child, as on Book (each ticket by the child's age); a group with no adult is refused", () => {
    const p = itineraryPlan(sample(), { ages: [40, 17, 11, 3], level: "Simple" }, r);
    expect([p.adults, p.childAges]).toEqual([1, [17, 11, 3]]);
    expect(() => itineraryPlan(sample(), { ages: [17, 9], level: "Simple" }, r)).toThrow(RangeError);
  });

  it("S3: the arrival date (Book) decides Christmas-New Year nights when the trip has only a month", () => {
    const g = { ages: [30, 30], level: "Simple" as const };
    expect(itineraryPlan(sample(), g, r).peakNights).toBeUndefined();
    expect(itineraryPlan(sample(), { ...g, arrival: "2027-12-23" }, r).peakNights).toBe(3);
    expect(itineraryPlan({ ...sample(), start: "2027-12-23" }, { ...g, arrival: "2027-06-01" }, r).peakNights).toBeUndefined();
  });

  it("S3: honeymooners get the honeymoon surprise, as on a ready honeymoon trip; others do not", () => {
    const keys = (h: boolean) => priceItinerary(sample(), { ages: [30, 30], level: "Simple", honeymoon: h }, r).lines.map((l) => l.key);
    expect(keys(true)).toContain("honeymoon");
    expect(keys(false)).not.toContain("honeymoon");
  });

  it("S3: Ayurveda as a feeling adds no 3-day add-on: the treatments planned in the days are priced (Dulan 2026-12-30)", () => {
    const price = priceItinerary(sample(), { ages: [30, 30], level: "Simple", ayurveda: true }, r);
    expect(price.lines.map((l) => l.key)).not.toContain("ayurveda");
    expect(price.lines.find((l) => l.key === "addOns")?.names).toEqual([r.experiences.ayurveda.name]);
  });

  it("S3: a built trip never gets a ready trip's treatment package; a ready trip's optional one only with Ayurveda", async () => {
    const td = await detail("ayurveda-retreat");
    const rr = ratesOf(td);
    expect(itineraryPlan(sample(), { ages: [30], level: "Simple", ayurveda: true }, rr).treatment).toBeNull();
    const ready = fromReadyTrip(td, firstPlan(td), null, K);
    expect(itineraryPlan(ready, { ages: [30], level: "Simple" }, rr).treatment).toEqual(td.treatment);
    const opt = { ...rr, treatments: { "ayurveda-retreat": { treatment: td.treatment!, optional: true } } };
    expect(itineraryPlan(ready, { ages: [30], level: "Simple" }, opt).treatment).toBeNull();
    expect(itineraryPlan(ready, { ages: [30], level: "Simple", ayurveda: true }, opt).treatment).toEqual(td.treatment);
  }, 60_000);

  it("S3: with the cost model on, the km are the roads plus each planned visit's km from its stop and back", () => {
    const on = { ...r, settings: { ...r.settings, "pricing.cost_model": 1 } };
    const road = leg("airport", "sigiriya", r.cost.legs, r.cost.coords)!.km * 2;
    // Sigiriya is on 2 days: driven to twice, as tripKm counts it
    const acts = 2 * activityKm("sigiriya", r.cost.acts.sigiriya, r.cost.coords) + activityKm("sigiriya", r.cost.acts.ayurveda, r.cost.coords);
    expect(itineraryKm(sample(), r.cost)).toBeCloseTo(road + acts, 6);
    const p = itineraryPlan(sample(), { ages: [30, 30], level: "Simple" }, on);
    expect(p.cost?.km).toBeCloseTo(road + acts, 6);
    expect(priceItinerary(sample(), { ages: [30, 30], level: "Simple" }, on).total).toBeGreaterThan(0);
    expect(itineraryPlan(sample(), { ages: [30, 30], level: "Simple" }, r).cost).toBeUndefined();
  });

  it("S3: the site's rates are the trip page's rates (getItineraryRates)", async () => {
    const site = await getItineraryRates(), td = await detail("ayurveda-retreat");
    expect(site.settings).toEqual(td.settings);
    expect(site.tickets).toEqual({ ...td.tickets, ...td.lockedTickets });
    expect(site.experiences).toEqual(td.prices);
    expect(site.treatments["ayurveda-retreat"]).toEqual({ treatment: td.treatment, optional: false });
    expect(site.treatments["the-classic"]).toBeUndefined();
  }, 60_000);

  it("S3: in real Kotiya 2.0 trips every planned thing with a ticket or a price is charged", async () => {
    const answers = [
      { who: "couple" as const, ages: [35, 33], tiles: ["ayur"], nights: 9, month: 1, start: null },
      { who: "friends" as const, ages: [28, 29, 30], tiles: ["adv", "hist"], nights: 12, month: 2, start: null },
      { who: "solo" as const, ages: [40], tiles: ["loc", "tea"], nights: 7, month: 0, start: null },
      { who: "family" as const, ages: [44, 42, 15, 9], tiles: ["wild", "beach"], nights: 14, month: 7, start: null },
    ];
    let charged = 0;
    for (const a of answers)
      for (const o of planTrips(a, K).options) {
        const p = itineraryPlan(o.itinerary, { ages: a.ages, level: "Simple" }, r);
        const paid = new Set([...(p.addOnIds ?? []), ...Object.entries(r.tickets).filter(([, k]) => p.tickets!.includes(k)).map(([id]) => id)]);
        for (const d of o.itinerary.days)
          for (const i of d.items)
            if (i.kind !== "free" && (r.tickets[i.thing] || r.experiences[i.thing])) {
              expect(paid.has(i.thing), `${o.itinerary.id} ${i.thing}`).toBe(true);
              charged++;
            }
      }
    expect(charged).toBeGreaterThan(10);
  }, 180_000);

  it("S3: a real Kotiya 2.0 trip is priced, with whole dollars and lines that add up", async () => {
    const res = planTrips({ who: "family", ages: [40, 38, 8], tiles: ["wild", "beach"], nights: 9, month: 1, start: null }, K);
    expect(res.options.length).toBeGreaterThan(0);
    for (const o of res.options) {
      const price = priceItinerary(o.itinerary, { ages: [40, 38, 8], level: "Boutique" }, r);
      expect(price.nights).toBe(o.itinerary.totalNights);
      expect(Number.isInteger(price.total)).toBe(true);
      expect(price.lines.reduce((a, l) => a + l.amount, 0)).toBe(price.total);
    }
  }, 120_000);
});
