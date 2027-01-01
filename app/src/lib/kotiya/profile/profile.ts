// The guest's answers as the planner reads them (plan 2026-12-17 phase 3, task 3). Pure: no clock, no random.
import type { Who } from "@/lib/planner";
import { CHILD_UNDER } from "../knowledge/types";
import { SOFT } from "../rules/soft";
import type { Guest } from "../validate/rules";

type Pace = "relaxed" | "balanced" | "active";
type Need = "noclimb" | "easy";

export type Answers = {
  who: Who;
  ages: number[];
  tiles: string[];
  nights: number | null;
  month: number | null;
  start: string | null;
  pace?: Pace;
  needs?: Need[];
  mustDo?: string[];
  include?: string[];
  exclude?: string[];
  chips?: string[];
  been?: boolean;
  earlyFlight?: boolean;
};

export type Profile = {
  who: Who;
  ages: number[];
  tiles: string[];
  weights: Record<string, number>;
  /** null when the answers give no nights (home asks none); Task 9 sets it per route. */
  nights: number | null;
  month: number | null;
  start: string | null;
  pace: Pace;
  driveCap: number;
  dayCap: number;
  needs: Need[];
  mustDo: string[];
  include: string[];
  exclude: string[];
  chips: string[];
  been: boolean;
  earlyFlight: boolean;
  surprise: boolean;
};

/** The 8 feeling tags (tiles). */
export const FEELINGS = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur", "coastal"] as const;
export const MIN_NIGHTS = 3,
  MAX_NIGHTS = 35;
const WEIGHTS = [SOFT.tile1.value, SOFT.tile2.value, SOFT.tile3.value];
const uniq = <T>(a: readonly T[]) => [...new Set(a)].sort();
/**
 * Every group (the same 6 as Kotiya 1's `Who`; the Record type makes a new group fail to compile until it is listed).
 */
const WHOS = Object.keys({ friends: 1, couple: 1, honeymoon: 1, family: 1, slow: 1, solo: 1 } satisfies Record<Who, 1>);
const PACES: readonly Pace[] = ["relaxed", "balanced", "active"];
const NEEDS: readonly Need[] = ["noclimb", "easy"];
const MAX_AGE = 120;

/**
 * A real calendar date "YYYY-MM-DD" and nothing else (no time, no 30 February); read as text so no time zone moves it.
 */
export function isIsoDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const days = [31, y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= days[mo - 1];
}

/**
 * Bad input is refused, not changed (S01-02, research §21, Q12.1; WP1-01, audit A06). Throws a RangeError naming the
 * field.
 */
function checkAnswers(a: Answers): void {
  const no = (what: string) => {
    throw new RangeError(what);
  };
  if (!WHOS.includes(a.who)) no(`unknown group ${String(a.who)}`);
  if (!Array.isArray(a.ages) || !a.ages.length) no("ages must list at least one guest");
  for (const x of a.ages)
    if (!Number.isInteger(x) || x < 0 || x > MAX_AGE)
      no(`an age must be a whole number from 0 to ${MAX_AGE}, got ${x}`);
  if (a.nights != null && (!Number.isInteger(a.nights) || a.nights < MIN_NIGHTS || a.nights > MAX_NIGHTS)) {
    no(`nights must be a whole number from ${MIN_NIGHTS} to ${MAX_NIGHTS}, got ${a.nights}`);
  }
  if (a.month != null && (!Number.isInteger(a.month) || a.month < 0 || a.month > 11))
    no(`month must be a whole number from 0 to 11, got ${a.month}`);
  if (a.start != null && !isIsoDate(a.start)) no(`start must be a real date YYYY-MM-DD, got ${a.start}`);
  if (!Array.isArray(a.tiles)) no("tiles must be a list");
  if (a.tiles.length > 3) no(`at most 3 tiles, got ${a.tiles.length}`);
  if (new Set(a.tiles).size !== a.tiles.length) no("a tile is given twice");
  for (const t of a.tiles) if (!(FEELINGS as readonly string[]).includes(t)) no(`unknown tile ${t}`);
  if (a.pace != null && !PACES.includes(a.pace)) no(`unknown pace ${String(a.pace)}`);
  for (const n of a.needs ?? []) if (!NEEDS.includes(n)) no(`unknown need ${String(n)}`);
  for (const [field, ids] of [
    ["mustDo", a.mustDo],
    ["include", a.include],
    ["exclude", a.exclude],
    ["chips", a.chips],
  ] as const) {
    for (const id of ids ?? []) if (typeof id !== "string" || !id) no(`${field} has an empty id`);
  }
}

export function toProfile(a: Answers): Profile {
  checkAnswers(a); // bad input is refused, not changed (S01-02, research §21)
  const tiles = [...a.tiles];
  const surprise = tiles.length === 0;
  const weights: Record<string, number> = surprise
    ? Object.fromEntries(FEELINGS.map((f) => [f, SOFT.tile3.value]))
    : Object.fromEntries(tiles.map((t, i) => [t, WEIGHTS[i]]));
  // Month 0-11 from the ISO start date (S06-05); read the text, not a Date, so no time zone moves it.
  // (checkAnswers has made sure the start date is real; the start date wins over a month answer)
  const month = a.start ? Number(a.start.slice(5, 7)) - 1 : a.month;
  // Relaxed for slow travellers and families with a child under 12 (Q5, as groupCalm in Kotiya 1).
  const pace: Pace =
    a.pace ??
    (a.who === "slow" || (a.who === "family" && a.ages.some((x) => x < CHILD_UNDER)) ? "relaxed" : "balanced");
  const cap = (kind: "Drive" | "Day") =>
    SOFT[`pace${kind}${pace === "relaxed" ? "Relaxed" : pace === "active" ? "Active" : "Balanced"}`].value;
  const needs = uniq((a.needs ?? []).flatMap((n) => (n === "easy" ? ["easy", "noclimb"] : [n]))) as Need[];
  return {
    who: a.who,
    ages: [...a.ages],
    tiles,
    weights,
    nights: a.nights,
    month,
    start: a.start,
    pace,
    driveCap: cap("Drive"),
    dayCap: cap("Day"),
    needs,
    mustDo: uniq(a.mustDo ?? []),
    include: uniq(a.include ?? []),
    exclude: uniq(a.exclude ?? []),
    chips: uniq((a.chips ?? []).map((c) => `chip-${c}`)),
    been: a.been ?? false,
    earlyFlight: a.earlyFlight ?? false,
    surprise,
  };
}

/** What the independent checker needs to know about the guest. Needs the nights: Task 9 sets them per route. */
export function guestOf(p: Profile): Guest {
  if (p.nights == null) throw new RangeError("guestOf needs the trip's nights; set them first");
  return {
    ages: p.ages,
    month: p.month,
    start: p.start,
    nights: p.nights,
    mustDo: p.mustDo,
    needs: p.needs,
    include: p.include,
    exclude: p.exclude,
    firstTile: p.tiles[0] ?? null,
    chips: p.chips,
    earlyFlight: p.earlyFlight,
    tiles: p.tiles,
    pace: p.pace,
    ...(p.who === "slow" ? { hardAsExtra: true } : {}),
  };
}
