import "server-only";
import * as schema from "@/db/schema";

/**
 * The database for pages. With DATABASE_URL (Vercel + Neon): PostgreSQL.
 * Without it (local work, CI builds, tests): an in-memory PostgreSQL (PGlite), created and loaded with the samples once.
 */
type AnyDb = ReturnType<typeof import("drizzle-orm/postgres-js").drizzle<typeof schema>>;
// One database per server process. Kept on globalThis because Next.js can load this file more than once
// (pages and API routes); with the in-memory test database that would mean two different databases.
const g = globalThis as unknown as { mfslDb?: Promise<AnyDb> };

export function getDb(): Promise<AnyDb> {
  if (g.mfslDb) return g.mfslDb;
  g.mfslDb = (async () => withStops(await open()))();
  return g.mfslDb;
}

/** The stops, day words and day swaps are loaded with the database, so every page that reads data plans with them (lib/trips/stops.ts). */
/** Read the stops again (after a change in the database; refreshSite calls it). */
export async function reloadStops() {
  return withStops(await getDb());
}

async function withStops(db: AnyDb): Promise<AnyDb> {
  const [{ readStops }, { setStops }] = await Promise.all([import("./stops"), import("@/lib/trips/stops")]);
  setStops(await readStops(db));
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
  return db as unknown as AnyDb;
}
