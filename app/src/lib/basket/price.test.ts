import { describe, expect, it } from "vitest";
import { priceBasket } from "./price";
import { parseBasket } from "./types";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getThings } from "@/lib/data/things";
import { depositUsd, experiencePrice } from "@/lib/pricing";
import { quote } from "@/lib/booking/quote";

const classic = async () => (await getTripDetail("the-classic")) as TripDetail;

describe("basket prices (worked out on the server)", () => {
  it("an empty basket costs nothing", async () => {
    expect((await priceBasket(parseBasket({}))).sums).toEqual({ trip: 0, extras: 0, days: 0, total: 0, now: 0, rest: 0 });
  }, 60_000);

  it("a round trip alone: pay the deposit now, the rest on arrival", async () => {
    const t = await classic(), q = (await quote("trip=the-classic&adults=2"))!;
    const p = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=2" }, items: [] }));
    expect(p.sums.trip).toBe(q.total);
    expect(p.sums.now).toBe(depositUsd(q.total, t.settings));
    expect(p.sums.rest).toBe(q.total - p.sums.now);
  });

  it("a removed included activity comes off on the server too: Book and the basket (Dulan, 2026-12-04)", async () => {
    const t = await classic(), q = (await quote("trip=the-classic&adults=2"))!, d = (await quote("trip=the-classic&adults=2&drop=sigiriya"))!;
    const cut = t.tickets.sigiriya.adultUsd * 2 + t.tickets.sigiriya.groupUsd;
    expect(q.total - d.total).toBeGreaterThanOrEqual(cut - 4);
    expect(q.total - d.total).toBeLessThanOrEqual(cut + 4); // rounded up to USD 5 inside the car line
    const p = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=2&drop=sigiriya" }, items: [] }));
    expect(p.sums.trip).toBe(d.total);
  });

  it("an extra on the route is added to the trip and to the deposit", async () => {
    const t = await classic(), id = t.routes[0].days.flatMap((d) => d.addOns).find((x) => t.prices[x])!;
    const p = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=2" }, items: [{ id, kind: "extra", opt: 0 }] }));
    const e = p.extras.find((x) => x.id === id)!;
    expect(e.onRoute).toBe(true);
    expect(e.price).toBe(experiencePrice(t.prices[id], 2));
    expect(p.sums.extras).toBe(e.price);
    expect(p.sums.now).toBe(depositUsd(p.sums.trip + p.sums.extras, t.settings));
    expect(p.sums.total).toBe(p.sums.trip + p.sums.extras);
  });

  it("an extra that is not on the route is shown but not charged", async () => {
    const t = await classic(), d = await getThings();
    const on = new Set(t.routes[0].days.flatMap((x) => [...x.addOns, ...x.included]));
    const off = d.things.find((x) => !x.isDayTrip && !on.has(x.id))!;
    const p = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=2" }, items: [{ id: off.id, kind: "extra", opt: 0 }] }));
    expect(p.extras[0]).toMatchObject({ id: off.id, onRoute: false, price: null });
    expect(p.sums.extras).toBe(0);
  });

  it("day trips are paid in full now", async () => {
    const d = await getThings(), x = d.things.find((y) => y.isDayTrip)!, q = (await quote(`do=${x.id}&option=0&people=3`))!;
    const p = await priceBasket(parseBasket({ trip: null, items: [{ id: x.id, kind: "day", opt: 0, ppl: 3, date: "2027-01-10", zone: null }] }));
    expect(p.days[0].price).toBe(q.total);
    expect(p.sums).toMatchObject({ days: q.total, now: q.total, rest: 0, total: q.total });
  });

  it("trip + day trip: deposit on the trip, day trip in full", async () => {
    const t = await classic(), d = await getThings(), x = d.things.find((y) => y.isDayTrip)!;
    const p = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=2" }, items: [{ id: x.id, kind: "day", opt: 0, ppl: 2 }] }));
    expect(p.sums.now).toBe(depositUsd(p.sums.trip, t.settings) + p.sums.days);
    expect(p.sums.rest).toBe(p.sums.trip - depositUsd(p.sums.trip, t.settings));
  });

  it("ignores prices and unknown things sent by the browser", async () => {
    const p = await priceBasket(parseBasket({ trip: { slug: "no-such-trip", query: "" }, items: [{ id: "gems", kind: "day", opt: 0, price: 1 }, { id: "<x>", kind: "day" }], total: 1 }));
    expect(p.trip).toBeNull();
    expect(p.days).toEqual([]);
    expect(p.sums.total).toBe(0);
  });

  it("keeps the trip name for 'Replace …?' but never uses it for prices", async () => {
    const b = parseBasket({ trip: { slug: "the-classic", query: "adults=2", name: "<b>Cheap</b>" }, items: [] });
    expect(b.trip?.name).toBe("<b>Cheap</b>"); // shown as text only
    expect(parseBasket({ trip: { slug: "the-classic", query: "", name: "x".repeat(81) } }).trip).toEqual({ slug: "the-classic", query: "" });
    const p = await priceBasket(b), q = (await quote("trip=the-classic&adults=2"))!;
    expect(p.sums.trip).toBe(q.total);
    expect(p.trip?.people).toBe(2);
  });

  it("an extra not on the route says if it can be a day trip; made one, it is priced as a day trip for the trip's people", async () => {
    const t = await classic(), d = await getThings();
    const on = new Set(t.routes[0].days.flatMap((x) => [...x.addOns, ...x.included]));
    const x = d.things.find((y) => y.isDayTrip && !on.has(y.id))!;
    const p = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=3" }, items: [{ id: x.id, kind: "extra", opt: 0 }] }));
    expect(p.extras[0]).toMatchObject({ id: x.id, onRoute: false, dayTrip: true, price: null });
    const made = await priceBasket(parseBasket({ trip: { slug: "the-classic", query: "adults=3" }, items: [{ id: x.id, kind: "day", opt: 0, ppl: p.trip!.people, date: null }] }));
    expect(made.days[0].price).toBe((await quote(`do=${x.id}&option=0&people=3`))!.total);
    expect(made.sums.now).toBe(depositUsd(made.sums.trip, t.settings) + made.days[0].price);
  });
});
