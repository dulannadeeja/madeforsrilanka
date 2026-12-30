import { describe, expect, it } from "vitest";
import { cleanAnswers, type Answers } from "@/lib/planner";

// Saved answers against today's planner (Dulan, 2026-12-09): only the answer that no longer exists is removed.
const ok: Answers = { who: "couple", pace: ["fewer"], mon: 1, len: 10, feel: ["hist", "beach"], sp: ["surf", "vegan"], do: ["yala"], level: "Boutique" };
const bad = (p: Record<string, unknown>) => ({ ...ok, ...p }) as Answers;

describe("cleanAnswers", () => {
  it("keeps answers that still exist", () => expect(cleanAnswers(ok)).toEqual(ok));
  // Kotiya 2.0 (switchover S5, 2026-12-30): a ticked thing is a must do; a hidden or gone one is kept, and Kotiya 2.0
  // says it could not plan it ("one thing you picked"); only a broken answer is asked again
  it("S5: a ticked thing no longer offered is kept (Kotiya 2.0 says why); a broken list is asked again, keeps the rest", () => {
    expect(cleanAnswers(bad({ do: ["yala", "old-thing"] })).do).toEqual(["yala", "old-thing"]);
    const c = cleanAnswers(bad({ do: ["yala", "Not an id"] }));
    expect(c.do).toBeUndefined();
    expect({ ...c, do: ok.do }).toEqual(ok);
  });
  it("nothing extra stays a valid answer", () => expect(cleanAnswers(bad({ do: [] })).do).toEqual([]));
  it("a removed hotel level, group, need or travel style is asked again", () => {
    expect(cleanAnswers(bad({ level: "Palace" })).level).toBeUndefined();
    expect(cleanAnswers(bad({ sp: ["surf", "jetski"] })).sp).toBeUndefined();
    expect(cleanAnswers(bad({ pace: ["fast"] })).pace).toBeUndefined();
    const g = cleanAnswers(bad({ who: "team", kids: "2,1", ages: "u5" }));
    expect([g.who, g.kids, g.ages]).toEqual([undefined, undefined, undefined]);
    expect(g.mon).toBe(1);
  });
  it("no feelings, or an unknown one, asks the feelings again", () => {
    expect(cleanAnswers(bad({ feel: [] })).feel).toBeUndefined();
    expect(cleanAnswers(bad({ feel: ["hist", "party"] })).feel).toBeUndefined();
  });
  it("numbers out of range are asked again; 'not sure' and 'help me choose' stay", () => {
    expect(cleanAnswers(bad({ mon: 12 })).mon).toBeUndefined();
    expect(cleanAnswers(bad({ mon: "none" })).mon).toBe("none");
    expect(cleanAnswers(bad({ len: 50 })).len).toBeUndefined();
    expect(cleanAnswers(bad({ len: "help", hol: 2 }))).toMatchObject({ len: "help", hol: 2 });
    expect(cleanAnswers(bad({ who: "family", kids: "9,1" })).kids).toBeUndefined();
  });
  // S5b (2026-12-30): Kotiya 1's tapped "Also good" trip and taken extra-day suggestions are gone from the planner
  it("S5b: a saved 'Also good' trip or taken suggestion from Kotiya 1 is forgotten", () => {
    const c = cleanAnswers(bad({ tpick: "the-classic", took: ["yala"] }));
    expect(c).not.toHaveProperty("tpick");
    expect(c).not.toHaveProperty("took");
    expect(c.do).toEqual(["yala"]);
  });
});
