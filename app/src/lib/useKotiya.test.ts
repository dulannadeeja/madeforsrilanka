import { describe, expect, it } from "vitest";
import { parseAnswers } from "@/lib/useKotiya";

describe("saved answers from older versions", () => {
  it("a finished plan from before \"Anything special?\" keeps its result; an unfinished one is asked", () => {
    expect(parseAnswers(JSON.stringify({ who: "couple", feel: ["hist"], do: [], level: "Simple" })).sp).toEqual([]);
    expect(parseAnswers(JSON.stringify({ who: "couple", feel: ["hist"] })).sp).toBeUndefined();
    expect(parseAnswers(JSON.stringify({ who: "couple", mob: 1 })).pace).toEqual(["easy"]);
    expect(parseAnswers("not json")).toEqual({});
  });
});
