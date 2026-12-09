import { describe, expect, it } from "vitest";
import { parseAnswers } from "@/lib/useKotiya";

// No guests before 2026-12-09 (Dulan): saved answers are read as they are; cleanAnswers checks them against today's planner.
describe("saved answers", () => {
  it("reads what was saved, and nothing from broken text", () => {
    expect(parseAnswers(JSON.stringify({ who: "couple", feel: ["hist"] }))).toEqual({ who: "couple", feel: ["hist"] });
    expect(parseAnswers("not json")).toEqual({});
    expect(parseAnswers("[1,2]")).toEqual({});
    expect(parseAnswers("null")).toEqual({});
  });
});
