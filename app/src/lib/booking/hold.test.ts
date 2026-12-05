import { afterAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { applyHold, changedWhileBooking, holdUntil, type Held } from "./hold";
import { bookQuote, quote, saveQuote } from "./quote";

/** Quotes hold 7 days (decisions.md 2026-12-05, step 7.6). */
const fresh = { query: "trip=x&adults=2", lines: [{ label: "Car", sub: "", amount: 900 }], total: 900, dueNow: 270 };
const day = 86_400_000, made = new Date("2026-12-05T10:00:00Z");
const held = (total: number, expiresAt = holdUntil(made, 7)): Held => ({ code: "c1", query: fresh.query, lines: [{ label: "Car", sub: "", amount: total }], total, dueNow: 240, expiresAt });

describe("a sent plan's price holds for 7 days", () => {
  it("ends 7 days after it was sent", () => expect(holdUntil(made, 7).getTime() - made.getTime()).toBe(7 * day));
  it("a 3-day-old quote keeps its price when ours went up", () => {
    const r = applyHold(fresh, held(800), new Date(made.getTime() + 3 * day));
    expect([r.quote.total, r.quote.dueNow, r.quote.lines[0].amount, r.code]).toEqual([800, 240, 800, "c1"]);
    expect(r.notice).toEqual({ kind: "held", until: holdUntil(made, 7) });
  });
  it("…and when ours went down: the guest pays the held price (Dulan, 2026-12-05)", () => {
    expect(applyHold(fresh, held(1000), new Date(made.getTime() + 3 * day)).quote.total).toBe(1000);
  });
  it("a changed plan is a new plan at today's price", () => {
    const r = applyHold({ ...fresh, query: "trip=x&adults=3" }, held(800), made);
    expect([r.quote.total, r.notice, r.code]).toEqual([900, null, null]);
  });
  it("after 7 days: today's price, with \"The price changed from X to Y\" when it differs", () => {
    const after = new Date(made.getTime() + 7 * day);
    const r = applyHold(fresh, held(800), after);
    expect([r.quote.total, r.code]).toEqual([900, null]);
    expect(r.notice).toEqual({ kind: "changed", from: 800, to: 900 });
    expect(applyHold(fresh, held(900), after).notice).toBeNull(); // same price: nothing to say
  });
  it("no saved quote: today's price", () => expect(applyHold(fresh, null).quote).toBe(fresh));
});

describe("the price changed while booking", () => {
  it("stops only when the price the guest saw is not today's", () => {
    expect(changedWhileBooking(800, 900)).toBe(true);
    expect(changedWhileBooking(900, 900)).toBe(false);
    expect(changedWhileBooking(null, 900)).toBe(false);
    expect(changedWhileBooking(Number("x"), 900)).toBe(false);
  });
});

describe("saved quotes in the database", () => {
  const key = "hotel.Simple.per_room_night";
  let old = 0;
  afterAll(async () => { const db = await getDb(); await db.update(t.priceSettings).set({ valueUsd: old }).where(eq(t.priceSettings.key, key)); });

  it("Book uses the saved price after our price changes, until it ends", async () => {
    const db = await getDb(), search = "trip=the-classic&adults=2&level=Simple", Q = (await quote(search))!;
    const { code } = await saveQuote(Q, "plan_email", 7);
    const [row] = await db.select().from(t.priceSettings).where(eq(t.priceSettings.key, key));
    old = row.valueUsd;
    await db.update(t.priceSettings).set({ valueUsd: old + 20 }).where(eq(t.priceSettings.key, key));
    const now = (await bookQuote(search))!;
    expect(now.total).toBeGreaterThan(Q.total); // today's price went up
    const b = (await bookQuote(`${search}&quote=${code}`))!;
    expect([b.total, b.dueNow, b.holdCode, b.hold?.kind]).toEqual([Q.total, Q.dueNow, code, "held"]);
    expect(b.lines).toEqual(JSON.parse(JSON.stringify(Q.lines)));
    expect((await bookQuote(`trip=the-classic&adults=3&level=Simple&quote=${code}`))!.hold).toBeNull(); // another plan: not held

    await db.update(t.quotes).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(t.quotes.code, code));
    const e = (await bookQuote(`${search}&quote=${code}`))!;
    expect([e.total, e.holdCode]).toEqual([now.total, null]);
    expect(e.hold).toEqual({ kind: "changed", from: Q.total, to: now.total });
    expect((await bookQuote(`${search}&quote=nope`))!.hold).toBeNull(); // an unknown code is ignored
  }, 60_000);

  it("the hold is a setting: 7 days", async () => {
    const db = await getDb(), [s] = await db.select().from(t.priceSettings).where(eq(t.priceSettings.key, "quote.hold_days"));
    expect([s.valueUsd, s.isSample]).toEqual([7, false]);
  }, 60_000);
});
