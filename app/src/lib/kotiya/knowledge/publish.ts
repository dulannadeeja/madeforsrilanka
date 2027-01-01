// Published knowledge (WP2-01, Q02.9, R07.17; Dulan 2026-12-29, "Only on Publish"). Kotiya 2.0 plans from a published,
// unchangeable copy of the knowledge, never from the tables directly: a half-finished change in the tables reaches
// guests only when someone publishes it, and only when the data check passes. A publish of data that was published
// before adds no copy, only a publish row, so going back to older data is one publish.
import { desc, eq, sql } from "drizzle-orm";
import * as t from "@/db/schema";
import { dataVersion } from "../version";
import { checkKnowledge } from "./check";
import { loadKnowledge, type Db } from "./load";
import type { Knowledge } from "./types";

/**
 * The shape of the knowledge (its fields). Raise it whenever `Knowledge` (types.ts) gains, loses or changes a field:
 * a copy of another format is refused on load, so the planner never reads a copy that lacks a field it needs.
 * `publish.test.ts` pins the shape and fails when it changes without this number.
 */
// 2: route types may carry forTile and forRegion (N10, 2027-01-01)
export const KNOWLEDGE_FORMAT = 2;

/** Another publish happened while this one read the tables: nothing was published; run it again. */
export class PublishedMeanwhile extends Error {
  constructor() {
    super("Another publish happened while this one read the tables: nothing was published. Run it again.");
  }
}

/** The data check refused the knowledge: nothing was published. */
export class KnowledgeNotPublishable extends Error {
  constructor(readonly errors: string[]) {
    super(`The knowledge was not published: ${errors.length} data check errors, the first: ${errors[0]}`);
  }
}

export type Published = { version: string; newSnapshot: boolean; published: boolean };

/**
 * Publish the knowledge in the tables: read it (one snapshot), check it, store a copy when its version is new, and add
 * a publish row when it is not already the published version. `by` says who published (a role or a first name).
 */
export async function publishKnowledge(db: Db, by: string): Promise<Published> {
  const seen = await lastPublish(db);
  const k = await loadKnowledge(db);
  const errors = checkKnowledge(k);
  if (errors.length) throw new KnowledgeNotPublishable(errors);
  return db.transaction(async (tx: Db) => {
    // one publish at a time; a publish that another one overtook while reading the tables stops, so older data never
    // becomes the last publish and no publish is written twice
    await tx.execute(sql`select pg_advisory_xact_lock(${PUBLISH_LOCK})`);
    const last = await lastPublish(tx);
    if (last?.id !== seen?.id) throw new PublishedMeanwhile();
    const made = await tx
      .insert(t.knowledgeSnapshots)
      .values({ version: k.version, data: JSON.stringify(k), format: KNOWLEDGE_FORMAT })
      .onConflictDoNothing()
      .returning({ version: t.knowledgeSnapshots.version });
    if (!made.length) {
      const [old] = await tx
        .select({ format: t.knowledgeSnapshots.format })
        .from(t.knowledgeSnapshots)
        .where(eq(t.knowledgeSnapshots.version, k.version));
      if (old.format !== KNOWLEDGE_FORMAT)
        throw new Error(`Knowledge ${k.version} was published in format ${old.format}, not ${KNOWLEDGE_FORMAT}`);
    }
    const published = last?.version !== k.version;
    if (published) await tx.insert(t.knowledgePublishes).values({ version: k.version, by });
    return { version: k.version, newSnapshot: made.length > 0, published };
  });
}

// any fixed number, the same for every publish
const PUBLISH_LOCK = 72_010_701;

async function lastPublish(db: Db): Promise<{ id: number; version: string } | undefined> {
  const [last] = await db
    .select({ id: t.knowledgePublishes.id, version: t.knowledgePublishes.version })
    .from(t.knowledgePublishes)
    .orderBy(desc(t.knowledgePublishes.id))
    .limit(1);
  return last;
}

// One parsed copy per version for the life of the server: a version never changes, so it is read once.
const cache = new Map<string, Knowledge>();

/** Tests only: forget the parsed copies, so the next load reads and checks the database row again. */
export const clearKnowledgeCache = () => cache.clear();

function deepFreeze<T>(x: T): T {
  if (x && typeof x === "object" && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x)) deepFreeze(v);
  }
  return x;
}

/** The knowledge of one published version, or null when there is no such copy. */
export async function loadKnowledgeVersion(db: Db, version: string): Promise<Knowledge | null> {
  const hit = cache.get(version);
  if (hit) return hit;
  const [row] = await db
    .select({ data: t.knowledgeSnapshots.data, format: t.knowledgeSnapshots.format })
    .from(t.knowledgeSnapshots)
    .where(eq(t.knowledgeSnapshots.version, version));
  if (!row) return null;
  if (row.format !== KNOWLEDGE_FORMAT)
    throw new Error(
      `The published knowledge ${version} has format ${row.format}; this code reads ${KNOWLEDGE_FORMAT}: publish again`,
    );
  const k = JSON.parse(row.data) as Knowledge;
  const { version: said, ...data } = k;
  // the copy must still give its version: a damaged or hand-made row is refused, never planned from
  if (said !== version || dataVersion(data) !== version)
    throw new Error(`The published knowledge does not match its version ${version}`);
  cache.set(version, deepFreeze(k));
  return k;
}

/** The knowledge Kotiya 2.0 plans from: the last published version, or null when nothing was published yet. */
export async function loadPublishedKnowledge(db: Db): Promise<Knowledge | null> {
  const last = await lastPublish(db);
  return last ? loadKnowledgeVersion(db, last.version) : null;
}
