import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { chipAdds, chooseTrip, hasSpecial, CLASSIC_LOOP, type Answers } from "@/lib/planner";

// "Anything special?" (Dulan, 2026-12-06), on the real trips and things.
describe("Anything special?", () => {
  const ask = (len: number, sp: Answers["sp"]): Answers => ({ who: "couple", hm: 0, pace: [], mob: 0, mon: 1, len, feel: ["hist"], sp, level: "Boutique" });
  it("the specialist trip wins within 5 nights; further away, the best trip that can add the thing, with it added", async () => {
    const D = await getPlannerData(), pick = (a: Answers) => chooseTrip(a, D.trips, D.match, D.things);
    expect(pick(ask(14, ["surf"])).slug).toBe("surf-chill");
    const far = pick(ask(21, ["surf"]));
    expect(far.slug).not.toBe("surf-chill");
    expect(hasSpecial(ask(21, ["surf"]), far, "surf", D.things)).toBe(true);
    expect(chipAdds(ask(21, ["surf"]), far, D.things).length).toBe(1); // a surf lesson, in the price once the guest keeps it ticked
    const train = pick(ask(14, ["train"]));
    expect(train.slug).not.toBe("tea-hills-trains"); // 4 nights is too far from 14
    expect(train.included).toContain("train");
  }, 120_000);
  it("the first chip decides; Been here before leaves the classic loop; diving has no trip", async () => {
    const D = await getPlannerData(), pick = (a: Answers) => chooseTrip(a, D.trips, D.match, D.things);
    expect(pick(ask(10, ["birds", "surf"])).slug).toBe("surf-chill"); // surf comes first in the list
    expect(CLASSIC_LOOP).not.toContain(pick(ask(10, ["been"])).slug);
    expect(Object.values(D.trips).some((t) => hasSpecial(ask(10, ["diving"]), t, "diving", D.things))).toBe(false);
  }, 120_000);
});
