import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/** Server-only database client. DATABASE_URL comes from the hosting settings, never from the code. */
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
export const db = drizzle(postgres(url, { max: 5, prepare: false }), { schema });
