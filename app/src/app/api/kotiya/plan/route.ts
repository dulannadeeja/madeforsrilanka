import { getDb } from "@/lib/data/db";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { forGuest, planAndSave, placeOf } from "@/lib/kotiya/serve/serve";

const STATUS = { badAnswers: 400, tooMany: 429, notReady: 503 } as const;

/**
 * POST /api/kotiya/plan with the guest's answers as JSON: Kotiya 2.0 plans them from the published knowledge and saves
 * the answer (switchover S2). Answers `{ id, result }`, or `{ error }` with 400 (bad answers), 429 (too many plans from
 * one place this hour), 413 (too big), 415 (not JSON) or 503 (nothing published yet).
 */
export async function POST(req: Request) {
  // only our own pages send JSON: another site cannot make a visitor's browser plan with a plain form or text post
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json"))
    return Response.json({ error: "badAnswers" }, { status: 415 });
  const text = await req.text();
  if (text.length > 8000) return Response.json({ error: "badAnswers" }, { status: 413 });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return Response.json({ error: "badAnswers" }, { status: 400 });
  }
  const r = await planAndSave((await getDb()) as unknown as Db, raw, placeOf(req.headers.get("x-forwarded-for")));
  if ("error" in r) return Response.json(r, { status: STATUS[r.error] });
  return Response.json({ id: r.id, result: forGuest(r.result) }, { headers: { "cache-control": "no-store" } });
}
