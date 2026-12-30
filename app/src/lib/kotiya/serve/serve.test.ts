// Switchover S2 (decisions.md 2026-12-29 and 2026-12-30): Kotiya 2.0 on the server. It plans only from the published
// knowledge, reads the browser's answers strictly, limits planning per place, saves every answer (no personal data)
// and deletes unsent, unbooked answers after 30 days.
import { it, expect, beforeAll, describe } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { sql } from "drizzle-orm";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import type { Db } from "../knowledge/load";
import { publishKnowledge } from "../knowledge/publish";
import { parseAnswers, planAndSave, getSavedPlan, keepPlan, LIMIT } from "./serve";

const fresh = async (publish = true) => {
  const x = drizzle(new PGlite(), { schema: t }) as unknown as Db;
  await migrate(x, { migrationsFolder: "src/db/migrations" });
  await seed(x);
  if (publish) await publishKnowledge(x, "test");
  return x;
};
let d: Db;
beforeAll(async () => {
  d = await fresh();
}, 60_000);

const good = { who: "couple", ages: [35, 33], tiles: ["hist", "wild"], nights: 10, month: 1, start: null };
const rows = async (x: Db) => (await x.execute(sql`select count(*)::int as n from kotiya_answers`)).rows[0].n as number;

describe("S2 reading the browser's answers", () => {
  it("S2: good answers are read as they are, with the optional fields", () => {
    expect(parseAnswers(good)).toEqual(good);
    const full = { ...good, pace: "relaxed", needs: ["easy"], mustDo: ["yala"], include: ["ella"], exclude: [], chips: ["surf"], been: true, earlyFlight: false };
    expect(parseAnswers(full)).toEqual(full);
  });

  it("S2: anything else is refused: wrong types, unknown fields, out of range, long lists, odd words, too big", () => {
    const bad: unknown[] = [
      null, "x", [], { ...good, who: "boss" }, { ...good, ages: [] }, { ...good, ages: [35, -1] }, { ...good, ages: [3.5] },
      { ...good, nights: 0 }, { ...good, nights: 61 }, { ...good, month: 12 }, { ...good, start: "2027-1-1" },
      { ...good, tiles: "hist" }, { ...good, tiles: ["Hist!"] }, { ...good, tiles: Array(8).fill("hist") },
      { ...good, mustDo: Array(21).fill("yala") }, { ...good, pace: "fast" }, { ...good, needs: ["pool"] },
      { ...good, been: "yes" }, { ...good, admin: true }, { ...good, include: ["x".repeat(61)] },
      { ...good, ages: Array(21).fill(30) },
      // the engine looks ids up in plain objects: a word that every object has is refused (review 2026-12-30)
      { ...good, mustDo: ["constructor"] }, { ...good, include: ["constructor"] }, { ...good, chips: ["constructor"] },
      { ...good, tiles: ["nosuch"] }, { ...good, nights: 2 }, { ...good, nights: 36 },
    ];
    for (const b of bad) expect(parseAnswers(b), JSON.stringify(b)?.slice(0, 80)).toBeNull();
    expect(parseAnswers({ ...good, who: undefined })).toBeNull();
  });
});

