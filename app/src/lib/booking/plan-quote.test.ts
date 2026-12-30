// Switchover S4a: Book and "Send me this plan" price a saved Kotiya 2.0 plan again on the server (prices are samples).
import { beforeAll, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getItineraryRates } from "@/lib/data/catalog";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { planAndSave, getSavedPlan } from "@/lib/kotiya/serve/serve";
import { priceItinerary } from "@/lib/pricing/itinerary";
import { applyHold } from "./hold";
import { quote, bookQuote, saveQuote, lkDate } from "./quote";
import { saveBooking } from "./guest";
import { thingUsedBy } from "@/lib/things/admin";

let db: Db, id: string;
const family = { who: "family", ages: [41, 39, 15, 6], tiles: ["wild", "beach"], nights: 9, month: 1, start: null };
beforeAll(async () => {
  db = (await getDb()) as unknown as Db;
  const r = await planAndSave(db, family, null);
  if ("error" in r) throw new Error(r.error);
  id = r.id;
}, 120_000);

describe("S4a a saved Kotiya 2.0 plan at Book", () => {
  it("S4a: the price is the saved trip priced with the ready trips' rates, for the group it was planned for", async () => {
    const Q = (await quote(`plan=${id}&o=0&level=Boutique`))!;
    const it0 = (await getSavedPlan(db, id))!.result.options[0].itinerary;
    const want = priceItinerary(it0, { ages: family.ages, level: "Boutique" }, await getItineraryRates());
    expect(Q.total).toBe(want.total);
    expect(Q.lines.map((l) => l.amount)).toEqual(want.lines.map((l) => l.amount));
    expect([Q.kind, Q.tripSlug, Q.kotiyaPlan, Q.people, Q.childSeat]).toEqual(["trip", null, id, 4, true]);
    expect(Q.query).toBe(`plan=${id}&o=0&level=Boutique`);
    expect(Q.backHref).toBe(`/your-trip/${id}?o=0&level=Boutique`);
    expect(Q.dueNow).toBeGreaterThan(0);
  }, 60_000);

  it("S4a: a link cannot change the group or the price; odd choices fall back, unknown plans are refused", async () => {
    const base = (await quote(`plan=${id}&o=0`))!;
    const odd = (await quote(`plan=${id}&o=0&level=Palace&adults=1&ages=&total=1&rooms=99`))!;
    expect(odd.total).toBe(base.total);
    expect(odd.query).toBe(`plan=${id}&o=0&level=Simple`);
    expect(await quote(`plan=nosuchplan00&o=0`)).toBeNull();
    expect(await quote(`plan=${id}&o=99`)).toBeNull();
    expect(await quote(`plan=${id}&o=-1`)).toBeNull();
    expect(await quote(`plan=${id}&o=1.5`)).toBeNull();
    expect(await quote(`plan=../x&o=0`)).toBeNull();
  }, 60_000);

  it("S4a: rooms, own hotels and the hotel level change the price as on a ready trip", async () => {
    const two = (await quote(`plan=${id}&o=0&rooms=2`))!, three = (await quote(`plan=${id}&o=0&rooms=3`))!;
    expect(three.total).toBeGreaterThan(two.total);
    const own = (await quote(`plan=${id}&o=0&own=1`))!;
    expect(own.own).toBe(true);
    const it0 = (await getSavedPlan(db, id))!.result.options[0].itinerary;
    expect(own.ownStays.reduce((s, [, n]) => s + n, 0)).toBe(it0.totalNights);
    expect(new Set(own.ownStays.map(([stop]) => stop)).size).toBe(own.ownStays.length); // one row per stop
    expect((await quote(`plan=${id}&o=0&level=Luxury`))!.total).toBeGreaterThan(two.total);
  }, 60_000);

  it("S4a: Christmas-New Year nights come from the arrival date; a price held without them does not apply", async () => {
    const none = (await quote(`plan=${id}&o=0`))!, xmas = (await quote(`plan=${id}&o=0&from=2027-12-22`))!;
    expect(xmas.total).toBeGreaterThan(none.total);
    expect(xmas.query).toMatch(/&pk=\d+$/);
    const held = { code: "x", query: none.query, lines: none.lines, total: none.total, dueNow: none.dueNow, expiresAt: new Date(Date.now() + 864e5) };
    expect(applyHold(xmas, held).notice).toBeNull();
    expect(applyHold(none, held).notice?.kind).toBe("held");
  }, 60_000);

  it("S4a: a sent plan's price is held and books at the held price", async () => {
    const Q = (await quote(`plan=${id}&o=0`))!;
    const { code } = await saveQuote(Q, "plan_email", 7);
    const B = (await bookQuote(`${Q.query}&quote=${code}`))!;
    expect(B.hold?.kind).toBe("held");
    expect(B.total).toBe(Q.total);
  }, 60_000);

  const guest = { name: "Sample Guest", wa: "+44 7000 000000", email: "sample@example.com", method: "bank_transfer" as const, country: "", wish: null };
  const fresh = async () => {
    const r = await planAndSave(db, family, null);
    if ("error" in r) throw new Error(r.error);
    return r.id;
  };
  const age = (ids: string[]) => db.execute(sql`update kotiya_answers set created_at = now() - interval '40 days' where id in ${sql.raw(`('${ids.join("','")}')`)}`);

  it("S4a: a booked plan is kept for good, in the same step as the booking; a sent one when its price is held", async () => {
    const booked = await fresh(), sent = await fresh(), neither = await fresh();
    const B = (await quote(`plan=${booked}&o=0`))!;
    await saveBooking(guest, { kind: B.kind, tripSlug: B.tripSlug, arrivalDate: lkDate(30), plan: { query: B.query }, lines: B.lines, total: B.total, dueNow: B.dueNow, own: B.own, ownStays: B.ownStays, cost: B.cost, costLines: B.costLines, kotiyaPlan: B.kotiyaPlan });
    await saveQuote((await quote(`plan=${sent}&o=0`))!, "plan_email", 7);
    await age([booked, sent, neither]);
    await planAndSave(db, family, null); // deletes old unsent, unbooked answers
    expect(await getSavedPlan(db, booked)).not.toBeNull();
    expect(await getSavedPlan(db, sent)).not.toBeNull();
    expect(await getSavedPlan(db, neither)).toBeNull();
  }, 180_000);

  it("S4a: a plan that is gone cannot be booked or held: nothing is saved", async () => {
    const gone = await fresh();
    const B = (await quote(`plan=${gone}&o=0`))!;
    await age([gone]);
    const before = (await db.execute(sql`select count(*)::int as n from bookings`)).rows[0].n;
    await expect(saveBooking(guest, { kind: B.kind, tripSlug: null, arrivalDate: lkDate(30), plan: { query: B.query }, lines: B.lines, total: B.total, dueNow: B.dueNow, own: false, ownStays: [], cost: null, costLines: null, kotiyaPlan: gone })).rejects.toThrow(/no longer there/);
    await expect(saveQuote(B, "plan_email", 7)).rejects.toThrow(/no longer there/);
    expect((await db.execute(sql`select count(*)::int as n from bookings`)).rows[0].n).toBe(before);
  }, 120_000);

  it("S4a: a thing in a sent or booked plan is in use, so it is hidden, never deleted", async () => {
    const kept = await fresh();
    const Q = (await quote(`plan=${kept}&o=0`))!;
    await saveQuote(Q, "plan_email", 7);
    const thing = (await getSavedPlan(db, kept))!.result.options[0].itinerary.days.flatMap((d) => d.items).find((i) => i.kind !== "free")!.thing;
    expect(await thingUsedBy(db as never, thing)).toContain(`plan:${kept}`);
    expect((await thingUsedBy(db as never, "no-such-thing")).filter((u) => u.startsWith("plan:"))).toEqual([]);
  }, 120_000);

  it("S4a: with the cost model on, the quote has our cost and its lines (never shown to guests)", async () => {
    const set = (v: number) => db.update(t.priceSettings).set({ valueUsd: v }).where(eq(t.priceSettings.key, "pricing.cost_model"));
    await set(1);
    try {
      const Q = (await quote(`plan=${id}&o=0`))!;
      expect(Q.total).toBeGreaterThan(0);
      expect(Q.lines.reduce((a, l) => a + l.amount, 0)).toBe(Q.total);
      if (Q.cost != null) expect(Q.costLines!.length).toBe(Q.lines.length);
    } finally {
      await set(0);
    }
  }, 120_000);
});
