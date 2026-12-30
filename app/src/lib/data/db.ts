import "server-only";
import * as schema from "@/db/schema";

/**
 * The database for pages. With DATABASE_URL (Vercel + Neon): PostgreSQL.
 * Without it (local work, CI builds, tests): an in-memory PostgreSQL (PGlite), created and loaded with the samples once.
 */
type AnyDb = ReturnType<typeof import("drizzle-orm/postgres-js").drizzle<typeof schema>>;
// One database per server process. Kept on globalThis because Next.js can load this file more than once
// (pages and API routes); with the in-memory test database that would mean two different databases.
const g = globalThis as unknown as { mfslDb?: Promise<AnyDb>; mfslStopsAt?: number; mfslStopsRead?: Promise<void> };

/** How long a server keeps the stops before reading them again: a change in the database reaches every server within a minute. */
const STOPS_FOR_MS = 60_000;

export async function getDb(): Promise<AnyDb> {
  // A failed start (a slow cold database, a timeout) is not kept: the next call tries again (code review, 2026-12-15).
  g.mfslDb ??= (async () => withStops(await open()))().catch((e) => { g.mfslDb = undefined; throw e; });
  const db = await g.mfslDb;
  // A failed re-read keeps the last stops, says so in the log, and tries again after a minute (not on every page).
  if (Date.now() - (g.mfslStopsAt ?? 0) > STOPS_FOR_MS) await withStops(db).catch((e) => { console.error("Kotiya stops: re-read failed, keeping the last ones:", e instanceof Error ? e.message : e); g.mfslStopsAt = Date.now(); return db; });
  return db;
}

/** Read the stops again now (refreshSite calls it). */
export async function reloadStops() {
  g.mfslStopsAt = 0;
  return getDb();
}

/** The stops, day words and day swaps are loaded with the database, so every page that reads data plans with them (lib/trips/stops.ts). */
async function withStops(db: AnyDb): Promise<AnyDb> {
  g.mfslStopsRead ??= (async () => {
    const [{ readStops }, { setStops }] = await Promise.all([import("./stops"), import("@/lib/trips/stops")]);
    setStops(await readStops(db));
    g.mfslStopsAt = Date.now();
  })().finally(() => { g.mfslStopsRead = undefined; });
  await g.mfslStopsRead;
  return db;
}

async function open(): Promise<AnyDb> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const postgres = (await import("postgres")).default;
    return drizzle(postgres(url, { max: 5, prepare: false }), { schema });
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { seed } = await import("@/db/seed/seed");
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: `${process.cwd()}/src/db/migrations` });
  await seed(db);
  // the samples are the published knowledge here, so Kotiya 2.0 plans on local and test sites (the live site publishes
  // with npm run kotiya:publish)
  const { publishKnowledge } = await import("@/lib/kotiya/knowledge/publish");
  await publishKnowledge(db as never, "samples");
  return db as unknown as AnyDb;
}