describe("S2 planning and saving", () => {
  it("S2: with nothing published Kotiya 2.0 does not plan (it never reads the tables)", async () => {
    const x = await fresh(false);
    expect(await planAndSave(x, good, "place-a")).toEqual({ error: "notReady" });
    expect(await rows(x)).toBe(0);
  });

  it("S2: an answer is planned from the published knowledge and saved with its versions, no personal data", async () => {
    const r = await planAndSave(d, good, "place-a");
    if ("error" in r) throw new Error(r.error);
    expect(r.id).toMatch(/^[a-z0-9]{12}$/);
    const saved = await getSavedPlan(d, r.id);
    expect(saved!.answers).toEqual(good);
    expect(saved!.result).toEqual(JSON.parse(JSON.stringify(r.result)));
    const [row] = (await d.execute(sql`select * from kotiya_answers where id = ${r.id}`)).rows as Record<string, unknown>[];
    expect(row.knowledge_version).toBe(r.result.versions.data);
    expect([row.rules_version, row.algo_version]).toEqual([r.result.versions.rules, r.result.versions.algo]);
    expect(Object.keys(row).sort()).toEqual(
      ["algo_version", "answers", "created_at", "id", "ip_hash", "kept_at", "knowledge_version", "result", "rules_version"],
    );
    expect(await getSavedPlan(d, "nosuchplan00")).toBeNull();
    expect(await getSavedPlan(d, "../etc")).toBeNull();
  }, 60_000);

  it("S2: answers with every option are planned", async () => {
    const full = { ...good, pace: "relaxed", needs: ["easy"], mustDo: ["yala"], include: ["ella"], exclude: [], chips: ["surf"], been: true, earlyFlight: false };
    const r = await planAndSave(d, full, "place-full");
    expect("id" in r).toBe(true);
  }, 60_000);

  it("S2: answers the planner refuses (an unknown chip) and badly formed answers are not planned or saved", async () => {
    const before = await rows(d);
    expect(await planAndSave(d, { ...good, chips: ["chip-nosuch"] }, "place-a")).toEqual({ error: "badAnswers" });
    expect(await planAndSave(d, { ...good, who: "boss" }, "place-a")).toEqual({ error: "badAnswers" });
    expect(await rows(d)).toBe(before);
  });

  it(`S2: at most ${LIMIT.perPlacePerHour} plans an hour from one place; other places are not held up`, async () => {
    const x = await fresh();
    const [{ version }] = (await x.execute(sql`select version from knowledge_publishes`)).rows as { version: string }[];
    const now = new Date("2027-01-10T10:00:00Z");
    for (let i = 0; i < LIMIT.perPlacePerHour; i++)
      await x.execute(sql`insert into kotiya_answers (id, knowledge_version, rules_version, algo_version, answers, result, ip_hash, created_at)
        values (${"limit" + String(i).padStart(7, "0")}, ${version}, 'r', 'a', '{}', '{}', 'place-busy', ${new Date(now.getTime() - 30 * 60e3)})`);
    expect(await planAndSave(x, good, "place-busy", now)).toEqual({ error: "tooMany" });
    const other = await planAndSave(x, good, "place-other", now);
    expect("id" in other).toBe(true);
    const later = await planAndSave(x, good, "place-busy", new Date(now.getTime() + 31 * 60e3)); // the hour has passed
    expect("id" in later).toBe(true);
  }, 60_000);

  it("S2: many plans at the same moment from one place cannot pass the hourly limit together", async () => {
    const x = await fresh();
    const [{ version }] = (await x.execute(sql`select version from knowledge_publishes`)).rows as { version: string }[];
    for (let i = 0; i < LIMIT.perPlacePerHour - 2; i++)
      await x.execute(sql`insert into kotiya_answers (id, knowledge_version, rules_version, algo_version, answers, result, ip_hash)
        values (${"burst" + String(i).padStart(7, "0")}, ${version}, 'r', 'a', '{}', '{}', 'place-burst')`);
    const all = await Promise.all(Array.from({ length: 5 }, () => planAndSave(x, good, "place-burst")));
    expect(all.filter((r) => "id" in r).length).toBe(2);
    expect(all.filter((r) => "error" in r && r.error === "tooMany").length).toBe(3);
  }, 120_000);

  it("S2: unsent, unbooked answers are deleted after 30 days; sent or booked ones are kept", async () => {
    const x = await fresh();
    const t0 = new Date("2027-01-01T08:00:00Z");
    const old = await planAndSave(x, good, "place-a", t0);
    const kept = await planAndSave(x, good, "place-a", t0);
    if ("error" in old || "error" in kept) throw new Error("not planned");
    await x.execute(sql`update kotiya_answers set created_at = ${t0} where id in (${old.id}, ${kept.id})`);
    expect(await keepPlan(x, kept.id)).toBe(true);
    expect(await keepPlan(x, "nosuchplan00")).toBe(false);
    await planAndSave(x, good, "place-a", new Date(t0.getTime() + 29 * 864e5)); // 29 days: both still there
    expect(await getSavedPlan(x, old.id)).not.toBeNull();
    // after 30 days an unsent answer is not shown or kept, even before a plan deletes it
    const day31 = new Date(t0.getTime() + 31 * 864e5);
    expect(await getSavedPlan(x, old.id, day31)).toBeNull();
    expect(await keepPlan(x, old.id, day31)).toBe(false);
    expect(await getSavedPlan(x, kept.id, day31)).not.toBeNull();
    await planAndSave(x, good, "place-a", new Date(t0.getTime() + 31 * 864e5)); // 31 days: the unsent one is gone
    expect(await getSavedPlan(x, old.id)).toBeNull();
    expect(await getSavedPlan(x, kept.id)).not.toBeNull();
  }, 120_000);
});
