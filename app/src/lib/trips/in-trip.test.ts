import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { derive, planFromQuery, REST_DAY } from "./plan";
import { bookedDays, tripMoment } from "./in-trip";
import { sayEn } from "@/i18n/say";

const say = sayEn("InTrip");

const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;

describe("the guest's trip, day by day", () => {
  it("The Classic as booked: every day once, in order, ending at the airport", async () => {
    const t = await trip("the-classic"), d = bookedDays(t, planFromQuery(t, "adults=2"), say);
    expect(d[0].first).toBe(1);
    for (let i = 1; i < d.length; i++) expect(d[i].first).toBe(d[i - 1].last + 1);
    expect(d[d.length - 1].place).toBe("The airport");
  }, 60_000);

  it("extra beach nights come before the flight home, and the trip gets longer", async () => {
    const t = await trip("the-classic"), base = bookedDays(t, planFromQuery(t, "adults=2"), say), more = bookedDays(t, planFromQuery(t, "adults=2&nd=2"), say);
    const beach = more.find((x) => /by the sea/.test(x.title))!;
    expect(beach.last - beach.first + 1).toBe(2);
    expect(more[more.length - 1].last).toBe(base[base.length - 1].last + 2);
  });

  // S7b (Dulan 2026-12-30): a ready trip is never shorter; beach nights at the end make it longer.
  it("beach nights at the end add days; an old shorter link does not take any off", async () => {
    const t = await trip("the-classic"), base = bookedDays(t, planFromQuery(t, "adults=2"), say), more = bookedDays(t, planFromQuery(t, "adults=2&nd=2"), say);
    expect(more[more.length - 1].last).toBe(base[base.length - 1].last + 2);
    const old = bookedDays(t, planFromQuery(t, "adults=2&nd=-1"), say);
    expect(old[old.length - 1].last).toBe(base[base.length - 1].last);
  });

  it("extensions (E2b): each stay after the trip, its own thing listed, before the flight home", async () => {
    const t = await trip("the-classic"), base = bookedDays(t, planFromQuery(t, "adults=2"), say), more = bookedDays(t, planFromQuery(t, "adults=2&ext=wild:2,coast:4"), say);
    const wild = more.find((x) => x.title === "Wildlife: 2 nights")!, coast = more.find((x) => x.title === "Coastal Living: 4 nights")!;
    expect([wild.place, wild.first, wild.last, wild.things]).toEqual([t.places.udawalawe.name, base[base.length - 1].first, base[base.length - 1].first + 1, [t.experiences.udawalawe.name]]);
    expect([coast.place, coast.first, coast.last]).toEqual([t.places.ahangama.name, wild.last + 1, wild.last + 4]);
    expect(more[more.length - 1].last).toBe(base[base.length - 1].last + 6);
  });

  it("an extra the guest added shows on its day; one they didn't add does not", async () => {
    const t = await trip("the-classic"), id = t.routes[0].days.flatMap((x) => x.addOns)[0], name = t.experiences[id].name;
    expect(bookedDays(t, planFromQuery(t, `adults=2&adds=${id}`), say).some((x) => x.things.includes(name))).toBe(true);
    expect(bookedDays(t, planFromQuery(t, "adults=2"), say).some((x) => x.things.includes(name))).toBe(false);
  });
  it("an included activity the guest removed is not listed; parks and rocks cannot be removed (Dulan, 2026-12-04)", async () => {
    const t = await trip("the-classic"), name = t.experiences.tooth.name;
    expect(bookedDays(t, planFromQuery(t, "adults=2"), say).some((x) => x.things.includes(name))).toBe(true);
    expect(bookedDays(t, planFromQuery(t, "adults=2&drop=tooth"), say).some((x) => x.things.includes(name))).toBe(false);
    expect(t.tickets.sigiriya).toBeUndefined(); // locked: the stop exists only for it
    expect(planFromQuery(t, "adults=2&drop=sigiriya").drop).toEqual([]);
  });
  it("No hard climbs: the Sigiriya climb day is a rest day, and its ticket is off the price (Dulan, 2026-12-06)", async () => {
    const t = await trip("the-classic"), base = derive(t, planFromQuery(t, "adults=2")), nc = derive(t, planFromQuery(t, "adults=2&nc=1"));
    expect(base.rows.some((r) => r.effort === "Hard" && r.included.includes("sigiriya"))).toBe(true);
    expect(nc.rows.some((r) => r.effort === "Hard" || r.included.includes("sigiriya"))).toBe(false);
    expect(nc.rows.some((r) => r.title === REST_DAY && r.effort === "Easy")).toBe(true);
    expect(nc.price.total).toBeLessThan(base.price.total);
    expect(bookedDays(t, planFromQuery(t, "adults=2&nc=1"), say).some((x) => x.things.includes(t.experiences.sigiriya.name))).toBe(false);
  });
});

describe("where the guest is today", () => {
  const days = [{ first: 1, last: 1 }, { first: 2, last: 3 }, { first: 4, last: 4 }].map((x, i) => ({ ...x, label: "", place: "P" + i, title: "", effort: "Easy", things: [], note: null }));
  it("before the trip: days to go", () => expect(tripMoment("2027-01-10", "2027-01-07", days)).toMatchObject({ when: "before", inDays: 3 }));
  it("arrival day is Day 1", () => expect(tripMoment("2027-01-10", "2027-01-10", days)).toMatchObject({ when: "during", day: 1, total: 4, today: { place: "P0" } }));
  it("a day inside a multi-day stop", () => expect(tripMoment("2027-01-10", "2027-01-12", days)).toMatchObject({ day: 3, today: { place: "P1" } }));
  it("across a month end", () => expect(tripMoment("2027-01-30", "2027-02-02", days)).toMatchObject({ day: 4, today: { place: "P2" } }));
  it("after the last day: ended", () => expect(tripMoment("2027-01-10", "2027-01-14", days)).toMatchObject({ when: "after" }));
});
