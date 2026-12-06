import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { lkDate, quote } from "./quote";
import { readGuest, saveBooking } from "./guest";
import { bookingEmail, requestEmail, type BookingMail } from "@/lib/email/templates";
import { sayEn } from "@/i18n/say";

/** "Anything else you'd like?" on Book (Dulan, 2026-12-06): its own list with a status, for the crew dashboard later. Sample guest. */
const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const base = { name: "Sample Guest", whatsapp: "+44 7000 000000", email: "sample@example.com", agree: "on", method: "bank_transfer" };

describe("a guest's request for something we don't offer", () => {
  it("is optional, trimmed and at most 1,000 characters", () => {
    const g = (o: Record<string, string>) => readGuest(form({ ...base, ...o }), sayEn("Errors")) as { request?: string | null };
    expect(g({}).request).toBeNull();
    expect(g({ request: "  A cooking class in Galle  " }).request).toBe("A cooking class in Galle");
    expect(g({ request: "x".repeat(1500) }).request).toHaveLength(1000);
  });
  it("is saved with the booking as a new request, and the price does not change", async () => {
    const Q = (await quote("trip=the-classic&adults=2"))!, g = readGuest(form({ ...base, request: "A night at Kandy Lake hotel" }), sayEn("Errors"));
    if ("error" in g) throw new Error(g.error);
    const { ref } = await saveBooking(g, { kind: Q.kind, tripSlug: Q.tripSlug, arrivalDate: lkDate(30), plan: {}, lines: Q.lines, total: Q.total, dueNow: Q.dueNow, own: Q.own, ownStays: Q.ownStays, cost: Q.cost, costLines: Q.costLines });
    const db = await getDb(), [b] = await db.select().from(t.bookings).where(eq(t.bookings.ref, ref));
    expect(b.totalUsd).toBe(Q.total);
    const rows = await db.select().from(t.guestRequests).where(eq(t.guestRequests.bookingId, b.id));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ text: "A night at Kandy Lake hotel", status: "new", source: "booking", emailed: false, priceUsd: null });
    await expect(db.insert(t.guestRequests).values({ bookingId: b.id, text: "x", status: "maybe" })).rejects.toThrow();
  }, 120_000);
  it("shows in the guest's email and goes to our crew, safely", () => {
    const say = sayEn("Mail");
    const B: BookingMail = { to: "sample@example.com", name: "Sample Guest", ref: "MFSL-TSAMPL", title: "Sample trip", summary: [], lines: [{ label: "Trip", amount: 100 }], total: 100, due: 20, payInFull: false,
      kind: "trip", date: null, method: "bank_transfer", ownHotels: false, myBooking: "https://example.com/m", bank: { sample: true, rows: [] }, request: "A <b>cooking</b> class" };
    const m = bookingEmail(B, say);
    expect(m.text).toContain("Your request: A <b>cooking</b> class");
    expect(m.html).toContain("A &lt;b&gt;cooking&lt;/b&gt; class");
    const c = requestEmail({ to: "crew@example.com", name: "Sample Guest", ref: "MFSL-TSAMPL", title: "Sample trip", wa: "+44 7000 000000", email: "sample@example.com", request: "<script>x</script>" }, say);
    expect(c.subject).toContain("MFSL-TSAMPL");
    expect(c.html).not.toContain("<script>");
    expect(c.text).toContain("+44 7000 000000");
  });
});
