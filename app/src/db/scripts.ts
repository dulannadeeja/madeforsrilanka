/**
 * CLI against DATABASE_URL (a real PostgreSQL):
 *   migrate  create or update the tables
 *   seed     load the mockup samples (replaces content, never bookings)
 *   setup    migrate, then seed only if there are no trips yet. Runs on every Vercel build; skips when DATABASE_URL is not set.
 *   facts    list the facts of each planned thing with no source yet (WP2-04)
 *   publish  publish Kotiya 2.0's knowledge from the tables (WP2-01): only when the data check passes. PUBLISHED_BY=<role or first name>
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "./schema";
import { seed } from "./seed/seed";
import { count } from "drizzle-orm";
import { publishKnowledge } from "../lib/kotiya/knowledge/publish";
import { factGaps } from "../lib/kotiya/knowledge/evidence";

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
  else if (cmd === "publish") {
    const by = process.env.PUBLISHED_BY?.trim();
    if (!by) throw new Error("Set PUBLISHED_BY first (who publishes: a role or a first name)");
    const r = await publishKnowledge(db, by);
    console.log(r.published ? `published knowledge ${r.version}${r.newSnapshot ? " (new copy)" : " (an earlier copy)"}` : `knowledge ${r.version} is already published`);
  } else if (cmd === "facts") {
    const gaps = await factGaps(db);
    for (const g of gaps) console.log(`${g.thing}: ${g.missing.join(", ")}`);
    console.log(`${gaps.length} planned things have facts with no source`);
  } else throw new Error("Use: migrate | seed | setup | publish | facts");
  await sql.end();
  console.log(cmd, "done");
}
main().catch((e) => { console.error(e); process.exit(1); });
