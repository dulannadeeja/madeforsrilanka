// Extensions E1 (switchover plan §5; decisions.md 2026-12-30, EQ1–EQ7): a ready trip keeps its fixed parts whatever the
// guest picks, and offers no extension of its own main kind.
import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { listedData } from "@/lib/data/listed-trips.testdata";
import { derive, extOffers, firstPlan, planFromQuery, planToQuery } from "./plan";
import { experiencePrice, ticketCost } from "@/lib/pricing";
import { activityKm, tripCost, tripKm } from "./cost-info";
import { leg } from "./days";
import { SOFT } from "@/lib/kotiya/rules/soft";
import { EXT_KINDS, EXT_NIGHTS, SEA_KINDS, extKinds, extParts, fixedParts, keepsFixed, readExt } from "./extensions";

describe("which extensions a trip may offer (EQ1, EQ3)", () => {
  it("no extension of the trip's own main kind; the others all stay", () => {
    expect(extKinds("wild")).toEqual(["hill", "well", "coast", "beach"]);
    expect(extKinds("tea")).toEqual(["wild", "well", "coast", "beach"]);
    expect(extKinds("ayur")).toEqual(["wild", "hill", "coast", "beach"]);
    expect(extKinds("beach")).toEqual(["wild", "hill", "well"]); // a beach trip: no sea extension (Dulan's own words)
    expect(extKinds("hist")).toEqual(EXT_KINDS);
    expect(extKinds(null)).toEqual(EXT_KINDS);
  });
  it("the nights a guest can pick (EQ4), and the sea kinds", () => {
    expect(EXT_NIGHTS).toEqual({ wild: { min: 2, max: 3 }, hill: { min: 2, max: 4 }, well: { min: 3, max: 7 }, coast: { min: 2, max: 14 }, beach: { min: 1, max: 14 }, home: { min: 1, max: 1 } });
    expect(SEA_KINDS).toEqual(["coast", "beach"]);
  });
});

