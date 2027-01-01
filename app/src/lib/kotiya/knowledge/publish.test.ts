// WP2-01 (Q02.9, R07.17; Dulan 2026-12-29 "Only on Publish"): Kotiya 2.0 plans from a published, unchangeable copy of
// the knowledge. A new copy is made only by a publish, and only when the data check passes.
import { it, expect, beforeAll, describe } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { sql } from "drizzle-orm";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, type Db } from "./load";
import { createHash } from "node:crypto";
import {
  publishKnowledge,
  loadPublishedKnowledge,
  loadKnowledgeVersion,
  clearKnowledgeCache,
  KnowledgeNotPublishable,
  PublishedMeanwhile,
  KNOWLEDGE_FORMAT,
} from "./publish";
import { planTrips } from "../plan";
import type { Answers } from "../profile/profile";

let d: Db;
const fresh = async () => {
  const x = drizzle(new PGlite(), { schema: t });
  await migrate(x, { migrationsFolder: "src/db/migrations" });
  await seed(x);
  return x as unknown as Db;
};
beforeAll(async () => {
  d = await fresh();
}, 60_000);

const fails = (q: ReturnType<typeof sql>) =>
  d.execute(q).then(
    () => "",
    (e: { cause?: { message?: string }; message?: string }) => String(e?.cause?.message ?? e?.message),
  );

