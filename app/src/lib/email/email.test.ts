import { describe, expect, it, vi } from "vitest";
import { sendMail } from "./send";
import { bookingEmail, planEmail, receiptEmail, type BookingMail } from "./templates";
import { sayEn } from "@/i18n/say";

const say = sayEn("Mail");

const B: BookingMail = {
  to: "guest@example.com", name: "Anna <b>Müller</b>", ref: "MFSL-TABCDE", title: "First Love, 7 nights", summary: ["2 adults", "Boutique hotels · 1 room"],
  lines: [{ label: "Car and driver-guide", sub: "7 nights", amount: 840 }, { label: "Hotels", amount: 650 }], total: 1490, due: 450, payInFull: false,
  kind: "trip", date: "2027-02-03", method: "bank_transfer", ownHotels: true, myBooking: "https://x.test/my-booking/MFSL-TABCDE?t=sec", payLink: "https://x.test/pay/MFSL-TABCDE?t=sec",
  bank: { sample: true, note: "Sample: the owner gives the real bank details.", rows: [["Bank", "Owner to give"]] },
};

describe("sendMail (Resend)", () => {
  it("sends nothing without RESEND_API_KEY", async () => {
    const f = vi.fn();
    expect(await sendMail({ to: "a@b.c", subject: "s", html: "h", text: "t" }, {}, f)).toEqual({ sent: false, reason: "not set up" });
    expect(f).not.toHaveBeenCalled();
  });
  it("posts to Resend with the key, the sender and an idempotency key", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ id: "em_1" }), { status: 200 }));
    const r = await sendMail({ to: "a@b.c", subject: "s", html: "h", text: "t", key: "booking-X" }, { RESEND_API_KEY: "re_test", EMAIL_FROM: "MFSL <hi@x.test>" }, f as unknown as typeof fetch);
    expect(r).toEqual({ sent: true, id: "em_1" });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({ Authorization: "Bearer re_test", "Idempotency-Key": "booking-X" });
    expect(JSON.parse(String(init.body))).toMatchObject({ from: "MFSL <hi@x.test>", to: ["a@b.c"], subject: "s" });
  });
  it("reports a refused email instead of throwing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const f = vi.fn(async () => new Response("domain not verified", { status: 403 }));
    const r = await sendMail({ to: "a@b.c", subject: "s", html: "h", text: "t" }, { RESEND_API_KEY: "k" }, f as unknown as typeof fetch);
    expect(r.sent).toBe(false);
    const g = vi.fn(async () => { throw new Error("offline"); });
    expect((await sendMail({ to: "a@b.c", subject: "s", html: "h", text: "t" }, { RESEND_API_KEY: "k" }, g as unknown as typeof fetch)).sent).toBe(false);
  });
});

describe("booking email", () => {
  it("bank transfer: code, price, deposit, rest, bank details (labelled sample), reference and My booking link", () => {
    const m = bookingEmail(B, say);
    expect(m.subject).toBe("Your booking MFSL-TABCDE · First Love, 7 nights");
    expect(m.key).toBe("booking-MFSL-TABCDE");
    for (const s of ["Thank you, Anna", "Arriving: Wednesday, 3 February 2027", "Total: USD 1,490", "Pay now: USD 450 (deposit). The rest, USD 1,040, when you arrive.",
      "Bank: Owner to give", "Write MFSL-TABCDE as the payment reference.", "Sample: the owner gives", "Add each one in My booking", "Open my booking: https://x.test/my-booking/MFSL-TABCDE?t=sec"])
      expect(m.text).toContain(s);
    expect(m.text).not.toContain("Pay USD 450 by card");
  });
  it("escapes the guest's own words in the HTML", () => {
    const m = bookingEmail({ ...B, name: "<script>x</script>", summary: ["Wish: <img src=x>"] }, say);
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.html).toContain("Wish: &lt;img src=x&gt;");
    expect(m.html).not.toContain("<script>");
    expect(m.html).not.toContain("<img");
  });
  it("card: a link to pay again, no bank details; paid in full says no rest", () => {
    const m = bookingEmail({ ...B, method: "payhere", payInFull: true, due: 120, total: 120, lines: [{ label: "Day trip", amount: 120 }], kind: "day_trip", ownHotels: false }, say);
    expect(m.text).toContain("Pay now: USD 120.");
    expect(m.text).toContain("Pay USD 120 by card: https://x.test/pay/MFSL-TABCDE?t=sec");
    expect(m.text).toContain("Day: ");
    expect(m.text).not.toContain("Bank:");
    expect(m.text).not.toContain("Your hotels".toUpperCase());
  });
});

describe("receipt", () => {
  it("shows what was paid and what is left, once per PayHere payment", () => {
    const m = receiptEmail({ to: "g@x.test", name: "Anna", ref: "MFSL-TABCDE", title: "First Love, 7 nights", paid: 450, total: 1490, providerRef: "320027150501", myBooking: "https://x.test/m" }, say);
    expect(m.subject).toBe("Payment received · MFSL-TABCDE");
    expect(m.key).toBe("receipt-MFSL-TABCDE-320027150501");
    expect(m.text).toContain("Paid by card: USD 450");
    expect(m.text).toContain("Left to pay when you arrive: USD 1,040");
    const full = receiptEmail({ to: "g@x.test", name: "Anna", ref: "MFSL-D1", title: "Day trip", paid: 120, total: 120, providerRef: "1", myBooking: "https://x.test/m" }, say);
    expect(full.text).toContain("paid in full");
    expect(full.text).not.toContain("Left to pay");
  });
});

describe("plan email", () => {
  it("has the plan, every price, both links, and says sample prices while they are samples", () => {
    const m = planEmail({ to: "g@x.test", title: "First Love, 7 nights", summary: ["2 adults"], lines: B.lines, total: 1490, planLink: "https://x.test/trips/first-love?adults=2", bookLink: "https://x.test/book?trip=first-love&adults=2&quote=abc", heldUntil: "12 Dec 2026", sample: true }, say);
    expect(m.subject).toBe("Your Sri Lanka trip plan: First Love, 7 nights");
    for (const s of ["Car and driver-guide (7 nights): USD 840", "Total: USD 1,490", "These are sample prices for now.", "Open my plan: https://x.test/trips/first-love?adults=2", "Book this trip: https://x.test/book?trip=first-love&adults=2&quote=abc", "held for you until 12 Dec 2026", "once. No spam"])
      expect(m.text).toContain(s);
    expect(planEmail({ ...{ to: "g", title: "t", summary: [], lines: [], total: 0, planLink: "l", bookLink: "b", heldUntil: "1 Jan" }, sample: false }, say).text).not.toContain("sample");
    expect(m.html).toContain('href="https://x.test/book?trip=first-love&amp;adults=2&amp;quote=abc"');
  });
});
