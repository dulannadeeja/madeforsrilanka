import { describe, expect, it } from "vitest";
import { checkoutHash, payHereAmount, payHereConfig, readNotify } from "./payhere";

// A sample test merchant (not real keys). Expected values worked out separately with Python's hashlib.
const c = payHereConfig({ PAYHERE_MERCHANT_ID: "1221149", PAYHERE_MERCHANT_SECRET: "MzA2NjU3OTg3MjM2NTc5MjQ4MjExOTQ1NjcwMTkxOTk1" })!;
const order = "MFSL-T5K39A-7";

describe("PayHere", () => {
  it("uses the test site unless PAYHERE_MODE=live, and is off without keys", () => {
    expect(c.checkoutUrl).toBe("https://sandbox.payhere.lk/pay/checkout");
    expect(payHereConfig({ PAYHERE_MERCHANT_ID: "1", PAYHERE_MERCHANT_SECRET: "s", PAYHERE_MODE: "live" })!.checkoutUrl).toBe("https://www.payhere.lk/pay/checkout");
    expect(payHereConfig({ PAYHERE_MERCHANT_ID: "1" })).toBeNull();
  });
  it("formats the amount with 2 decimals, no commas", () => { expect(payHereAmount(447)).toBe("447.00"); expect(payHereAmount(1490)).toBe("1490.00"); });
  it("makes the checkout hash", () => { expect(checkoutHash(c, order, "447.00", "USD")).toBe("6C4D92C70A0C315BC2D1E419483EF0E6"); });
  it("accepts a correctly signed payment message, and nothing else", () => {
    const ok = new URLSearchParams({ merchant_id: "1221149", order_id: order, payment_id: "320025", payhere_amount: "447.00", payhere_currency: "USD", status_code: "2", md5sig: "AF95A36496E1E1DAF950E3E2C8531649" });
    expect(readNotify(c, ok)).toEqual({ ok: true, orderId: order, paymentId: "320025", amount: "447.00", currency: "USD", status: "paid" });
    const tampered = new URLSearchParams(ok); tampered.set("payhere_amount", "1.00");
    expect(readNotify(c, tampered)).toEqual({ ok: false });
    const other = new URLSearchParams(ok); other.set("merchant_id", "999");
    expect(readNotify(c, other)).toEqual({ ok: false });
  });
});
