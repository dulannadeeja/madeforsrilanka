// WP2-03 replay (12-wp2-plan.md ticket 2): plan, store, replay gives the saved result byte for byte, from the
// published knowledge it was planned with, even after the tables change and a new publish. A replay never claims "the
// same" for another engine version or a plan the time limit stopped.
import { it, expect, beforeAll, describe } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq, sql } from "drizzle-orm";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import type { Db } from "../knowledge/load";
import { clearKnowledgeCache, loadPublishedKnowledge, publishKnowledge } from "../knowledge/publish";
import type { PlanResult } from "../plan";
import { planAndSave, getSavedPlan } from "./serve";
import { replay, replayWith } from "./replay";

let d: Db;
beforeAll(async () => {
  d = drizzle(new PGlite(), { schema: t }) as unknown as Db;
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  await publishKnowledge(d, "test");
}, 60_000);

const ANSWERS = [
  { who: "couple", ages: [35, 33], tiles: ["hist", "wild"], nights: 10, month: 1, start: null },
  { who: "family", ages: [40, 38, 9], tiles: ["beach"], nights: 7, month: 7, start: null, pace: "relaxed" },
  { who: "solo", ages: [28], tiles: ["adv", "loc"], nights: null, month: null, start: null, mustDo: ["yala"] },
];
const saveAll = async () => {
  const ids: string[] = [];
  for (const a of ANSWERS) {
    const r = await planAndSave(d, a, null);
    if (!("id" in r)) throw new Error(`not planned: ${r.error}`);
    ids.push(r.id);
  }
  return ids;
};

describe("WP2-03 replay", () => {
  it("WP2-03: plan, store, replay: the same result, byte for byte", async () => {
    for (const id of await saveAll()) {
      const r = await replay(d, id);
      expect(r.status, id).toBe("same");
      const saved = (await getSavedPlan(d, id))!;
      if ("result" in r) expect(JSON.stringify(r.result)).toBe(saved.text);
    }
  });

  it("WP2-03: a replay reads the copy it was planned with, not the tables nor a newer publish", async () => {
    const [id] = await saveAll();
    const before = (await loadPublishedKnowledge(d))!.version;
    // the tables change and are published again: the saved plan still replays from its own copy
    await d.update(t.experiences).set({ status: "hidden" }).where(eq(t.experiences.id, "sigiriya"));
    await publishKnowledge(d, "test");
    expect((await loadPublishedKnowledge(d))!.version).not.toBe(before);
    clearKnowledgeCache();
    expect((await replay(d, id)).status).toBe("same");
    await d.update(t.experiences).set({ status: "live" }).where(eq(t.experiences.id, "sigiriya"));
    await publishKnowledge(d, "test");
  });

  it("WP2-03: a changed saved result is found (differs)", async () => {
    const [id] = await saveAll();
    const saved = (await getSavedPlan(d, id))!;
    const k = (await loadPublishedKnowledge(d))!;
    const changed = { ...saved, text: saved.text.replace(/"nights":(\d+)/, (_, n) => `"nights":${+n + 1}`) };
    expect(changed.text).not.toBe(saved.text);
    expect(replayWith(changed, k).status).toBe("differs");
  });

  it("WP2-03: another engine or rules version, or a plan the time limit stopped, is never called the same", async () => {
    const [id] = await saveAll();
    const saved = (await getSavedPlan(d, id))!;
    const k = (await loadPublishedKnowledge(d))!;
    const as = (result: PlanResult) => ({ ...saved, result });
    const v = saved.result.versions;
    expect(replayWith(as({ ...saved.result, versions: { ...v, algo: "0.0.1" } }), k).status).toBe("engineChanged");
    expect(replayWith(as({ ...saved.result, versions: { ...v, rules: "0.0.1" } }), k).status).toBe("engineChanged");
    expect(replayWith(as({ ...saved.result, truncation: ["timeout"] }), k).status).toBe("timedOut");
    // an old answer that today's engine refuses (a feeling it no longer has) is still told apart, never thrown
    const gone = { ...as({ ...saved.result, versions: { ...v, algo: "0.0.1" } }), answers: { ...saved.answers, tiles: ["gone-feeling"] } };
    expect(replayWith(gone, k)).toEqual({ status: "engineChanged", result: null });
  });

  it("WP2-03: no such answer says so; a saved answer always has its copy (the database refuses one without)", async () => {
    expect((await replay(d, "zzzzzzzzzzzz")).status).toBe("notFound");
    const [id] = await saveAll();
    // copies are never deleted (migration 0070) and an answer must point at one, so `noKnowledge` is only a safety net
    await expect(
      d.execute(sql`update kotiya_answers set knowledge_version = 'ffffffffffff' where id = ${id}`),
    ).rejects.toThrow();
  });
});
