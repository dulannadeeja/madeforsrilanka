import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRICE_SETTINGS } from "@/db/price-keys";
import { applyHold } from "./hold";
import { quote } from "./quote";

/** Christmas–New Year hotel nights and tickets per activity at Book (decisions.md 2026-12-11). Prices are samples. */
describe("Book prices Christmas–New Year nights from the arrival date", () => {
  const plan = "trip=the-classic&adults=2&level=Simple";
  it("adds the peak nights to the hotels line and names them; other dates cost the same as no date", async () => {
    const none = (await quote(plan))!, march = (await quote(`${plan}&from=2027-03-02`))!, xmas = (await quote(`${plan}&from=2026-12-22`))!;
    expect(march.total).toBe(none.total);
    expect(march.query).toBe(none.query);
    expect(xmas.total).toBeGreaterThan(none.total);
    expect(xmas.query).toBe(`${none.query}&pk=7`); // 7 nights from 22 Dec, all inside 20 Dec–5 Jan
    expect(JSON.stringify(xmas.lines)).toContain(`"peak":7`); // the hotels line says "· 7 Christmas–New Year nights"
  });
  it("a price held without Christmas nights does not apply to a Christmas date (another plan)", async () => {
    const none = (await quote(plan))!, xmas = (await quote(`${plan}&from=2026-12-22`))!;
    const held = { code: "x", query: none.query, lines: none.lines, total: none.total, dueNow: none.dueNow, expiresAt: new Date(Date.now() + 86_400_000) };
    expect(applyHold(xmas, held).notice).toBeNull();
    expect(applyHold(none, held).notice?.kind).toBe("held");
  });
  it("the live database gets the same settings as the seed (migration 0036)", () => {
    const sql = readFileSync(new URL("../../db/migrations/0036_ticket_and_peak_prices.sql", import.meta.url), "utf8");
    const k = PRICE_SETTINGS.find((p) => p.key === "hotel.peak_percent")!;
    expect(sql).toContain(`VALUES ('hotel.peak_percent', ${k.valueUsd}, '${k.label}', true)`);
    expect(PRICE_SETTINGS.some((p) => p.key.startsWith("tickets."))).toBe(false);
    expect(sql).toContain(`DELETE FROM "price_settings" WHERE "key" IN ('tickets.adult_per_trip', 'tickets.child_2_11_per_trip')`);
  });
});
