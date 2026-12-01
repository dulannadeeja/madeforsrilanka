import "server-only";
import * as schema from "@/db/schema";

/**
 * The database for pages. With DATABASE_URL (Vercel + Neon): PostgreSQL.
 * Without it (local work, CI builds, tests): an in-memory PostgreSQL (PGlite), created and loaded with the samples once.
 */
type AnyDb = ReturnType<typeof import("drizzle-orm/postgres-js").drizzle<typeof schema>>;
let dbPromise: Promise<AnyDb> | null = null;

export function getDb(): Promise<AnyDb> {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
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
  })();
  return dbPromise;
}
