import { describe, expect, it } from "vitest";
import { roundIntoLine, up5 } from "./money";

describe("up5", () => {
  it("rounds up to the next 5", () => {
    expect(up5(706)).toBe(710);
    expect(up5(710)).toBe(710);
    expect(up5(0)).toBe(0);
  });
});

describe("roundIntoLine", () => {
  it("puts the rounding inside the car line, and the lines add up to the total", () => {
    const r = roundIntoLine([
      { label: "Car and driver-guide", amount: 570 },
      { label: "Expressway tolls", amount: 11 },
      { label: "Driver-guide's stay", amount: 125 },
    ]);
    expect(r.total).toBe(710);
    expect(r.lines[0].amount).toBe(574);
    expect(r.lines.reduce((a, l) => a + l.amount, 0)).toBe(r.total);
  });
});
