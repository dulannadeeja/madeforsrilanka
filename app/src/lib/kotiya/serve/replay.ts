// Replay (WP2-03, 12-wp2-plan.md ticket 2). A saved answer is planned again from the knowledge it was planned with (its
// published copy, never the tables) and compared with the saved result, byte for byte. The planner has no clock value
// in its result and no random, so the same engine, rules and knowledge must give the same text. A replay never claims
// "the same" when it cannot: another engine or rules version, or a first plan that the time limit stopped, says so.
import type { Db } from "../knowledge/load";
import { loadKnowledgeVersion } from "../knowledge/publish";
import type { Knowledge } from "../knowledge/types";
import { planTrips, type PlanResult } from "../plan";
import { ALGO_VERSION, RULES_VERSION } from "../version";
import { getSavedPlan, type SavedPlan } from "./serve";

/**
 * - `same`: planned again, the same text as saved.
 * - `differs`: the same engine, rules and knowledge gave another result: a fault to look into.
 * - `engineChanged`: saved by another engine or rules version; `result` is today's engine on the saved knowledge, or
 *   null when today's engine refuses the saved answer.
 * - `timedOut`: the saved plan was stopped by the server's time limit, so its search was cut at a moment of the
 *   clock; `result` is the full search.
 * - `noKnowledge`: the published copy it was planned with is not there.
 * - `notFound`: no such saved answer (or it was deleted after 30 days).
 */
export type Replayed =
  | { status: "same" | "differs" | "timedOut"; result: PlanResult }
  | { status: "engineChanged"; result: PlanResult | null }
  | { status: "noKnowledge" | "notFound" };

/** Plan a saved answer again with the knowledge given (the copy it was planned with) and compare. */
export function replayWith(saved: Pick<SavedPlan, "answers" | "result" | "text">, k: Knowledge): Replayed {
  const was = saved.result;
  if (was.versions.algo !== ALGO_VERSION || was.versions.rules !== RULES_VERSION) {
    try {
      return { status: "engineChanged", result: planTrips(saved.answers, k) };
    } catch (e) {
      if (e instanceof RangeError) return { status: "engineChanged", result: null }; // today's engine refuses it
      throw e;
    }
  }
  const result = planTrips(saved.answers, k);
  if (was.truncation.includes("timeout")) return { status: "timedOut", result };
  return { status: JSON.stringify(result) === saved.text ? "same" : "differs", result };
}

/** Replay the saved answer `id` from the published knowledge it was planned with. */
export async function replay(db: Db, id: string, now = new Date()): Promise<Replayed> {
  const saved = await getSavedPlan(db, id, now);
  if (!saved) return { status: "notFound" };
  const k = await loadKnowledgeVersion(db, saved.knowledgeVersion);
  if (!k) return { status: "noKnowledge" };
  return replayWith(saved, k);
}
