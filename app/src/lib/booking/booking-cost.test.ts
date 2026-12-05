import { afterAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getThings } from "@/lib/data/things";
import { lkDate, quote } from "./quote";
import { saveBooking } from "./guest";
import { basketBooking } from "@/lib/basket/checkout";
import { sayEn } from "@/i18n/say";

/** Each booking saves what it costs us, so the owner sees its profit (step 7.7). SAMPLE costs; the cost model is switched on for these tests only. */
const guest = { name: "Sample Guest", wa: "+44 7000 000000", email: "sample@example.com", method: "bank_transfer" as const, country: "", wish: null };
const setModel = async (v: number) => (await getDb()).update(t.priceSettings).set({ valueUsd: v }).where(eq(t.priceSettings.key, "pricing.cost_model"));
const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const sum = (l: { cost: number }[]) => l.reduce((a, x) => a + x.cost, 0);

describe("the cost saved with each booking", () => {
  afterAll(() => setModel(0));

  it("is not known while the cost model is off (costs are samples)", async () => {
    await setModel(0);
    const Q = (await quote("trip=the-classic&adults=2"))!;
    expect([Q.cost, Q.costLines]).toEqual([null, null]);
    const { ref } = await saveBooking(guest, { kind: Q.kind, tripSlug: Q.tripSlug, arrivalDate: lkDate(30), plan: {}, lines: Q.lines, total: Q.total, dueNow: Q.dueNow, own: Q.own, ownStays: Q.ownStays, cost: Q.cost, costLines: Q.costLines });
    const [b] = await (await getDb()).select().from(t.bookings).where(eq(t.bookings.ref, ref));
    expect([b.costUsd, b.costLines]).toEqual([null, null]);
  }, 60_000);

  it("a round trip: one cost per price line, below its price; saved with the booking", async () => {
    await setModel(1);
    const Q = (await quote("trip=the-classic&adults=2&level=Boutique"))!;
    expect(Q.costLines!.length).toBe(Q.lines.length);
    expect(Q.cost).toBe(sum(Q.costLines!));
    Q.lines.forEach((l, i) => expect(Q.costLines![i].cost).toBeLessThanOrEqual(l.amount)); // margins are never negative
    expect(Q.total - Q.cost!).toBeGreaterThan(0);
    const { ref } = await saveBooking(guest, { kind: Q.kind, tripSlug: Q.tripSlug, arrivalDate: lkDate(30), plan: {}, lines: Q.lines, total: Q.total, dueNow: Q.dueNow, own: Q.own, ownStays: Q.ownStays, cost: Q.cost, costLines: Q.costLines });
    const [b] = await (await getDb()).select().from(t.bookings).where(eq(t.bookings.ref, ref));
    expect(b.costUsd).toBe(Q.cost);
    expect(b.totalUsd - b.costUsd!).toBe(Q.total - Q.cost!); // the profit
    expect(b.costLines).toEqual(JSON.parse(JSON.stringify(Q.costLines)));
  }, 60_000);

  it("a thing to do with no cost entered: the cost is not known", async () => {
    await setModel(1);
    const x = (await getThings()).things.find((y) => y.isDayTrip)!;
    expect((await quote(`do=${x.id}&option=0&people=3`))!.cost).toBeNull();
    const D = (await getDb()).select().from(t.tripDays).where(eq(t.tripDays.tripSlug, "the-classic"));
    const add = (await D).flatMap((d) => d.addOns)[0], Q = (await quote(`trip=the-classic&adults=2&adds=${add}`))!;
    expect(Q.lines.some((l) => JSON.stringify(l.label).includes("addOns"))).toBe(true); // the add-on is in the price
    expect([Q.cost, Q.costLines]).toEqual([null, null]);
  }, 60_000);

  it("a day trip with a cost entered: cost for 2 + each extra person", async () => {
    await setModel(1);
    const db = await getDb(), x = (await getThings()).things.find((y) => y.isDayTrip)!;
    const [o] = await db.select().from(t.experienceOptions).where(eq(t.experienceOptions.experienceId, x.id)).orderBy(t.experienceOptions.position).limit(1);
    await db.update(t.experienceOptions).set({ costFor2Usd: 50, costExtraPersonUsd: 10 }).where(eq(t.experienceOptions.id, o.id));
    const Q = (await quote(`do=${x.id}&option=0&people=4`))!;
    expect(Q.cost).toBe(50 + 10 * 2);
    expect(Q.total).toBeGreaterThan(Q.cost!);
    await db.update(t.experienceOptions).set({ costFor2Usd: null, costExtraPersonUsd: null }).where(eq(t.experienceOptions.id, o.id));
  }, 60_000);

  it("car hire: guide and vehicle days, km, tolls, the guide's stay", async () => {
    await setModel(1);
    const Q = (await quote("hire=kandy,kandy*&start=airport&end=airport&adults=2&kids=0"))!;
    expect(Q.costLines!.length).toBe(Q.lines.length);
    expect(Q.cost).toBe(sum(Q.costLines!));
    expect(Q.total).toBeGreaterThan(Q.cost!);
  }, 60_000);

  it("a basket: the round trip's cost; not known when a day trip's cost is missing", async () => {
    await setModel(1);
    const raw = JSON.stringify({ trip: { slug: "the-classic", query: "adults=2" }, items: [] });
    const r = await basketBooking(raw, form({ date: lkDate(30) }), sayEn("Errors"));
    if ("error" in r) throw new Error(r.error);
    expect(r.booking.cost).toBe((await quote("trip=the-classic&adults=2"))!.cost);
    const x = (await getThings()).things.find((y) => y.isDayTrip)!;
    const r2 = await basketBooking(JSON.stringify({ trip: { slug: "the-classic", query: "adults=2" }, items: [{ id: x.id, kind: "day", opt: 0, ppl: 2 }] }),
      form({ date: lkDate(30), [`day-${x.id}`]: lkDate(35), hotel: "Sample" }), sayEn("Errors"));
    if ("error" in r2) throw new Error(r2.error);
    expect([r2.booking.cost, r2.booking.costLines]).toEqual([null, null]);
  }, 60_000);
});
