import { describe, expect, it } from "vitest";
import { CURRENCIES, formatMoney } from "./currency";

describe("currency for showing prices (decisions.md 2026-11-30, 8)", () => {
  it("has exactly USD, EUR, GBP and AUD; USD is the money we charge", () => {
    expect(Object.keys(CURRENCIES)).toEqual(["USD", "EUR", "GBP", "AUD"]);
    expect(CURRENCIES.USD.rate).toBe(1);
  });
  it("shows whole amounts in the picked currency", () => {
    expect(formatMoney(1490)).toBe("USD 1,490");
    expect(formatMoney(1490, "EUR")).toBe(`€${Math.round(1490 * CURRENCIES.EUR.rate).toLocaleString("en-US")}`);
    expect(formatMoney(100, "GBP")).toMatch(/^£\d+$/);
    expect(formatMoney(100, "AUD")).toMatch(/^A\$\d+$/);
  });
});
