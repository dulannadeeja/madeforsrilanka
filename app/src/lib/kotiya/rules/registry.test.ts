import { describe, expect, it } from "vitest";
import { ALGO_VERSION, REGISTRY, RULES_VERSION, registryHash } from "./registry";
import { BASES_PREFERRED, SOFT } from "./soft";

// Pin: change a rule (text, source, kind or value) and this fails until RULES_VERSION and the pin change together (S08-20, S10-15).
const PINNED = { version: "2.35.0", hash: "564486e7619a" };
const REF = /^(—|[HCS]\d\d(, [HCS]\d\d)*)$/;

describe("registry", () => {
  it("every soft value is within its min and max", () => {
    for (const r of Object.values(SOFT)) { expect(r.id in SOFT && SOFT[r.id] === r).toBe(true); expect(r.min, r.id).toBeLessThanOrEqual(r.value); expect(r.value, r.id).toBeLessThanOrEqual(r.max); }
  });
  it("every rule has a decided, a says and a ref from the research catalogue", () => {
    for (const r of [...REGISTRY.hard, ...REGISTRY.result, ...Object.values(REGISTRY.soft)]) {
      expect(r.decided.trim(), r.id).not.toBe(""); expect(r.says.trim(), r.id).not.toBe(""); expect(r.ref, r.id).toMatch(REF);
    }
  });
  it("the soft ids and values of the plan", () => {
    expect(Object.keys(SOFT)).toHaveLength(48);
    expect(SOFT.unknownMonth.value).toBe(75);
    expect([SOFT.tile1.value, SOFT.tile2.value, SOFT.tile3.value]).toEqual([1, 0.6, 0.4]);
    expect([SOFT.paceDriveRelaxed.value, SOFT.paceDriveBalanced.value, SOFT.paceDriveActive.value]).toEqual([240, 240, 300]); // Relaxed 4 h (Dulan 2026-12-31)
    expect(SOFT.airportDrive.value).toBe(240); // 4 h (Dulan 2026-12-31)
    expect(SOFT.beachStay.value).toBe(6);
    expect(SOFT.shortTripMax.value).toBe(6);
    expect(SOFT.stopoverDetour.value).toBe(90);
    expect(SOFT.askedStopFactor.value).toBe(2);
    expect(SOFT.candidateLimit.value).toBe(300);
    expect(SOFT.workBudget.value).toBe(2000);
    expect(SOFT.workLonger.value).toBe(2);
    expect(SOFT.wInterest.value + SOFT.wSeason.value + SOFT.wEfficiency.value + SOFT.wStay.value + SOFT.wDiversity.value + SOFT.wPace.value + SOFT.wCommercial.value).toBeCloseTo(1, 10);
  });
  it("preferred hotels per trip length (Dulan 2026-12-18)", () => {
    expect(BASES_PREFERRED).toEqual([
      { maxNights: 4, min: 1, max: 2 }, { maxNights: 7, min: 2, max: 3 }, { maxNights: 10, min: 3, max: 4 }, { maxNights: 14, min: 4, max: 5 },
      { maxNights: 21, min: 5, max: 7 }, { maxNights: 28, min: 6, max: 8 }, { maxNights: 35, min: 7, max: 10 },
    ]);
  });
  it("rules version 2.35.0, algorithm 2.34.0, and the registry hash is pinned next to them", () => {
    expect(RULES_VERSION).toBe(PINNED.version);
    expect(ALGO_VERSION).toBe("2.34.0");
    expect(registryHash()).toMatch(/^[0-9a-f]{12}$/);
    expect(registryHash()).toBe(PINNED.hash);
  });
});
