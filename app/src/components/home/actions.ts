"use server";
// Home "Plan your kind of trip" on Kotiya 2.0 (switchover S6). The browser's picks are not trusted (readPick).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/data/db";
import { homeAnswers, homeCards, optionSig, readPick, type HomeCard, type HomePick } from "@/lib/data/home-cards";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { planAndSave, placeOf } from "@/lib/kotiya/serve/serve";
import { HOME_PILLS as SEASONS } from "@/lib/calendar";

/** New (not yet kept) home plans one place may ask for in an hour; the same picks again cost nothing. */
const HOME_PER_HOUR = 120;
const seen = new Map<string, number[]>();
function mayPlan(place: string | null): boolean {
  if (!place) return true;
  const now = Date.now(),
    hour = 3600_000,
    ts = (seen.get(place) ?? []).filter((x) => now - x < hour);
  if (ts.length >= HOME_PER_HOUR) return false;
  ts.push(now);
  seen.set(place, ts);
  if (seen.size > 20_000) seen.delete(seen.keys().next().value!);
  return true;
}
const placeNow = async () => placeOf((await headers()).get("x-forwarded-for"));

/** The cards for the home picks, or null (nothing published, too many, bad picks). */
export async function homePicks(raw: unknown): Promise<HomeCard[] | null> {
  const p = readPick(raw);
  if (!p) return null;
  const place = await placeNow();
  return homeCards(p, () => mayPlan(place));
}

/** The planner with the home picks kept (group, feelings and the season's first month, as "Plan my trip with Kotiya"). */
function toPlanner(p: HomePick | null): never {
  const q = new URLSearchParams();
  if (p?.who) q.set("who", p.who);
  if (p?.feel.length) q.set("feel", p.feel.join(","));
  if (p?.when) q.set("mon", String(SEASONS[p.when][0]));
  redirect(q.size ? `/plan?${q}` : "/plan");
}

/**
 * A tap on a card: Kotiya 2.0 plans the same picks again, saves it and opens its Your trip page. The option at the
 * card's place must have the card's role and stays (`sig`); two options can share a name (review 2026-12-30).
 */
export async function openHomeTrip(form: FormData): Promise<void> {
  let raw: unknown = null;
  try {
    raw = JSON.parse(String(form.get("pick") ?? ""));
  } catch {
    /* a broken form: the planner below */
  }
  const p = readPick(raw),
    o = Number(form.get("o")),
    sig = String(form.get("sig") ?? "");
  if (!p) toPlanner(null);
  const r = await planAndSave((await getDb()) as unknown as Db, homeAnswers(p), await placeNow());
  const opt = "error" in r || !Number.isInteger(o) ? undefined : r.result.options[o];
  if ("error" in r || !opt || optionSig(opt) !== sig) toPlanner(p);
  redirect(`/your-trip/${r.id}?o=${o}&level=Simple`);
}
