import { RULES } from "@/lib/kotiya-rules";
import { beforeAll, describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { listedData } from "@/lib/data/listed-trips.testdata";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { BEACH, addNights, cutNights, dayPlaces, isDeparture, maxShorter, stayNights, untreated } from "./days";
import { treatmentOptional } from "./treatment";
import { derive, firstPlan, planFromQuery, planToQuery } from "./plan";
import { quote } from "@/lib/booking/quote";


// Edge tests for added and removed nights on the trip page (spec docs/superpowers/specs/2026-12-11-nights-by-liking-design.md;
// Dulan, 2026-12-11): the things a real guest could meet that the feature tests do not pin.

const TD: Record<string, TripDetail> = {};
beforeAll(async () => {
  for (const slug of Object.keys((await listedData()).trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
}, 60_000);

describe("7. the cost model's data (sample costs from the test database)", () => {
  it("the sample data has vehicles, and the model is really on", async () => {
    const td = TD["the-classic"], on = { ...td.settings, "pricing.cost_model": 1 };
    expect(Object.keys(td.costData.vehicles).length).toBeGreaterThan(0);
    expect(on["pricing.cost_model"]).toBe(1);
    expect((await getCatalog()).settings["pricing.cost_model"]).toBe(0); // nothing written to the settings
  });
  it("with the model on, the trip page prices from cost: a whole total, other than the fixed prices, and beach nights add to it", () => {
    const td = TD["the-classic"], on: TripDetail = { ...td, settings: { ...td.settings, "pricing.cost_model": 1 } };
    const fixed = derive(td, firstPlan(td)).price.total, cost = derive(on, firstPlan(on)).price.total;
    const longer = derive(on, planFromQuery(on, "nd=2")).price.total;
    expect(Number.isInteger(cost) && cost > 0).toBe(true);
    expect(cost).not.toBe(fixed);
    expect(longer).toBeGreaterThan(cost);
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
      expect(rd.length, `${td.slug} ${j}`).toBeGreaterThan(0);
      expect(p.nd >= 0 && p.nd <= 14, `${td.slug} ${j}: nd`).toBe(true); // never fewer nights (S7b)
      for (const n of Object.values(p.xn ?? {})) expect(Number.isInteger(n) && n >= 1 && n <= RULES.addedPerStop.value, `${td.slug} ${j}`).toBe(true);
      expect(() => derive(td, p), `${td.slug} ${j}`).not.toThrow();
    }
  });
  it("duplicates: the last one wins, nothing is summed", () => {
    const td = TD["the-classic"];
    expect(planFromQuery(td, "xn=ella:1,ella:3,ella:2").xn).toEqual({ ella: 2 });
  });
  it("S7b: Kotiya 1's cut, sug and kb are never read; the link opens the trip as it is", () => {
    for (const td of Object.values(TD)) td.routes[0].days.forEach((d, i) => {
      const own = planToQuery(planFromQuery(td, "adults=2")).toString();
      expect(planToQuery(planFromQuery(td, `adults=2&cut=${i}:1&sug=ella:adams&kb=1&nd=-2`)).toString(), `${td.slug} ${i}`).toBe(own);
    });
  });
  // Switchover S7b (Dulan 2026-12-30): fewer nights only in the planner, so no link makes a ready trip shorter.
  it("S7b: the price stays sane: no link, junk or an old Kotiya 1 shorter link, gives fewer nights or a lower price than the trip itself", () => {
    for (const td of Object.values(TD)) {
      const own = derive(td, planFromQuery(td, "adults=2"));
      expect(own.nights, td.slug).toBe(td.nights);
      for (const j of [...JUNK, ...DEEP(td)]) {
        const d = derive(td, planFromQuery(td, "adults=2&" + j));
        expect(Number.isFinite(d.price.total), `${td.slug} ${j}`).toBe(true);
        expect(d.nights, `${td.slug} ${j}: nights`).toBeGreaterThanOrEqual(own.nights);
        expect(d.price.total, `${td.slug} ${j}: price`).toBeGreaterThanOrEqual(own.price.total);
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


describe("10. never remove a stop", () => {
  it("cutNights clamps a too-deep cut to one night", () => {
    const days = TD["slow-gentle"].routes[0].days, i = days.findIndex((d) => /Mirissa/.test(d.placeText) && !isDeparture(d));
    const c = cutNights(days, { [i]: 99 });
    expect(stayNights(c.days).mirissa).toBe(1);
    expect(c.done).toBe(stayNights(days).mirissa - 1);
  });
});

describe("11. extra nights cap", () => {
  it("xn in the link: at most 3 per stop; addNights caps a bigger number", () => {
    const td = TD["the-classic"];
    expect(planFromQuery(td, "xn=ella:4").xn).toBeUndefined();
    expect(planFromQuery(td, "xn=ella:3").xn).toEqual({ ella: 3 });
    const days = td.routes[0].days, before = stayNights(days).ella;
    expect(stayNights(addNights(days, { ella: 9 })).ella).toBe(before + RULES.addedPerStop.value);
  });
  it("the trip page's +14 beach nights: no beach past 6 nights unless the trip itself has more (Dulan, 2026-12-14)", () => {
    for (const td of Object.values(TD)) {
      const d = derive(td, planFromQuery(td, "adults=2&nd=14")), own = stayNights(td.routes[0].days);
      expect(d.nights, td.slug).toBe(td.nights + d.beach);
      for (const b of BEACH) if (d.stay[b]) expect(d.stay[b], `${td.slug} ${b}`).toBeLessThanOrEqual(Math.max(RULES.beachStay.value, own[b] ?? 0));
    }
  });
});

/** Trip page links with what a guest can choose: months, beach nights, a night at each stop, no climbs, children, honeymoon. */
const SETS = (td: TripDetail) => {
  const stops = [...new Set(dayPlaces(td.routes[0].days).map((x) => x[1]).filter((p) => p !== "airport"))];
  return ["", "mon=1", "nd=1", "nd=3", "nd=14", `xn=${stops.map((p) => `${p}:1`).join(",")}`, `xn=${stops[0]}:3&nd=2`, "nc=1&mon=8", "ages=5,12&mob=1&nd=1", "hm=1&style=Honeymoon&nd=4"]
    .map((q) => `adults=2&${q}`);
};

describe("12. the trip page's price is Book's", () => {
  it("every trip with every set of choices (every 7th link at Book)", async () => {
    const bad: string[] = []; let n = 0, booked = 0;
    for (const td of Object.values(TD)) for (const search of SETS(td)) {
      if (n++ % 7) continue;
      const q = planToQuery(planFromQuery(td, search)).toString(), d = derive(td, planFromQuery(td, q)), b = await quote(`trip=${td.slug}&${q}`);
      if (b?.total !== d.price.total) bad.push(`${td.slug} ${q}: Book ${b?.total}, page ${d.price.total}`);
      booked++;
    }
    expect(bad).toEqual([]);
    expect(booked).toBeGreaterThan(10);
  }, 300_000);
});

describe("14. round trip of the link", () => {
  it("planToQuery(planFromQuery(q)) is stable, and keeps the price and nights", () => {
    for (const td of Object.values(TD)) for (const q of SETS(td)) {
      const q1 = planToQuery(planFromQuery(td, q)).toString(), q2 = planToQuery(planFromQuery(td, q1)).toString();
      expect(q2, `${td.slug} ${q}`).toBe(q1);
      const p0 = planFromQuery(td, q), p1 = planFromQuery(td, q1);
      expect({ xn: p1.xn, nd: p1.nd }, q).toEqual({ xn: p0.xn, nd: p0.nd });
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
