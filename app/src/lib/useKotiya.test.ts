import { afterEach, describe, expect, it, vi } from "vitest";
import { KOTIYA_KEY, parseAnswers, readAnswers } from "@/lib/useKotiya";

// No guests before 2026-12-09 (Dulan): saved answers are read as they are; cleanAnswers checks them against today's planner.
describe("saved answers", () => {
  it("reads what was saved, and nothing from broken text", () => {
    expect(parseAnswers(JSON.stringify({ who: "couple", feel: ["hist"] }))).toEqual({ who: "couple", feel: ["hist"] });
    expect(parseAnswers("not json")).toEqual({});
    expect(parseAnswers("[1,2]")).toEqual({});
    expect(parseAnswers("null")).toEqual({});
  });

  // A link into the planner reads the saved plan directly, so it never replaces it (Dulan, 2026-12-10).
  afterEach(() => vi.unstubAllGlobals());
  it("reads the plan saved in this browser right now", () => {
    const store: Record<string, string> = { [KOTIYA_KEY]: JSON.stringify({ who: "couple", mon: 1 }) };
    vi.stubGlobal("localStorage", { getItem: (k: string) => store[k] ?? null });
    expect(readAnswers()).toEqual({ who: "couple", mon: 1 });
    delete store[KOTIYA_KEY];
    expect(readAnswers()).toEqual({});
  });
});
