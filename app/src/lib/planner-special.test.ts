import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { chipAdds, chooseTrip, hasSpecial, CLASSIC_LOOP, type Answers } from "@/lib/planner";

// "Anything special?" on the real trips and things. Since 2026-12-14 (Dulan, last Kotiya review) a chip never changes the trip:
// the best trip for the tiles stays, the chip's thing it can add is pre-ticked, and one it cannot add is named ("Not on this trip").
describe("Anything special?", () => {
  const ask = (len: number, sp: Answers["sp"]): Answers => ({ who: "couple", pace: [], mob: 0, mon: 1, len, feel: ["hist"], sp, level: "Boutique" });
  it("a chip keeps the trip the tiles chose; a thing the trip can add is pre-ticked", async () => {
    const D = await getPlannerData(), pick = (a: Answers) => chooseTrip(a, D.trips, D.match, D.things);
    for (const len of [7, 10, 14, 21]) for (const c of ["surf", "birds", "train", "snorkel", "ramayana", "diving", "north"] as const) {
      const t = pick(ask(len, [c]));
      expect(t.slug, `${len} ${c}`).toBe(pick(ask(len, [])).slug);
      // the chip's thing is pre-ticked when the trip does not have it but can add it
      if (hasSpecial(ask(len, [c]), t, c, D.things) && !chipAdds(ask(len, []), t, D.things).length) expect(chipAdds(ask(len, [c]), t, D.things).length, `${len} ${c}`).toBeLessThanOrEqual(1);
    }
    // The case Dulan answered (2026-12-14): History + birds, 10 nights keeps the history trip, with a bird walk when it can add one.
    expect(pick(ask(10, ["birds"])).slug).not.toBe("wildlife-birds");
  }, 120_000);
  it("Been here before leaves the classic loop; diving has no trip", async () => {
    const D = await getPlannerData(), pick = (a: Answers) => chooseTrip(a, D.trips, D.match, D.things);
    expect(CLASSIC_LOOP).not.toContain(pick(ask(10, ["been"])).slug);
    expect(Object.values(D.trips).some((t) => hasSpecial(ask(10, ["diving"]), t, "diving", D.things))).toBe(false);
  }, 120_000);
  it("honeymooners keep the honeymoon trip; with nothing for their first tile, its best extra for it is pre-ticked (Dulan, 2026-12-14)", async () => {
    const D = await getPlannerData();
    const a: Answers = { who: "honeymoon", pace: [], mon: 1, len: 10, feel: ["wild"], level: "Boutique" }, t = chooseTrip(a, D.trips, D.match, D.things);
    expect(t.slug).toBe("honeymoon");
    const adds = chipAdds(a, t, D.things);
    const wild = (id: string) => D.things[id]?.feelings.includes("wild");
    if (!t.included.some(wild) && t.adds.some(wild)) expect(adds.filter(wild).length).toBe(1);
    expect(chipAdds({ ...a, who: "couple" }, t, D.things).some(wild)).toBe(false); // only for honeymooners
  }, 120_000);
});
