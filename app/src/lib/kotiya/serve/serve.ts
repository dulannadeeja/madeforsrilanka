// Kotiya 2.0 on the server (switchover S2; decisions.md 2026-12-29 and 2026-12-30). The browser sends the guest's
// answers; the server reads them strictly, plans from the published knowledge only (never the tables), saves the answer
// with its result and versions (no names, emails or phone numbers). Unsent, unbooked answers are never shown after 30
// days and are deleted at the next plan after that.
import { createHash, randomBytes } from "node:crypto";
import { and, count, eq, gt, gte, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import * as t from "@/db/schema";
import type { Who } from "@/lib/planner";
import type { Db } from "../knowledge/load";
import { loadPublishedKnowledge } from "../knowledge/publish";
import { planTrips, type PlanResult } from "../plan";
import { FEELINGS, MAX_NIGHTS, MIN_NIGHTS, type Answers } from "../profile/profile";

/** Builder's numbers (to confirm with Dulan): plans an hour from one place, and days an unsent answer is kept. */
export const LIMIT = { perPlacePerHour: 30, keepDays: 30 };
/** At most this long per plan on the server (13-switchover-plan.md S2); a plan cut short says so in its result. */
export const PLAN_MS = 5000;

const WHO: readonly Who[] = ["friends", "couple", "honeymoon", "family", "slow", "solo"];
const PACES = ["relaxed", "balanced", "active"] as const;
const NEEDS = ["noclimb", "easy"] as const;
const WORD = /^[a-z0-9-]{1,60}$/; // ids of tiles, chips, things and stops
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = new Set([
  "who",
  "ages",
  "tiles",
  "nights",
  "month",
  "start",
  "pace",
  "needs",
  "mustDo",
  "include",
  "exclude",
  "chips",
  "been",
  "earlyFlight",
]);
const MAX_SIZE = 4000; // characters of JSON; a real answer is under 1,000

const isInt = (x: unknown, lo: number, hi: number): x is number =>
  typeof x === "number" && Number.isInteger(x) && x >= lo && x <= hi;
const words = (x: unknown, max: number): x is string[] =>
  Array.isArray(x) &&
  x.length <= max &&
  x.every((w) => typeof w === "string" && WORD.test(w) && !(w in Object.prototype));
const oneOf = <T extends string>(list: readonly T[], x: unknown): x is T => list.includes(x as T);

/** The guest's answers as the browser sent them, or null when anything is not exactly as a page can send it. */
export function parseAnswers(raw: unknown): Answers | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  if (JSON.stringify(raw).length > MAX_SIZE) return null;
  const a = raw as Record<string, unknown>;
  if (Object.keys(a).some((k) => !KEYS.has(k))) return null;
  if (!oneOf(WHO, a.who)) return null;
  if (!Array.isArray(a.ages) || !a.ages.length || a.ages.length > 20 || !a.ages.every((x) => isInt(x, 0, 120)))
    return null;
  if (!words(a.tiles, 3) || !a.tiles.every((x) => oneOf(FEELINGS, x))) return null;
  if (a.nights !== null && !isInt(a.nights, MIN_NIGHTS, MAX_NIGHTS)) return null;
  if (a.month !== null && !isInt(a.month, 0, 11)) return null;
  if (a.start !== null && (typeof a.start !== "string" || !DATE.test(a.start))) return null;
  if (a.pace !== undefined && !oneOf(PACES, a.pace)) return null;
  if (
    a.needs !== undefined &&
    !(Array.isArray(a.needs) && a.needs.length <= 2 && a.needs.every((n) => oneOf(NEEDS, n)))
  )
    return null;
  for (const k of ["mustDo", "include", "exclude", "chips"] as const)
    if (a[k] !== undefined && !words(a[k], 20)) return null;
  for (const k of ["been", "earlyFlight"] as const) if (a[k] !== undefined && typeof a[k] !== "boolean") return null;
  return a as Answers;
}

/** Where a request came from, as a hash (never the address), from its x-forwarded-for header; null without one. */
export function placeOf(forwardedFor: string | null): string | null {
  const ip = (forwardedFor ?? "").split(",")[0].trim();
  return ip ? createHash("sha256").update(`mfsl-kotiya:${ip}`).digest("hex").slice(0, 32) : null;
}

export type Planned = { id: string; result: PlanResult };
export type NotPlanned = { error: "badAnswers" | "notReady" | "tooMany" };

const newId = () => {
  const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
  return [...randomBytes(12)].map((b) => abc[b % abc.length]).join("");
};

/**
 * Plan one answer and save it. `place` is a hash of where the request came from (never the address), or null. `now` is
 * for tests. Bad answers, answers the planner refuses, and nothing published: not planned, nothing saved.
 */
