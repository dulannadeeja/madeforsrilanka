import { describe, expect, it } from "vitest";
import { MAX_LINE_MS, wordTiming } from "./talk";

describe("wordTiming", () => {
  it("starts at 0 and adds about 45 ms per character", () => {
    const t = wordTiming("Hi you");
    expect(t.words).toEqual(["Hi", "you"]);
    expect(t.delays).toEqual([0, 135]);
  });
  it("never takes longer than 1.6 s, and keeps the order", () => {
    const t = wordTiming("Beaches, tea hills and wild jungle: a long line that goes on and on for far too many words to say slowly");
    expect(t.total).toBe(MAX_LINE_MS);
    expect(Math.max(...t.delays)).toBeLessThan(MAX_LINE_MS);
    expect([...t.delays].sort((a, b) => a - b)).toEqual(t.delays);
  });
  it("handles an empty line", () => { expect(wordTiming("  ")).toEqual({ words: [], delays: [], total: 0 }); });
});
