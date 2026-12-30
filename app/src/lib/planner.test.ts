import { describe, expect, it } from "vitest";
import golden from "./planner.test-data.json";
import { type Answers, applyPick, childAges, cleanAnswers, nextStep, people, steps, undoAfter } from "./planner";

// The mockup asked "Is this your honeymoon?" (hm) and had an Ayurveda tick box (ayur); now Honeymooners is a group and
// Ayurveda a feeling tile (Dulan, 2026-12-10).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const conv = (k: any): Answers => { const { hm, ayur, ...a } = k; if (a.who === "couple" && hm === 1) a.who = "honeymoon"; if (ayur) a.feel = [...(a.feel ?? []), "ayur"]; return a; };
// Golden answers from the mockup's own planner, made by loading it in a browser.
type G = { k: Answers & { hol?: number }; ages?: number[]; steps?: string[] };
describe("the planner's questions match the mockup", () => {
  it("asks the same steps and takes the same children's ages", () => {
    const G = (golden as unknown as G[]).filter((x) => x.steps), bad: string[] = [];
    expect(G.length).toBeGreaterThan(0);
    for (const g of G) {
      const a: Answers = { ...conv(g.k), level: "Boutique" };
      // each child's age since S5 (Dulan, 2026-12-30); no honeymoon question: Honeymooners is a group (Dulan, 2026-12-10)
      const got = { ages: childAges(a), steps: steps(a) }, want = { ages: g.ages, steps: g.steps!.filter((x) => x !== "hm").map((x) => (x === "ages" ? "kage" : x)) };
      if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(JSON.stringify({ k: g.k, want, got }));
    }
    expect(bad.slice(0, 3)).toEqual([]);
  });
});

// Changing answers from "Your trip so far" (Dulan, 2026-12-10).
describe("changing one answer", () => {
  const full: Answers = { who: "couple", pace: [], mon: 1, len: 10, feel: ["beach"], sp: [], do: [], level: "Boutique" };
  it("a new pick changes only that answer", () => {
    expect(applyPick(full, { mon: 2 })).toMatchObject({ ...full, mon: 2 });
    expect(nextStep(applyPick(full, { level: "Luxury" }))).toBeNull();
  });
  it("a new group asks its follow-up questions; the same group keeps them", () => {
    const fam = applyPick(full, { who: "family" });
    expect(nextStep(fam)).toBe("kids");
    const kids = { ...fam, kids: "2,1", ages: "5-12" as const };
    expect(applyPick(kids, { who: "family" })).toMatchObject({ kids: "2,1", ages: "5-12" });
    expect(applyPick(kids, { who: "honeymoon" }).kids).toBeUndefined();
  });
  it("nights as a number drop the holiday length; 'Help me choose' keeps it", () => {
    const help: Answers = { ...full, len: "help", hol: 2 };
    expect(applyPick(help, { len: 14 }).hol).toBeUndefined();
    expect(applyPick(help, { len: "help" }).hol).toBe(2);
  });
  // Kotiya 2.0 (switchover S5, 2026-12-30): the things are listed by the interests, so only new interests ask again
  it("S5: new interests ask 'Anything you'd love to do?' again; other changes keep the ticks", () => {
    const picked = { ...full, do: ["yala"] };
    expect(applyPick(picked, { level: "Luxury" }).do).toEqual(["yala"]);
    expect(applyPick(picked, { mon: 2 }).do).toEqual(["yala"]);
    expect(applyPick(picked, { feel: full.feel }).do).toEqual(["yala"]);
    expect(applyPick(picked, { feel: ["tea"] }).do).toBeUndefined();
  });
  it("Back after changes that ask new questions puts back the plan from before the first change", () => {
    const fam = applyPick(full, { who: "family" });
    const u1 = undoAfter(true, null, full, fam);
    expect(u1).toEqual(full);
    const longer = applyPick(fam, { len: 14 });
    expect(undoAfter(true, u1, fam, longer)).toEqual(full); // a second change keeps the first plan
    const kids = applyPick(longer, { kids: "2,1" });
    expect(undoAfter(false, u1, longer, kids)).toEqual(full); // still questions left
    const done = { ...kids, kage: [8] };
    expect(undoAfter(false, u1, kids, done)).toBeNull(); // every answer in: nothing to put back
    expect(undoAfter(true, null, full, applyPick(full, { mon: 3 }))).toBeNull();
  });
});

// Honeymooners as a group, up to 3 tiles (Dulan, 2026-12-10).
describe("Ayurveda tile and Honeymooners", () => {
  it("Honeymooners are two adults, with no question about children", () => {
    expect(people({ who: "honeymoon" })).toEqual([2, 0]);
    expect(steps({ who: "honeymoon" })).not.toContain("kids");
  });
  it("up to 3 tiles are kept; a fourth is not", () => {
    expect(cleanAnswers({ feel: ["wild", "beach", "hist"] }).feel).toHaveLength(3);
    expect(cleanAnswers({ feel: ["wild", "beach", "hist", "tea"] }).feel).toBeUndefined();
  });
});