describe("WP2-01 published knowledge", () => {
  it("WP2-01: nothing is published until a publish; then the published copy equals the tables, version included", async () => {
    const empty = await fresh();
    expect(await loadPublishedKnowledge(empty)).toBeNull();
    const r = await publishKnowledge(d, "test");
    const tables = await loadKnowledge(d);
    expect(r).toEqual({ version: tables.version, newSnapshot: true, published: true });
    clearKnowledgeCache(); // read and check the stored row, not a copy kept in memory
    const k = await loadPublishedKnowledge(d);
    expect(JSON.stringify(k)).toBe(JSON.stringify(tables)); // same keys in the same order, not only the same values
  });

  it("WP2-01: publishing the same data again adds no copy and no publish", async () => {
    await publishKnowledge(d, "test");
    const again = await publishKnowledge(d, "test");
    expect(again).toMatchObject({ newSnapshot: false, published: false });
    const [{ n }] = (await d.execute(sql`select count(*)::int as n from knowledge_snapshots`)).rows;
    expect(n).toBe(1);
  });

  it("WP2-01: a change to the tables reaches Kotiya only after a publish", async () => {
    const before = await publishKnowledge(d, "test");
    await d.execute(sql`update places set name = 'Ella (sample rename)' where id = 'ella'`);
    const seen = await loadPublishedKnowledge(d);
    expect(seen!.version).toBe(before.version);
    expect(seen!.stops.ella.name).not.toBe("Ella (sample rename)");
    const after = await publishKnowledge(d, "test");
    expect(after).toMatchObject({ newSnapshot: true, published: true });
    expect((await loadPublishedKnowledge(d))!.stops.ella.name).toBe("Ella (sample rename)");
    // going back to the old data is a new publish of the old copy, not a new copy
    await d.execute(sql`update places set name = ${seen!.stops.ella.name} where id = 'ella'`);
    expect(await publishKnowledge(d, "test")).toEqual({ version: before.version, newSnapshot: false, published: true });
    expect((await loadPublishedKnowledge(d))!.version).toBe(before.version);
    clearKnowledgeCache();
    expect((await loadKnowledgeVersion(d, after.version))!.stops.ella.name).toBe("Ella (sample rename)");
    expect(await loadKnowledgeVersion(d, "000000000000")).toBeNull();
  });

  it("WP2-01: data that fails the data check is not published, and the published copy stays", async () => {
    const x = await fresh();
    const before = (await publishKnowledge(x, "test")).version;
    await x.execute(sql`delete from thing_tags where thing_id = 'tooth' and strength = 2`); // tooth loses its main feeling
    const e = await publishKnowledge(x, "test").then(() => null, (err: unknown) => err);
    expect(e).toBeInstanceOf(KnowledgeNotPublishable);
    expect((e as KnowledgeNotPublishable).errors).toContain("onePrimaryFeeling: tooth has 0 primary feelings");
    expect((await loadPublishedKnowledge(x))!.version).toBe(before);
    const [{ n }] = (await x.execute(sql`select count(*)::int as n from knowledge_snapshots`)).rows;
    expect(n).toBe(1);
  });

  it("WP2-01: a published copy can never be changed or deleted, and a publish row cannot be rewritten", async () => {
    expect(await fails(sql`update knowledge_snapshots set data = '{}'`)).toMatch(/cannot be changed/);
    expect(await fails(sql`delete from knowledge_snapshots`)).toMatch(/cannot be changed/);
    expect(await fails(sql`update knowledge_publishes set version = 'aaaaaaaaaaaa'`)).toMatch(/cannot be changed/);
    expect(await fails(sql`truncate knowledge_publishes`)).toMatch(/cannot be changed/);
    expect(await fails(sql`truncate knowledge_snapshots cascade`)).toMatch(/cannot be changed/);
    expect(await fails(sql`delete from knowledge_publishes`)).toMatch(/cannot be changed/);
    expect(await fails(sql`insert into knowledge_snapshots (version, data, format) values ('nothex', '{}', ${KNOWLEDGE_FORMAT})`)).toMatch(
      /knowledge_snapshots_version_check/,
    );
  });

  it("WP2-01: a copy whose data does not give its version is refused on load", async () => {
    const x = await fresh();
    const ok = (await publishKnowledge(x, "test")).version;
    await x.execute(sql`insert into knowledge_snapshots (version, data, format) values ('abcdefabcdef', '{"stops":{}}', ${KNOWLEDGE_FORMAT})`);
    await x.execute(sql`insert into knowledge_publishes (version, by) values ('abcdefabcdef', 'test')`);
    await expect(loadPublishedKnowledge(x)).rejects.toThrow(/does not match its version abcdefabcdef/);
    // the right data under another format is refused too: the code reads only its own format
    const [row] = (await x.execute(sql`select data from knowledge_snapshots where version = ${ok}`)).rows as { data: string }[];
    await x.execute(sql`insert into knowledge_snapshots (version, data, format) values ('0123456789ab', ${row.data}, ${KNOWLEDGE_FORMAT + 1})`);
    clearKnowledgeCache();
    await expect(loadKnowledgeVersion(x, "0123456789ab")).rejects.toThrow(new RegExp(`has format ${KNOWLEDGE_FORMAT + 1}; this code reads ${KNOWLEDGE_FORMAT}`));
  });

  it("WP2-01: of two publishes at the same moment one stops, and the last publish is the data that was read", async () => {
    const x = await fresh();
    await publishKnowledge(x, "test");
    await x.execute(sql`update places set name = 'Ella (sample, two at once)' where id = 'ella'`);
    const both = await Promise.allSettled([publishKnowledge(x, "one"), publishKnowledge(x, "two")]);
    const done = both.filter((b) => b.status === "fulfilled");
    const stopped = both.filter((b) => b.status === "rejected") as PromiseRejectedResult[];
    expect(done.length).toBe(1);
    expect(stopped.map((b) => b.reason)).toEqual([expect.any(PublishedMeanwhile)]);
    const [{ n }] = (await x.execute(sql`select count(*)::int as n from knowledge_publishes`)).rows;
    expect(n).toBe(2);
  });

  it("WP2-01: the knowledge has the shape of KNOWLEDGE_FORMAT 2 (a new field needs a new format number)", async () => {
    const k = await loadKnowledge(d);
    const ids = new Set(["stops", "things", "clusters", "skeletons", "tags", "things.*.tags", "things.*.monthScores", "stops.*.months"]);
    const paths = new Set<string>();
    const walk = (x: unknown, at: string) => {
      if (Array.isArray(x)) return x.forEach((v) => walk(v, at + "[]"));
      if (x === null || typeof x !== "object") return void paths.add(at);
      for (const [key, v] of Object.entries(x)) {
        const name = ids.has(at) || /^\d+$/.test(key) ? "*" : key;
        walk(v, at ? `${at}.${name}` : name);
      }
    };
    walk(k, "");
    // a failure here means the knowledge gained, lost or renamed a field: raise KNOWLEDGE_FORMAT, then pin the new shape
    const shape = createHash("sha256").update([...paths].sort().join("\n")).digest("hex").slice(0, 12);
    expect({ format: KNOWLEDGE_FORMAT, shape }).toEqual({ format: 2, shape: "5d16bb653ad4" });
  });

  it("WP2-01: the planner gives the same answer from the published copy as from the tables", async () => {
    const x = await fresh();
    await publishKnowledge(x, "test");
    const fromTables = await loadKnowledge(x);
    const published = (await loadPublishedKnowledge(x))!;
    const answers: Answers[] = [
      { who: "couple", ages: [35, 33], tiles: ["hist", "wild"], nights: 10, month: 1, start: null },
      { who: "family", ages: [40, 38, 8], tiles: ["beach"], nights: 7, month: 7, start: null },
      { who: "solo", ages: [30], tiles: ["tea", "adv"], nights: 14, month: 3, start: null, mustDo: ["yala"] },
    ];
    for (const a of answers) {
      const strip = (r: unknown) => JSON.stringify(r, (key, v) => (key === "ms" ? undefined : v));
      expect(strip(planTrips(a, published)), JSON.stringify(a)).toBe(strip(planTrips(a, fromTables)));
    }
  }, 120_000);
});
