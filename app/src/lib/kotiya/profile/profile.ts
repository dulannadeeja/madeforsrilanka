// The guest's answers as the planner reads them (plan 2026-12-17 phase 3, task 3). Pure: no clock, no random.
import type { Who } from "@/lib/planner";
import { CHILD_UNDER } from "../knowledge/types";
import { SOFT } from "../rules/soft";
import type { Guest } from "../validate/rules";

type Pace = "relaxed" | "balanced" | "active";
type Need = "noclimb" | "easy";

export type Answers = {
  who: Who; ages: number[]; tiles: string[]; nights: number | null; month: number | null; start: string | null;
  pace?: Pace; needs?: Need[]; mustDo?: string[]; include?: string[]; exclude?: string[]; chips?: string[]; been?: boolean; earlyFlight?: boolean;
};

export type Profile = {
  who: Who; ages: number[]; tiles: string[]; weights: Record<string, number>;
  /** null when the answers give no nights (home asks none); Task 9 sets it per route. */
  nights: number | null; month: number | null; start: string | null;
  pace: Pace; driveCap: number; dayCap: number; needs: Need[]; mustDo: string[]; include: string[]; exclude: string[]; chips: string[];
  been: boolean; earlyFlight: boolean; surprise: boolean;
};

/** The 8 feeling tags (tiles). */
export const FEELINGS = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur", "coastal"] as const;
const MIN_NIGHTS = 3, MAX_NIGHTS = 35;
const WEIGHTS = [SOFT.tile1.value, SOFT.tile2.value, SOFT.tile3.value];
const uniq = <T>(a: readonly T[]) => [...new Set(a)].sort();

export function toProfile(a: Answers): Profile {
  // Bad input is refused, not changed (S01-02, research §21).
  if (a.nights != null && (!Number.isInteger(a.nights) || a.nights < MIN_NIGHTS || a.nights > MAX_NIGHTS)) {
    throw new RangeError(`nights must be a whole number from ${MIN_NIGHTS} to ${MAX_NIGHTS}, got ${a.nights}`);
  }
  const tiles = [...new Set(a.tiles.filter((t) => (FEELINGS as readonly string[]).includes(t)))].slice(0, 3);
  const surprise = tiles.length === 0;
  const weights: Record<string, number> = surprise
    ? Object.fromEntries(FEELINGS.map((f) => [f, SOFT.tile3.value]))
    : Object.fromEntries(tiles.map((t, i) => [t, WEIGHTS[i]]));
  // Month 0-11 from the ISO start date (S06-05); read the text, not a Date, so no time zone moves it.
  const m = a.start ? /^\d{4}-(\d{2})-\d{2}/.exec(a.start) : null;
  const month = m ? Number(m[1]) - 1 : a.month;
  // Relaxed for slow travellers and families with a child under 12 (Q5, as groupCalm in Kotiya 1).
  const pace: Pace = a.pace ?? (a.who === "slow" || (a.who === "family" && a.ages.some((x) => x < CHILD_UNDER)) ? "relaxed" : "balanced");
  const cap = (kind: "Drive" | "Day") => SOFT[`pace${kind}${pace === "relaxed" ? "Relaxed" : pace === "active" ? "Active" : "Balanced"}`].value;
  const needs = uniq((a.needs ?? []).flatMap((n) => (n === "easy" ? ["easy", "noclimb"] : [n]))) as Need[];
  return {
    who: a.who, ages: [...a.ages], tiles, weights, nights: a.nights, month, start: a.start,
    pace, driveCap: cap("Drive"), dayCap: cap("Day"), needs,
    mustDo: uniq(a.mustDo ?? []), include: uniq(a.include ?? []), exclude: uniq(a.exclude ?? []),
    chips: uniq((a.chips ?? []).map((c) => `chip-${c}`)), been: a.been ?? false, earlyFlight: a.earlyFlight ?? false, surprise,
  };
}

/** What the independent checker needs to know about the guest. Needs the nights: Task 9 sets them per route. */
export function guestOf(p: Profile): Guest {
  if (p.nights == null) throw new RangeError("guestOf needs the trip's nights; set them first");
  return {
    ages: p.ages, month: p.month, nights: p.nights, mustDo: p.mustDo, needs: p.needs, include: p.include, exclude: p.exclude,
    firstTile: p.tiles[0] ?? null, chips: p.chips, earlyFlight: p.earlyFlight,
  };
}
