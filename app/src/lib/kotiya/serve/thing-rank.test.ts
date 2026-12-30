// Switchover S7: Kotiya 2.0's list of things to do, for the planner and the Things to do picks (sample data).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import { kidsOk, plannable, type Knowledge } from "@/lib/kotiya/knowledge/types";
import { pickRanked, rankThings, type RankThing } from "./thing-rank";

let k: Knowledge, L: RankThing[];
beforeAll(async () => { k = (await loadPublishedKnowledge((await getDb()) as unknown as Db))!; L = rankThings(Object.values(k.things)); }, 120_000);
const T = (id: string) => k.things[id];

describe("S7 Kotiya 2.0's things list", () => {
  it("S7: only live, planned things that are not a place to stay", () => {
    expect(L.length).toBeGreaterThan(10);
    for (const x of L) { expect(plannable(T(x.id)), x.id).toBe(true); expect(T(x.id).placeKind).not.toBe("stay"); }
  });

  it("S7: main things for the first tile first, most popular first; open in the month; fine for the youngest; walking needs", () => {
    for (const month of [null, 0, 5, 8]) for (const ages of [[30, 30], [30, 4]]) for (const needs of [[], ["noclimb"], ["easy"]]) {
      const ids = pickRanked(L, { tiles: ["wild", "beach"], ages, month, needs }, 8), rank = (id: string) => ["wild", "beach"].findIndex((f) => T(id).tags[f] === "primary");
      for (const id of ids) {
        expect(rank(id), id).toBeGreaterThanOrEqual(0);
        expect(kidsOk(T(id), ages), id).toBe(true);
        if (month != null) expect(L.find((x) => x.id === id)!.closed, id).not.toContain(month);
        if (needs.length) expect(T(id).effort, id).not.toBe("Hard");
        if (needs.includes("easy")) expect(T(id).effort, id).not.toBe("Moderate");
      }
      for (let i = 1; i < ids.length; i++) {
        const [a, b] = [ids[i - 1], ids[i]];
        expect(rank(a) < rank(b) || (rank(a) === rank(b) && T(a).popularity >= T(b).popularity), `${a} ${b}`).toBe(true);
      }
    }
  });

  it("S7 (Dulan 2026-12-30): Things to do fills the row to 5 with the most popular others; the planner does not", () => {
    const few = { tiles: ["ayur"], ages: [30, 30], month: 6 };
    const hits = pickRanked(L, few, 5), filled = pickRanked(L, few, 5, true);
    expect(filled.slice(0, hits.length)).toEqual(hits);
    expect(filled).toHaveLength(5);
    expect(pickRanked(L, { tiles: [], ages: [30, 30], month: null }, 5)).toEqual([]);
    const top = pickRanked(L, { tiles: [], ages: [30, 30], month: null }, 5, true);
    expect(top).toHaveLength(5);
    for (let i = 1; i < top.length; i++) expect(T(top[i - 1]).popularity).toBeGreaterThanOrEqual(T(top[i]).popularity);
  });
});