describe("a ready trip keeps its fixed parts (E1)", () => {
  const CHOICES = ["", "nd=3", "nd=14", "xn=galle:2", "land=1", "nc=1", "adults=1", "adults=4&ages=8,12", "level=Luxury"];
  it("every listed trip and route, with every choice: the same stops in order, never fewer nights", async () => {
    const { trips } = await listedData();
    let checked = 0;
    for (const slug of Object.keys(trips)) {
      const t = (await getTripDetail(slug)) as TripDetail;
      for (const r of t.routes) {
        const fixed = fixedParts(r.days);
        expect(fixed.length, `${slug}/${r.variant} has stops`).toBeGreaterThan(0);
        for (const c of CHOICES) {
          const p = planFromQuery(t, `${c}&route=${r.variant}`);
          const now = fixedParts(derive(t, p).rows);
          expect(keepsFixed(fixed, now), `${slug}/${r.variant} ?${c}`).toBe(true);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  }, 300_000);
  it("keepsFixed refuses a lost stop, a changed order and fewer nights", () => {
    const fixed = [{ stop: "kandy", nights: 2, things: [] }, { stop: "ella", nights: 2, things: [] }];
    expect(keepsFixed(fixed, [{ stop: "kandy", nights: 2, things: [] }, { stop: "ella", nights: 3, things: [] }, { stop: "galle", nights: 2, things: [] }])).toBe(true);
    expect(keepsFixed(fixed, [{ stop: "kandy", nights: 2, things: [] }])).toBe(false);
    expect(keepsFixed(fixed, [{ stop: "ella", nights: 2, things: [] }, { stop: "kandy", nights: 2, things: [] }])).toBe(false);
    expect(keepsFixed(fixed, [{ stop: "kandy", nights: 1, things: [] }, { stop: "ella", nights: 2, things: [] }])).toBe(false);
    expect(keepsFixed(fixed, [{ stop: "airport", nights: 1, things: [] }, ...fixed])).toBe(true); // Soft Landing first
  });
});

describe("beach nights only on trips that may have a sea extension (EQ1)", () => {
  it("a beach trip offers no beach nights, and a link asking for them gets none", async () => {
    const t = (await getTripDetail("beach-romance")) as TripDetail;
    expect(t.mainFeel).toBe("beach");
    const d = derive(t, planFromQuery(t, "nd=3"));
    expect(d.seaMax).toBe(0);
    expect(d.beach).toBe(0);
    expect(d.nights).toBe(t.nights);
  });
  it("other trips keep them", async () => {
    const t = (await getTripDetail("the-classic")) as TripDetail;
    expect(t.mainFeel).not.toBe("beach");
    const d = derive(t, planFromQuery(t, "nd=3"));
    expect(d.seaMax).toBeGreaterThan(0);
    expect(d.nights).toBe(t.nights + 3);
    expect(derive(t, firstPlan(t)).beach).toBe(0);
  });
});

describe("extension stays after the trip (E2b)", () => {
  const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;
  const view = async (slug: string, q: string) => { const t = await trip(slug); return { t, d: derive(t, planFromQuery(t, q)) }; };

  it("wildlife after The Classic: 2 nights at Udawalawe after Galle, then a night by the airport, priced like 2 added nights, the safari ticket and the airport night", async () => {
    const { t, d } = await view("the-classic", "ext=wild:2");
    // Udawalawe is 5 h 40 from the airport, over a light airport day: one night by the airport (Dulan 2026-12-31, WP3 fix 6)
    expect(d.ext).toEqual([{ kind: "wild", stop: "udawalawe", nights: 2, thing: "udawalawe", first: t.nights + 1 }, { kind: "home", stop: "airport", nights: 1, thing: null, first: t.nights + 3 }]);
    expect(d.nights).toBe(t.nights + 3);
    expect(d.stay.airport).toBe((derive(t, planFromQuery(t, "")).stay.airport ?? 0) + 1);
    expect(d.stay.udawalawe).toBe(2);
    const base = derive(t, planFromQuery(t, "")).price.total, two = derive(t, planFromQuery(t, "xn=galle:2")).price.total;
    const ticket = ticketCost({ ...t.tickets, ...t.lockedTickets }.udawalawe!, 2, []); // a park ticket: locked
    expect(ticket).toBeGreaterThan(0);
    // each price line rounds up to USD 5 (money.ts): the same within one rounding step per line
    // the airport night costs what Soft Landing's airport night costs (one more stop night there; The Classic already
    // sleeps by the airport on Day 1, so Soft Landing's price is read on Two Weeks in Paradise, same group and level)
    const fi = await trip("full-island");
    const airportNight = derive(fi, planFromQuery(fi, "land=1")).price.total - derive(fi, planFromQuery(fi, "")).price.total;
    expect(airportNight).toBeGreaterThan(0);
    expect(Math.abs(d.price.total - (two + ticket + airportNight))).toBeLessThan(15);
    expect(d.price.total).toBeGreaterThan(base);
  });

  it("Coastal Living spreads over Ahangama, Hiriketiya and Tangalle, comes last, and takes the place of beach nights", async () => {
    const { t, d } = await view("the-classic", "ext=coast:10,wild:3&nd=4");
    expect(d.ext.map((x) => [x.kind, x.stop, x.nights, x.first])).toEqual([
      ["wild", "udawalawe", 2, t.nights + 1], ["coast", "ahangama", 4, t.nights + 3], ["coast", "hiriketiya", 4, t.nights + 7], ["coast", "tangalle", 2, t.nights + 11],
    ]);
    expect(d.beach).toBe(0);
    expect(d.seaMax).toBe(0);
    expect(d.nights).toBe(t.nights + 12); // wildlife 3 → 2: Udawalawe takes 2 nights at most
  });

  it("the nights stay inside the extension's range and the stop's (EQ4)", async () => {
    expect((await view("the-classic", "ext=wild:9")).d.ext[0].nights).toBe(2); // Udawalawe takes 1–2 nights
    expect((await view("the-classic", "ext=wild:1")).d.ext[0].nights).toBe(2); // wildlife is 2 nights at least
    expect((await view("the-classic", "ext=coast:1")).d.ext.map((x) => x.nights)).toEqual([2]);
  });

  it("no extension of the trip's own kind; a beach trip can still add wildlife", async () => {
    const { d } = await view("beach-romance", "ext=coast:4,wild:2");
    expect(d.ext.map((x) => x.kind)).toEqual(["wild", "home"]); // Udawalawe is over 4 h from the airport: a night there
    expect((await view("wildlife-whales", "ext=wild:2,coast:4")).d.ext.map((x) => x.kind)).toEqual(["coast"]);
  });

  it("a stop the trip already sleeps at, a thing shut that month or a drive over 6 hours is not taken; nothing fits: left out", async () => {
    // The Classic sleeps at Ella; Nuwara Eliya is over 6 hours from Galle
    expect((await view("the-classic", "ext=hill:3")).d.ext).toEqual([]);
    // Wildlife Whales sleeps at Udawalawe and Yala: no wildlife stop is left (and its own kind anyway)
    const t = await trip("the-classic");
    expect(extParts(t, [{ kind: "wild", nights: 2 }], { udawalawe: 1 }, "galle", 8)).toEqual([]); // Yala shuts in September
    expect(extParts(t, [{ kind: "wild", nights: 2 }], { udawalawe: 1 }, "galle", 0).map((x) => x.stop)).toEqual(["yala"]);
  });

  // E2c: found by Kotiya 2.0's checker (onceATrip, dayLimit) on every trip and month
  it("a thing the trip already has is not taken again; the last stay is at most 6 hours from the airport", async () => {
    const t = await trip("the-classic");
    expect(extParts(t, [{ kind: "wild", nights: 2 }], {}, "galle", 0, ["udawalawe"]).map((x) => x.stop)).toEqual(["yala"]);
    // Ella is 7 hours from the airport: fine before a Coastal Living stay, not as the last stay
    expect(extParts(t, [{ kind: "hill", nights: 2 }], {}, "mirissa", 0)).toEqual([]);
    expect(extParts(t, [{ kind: "hill", nights: 2 }, { kind: "coast", nights: 4 }], {}, "mirissa", 0).map((x) => x.stop)).toEqual(["ella", "ahangama"]);
  });

  it("at most 2 extensions, the sea one last, each kind once", async () => {
    const t = await trip("the-classic");
    const parts = extParts(t, [{ kind: "coast", nights: 3 }, { kind: "wild", nights: 2 }, { kind: "wild", nights: 3 }, { kind: "hill", nights: 2 }], {}, "galle");
    expect([...new Set(parts.map((x) => x.kind))]).toEqual(["wild", "hill"]);
  });

  it("the link: read and written; bad parts are dropped", async () => {
    const t = await trip("the-classic");
    expect(readExt("wild:2,coast:4,moon:3,hill:x,hill:0,hill:15")).toEqual([{ kind: "wild", nights: 2 }, { kind: "coast", nights: 4 }]);
    expect(planFromQuery(t, "ext=well:4,wild:2").ext).toEqual([{ kind: "well", nights: 4 }, { kind: "wild", nights: 2 }]);
    expect(planToQuery(planFromQuery(t, "ext=wild:2,coast:4")).get("ext")).toBe("wild:2,coast:4");
    expect(planToQuery(planFromQuery(t, "")).has("ext")).toBe(false);
  });

  it("flying on: the last night moves from the last extension stay to the airport", async () => {
    const { t, d } = await view("the-classic", "ext=wild:2&fly=1");
    expect(d.stay.udawalawe).toBe(1);
    expect(d.stay.airport).toBe((derive(t, planFromQuery(t, "")).stay.airport ?? 0) + 1);
  });

  it("every listed trip and route with every extension: the fixed parts stay, nights add up, the price only goes up", async () => {
    const { trips } = await listedData();
    let joined = 0;
    for (const slug of Object.keys(trips)) {
      const t = await trip(slug);
      for (const r of t.routes) {
        const base = derive(t, planFromQuery(t, `route=${r.variant}`));
        for (const q of ["wild:3", "hill:4", "coast:14", "wild:2,coast:6", "hill:2,coast:3"]) {
          const d = derive(t, planFromQuery(t, `route=${r.variant}&ext=${q}`));
          expect(keepsFixed(fixedParts(r.days), fixedParts(d.rows)), `${slug}/${r.variant} ${q}`).toBe(true);
          const n = d.ext.reduce((a, x) => a + x.nights, 0);
          expect(d.nights, `${slug}/${r.variant} ${q}`).toBe(base.nights + n);
          expect(new Set(d.ext.map((x) => x.stop)).size).toBe(d.ext.length);
          for (const x of d.ext) if (x.kind !== "home") expect(base.stay[x.stop], `${slug} sleeps at ${x.stop} already`).toBeUndefined();
          // the night by the airport only after a last stay over 4 h from it, and only when no beach nights follow (WP3 fix 6)
          const last = d.ext.filter((x) => x.kind !== "home").at(-1);
          if (last) expect(d.ext.some((x) => x.kind === "home"), `${slug}/${r.variant} ${q}`).toBe(!d.beach && (leg(last.stop, "airport", t.legs, t.coords)?.minutes ?? 0) > SOFT.airportDrive.value);
          if (n) { expect(d.price.total).toBeGreaterThan(base.price.total); joined++; }
          else expect(d.price.total).toBe(base.price.total);
        }
      }
    }
    expect(joined).toBeGreaterThan(50);
  }, 120_000);
});

describe("extension prices (E3)", () => {
  const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;

  it("wellness: one hotel treatment a night (Dulan 2026-12-30), at its sample 'On your trip' price", async () => {
    const t = await trip("the-classic"), d = derive(t, planFromQuery(t, "ext=well:4"));
    expect(d.ext.map((x) => [x.kind, x.stop, x.nights, x.thing])).toEqual([["well", "bentota", 4, "ayurveda-at-hotel"]]);
    const adds = d.price.lines.find((l) => l.key === "addOns")!;
    expect(adds.names).toEqual(["Ayurveda treatment at your hotel × 4"]);
    expect(adds.amount).toBe(4 * experiencePrice(t.prices["ayurveda-at-hotel"], 2)); // USD 90 for 2, sample
    expect(experiencePrice(t.prices["ayurveda-at-hotel"], 2)).toBe(90);
  });

  it("Trip + Extensions = total, for every listed trip with each extension; no extension, no split", async () => {
    const { trips } = await listedData();
    for (const slug of Object.keys(trips)) {
      const t = await trip(slug);
      for (const q of ["wild:3", "hill:2,coast:3", "well:5", "wild:2,coast:6"]) {
        const d = derive(t, planFromQuery(t, `ext=${q}&adults=3&ages=9`));
        if (!d.ext.length) { expect(d.split).toBeNull(); continue; }
        const alone = derive(t, planFromQuery(t, "adults=3&ages=9"));
        expect(d.split!.trip, `${slug} ${q}`).toBe(alone.price.total);
        expect(d.split!.trip + d.split!.ext).toBe(d.price.total);
        expect(d.split!.ext).toBeGreaterThan(0);
      }
      expect(derive(t, planFromQuery(t, "")).split).toBeNull();
    }
  }, 120_000);

  it("the cost model's km: to each extension stay and its thing, then home from the last one", async () => {
    const t = await trip("the-classic"), days = t.routes[0].days, d = derive(t, planFromQuery(t, "ext=wild:2"));
    const km = (a: string, b: string) => leg(a, b, t.legs, t.coords)!.km;
    const more = tripKm(days, { data: t.costData, ext: d.ext }) - tripKm(days, { data: t.costData });
    expect(more).toBe(km("galle", "udawalawe") + activityKm("udawalawe", t.costData.acts.udawalawe, t.coords) + km("udawalawe", "airport") - km("galle", "airport"));
    expect(more).toBeGreaterThan(0);
    // the safari's ticket is in the cost too
    expect(tripCost(days, { data: t.costData, ext: d.ext }).tickets.length).toBe(tripCost(days, { data: t.costData }).tickets.length + 1);
  });
});

describe("money review fixes (E3)", () => {
  const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;
  it("an extra the guest added is not the extension's thing again (no second safari ticket)", async () => {
    // The Classic sleeps at Yala, so with Udawalawe added as an extra there is no wildlife stay left
    const t = await trip("the-classic"), d = derive(t, planFromQuery(t, "adds=udawalawe&ext=wild:2"));
    expect(d.ext).toEqual([]);
    expect(derive(t, planFromQuery(t, "ext=wild:2")).ext.map((x) => x.stop)).toEqual(["udawalawe", "airport"]);
  });
  it("no beach nights after an extension when the beach is over 6 hours from its stay", async () => {
    const t = await trip("full-island"), d = derive(t, planFromQuery(t, "route=s&ext=wild:2&nd=1"));
    expect(d.ext.filter((x) => x.kind !== "home").length).toBe(1);
    expect(d.beach).toBe(0);
    expect(d.tidied.nd).toBe(0);
  });
  it("derive gives the tidied extensions and beach nights, which Book saves", async () => {
    const t = await trip("the-classic");
    expect(derive(t, planFromQuery(t, "ext=wild:9")).tidied).toEqual({ ext: [{ kind: "wild", nights: 2 }], nd: 0 });
    expect(derive(t, planFromQuery(t, "ext=coast:4&nd=3")).tidied).toEqual({ ext: [{ kind: "coast", nights: 4 }], nd: 0 });
  });
});

describe("what 'Add a stay after your trip' offers (E4)", () => {
  const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;
  it("The Classic: each kind with its stop, choices and price; hill country is too far to end on", async () => {
    const t = await trip("the-classic"), p = planFromQuery(t, ""), o = extOffers(t, p, derive(t, p));
    const by = Object.fromEntries(o.map((x) => [x.kind, x]));
    expect(o.map((x) => x.kind)).toEqual(["wild", "hill", "well", "coast"]);
    expect([by.wild.ok, by.wild.stop, by.wild.choices]).toEqual([true, "udawalawe", [2]]);
    expect(by.wild.price).toBe(derive(t, planFromQuery(t, "ext=wild:2")).price.total - derive(t, p).price.total);
    expect([by.hill.ok, by.hill.reason]).toEqual([false, "far"]);
    expect([by.well.stop, by.well.choices]).toEqual(["bentota", [3, 4, 5, 6]]); // Bentota takes at most 6 nights
    expect(by.coast.choices).toEqual([2, 4, 7, 10, 14]); // Ahangama 4 + Hiriketiya 4 + Tangalle 6
  });
  it("picked ones show their nights; with 2 picked the others are full; a month that shuts the park says so", async () => {
    const t = await trip("the-classic"), p = planFromQuery(t, "ext=wild:2,coast:4"), o = extOffers(t, p, derive(t, p));
    expect(o.filter((x) => x.picked).map((x) => [x.kind, x.nights, x.price])).toEqual([["wild", 2, null], ["coast", 4, null]]);
    expect(o.filter((x) => !x.picked).every((x) => x.full)).toBe(true);
    expect(o.filter((x) => x.full).every((x) => x.price === null)).toBe(true); // no price for a third stay
    // Udawalawe is in the trip as an extra and Yala shuts in September (month 8): wildlife cannot go there then
    const q = planFromQuery(t, "adds=udawalawe&mon=8");
    expect(extOffers(t, q, derive(t, q)).find((x) => x.kind === "wild")!.ok).toBe(false);
  });
  it("every listed trip, alone and with one stay: each price offered is above 0, each picked kind has its nights", async () => {
    const { trips } = await listedData();
    for (const slug of Object.keys(trips)) {
      const t = await trip(slug);
      for (const q of ["", "ext=wild:2", "ext=coast:4"]) {
        const p = planFromQuery(t, q);
        for (const o of extOffers(t, p, derive(t, p))) {
          if (o.price !== null) expect(o.price, `${slug} ?${q} ${o.kind}`).toBeGreaterThan(0);
          if (o.picked) expect(o.choices.includes(o.nights) || o.choices.length <= 1, `${slug} ?${q} ${o.kind}`).toBe(true);
        }
      }
    }
  }, 120_000);
  it("a beach trip offers no Coastal Living; the Ayurveda Retreat no wellness", async () => {
    const b = await trip("beach-romance"), pb = planFromQuery(b, "");
    expect(extOffers(b, pb, derive(b, pb)).map((x) => x.kind)).toEqual(["wild", "hill", "well"]);
    const a = await trip("ayurveda-retreat"), pa = planFromQuery(a, "");
    expect(extOffers(a, pa, derive(a, pa)).map((x) => x.kind)).not.toContain("well");
  });
});
