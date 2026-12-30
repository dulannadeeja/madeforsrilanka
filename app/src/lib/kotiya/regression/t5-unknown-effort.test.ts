// Pinned behaviour T5 (WP0 audit target; decided by Dulan 2026-12-29, "Treat as easy"): an activity with no effort level in our data
// counts as easy. It stays plannable for a guest who asked for "Easy walking" or "No hard climbs", in the planner (suitable) and in
// the checker (noHardClimbs). The WP0 audit found the Colombo National Museum without one; the data now says Easy, so the test
// takes the museum with its effort removed (a copy of the knowledge), as the audit did.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { plannable, type Knowledge } from "../knowledge/types";
import { toProfile, type Answers } from "../profile/profile";
import { suitable } from "../schedule/days";
import type { Itinerary } from "../types";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const ID = "colombo-national-museum";
const easy: Answers = { who: "slow", ages: [68, 66], tiles: ["hist"], nights: 3, month: 0, start: null, needs: ["easy"] };

describe("T5: unknown effort counts as easy (Dulan 2026-12-29, \"Treat as easy\")", () => {
  it("the planner allows it for an Easy-walking and a No-hard-climbs guest", () => {
    expect(k.things[ID]).toBeTruthy();
    const t = { ...k.things[ID], effort: null, live: true, facts: "checked", offer: "paid" } as Knowledge["things"][string];
    expect(suitable(t, toProfile(easy))).toBe(true);
    expect(suitable(t, toProfile({ ...easy, needs: ["noclimb"] }))).toBe(true);
    // control: the same thing marked Moderate is not for Easy walking
    expect(suitable({ ...t, effort: "Moderate" }, toProfile(easy))).toBe(false);
  });

  it("the checker passes it for an Easy-walking guest (noHardClimbs)", () => {
    const it0: Itinerary = {
      id: "t5", name: "t5", plainLine: "", month: 0, start: null, totalNights: 3, provisional: [], substitutions: [], unresolved: [],
      stays: [{ stop: "airport", nights: 3, transport: "driver", hotel: null }],
      days: [
        { n: 1, stop: "airport", from: "airport", driveMin: 0, items: [] },
        { n: 2, stop: "airport", from: "airport", driveMin: 0, items: [{ thing: ID, slot: "morning", minutes: 120, kind: "included" }] },
        { n: 3, stop: "airport", from: "airport", driveMin: 0, items: [] },
        { n: 4, stop: "airport", from: "airport", driveMin: 0, items: [] },
      ],
    } as unknown as Itinerary;
    const g = { ages: [68, 66], month: 0, nights: 3, mustDo: [], needs: ["easy" as const] };
    const none = { ...k, things: { ...k.things, [ID]: { ...k.things[ID], effort: null } } };
    expect(validate(it0, none, g).filter((v) => v.rule === "noHardClimbs")).toEqual([]);
    expect(validate(it0, none, { ...g, needs: ["noclimb" as const] }).filter((v) => v.rule === "noHardClimbs")).toEqual([]);
    // control: marked Moderate it is refused
    const kk = { ...k, things: { ...k.things, [ID]: { ...k.things[ID], effort: "Moderate" as const } } };
    expect(validate(it0, kk, g).filter((v) => v.rule === "noHardClimbs").map((v) => v.at)).toEqual([ID]);
  });

  // reviewer minor (2026-12-29): the loader's own mapping. A NULL effort in the database reaches the planner and the checker as
  // "unknown" (null), and both treat it as easy. Here a plannable Hard thing gets a NULL effort in PGlite, then is put back.
  it("a NULL effort in the database: loadKnowledge maps it to null, and the planner and the checker treat it as easy", async () => {
    const db = await getDb();
    const pg = (db as unknown as { $client: { query: (q: string, p?: unknown[]) => Promise<unknown> } }).$client;
    const hard = Object.values(k.things).filter((t) => plannable(t) && t.effort === "Hard").map((t) => t.id).sort()[0];
    expect(hard, "a plannable Hard thing").toBeTruthy();
    expect(suitable(k.things[hard], toProfile({ ...easy, needs: ["noclimb"] }))).toBe(false); // Hard: refused before
    await pg.query("update experiences set effort = null where id = $1", [hard]);
    try {
      const k2 = await loadKnowledge(db);
      expect(k2.things[hard].effort).toBeNull();
      expect(plannable(k2.things[hard])).toBe(true);
      for (const needs of [["easy"], ["noclimb"]] as const) expect(suitable(k2.things[hard], toProfile({ ...easy, needs: [...needs] }))).toBe(true);
      const it0 = {
        id: "t5b", name: "t5b", plainLine: "", month: 0, start: null, totalNights: 1, provisional: [], substitutions: [], unresolved: [],
        stays: [{ stop: "airport", nights: 1, transport: "driver", hotel: null }],
        days: [{ n: 1, stop: "airport", from: "airport", driveMin: 0, items: [{ thing: hard, slot: "morning", minutes: 120, kind: "included" }] }, { n: 2, stop: "airport", from: "airport", driveMin: 0, items: [] }],
      } as unknown as Itinerary;
      for (const needs of [["easy"], ["noclimb"]] as const) {
        expect(validate(it0, k2, { ages: [68, 66], month: 0, nights: 1, mustDo: [], needs: [...needs] }).filter((v) => v.rule === "noHardClimbs")).toEqual([]);
      }
      // control: with the loaded Hard effort the same day is refused
      expect(validate(it0, k, { ages: [68, 66], month: 0, nights: 1, mustDo: [], needs: ["noclimb"] }).filter((v) => v.rule === "noHardClimbs").map((v) => v.at)).toEqual([hard]);
    } finally {
      await pg.query("update experiences set effort = 'Hard' where id = $1", [hard]);
    }
    expect((await loadKnowledge(db)).things[hard].effort).toBe("Hard");
  }, 120_000);
});
