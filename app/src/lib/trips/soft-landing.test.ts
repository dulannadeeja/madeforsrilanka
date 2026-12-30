import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { derive, planFromQuery, planToQuery } from "./plan";
import { bookedDays } from "./in-trip";
import { sayEn } from "@/i18n/say";
import { quote } from "@/lib/booking/quote";

// Soft Landing (Dulan, 2026-12-15): an optional first night in Negombo, by the airport, before the trip's Day 1. Trips stay as they are.
const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;

describe("Soft Landing", () => {
  it("adds one night by the airport at the start; every later day moves on by one", async () => {
    const t = await trip("deep-dive"), a = derive(t, planFromQuery(t, "adults=2")), b = derive(t, planFromQuery(t, "adults=2&land=1"));
    expect(b.nights).toBe(a.nights + 1);
    expect(b.rows[0]).toMatchObject({ dayLabel: "Day 1", from: "airport", to: "airport" });
    expect(b.rows.slice(1).map((r) => [r.placeText, r.title])).toEqual(a.rows.map((r) => [r.placeText, r.title]));
    expect(b.stay.airport).toBe((a.stay.airport ?? 0) + 1);
    expect(b.rows[b.rows.length - 1].dayLabel).not.toBe(a.rows[a.rows.length - 1].dayLabel);
  }, 60_000);

  it("costs what one more night costs, and the link keeps it (trip page = Book)", async () => {
    const t = await trip("deep-dive"), p = planFromQuery(t, "adults=2&level=Boutique"), a = derive(t, p), b = derive(t, { ...p, land: true });
    expect(b.price.total).toBeGreaterThan(a.price.total);
    expect(a.landPrice()).toBe(b.price.total - a.price.total);
    expect(b.landPrice()).toBe(a.landPrice());
    expect(planToQuery({ ...p, land: true }).get("land")).toBe("1");
    expect(derive(t, planFromQuery(t, planToQuery({ ...p, land: true }).toString())).price.total).toBe(b.price.total);
  }, 60_000);

  it("not on The Classic: its Day 1 already sleeps by the airport", async () => {
    const t = await trip("the-classic"), p = planFromQuery(t, "adults=2&land=1"), v = derive(t, { ...p, land: true });
    expect(p.land).toBeUndefined();
    expect(v.landOk).toBe(false);
    expect(v.nights).toBe(t.nights);
  }, 60_000);

  it("works with flying on, added nights and beach nights (S7b: no shorter trips)", async () => {
    const t = await trip("deep-dive"), v = derive(t, planFromQuery(t, "adults=2&land=1&fly=1&nd=2"));
    expect(v.stay.airport).toBe(2);
    expect(v.nights).toBe(t.nights + 3);
    const x = derive(t, planFromQuery(t, "adults=2&xn=kandy:1")), y = derive(t, planFromQuery(t, "adults=2&xn=kandy:1&land=1"));
    expect(y.nights).toBe(x.nights + 1);
    expect(y.stay.kandy).toBe(x.stay.kandy);
    expect(Math.abs(y.nightPrice("kandy") - x.nightPrice("kandy"))).toBeLessThanOrEqual(5); // each price line rounds up to USD 5 (money.ts)
    expect(Object.keys(derive(t, planFromQuery(t, "adults=2&land=1")).long)).toEqual([]); // planned days are not "made longer"
  }, 60_000);

  it("Book prices the land night the same as the trip page", async () => {
    const t = await trip("deep-dive"), s = "adults=2&level=Boutique&land=1";
    expect((await quote(`trip=deep-dive&${s}`))!.total).toBe(derive(t, planFromQuery(t, s)).price.total);
  }, 60_000);

  it("the booked trip shows the Negombo night first, then the route, day by day", async () => {
    const t = await trip("deep-dive"), d = bookedDays(t, planFromQuery(t, "adults=2&land=1"), sayEn("InTrip"));
    expect(d[0]).toMatchObject({ first: 1, last: 1 });
    for (let i = 1; i < d.length; i++) expect(d[i].first).toBe(d[i - 1].last + 1);
    expect(d[d.length - 1].first).toBe(t.nights + 2);
  }, 60_000);
});
