// The planner's answers (/plan, lib/planner.ts) as the answers Kotiya 2.0 takes (switchover S5, Dulan 2026-12-30).
import { cleanAnswers, nights, people, SPECIALS, steps, type Answers as PlannerAnswers } from "@/lib/planner";
import type { Answers } from "../profile/profile";
import { closedIn, kidsOk, plannable, type Knowledge, type KThing } from "../knowledge/types";

const NOTHING = { extras: new Set<string>(), trips: new Set<string>() };

/** An adult's age for Kotiya 2.0: it only reads that an adult is 18 or older (children's ages are asked one by one). */
export const ADULT_AGE = 30;

/**
 * Kotiya 2.0's answers, or null while one it needs is missing. Children: each child's age (`kage`, Dulan 2026-12-30).
 * "How do you like to travel?": fewer hotel changes = a relaxed pace (none ticked: Kotiya 2.0's pace for the group);
 * no hard climbs and easy walking are needs. "Anything special?": the chips, "been" = been before. A ticked thing to do
 * is a must do (Dulan 2026-12-30).
 */
export function fromPlanner(raw: PlannerAnswers): Answers | null {
  // only answers the planner can give (group sizes, months, nights…): a made-up group of millions is refused here
  const a = cleanAnswers(raw, NOTHING);
  // every question before "Anything you'd love to do?" answered (a size thrown out above is not answered)
  if (!steps(a).every((s) => s === "do" || s === "level" || a[s] !== undefined)) return null;
  const n = nights(a),
    [adults, kids] = people(a);
  if (!a.who || !a.feel?.length || n == null) return null;
  const kage = a.who === "family" ? (a.kage ?? []) : [];
  if (kage.length !== kids) return null;
  const pace = a.pace ?? [];
  const needs = [
    ...(pace.includes("noclimb") ? ["noclimb" as const] : []),
    ...(pace.includes("easy") || a.mob === 1 ? ["easy" as const] : []),
  ];
  const sp = a.sp ?? [];
  return {
    who: a.who,
    ages: [...Array<number>(adults).fill(ADULT_AGE), ...kage],
    tiles: [...a.feel],
    nights: n,
    month: typeof a.mon === "number" ? a.mon : null,
    start: null,
    ...(pace.includes("fewer") ? { pace: "relaxed" as const } : {}),
    ...(needs.length ? { needs } : {}),
    ...(a.do?.length ? { mustDo: [...a.do] } : {}),
    chips: SPECIALS.filter((c) => c !== "been" && sp.includes(c)),
    been: sp.includes("been"),
  };
}

/** Walking needs as noHardClimbs reads them: Hard is out with any need, Moderate with "easy". */
const tooHard = (t: KThing, needs: string[]) =>
  (needs.length > 0 && t.effort === "Hard") || (needs.includes("easy") && t.effort === "Moderate");

/** How many things "Anything you'd love to do?" lists (as Kotiya 1's list, at most 8). */
export const PICKS = 8;

/**
 * "Anything you'd love to do?" (Dulan 2026-12-30): the most popular things for the guest's interests from Kotiya 2.0's
 * published knowledge: live things it plans, a main tag that is one of the tiles (the first tile's first), open in the
 * month, fine for the youngest child and for the walking needs. No interest matches: none are listed.
 */
export function thingPicks(k: Knowledge, a: Answers, n = PICKS): string[] {
  const needs = a.needs ?? [];
  const rank = (t: KThing) => a.tiles.findIndex((tile) => t.tags[tile] === "primary");
  return Object.values(k.things)
    .filter((t) => plannable(t) && t.placeKind !== "stay" && rank(t) >= 0 && kidsOk(t, a.ages) && !tooHard(t, needs))
    .filter((t) => a.month == null || !closedIn(t, a.month))
    .sort((x, y) => rank(x) - rank(y) || y.popularity - x.popularity || x.id.localeCompare(y.id))
    .slice(0, n)
    .map((t) => t.id);
}
