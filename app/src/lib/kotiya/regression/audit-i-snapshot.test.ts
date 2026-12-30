// Regression audit I (independent mid-implementation audit, 2026-12-28): loadKnowledge ran its 11 reads one by one, each its own
// moment. A publish that changes two tables in one transaction and commits between two of the reads gave a knowledge with half of
// it: the old Ella January score and the new Yala minutes, under a new version that looks valid.
// Fix (WP1 hotfix): the 11 reads run in one read-only REPEATABLE READ transaction, so they all see one snapshot. The published,
// immutable knowledge version (loaded by version) is WP2-01.
// The test: the publish is started, from outside, just before the experiences read is sent; it must then be seen by all reads or
// by none.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";

type Q = (sql: string, ...rest: unknown[]) => Promise<unknown>;
type Pg = { query: Q; exec: (sql: string) => Promise<unknown>; transaction: (cb: (tx: { query: Q }) => Promise<unknown>) => Promise<unknown> };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any, pg: Pg, old: { score: number; minutes: number | null };
const PUBLISH = (score: number, minutes: number | null) =>
  `begin; update location_months set score = ${score} where place_id = 'ella' and month = 0; update experiences set minutes = ${minutes ?? "null"} where id = 'yala'; commit;`;
beforeAll(async () => {
  db = await getDb();
  pg = db.$client as Pg;
  const s = (await pg.query("select score from location_months where place_id = 'ella' and month = 0")) as { rows: { score: number }[] };
  const m = (await pg.query("select minutes from experiences where id = 'yala'")) as { rows: { minutes: number | null }[] };
  old = { score: s.rows[0].score, minutes: m.rows[0].minutes };
}, 120_000);
afterAll(async () => { if (pg && old) await pg.exec(PUBLISH(old.score, old.minutes)); });

/** Starts the publish (not awaited) the first time a read of experiences is sent, on the database or inside a transaction. */
function hook(publish: string): { done: () => Promise<unknown>; undo: () => void } {
  let fired: Promise<unknown> | null = null;
  const wrap = (q: Q): Q => (sql, ...rest) => {
    if (!fired && /from "experiences"/.test(sql)) fired = pg.exec(publish);
    return q(sql, ...rest);
  };
  const query = pg.query, transaction = pg.transaction;
  pg.query = wrap(query.bind(pg));
  pg.transaction = (cb) => transaction.call(pg, (tx) => { const q = tx.query.bind(tx); tx.query = wrap(q); return cb(tx); });
  return { done: () => fired ?? Promise.resolve(), undo: () => { pg.query = query; pg.transaction = transaction; } };
}

describe("audit I: the knowledge is read from one snapshot", () => {
  it("a two-table publish during the reads is seen by all of them or by none: never a mixed version", async () => {
    const before = await loadKnowledge(db);
    expect(before.stops.ella.months[0].score).toBe(old.score);
    const h = hook(PUBLISH(old.score === 11 ? 12 : 11, 77));
    let during;
    try { during = await loadKnowledge(db); } finally { h.undo(); }
    await h.done();
    const after = await loadKnowledge(db);
    expect(after.things.yala.minutes).toBe(77);
    const both = [during.stops.ella.months[0].score === after.stops.ella.months[0].score, during.things.yala.minutes === after.things.yala.minutes];
    // all old (the publish waited for the snapshot) or all new: the version is one of the two real ones
    expect(both[0], `score ${during.stops.ella.months[0].score}, minutes ${during.things.yala.minutes}`).toBe(both[1]);
    expect([before.version, after.version]).toContain(during.version);
  }, 120_000);

  it("the transaction ends when a read fails: the next load works", async () => {
    const query = pg.transaction;
    pg.transaction = (cb) => query.call(pg, (tx) => { const q = tx.query.bind(tx); tx.query = (sql, ...rest) => (/from "tags"/.test(sql) ? Promise.reject(new Error("read failed")) : q(sql, ...rest)); return cb(tx); });
    try { await expect(loadKnowledge(db)).rejects.toSatisfy((e: unknown) => /read failed/.test(String((e as { cause?: unknown }).cause ?? e))); } finally { pg.transaction = query; }
    const k = await loadKnowledge(db);
    expect(Object.keys(k.things).length).toBeGreaterThan(0);
  }, 120_000);
});
