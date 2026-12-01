/**
 * CLI against DATABASE_URL (a real PostgreSQL):
 *   migrate  create or update the tables
 *   seed     load the mockup samples (replaces content, never bookings)
 *   setup    migrate, then seed only if there are no trips yet. Runs on every Vercel build; skips when DATABASE_URL is not set.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "./schema";
import { seed } from "./seed/seed";
import { count } from "drizzle-orm";

async function main() {
  const cmd = process.argv[2];
  // Migrations use the direct connection (Neon sets DATABASE_URL_UNPOOLED); the site uses the pooled DATABASE_URL.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url && cmd === "setup") { console.log("setup skipped: DATABASE_URL is not set"); return; }
  if (!url) throw new Error("Set DATABASE_URL first");
  const sql = postgres(url, { max: 1 });
  const db = drizzle(sql, { schema });
  if (cmd === "setup") {
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    const [{ n }] = await db.select({ n: count() }).from(schema.trips);
    if (n === 0) { await seed(db); console.log("setup: tables ready, samples loaded"); }
    else console.log("setup: tables ready, content kept (" + n + " trips)");
  } else if (cmd === "migrate") await migrate(db, { migrationsFolder: "src/db/migrations" });
  else if (cmd === "seed") await seed(db);
  else throw new Error("Use: migrate | seed | setup");
  await sql.end();
  console.log(cmd, "done");
}
main().catch((e) => { console.error(e); process.exit(1); });