export async function planAndSave(
  db: Db,
  raw: unknown,
  place: string | null,
  now = new Date(),
): Promise<Planned | NotPlanned> {
  const a = parseAnswers(raw);
  if (!a) return { error: "badAnswers" };
  const k = await loadPublishedKnowledge(db);
  if (!k) return { error: "notReady" };
  // Hold a place in the hourly limit before planning: one place at a time counts and reserves, so many requests at
  // the same moment cannot all pass the count (review 2026-12-30). The row's result is filled once the plan is made.
  const id = newId();
  const reserved = await db.transaction(async (tx: Db) => {
    await tx
      .delete(t.kotiyaAnswers)
      .where(and(isNull(t.kotiyaAnswers.keptAt), lt(t.kotiyaAnswers.createdAt, oldest(now))));
    if (place) {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"kotiya-place:" + place}))`);
      const [n] = await tx
        .select({ n: count() })
        .from(t.kotiyaAnswers)
        .where(and(eq(t.kotiyaAnswers.ipHash, place), gt(t.kotiyaAnswers.createdAt, new Date(+now - 36e5))));
      if (n.n >= LIMIT.perPlacePerHour) return false;
    }
    await tx.insert(t.kotiyaAnswers).values({
      id,
      knowledgeVersion: k.version,
      rulesVersion: "",
      algoVersion: "",
      answers: a,
      ipHash: place,
      createdAt: now,
    });
    return true;
  });
  if (!reserved) return { error: "tooMany" };
  let result: PlanResult;
  try {
    result = planTrips(a, k, { timeoutMs: PLAN_MS });
  } catch (e) {
    await db.delete(t.kotiyaAnswers).where(eq(t.kotiyaAnswers.id, id)); // nothing is saved for an answer not planned
    if (e instanceof RangeError) return { error: "badAnswers" }; // the planner refuses bad input (research §21)
    throw e;
  }
  await db
    .update(t.kotiyaAnswers)
    .set({ result: JSON.stringify(result), rulesVersion: result.versions.rules, algoVersion: result.versions.algo })
    .where(eq(t.kotiyaAnswers.id, id));
  return { id, result };
}

/** Answers made before this are deleted unless they were sent or booked. */
const oldest = (now: Date) => new Date(+now - LIMIT.keepDays * 864e5);

/** Unsent, unbooked answers count as gone after 30 days, even before the next plan deletes them. */
const stillThere = (now: Date) =>
  and(
    isNotNull(t.kotiyaAnswers.result),
    or(isNotNull(t.kotiyaAnswers.keptAt), gte(t.kotiyaAnswers.createdAt, oldest(now))),
  );

/**
 * The result as the guest's browser gets it: without the search's own records (trace, diagnostics, evidence, tries)
 * and each trip's change log (`ops` empty; `revision` stays).
 */
export function forGuest(r: PlanResult): Omit<PlanResult, "trace" | "diagnostics" | "evidence" | "tries"> {
  // each trip's change log (WP2-05) stays on the server too
  const guest: Partial<PlanResult> = {
    ...r,
    options: r.options.map((o) => ({ ...o, itinerary: { ...o.itinerary, ops: [] } })),
  };
  delete guest.trace;
  delete guest.diagnostics;
  delete guest.evidence;
  delete guest.tries;
  return guest as Omit<PlanResult, "trace" | "diagnostics" | "evidence" | "tries">;
}

/** `text` is the result exactly as it was saved, for a byte-for-byte replay (WP2-03, `replay.ts`). */
export type SavedPlan = {
  id: string;
  answers: Answers;
  result: PlanResult;
  text: string;
  knowledgeVersion: string;
  kept: boolean;
};

/** A saved answer and its result, exactly as planned; null when there is no such answer (or it was deleted). */
export async function getSavedPlan(db: Db, id: string, now = new Date()): Promise<SavedPlan | null> {
  if (!/^[a-z0-9]{12}$/.test(id)) return null;
  const [row] = await db
    .select()
    .from(t.kotiyaAnswers)
    .where(and(eq(t.kotiyaAnswers.id, id), stillThere(now)));
  if (!row?.result) return null;
  return {
    id,
    answers: row.answers as Answers,
    result: JSON.parse(row.result) as PlanResult,
    text: row.result,
    knowledgeVersion: row.knowledgeVersion,
    kept: row.keptAt != null,
  };
}

/** The plan was sent or booked: keep it for good. False when there is no such answer. */
export async function keepPlan(db: Db, id: string, now = new Date()): Promise<boolean> {
  if (!/^[a-z0-9]{12}$/.test(id)) return false;
  const done = await db
    .update(t.kotiyaAnswers)
    .set({ keptAt: sql`coalesce(${t.kotiyaAnswers.keptAt}, now())` })
    .where(and(eq(t.kotiyaAnswers.id, id), stillThere(now)))
    .returning({ id: t.kotiyaAnswers.id });
  return done.length > 0;
}
