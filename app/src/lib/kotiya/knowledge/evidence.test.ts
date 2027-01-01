// WP2-04 (Dulan 2026-12-31): a source and checked date per fact, and an unknown fact never counts as good. The data
// check lists every fact with no source; the database refuses a source row that says nothing; a month score we do not
// have counts as OK (75), below a month we know is great (95).
import { beforeAll, describe, expect, it } from "vitest";
import { and, eq, ne } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { toProfile } from "../profile/profile";
import { nearThings } from "../routing/routes";
import { SOFT } from "../rules/soft";
import { FACTS, factGaps } from "./evidence";
import { loadKnowledge } from "./load";
import { plannable, type Knowledge } from "./types";

type Db = Awaited<ReturnType<typeof getDb>>;
let db: Db;
let k: Knowledge;
beforeAll(async () => {
  db = await getDb();
  k = await loadKnowledge(db);
}, 120_000);

describe("WP2-04: facts and their sources", () => {
  it("the data check lists every fact of every planned thing with no source (only the child minimum ages have one)", async () => {
    const gaps = await factGaps(db);
    const planned = Object.values(k.things).filter(plannable).map((x) => x.id).sort();
    expect(gaps.map((g) => g.thing)).toEqual(planned);
    // the minimum ages of seed/min-ages.json have a source (WP3 fix 8, Dulan 2026-12-31); every other fact has none yet
    const aged = new Set(Object.values(k.things).filter((x) => x.minAge != null).map((x) => x.id));
    expect(aged.size).toBeGreaterThan(0);
    for (const g of gaps) expect(g.missing, g.thing).toEqual(aged.has(g.thing) ? FACTS.filter((f) => f !== "min_age") : [...FACTS]);
  });

  it("a fact with a real source leaves the list", async () => {
    const id = Object.values(k.things).filter(plannable)[0].id;
    await db.insert(t.factSources).values({ thingId: id, fact: "months", source: "test source (not real)", checkedOn: "2026-12-31" });
    try {
      const g = (await factGaps(db)).find((x) => x.thing === id)!;
      expect(g.missing).toEqual(FACTS.filter((f) => f !== "months"));
    } finally {
      await db.delete(t.factSources).where(and(eq(t.factSources.thingId, id), eq(t.factSources.fact, "months")));
    }
  });

  it("a source row goes with its thing when the thing is deleted (on delete cascade)", async () => {
    await db.insert(t.experiences).values({ ...(await db.select().from(t.experiences).limit(1))[0], id: "wp2-04-test-thing" });
    await db.insert(t.factSources).values({ thingId: "wp2-04-test-thing", fact: "kids", source: "test source (not real)" });
    await db.delete(t.experiences).where(eq(t.experiences.id, "wp2-04-test-thing"));
    expect(await db.select().from(t.factSources).where(eq(t.factSources.thingId, "wp2-04-test-thing"))).toEqual([]);
  });

  it("the database refuses a source that says nothing, a fact it does not know, or a thing that does not exist", async () => {
    const id = Object.values(k.things).filter(plannable)[0].id;
    await expect(db.insert(t.factSources).values({ thingId: id, fact: "months", source: "  " })).rejects.toThrow();
    await expect(db.insert(t.factSources).values({ thingId: id, fact: "price", source: "x" })).rejects.toThrow();
    await expect(db.insert(t.factSources).values({ thingId: "no-such-thing", fact: "months", source: "x" })).rejects.toThrow();
    expect(await db.select().from(t.factSources).where(ne(t.factSources.fact, "min_age"))).toEqual([]);
  });
});

describe("WP2-04: an unknown month score counts as OK, never great", () => {
  it("unknownMonth is 75 (Dulan 2026-12-31)", () => {
    expect(SOFT.unknownMonth.value).toBe(75);
  });

  it("a thing with no score for the month counts 75; a thing we know is great counts its own 95", () => {
    const m = 0;
    const p = toProfile({ who: "couple", ages: [35, 33], tiles: ["hist", "wild", "beach"], nights: 7, month: m, start: null });
    const near = Object.values(nearThings(p, k)).flat();
    const noRow = near.find((x) => !Object.keys(k.things[x.id].monthScores).length);
    const great = near.find((x) => k.things[x.id].monthScores[m]?.score === 95);
    expect(noRow?.score).toBe(75);
    expect(great?.score).toBe(95);
  });
});
