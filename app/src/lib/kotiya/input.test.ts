// WP1-01 (S01-02 "bad input is refused, not changed", research §21; Q12.1; audit A06): ids the guest sends, checked against the
// knowledge. A chip comes from a fixed list on the page, so an unknown chip is refused. A must-do or stop we do not know is not
// refused (an old link may name one we no longer offer): the guest is told (Dulan 2026-12-19, answer 4).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "./knowledge/load";
import type { Knowledge } from "./knowledge/types";
import type { Answers } from "./profile/profile";
import { planTrips } from "./plan";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const a = (o: Partial<Answers> = {}): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });

describe("S01-02 ids checked against the knowledge", () => {
  it("S01-02 refuses an unknown chip; a chip is known when some thing has its chip tag (surf)", () => {
    expect(() => planTrips(a({ chips: ["skiing"] }), k)).toThrow(RangeError);
    expect(() => planTrips(a({ chips: ["surf"] }), k)).not.toThrow();
  });
  it("S01-02 an unknown must-do is named for the guest, never planned as kept", () => {
    const r = planTrips(a({ mustDo: ["no-such-thing"] }), k);
    expect(r.status).not.toBe("exact");
    expect(r.conflicts).toContainEqual({ key: "mustDoNotOffered", params: { thing: "no-such-thing" } });
  });
  it("S01-02 an unknown stop to include is named for the guest; an unknown stop to leave out changes nothing", () => {
    const r = planTrips(a({ include: ["atlantis"] }), k);
    expect(r.status).not.toBe("exact");
    expect(r.conflicts).toContainEqual({ key: "includeMissing", params: { stop: "atlantis" } });
    expect(JSON.stringify(planTrips(a({ exclude: ["atlantis"] }), k).options)).toBe(JSON.stringify(planTrips(a(), k).options));
  });
});
