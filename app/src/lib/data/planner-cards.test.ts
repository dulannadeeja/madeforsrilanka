// Switchover S5: the planner (/plan) on Kotiya 2.0: its answers, "Anything you'd love to do?" and the trip cards (sample data).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "./db";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import { ADULT_AGE, fromPlanner, PICKS, thingPicks } from "@/lib/kotiya/serve/from-planner";
import { planAndSave } from "@/lib/kotiya/serve/serve";
import { quote } from "@/lib/booking/quote";
import { cleanAnswers, type Answers } from "@/lib/planner";
import { planCards, plannerPicks } from "./planner-cards";

let k: Knowledge;
const family: Answers = { who: "family", kids: "2,2", kage: [15, 6], pace: ["fewer"], mon: 1, len: 9, feel: ["wild", "beach"], sp: ["surf", "been"], do: [], level: "Simple" };
beforeAll(async () => { k = (await loadPublishedKnowledge((await getDb()) as unknown as Db))!; }, 120_000);

describe("S5 the planner on Kotiya 2.0", () => {
  it("S5: the planner's answers become Kotiya 2.0's: each child's age, adults 18+, pace, needs, chips, must dos", () => {
    expect(fromPlanner({ ...family, do: ["yala"], pace: ["fewer", "easy"] })).toEqual({
      who: "family", ages: [ADULT_AGE, ADULT_AGE, 15, 6], tiles: ["wild", "beach"], nights: 9, month: 1, start: null,
      pace: "relaxed", needs: ["easy"], mustDo: ["yala"], chips: ["surf"], been: true });
    expect(fromPlanner({ ...family, pace: [], mon: "none", len: "help", hol: 2 })).toMatchObject({ month: null, nights: 10 });
    expect(fromPlanner({ ...family, pace: [] })).not.toHaveProperty("pace"); // none ticked: Kotiya 2.0's pace for the group
    expect(fromPlanner({ ...family, kage: [15] })).toBeNull(); // an age per child, or not yet
    expect(fromPlanner({ ...family, feel: undefined })).toBeNull();
    expect(fromPlanner({ ...family, sp: undefined })).toBeNull(); // a question before the list not answered yet
    expect(fromPlanner({ who: "couple", pace: [], mon: 3, len: 7, feel: ["hist"], sp: [] })).toMatchObject({ ages: [ADULT_AGE, ADULT_AGE], chips: [], been: false });
    // only answers the planner can give: a made-up group of millions never builds a huge list (review 2026-12-30)
    expect(fromPlanner({ who: "friends", size: 3e8, feel: ["wild"], len: 7 } as Answers)).toBeNull();
    expect(fromPlanner({ ...family, kids: "300000000,0", kage: [] })).toBeNull();
    expect(fromPlanner({ ...family, len: 1e6 })).toBeNull();
  });

  it("S5: saved answers keep each child's age only for the group's count of children; Kotiya 2.0 thing ids are kept", () => {
    const today = { extras: new Set<string>(), trips: new Set<string>() };
    expect(cleanAnswers({ ...family, do: ["yala"] }, today)).toMatchObject({ kage: [15, 6], do: ["yala"] });
    expect(cleanAnswers({ ...family, kage: [15] }, today)).not.toHaveProperty("kage");
    expect(cleanAnswers({ ...family, kage: [15, 18] }, today)).not.toHaveProperty("kage");
    expect(cleanAnswers({ ...family, do: ["Bad id"] }, today)).not.toHaveProperty("do");
  });

  it("S5: 'Anything you'd love to do?' lists live things for the interests, open that month, fine for the youngest and the walking needs", () => {
    const a = fromPlanner(family)!, ids = thingPicks(k, a);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.length).toBeLessThanOrEqual(PICKS);
    for (const id of ids) {
      const t = k.things[id];
      expect(t.live && t.facts === "checked", id).toBe(true);
      expect(a.tiles.some((x) => t.tags[x] === "primary"), id).toBe(true);
      expect(!Object.keys(t.monthScores).length || !t.monthScores[1]?.closed, id).toBe(true);
      expect(t.kids || (t.minAge != null && t.minAge <= 6), id).toBe(true);
    }
    for (const id of thingPicks(k, { ...a, needs: ["easy"] })) expect(["Hard", "Moderate"]).not.toContain(k.things[id].effort);
    expect(thingPicks(k, { ...a, tiles: [] })).toEqual([]);
  });

  it("S5: the list shows each pick's name and its price for the whole group", async () => {
    const list = await plannerPicks(family);
    expect(list.map((x) => x.id)).toEqual(thingPicks(k, fromPlanner(family)!));
    for (const x of list) { expect(x.name).not.toBe(""); expect(x.price).toBeGreaterThanOrEqual(0); }
  }, 60_000);

  it("S5: things already ticked or asked for in the link come first while Kotiya 2.0 plans them, so a tick can be taken out", async () => {
    const other = Object.values(k.things).find((t) => t.live && t.facts === "checked" && (t.offer === "paid" || t.offer === "discovery") && !thingPicks(k, fromPlanner(family)!).includes(t.id))!.id;
    const list = await plannerPicks(family, [other, "no-such-thing"]);
    expect(list[0].id).toBe(other);
    expect(list.map((x) => x.id)).not.toContain("no-such-thing");
  }, 60_000);

  it("S5: one card per Kotiya 2.0 option, priced like its Your trip page and Book, at the chosen hotel level", async () => {
    const r = await planAndSave((await getDb()) as unknown as Db, fromPlanner(family), null);
    if ("error" in r) throw new Error(r.error);
    const cards = (await planCards(r.id, "Simple"))!;
    expect(cards.map((c) => c.role)).toEqual(r.result.options.map((o) => o.role));
    for (const [o, c] of cards.entries()) {
      expect(c.href).toBe(`/your-trip/${r.id}?o=${o}&level=Simple`);
      expect(c.name).not.toBe("");
      expect(c.places.length).toBeGreaterThan(0);
      expect(c.places).not.toContain("");
      expect(c.reasons.length).toBeLessThanOrEqual(2);
      expect(c.total).toBe((await quote(`plan=${r.id}&o=${o}&level=Simple`))!.total);
    }
    expect((await planCards(r.id, "Luxury"))![0].total).toBeGreaterThan(cards[0].total);
    expect(await planCards("nosuchplan12", "Simple")).toBeNull();
  }, 120_000);
});
