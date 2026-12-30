// The knowledge snapshot on real PostgreSQL with the production driver (postgres-js), not PGlite (Phase B item 8,
// audit I). Opt-in: KOTIYA_PG_URL=postgres://user@127.0.0.1:port/postgres npx vitest run <this file>. It refuses any
// host but this computer (never Neon), makes its own new database, and drops it at the end.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, type Db } from "./load";

const URL_ = process.env.KOTIYA_PG_URL;

/** Only a database on this computer: the live database is never touched (HANDOVER, Phase B item 8). */
function localOnly(url: string): URL {
  const u = new URL(url);
  if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(u.hostname))
    throw new Error(`KOTIYA_PG_URL must point at this computer, not ${u.hostname}`);
  // postgres-js reads options from the query (e.g. ?host=…, which would override the host checked above): none allowed
  if (u.search || u.hash) throw new Error("KOTIYA_PG_URL must have no ?… or #… part");
  return u;
}

/** A connection to `db` on the checked local host; host and port are passed as options, so the URL cannot move them. */
function local(u: URL, db: string, max: number): postgres.Sql {
  const v = new URL(u.href);
  v.pathname = `/${db}`;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  return postgres(v.href, { host, port: Number(u.port || 5432), max, onnotice: () => {} });
}

describe.skipIf(!URL_)("knowledge snapshot on PostgreSQL (postgres-js)", () => {
  const name = `kotiya_snapshot_${process.pid}`;
  let admin: postgres.Sql;
  let sql: postgres.Sql;
  let other: postgres.Sql;
  let db: Db;

  beforeAll(async () => {
    const base = localOnly(URL_!);
    admin = local(base, base.pathname.slice(1) || "postgres", 1);
    await admin.unsafe(`create database ${name}`);
    sql = local(base, name, 2);
    other = local(base, name, 1);
    const d = drizzle(sql, { schema: t });
    await migrate(d, { migrationsFolder: "src/db/migrations" });
    await seed(d);
    db = d as unknown as Db;
  }, 120_000);

  afterAll(async () => {
    await sql?.end();
    await other?.end();
    if (admin) {
      await admin.unsafe(`drop database if exists ${name}`);
      await admin.end();
    }
  }, 60_000);

  /**
   * The database as loadKnowledge sees it, with one step inside its transaction before the reads: a first read (the
   * snapshot starts with the first statement), then another connection commits a new name for Ella. `opts` replaces
   * loadKnowledge's own options when given (the control).
   */
  const withCommitInside = (newName: string, opts?: object): Db => ({
    transaction: (cb: (tx: Db) => Promise<unknown>, own: object) =>
      db.transaction(
        async (tx: Db) => {
          await tx.select().from(t.places).limit(1);
          await other`update places set name = ${newName} where id = 'ella'`;
          return cb(tx);
        },
        opts ?? own,
      ),
  });

  const ellaName = async () => (await db.select().from(t.places).where(eq(t.places.id, "ella")))[0].name as string;

  it("loads the same knowledge twice (24 stops, a stable version)", async () => {
    const a = await loadKnowledge(db);
    expect(Object.keys(a.stops)).toHaveLength(24);
    expect((await loadKnowledge(db)).version).toBe(a.version);
  });

  it("one snapshot: a publish committed between the reads is not seen", async () => {
    const was = await ellaName();
    try {
      const k = await loadKnowledge(withCommitInside(`${was} (published later)`));
      expect(k.stops.ella.name).toBe(was);
      // the commit itself happened
      expect(await ellaName()).toBe(`${was} (published later)`);
    } finally {
      await other`update places set name = ${was} where id = 'ella'`;
    }
  });

  it("control: without REPEATABLE READ the same commit is seen (so the test above can fail)", async () => {
    const was = await ellaName();
    try {
      const k = await loadKnowledge(withCommitInside(`${was} (control)`, { accessMode: "read only" }));
      expect(k.stops.ella.name).toBe(`${was} (control)`);
    } finally {
      await other`update places set name = ${was} where id = 'ella'`;
    }
  });

  it("read only: a write inside loadKnowledge's transaction is refused", async () => {
    const tryWrite: Db = {
      transaction: (_cb: unknown, own: object) =>
        db.transaction(async (tx: Db) => {
          await tx.update(t.places).set({ name: "x" }).where(eq(t.places.id, "ella"));
        }, own),
    };
    const e = await loadKnowledge(tryWrite).then(
      () => null,
      (x: { cause?: { code?: string } }) => x,
    );
    // PostgreSQL's code for "cannot execute UPDATE in a read-only transaction" (Drizzle wraps the error)
    expect(e?.cause?.code).toBe("25006");
  });
});
