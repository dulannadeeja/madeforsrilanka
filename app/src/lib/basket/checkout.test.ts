import { describe, expect, it } from "vitest";
import { sayEn } from "@/i18n/say";
import { renderEn, type Text } from "@/i18n/phrase";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { basketBooking } from "./checkout";
import { priceBasket } from "./price";
import { parseBasket } from "./types";
import { getThings } from "@/lib/data/things";
import { lkDate } from "@/lib/booking/quote";
import { saveBooking } from "@/lib/booking/guest";

const form = (o: Record<string, string>) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.set(k, v)); return f; };
const dayTrip = async () => (await getThings()).things.find((x) => x.isDayTrip && !x.months)!;
/** The first date from `from` days ahead that falls in a month the thing runs. */
const runDay = (months: number[] | null, from = 20) => { for (let i = from; ; i++) { const d = lkDate(i); if (!months || months.includes(Number(d.slice(5, 7)) - 1)) return d; } };

describe("basket checkout: one booking, one payment (decisions.md 2026-12-03)", () => {
  it("trip + extra + day trip: one booking, pay now = deposit on trip and extras + day trip in full", async () => {
    const x = await dayTrip(), raw = { trip: { slug: "the-classic", query: "adults=2" }, items: [{ id: x.id, kind: "day", opt: 0, ppl: 3 }] };
    const p = await priceBasket(parseBasket(raw)), d = runDay(null, 40);
    const r = await basketBooking(JSON.stringify(raw), form({ date: lkDate(30), [`day-${x.id}`]: d, hotel: "Sample hotel, Galle" }), sayEn("Errors"));
    if ("error" in r) throw new Error(r.error);
    const b = r.booking;
    expect(b.kind).toBe("trip");
    expect(b.arrivalDate).toBe(lkDate(30));
    expect(b.total).toBe(p.sums.total);
    expect(b.dueNow).toBe(p.sums.now);
    expect(b.lines.reduce((a, l) => a + l.amount, 0)).toBe(b.total);
    expect((b.plan.summary as Text[]).map(renderEn())).toContain("Pickup hotel: Sample hotel, Galle");
    expect((b.plan.basket as { days: { id: string; date: string }[] }).days).toEqual([expect.objectContaining({ id: x.id, date: d })]);
  }, 60_000);

  it("day trips only: paid in full, the booking date is the first day trip", async () => {
    const x = await dayTrip(), raw = { trip: null, items: [{ id: x.id, kind: "day", opt: 0, ppl: 2 }] };
    const r = await basketBooking(JSON.stringify(raw), form({ [`day-${x.id}`]: lkDate(5), hotel: "Sample hotel" }), sayEn("Errors"));
    if ("error" in r) throw new Error(r.error);
    expect(r.booking).toMatchObject({ kind: "day_trip", arrivalDate: lkDate(5), tripSlug: null, own: false });
    expect(r.booking.dueNow).toBe(r.booking.total);
  });

  it("asks for what is missing: arrival date, each day trip's date, the pickup hotel", async () => {
    const x = await dayTrip(), raw = JSON.stringify({ trip: { slug: "the-classic", query: "adults=2" }, items: [{ id: x.id, kind: "day", opt: 0 }] });
    expect(await basketBooking(raw, form({ date: lkDate(5) }), sayEn("Errors"))).toMatchObject({ field: "date" });
    expect(await basketBooking(raw, form({ date: lkDate(30), [`day-${x.id}`]: lkDate(0) }), sayEn("Errors"))).toMatchObject({ field: `day-${x.id}` });
    expect(await basketBooking(raw, form({ date: lkDate(30), [`day-${x.id}`]: lkDate(40) }), sayEn("Errors"))).toMatchObject({ field: "hotel" });
  });

  it("refuses a day trip on a day it does not run", async () => {
    const x = (await getThings()).things.find((y) => y.isDayTrip && y.months?.length && y.months.length < 12);
    if (!x) return; // no seasonal day trip in the data
    let d = lkDate(2);
    for (let i = 2; x.months!.includes(Number(d.slice(5, 7)) - 1); i++) d = lkDate(i);
    const raw = JSON.stringify({ trip: null, items: [{ id: x.id, kind: "day", opt: 0 }] });
    expect(await basketBooking(raw, form({ [`day-${x.id}`]: d, hotel: "Sample" }), sayEn("Errors"))).toMatchObject({ field: `day-${x.id}` });
  });

  it("an empty or broken basket books nothing", async () => {
    expect(await basketBooking("{}", form({}), sayEn("Errors"))).toHaveProperty("error");
    expect(await basketBooking("not json", form({}), sayEn("Errors"))).toHaveProperty("error");
    expect(await basketBooking(JSON.stringify({ trip: null, items: [{ id: "gems", kind: "extra", opt: 0 }] }), form({}), sayEn("Errors"))).toHaveProperty("error");
  });

  it("saves one booking with one payment due of exactly pay now", async () => {
    const x = await dayTrip(), raw = { trip: { slug: "the-classic", query: "adults=2" }, items: [{ id: x.id, kind: "day", opt: 0, ppl: 2 }] };
    const r = await basketBooking(JSON.stringify(raw), form({ date: lkDate(30), [`day-${x.id}`]: lkDate(35), hotel: "Sample" }), sayEn("Errors"));
    if ("error" in r) throw new Error(r.error);
    const { ref } = await saveBooking({ name: "Sample Guest", wa: "+44 7000 000000", email: "sample@example.com", method: "bank_transfer", country: "", wish: null }, r.booking);
    const db = await getDb(), [b] = await db.select().from(t.bookings).where(eq(t.bookings.ref, ref));
    const pays = await db.select().from(t.payments).where(eq(t.payments.bookingId, b.id));
    expect(ref).toMatch(/^MFSL-T/);
    expect(b.totalUsd).toBe(r.booking.total);
    expect(pays).toHaveLength(1);
    expect(pays[0]).toMatchObject({ amountUsd: r.booking.dueNow, status: "pending", method: "bank_transfer" });
  });
});
