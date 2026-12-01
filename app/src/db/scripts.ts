/** CLI: `npm run db:migrate` and `npm run db:seed` against DATABASE_URL (a real PostgreSQL). */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "./schema";
import { seed } from "./seed/seed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first");
  const sql = postgres(url, { max: 1 });
  const db = drizzle(sql, { schema });
  const cmd = process.argv[2];
  if (cmd === "migrate") await migrate(db, { migrationsFolder: "src/db/migrations" });
  else if (cmd === "seed") await seed(db);
  else throw new Error("Use: migrate | seed");
  await sql.end();
  console.log(cmd, "done");
}
main().catch((e) => { console.error(e); process.exit(1); });
