/**
 * The planner's questions and answers (Kotiya; Dulan 2026-11-28 onwards). Kotiya 2.0 plans from these answers
 * (`lib/kotiya/serve/from-planner.ts`); Kotiya 1's trip choosing was deleted in switchover S8 (Dulan, 2026-12-30).
 */
import type { HotelLevel } from "@/lib/pricing";
import { FEEL_TAGS, LEVELS, NEEDS, type Feel, type Need } from "@/lib/trips/tiles";
export { FEEL_TAGS, LEVELS, NEEDS, type Feel, type Need };
import { hasFlag, type Flagged } from "@/lib/trips/flags";

/** "honeymoon": Honeymooners, a group of its own (Dulan, 2026-12-10). */
export type Who = "friends" | "couple" | "honeymoon" | "family" | "slow" | "solo";
export type Answers = {
  who?: Who; kids?: string; ages?: "u5" | "5-12" | "teen" | "mix"; size?: number; ssize?: number; mob?: 0 | 1;
  mon?: number | "none"; len?: number | "help"; hol?: number; feel?: Feel[]; do?: string[]; level?: HotelLevel;
  /** "How do you like to travel?" (Dulan, 2026-12-06): tick any. Replaces the walking question; "easy" also sets mob 1. */
  pace?: Pace[];
  /** Each child's age, 0–17 (Dulan, 2026-12-30: Kotiya 2.0 prices tickets and checks activities by the exact age). */
  kage?: number[];
  /** "Anything special?" (Dulan, 2026-12-06): tick any, or skip. */
  sp?: (Special | Need)[];
};
export type Pace = "fewer" | "noclimb" | "easy";
export type Special = "surf" | "birds" | "train" | "snorkel" | "ramayana" | "diving" | "north" | "been";
export const needsOf = (a: Answers) => NEEDS.filter((c) => !!a.sp?.includes(c));
/** The "Anything special?" chips, in this order (Dulan, 2026-12-06). */
export const SPECIALS: Special[] = ["surf", "birds", "train", "snorkel", "ramayana", "diving", "north", "been"];
/** "Another size" counters: [min, max] per counter, and where they start (Dulan, 2026-12-06). 8 adults and 6 children match the trip page. */
export const GROUP = {
  kids: { a: [1, 8], c: [1, 6], start: [2, 1] },
  size: { a: [2, 8], start: [2] },
  ssize: { a: [2, 8], start: [5] },
} as const satisfies Record<string, { a: readonly [number, number]; c?: readonly [number, number]; start: readonly number[] }>;
export type GroupStep = keyof typeof GROUP;
export type Step = "who" | "kids" | "ages" | "kage" | "size" | "ssize" | "mob" | "pace" | "mon" | "len" | "hol" | "feel" | "sp" | "do" | "level";

/**
 * "Help me choose": the whole holiday with flights → nights in Sri Lanka (1–2 days kept for flights).
 * The words ("About 1 week" …) are Plan.holiday.h0 … h4 in messages.
 */
export const HOLIDAYS = [5, 7, 10, 19, 28] as const;
/** What calls you (Dulan, 2026-12-04): the 6 tiles and their photos, in order. The words are Plan.feel.<id>.name and .sub in messages. */
/** The 6 feelings that are also Things to do filters; the planner and home add Ayurveda (TRIP_FEELS). */
export const FEELS: [Feel, string][] = [["wild", "yala-main"], ["beach", "feel-beach-hiriketiya-surf"], ["hist", "feel-sigiriya-sunset"],
  ["tea", "feel-tea-gregory-lake"], ["adv", "feel-adventure-ella-zipline"], ["loc", "feel-local-cooking"]];
/** The tiles of "What calls you?" on home and in the planner: the 6 feelings and Ayurveda (Dulan, 2026-12-10). Its photo is a SAMPLE (a garden) until a real Ayurveda photo comes. */
export const TRIP_FEELS: [Feel, string][] = [...FEELS, ["ayur", "things/peradeniya-gardens-1"]];
/** Up to 3 tiles (Dulan, 2026-12-10); a 4th tap takes off the oldest. */
export const MAX_FEELS = 3;
const ALL_FEELS = new Set<string>(TRIP_FEELS.map(([f]) => f));
/** A feeling key from a link → the tile, or undefined. */
export const toFeel = (k: string): Feel | undefined => (ALL_FEELS.has(k) ? (k as Feel) : undefined);
/** Every answer Kotiya can save today (for cleanAnswers). */
export const WHOS: Who[] = ["friends", "couple", "honeymoon", "family", "slow", "solo"];
export const AGES = ["u5", "5-12", "teen", "mix"] as const;
export const PACES: Pace[] = ["fewer", "noclimb", "easy"];
const intIn = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
/**
 * Saved answers against today's planner (Dulan, 2026-12-09): an answer that no longer exists is removed, so Kotiya
 * asks only that question again; all other answers stay.
 */
export function cleanAnswers(a: Answers): Answers {
  const n: Answers = { ...a }, drop = (...k: (keyof Answers)[]) => k.forEach((x) => delete n[x]);
  // A group that no longer exists: ask "Who's coming?" again, with its follow-up questions.
  if (n.who !== undefined && !WHOS.includes(n.who)) drop("who", "kids", "ages", "kage", "size", "ssize");
  if (n.mob !== undefined && n.mob !== 0 && n.mob !== 1) drop("mob");
  if (n.kids !== undefined) {
    const [ad, ch] = String(n.kids).split(",").map(Number), k = GROUP.kids;
    if (!intIn(ad, k.a[0], k.a[1]) || !intIn(ch, k.c[0], k.c[1])) drop("kids");
  }
  if (n.ages !== undefined && !(AGES as readonly string[]).includes(n.ages)) drop("ages");
  // one age 0–17 per child of the group answer (another count: asked again)
  if (n.kage !== undefined && (!Array.isArray(n.kage) || n.kage.length !== people(n)[1] || n.kage.some((x) => !intIn(x, 0, 17)))) drop("kage");
  if (n.size !== undefined && !intIn(n.size, GROUP.size.a[0], GROUP.size.a[1])) drop("size");
  if (n.ssize !== undefined && !intIn(n.ssize, GROUP.ssize.a[0], GROUP.ssize.a[1])) drop("ssize");
  if (n.mon !== undefined && n.mon !== "none" && !intIn(n.mon, 0, 11)) drop("mon");
  if (n.len !== undefined && n.len !== "help" && !intIn(n.len, 3, 35)) drop("len", "hol");
  if (n.hol !== undefined && !intIn(n.hol, 0, HOLIDAYS.length - 1)) drop("hol");
  if (n.feel !== undefined && (!Array.isArray(n.feel) || !n.feel.length || n.feel.length > MAX_FEELS || n.feel.some((f) => !ALL_FEELS.has(f)))) drop("feel");
  if (n.pace !== undefined && (!Array.isArray(n.pace) || n.pace.some((x) => !PACES.includes(x)))) drop("pace");
  if (n.sp !== undefined && (!Array.isArray(n.sp) || n.sp.some((x) => !(SPECIALS as string[]).includes(x) && !(NEEDS as string[]).includes(x)))) drop("sp");
  // Kotiya 2.0's picks (switchover S5): any thing id; Kotiya 2.0 plans a live one or says why it cannot
  if (n.do !== undefined && (!Array.isArray(n.do) || n.do.length > 20 || n.do.some((id) => typeof id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)))) drop("do");
  if (n.level !== undefined && !LEVELS.includes(n.level)) drop("level");
  // Kotiya 1's "Also good" trip and taken extra-day suggestions (old saved answers) are gone (switchover S5b, S8)
  delete (n as Record<string, unknown>).tpick;
  delete (n as Record<string, unknown>).took;
  return n;
}

export function steps(a: Answers): Step[] {
  const st: Step[] = ["who"];
  if (a.who === "family") st.push("kids", "kage");
  if (a.who === "friends") st.push("size");
  if (a.who === "slow") st.push("ssize");
  st.push("pace", "mon", "len");
  if (a.len === "help") st.push("hol");
  st.push("feel", "sp", "do", "level");
  return st;
}
export const nextStep = (a: Answers) => steps(a).find((s) => a[s] === undefined) ?? null;
export const stepNumber = (a: Answers): [number, number] => { const st = steps(a); return [Math.min(st.filter((s) => a[s] !== undefined).length + 1, st.length), st.length]; };
export const nights = (a: Answers): number | null => (a.len === "help" ? (a.hol !== undefined ? HOLIDAYS[a.hol] : null) : a.len ?? null);

export function people(a: Answers): [number, number] {
  if (a.who === "solo") return [1, 0];
  if (a.who === "family") return a.kids ? (a.kids.split(",").map(Number) as [number, number]) : [2, 1];
  if (a.who === "friends" && a.size) return [a.size, 0];
  if (a.who === "slow") return [a.ssize || 2, 0];
  return [2, 0];
}
/** Children's ages from the answer (sample ages for the price). */
export function childAges(a: Answers) {
  const base = ({ u5: [4], "5-12": [8], teen: [14], mix: [5, 12] } as const)[a.ages ?? "5-12"] ?? [8];
  return Array.from({ length: people(a)[1] }, (_, i) => base[i % base.length]);
}

/** The trip Kotiya shows before the nights are known, and prices the solo night with: the shortest main start trip (flag start-main;
 *  The Classic today; Dulan, 2026-12-15). The planner's solo price line uses it. */
export function startTrip<T extends { slug: string; nights: number } & Flagged>(trips: Record<string, T>): T | undefined {
  return startTrips(trips, "start-main")[0];
}
/** Shortest first; on a tie by name, so the choice never depends on the order of the data. */
const byNights = (x: { slug: string; nights: number }, y: { slug: string; nights: number }) => x.nights - y.nights || (x.slug < y.slug ? -1 : 1);
/** The trips with this start flag, shortest first. If the data has none (a flag removed by mistake), every trip, so Kotiya never
 * breaks; `planner-names.test.ts` fails when the flags are missing. */
function startTrips<T extends { slug: string; nights: number } & Flagged>(trips: Record<string, T>, flag: "start-main"): T[] {
  const all = Object.values(trips).sort(byNights), flagged = all.filter((t) => hasFlag(t, flag));
  return flagged.length ? flagged : all;
}

/**
 * A new pick changes only that answer (Dulan, 2026-12-10): a new group's follow-up questions and the holiday length
 * ("Help me choose") are asked again.
 */
export function applyPick(a: Answers, p: Partial<Answers>): Answers {
  const n: Answers = { ...a, ...p };
  if ("who" in p && p.who !== a.who) (["kids", "ages", "kage", "size", "ssize"] as const).forEach((x) => delete n[x]);
  if ("kids" in p && p.kids !== a.kids) delete n.kage; // another count of children: their ages again
  if ("len" in p && p.len !== "help") delete n.hol;
  // Kotiya 2.0 (switchover S5): the things to do are listed by the interests, so new interests ask that question again;
  // other changes keep the ticks (Kotiya 2.0 plans each must do, or says why it cannot)
  if ("feel" in p && JSON.stringify(p.feel) !== JSON.stringify(a.feel)) delete n.do;
  return n;
}

/**
 * The plan Back puts back after a change from "Your trip so far" that asks new questions (Dulan, 2026-12-10): the plan
 * from before the first such change, kept until every answer is in again.
 */
export const undoAfter = (editing: boolean, undo: Answers | null, before: Answers, after: Answers): Answers | null =>
  !nextStep(after) ? null : editing ? (undo ?? before) : undo;
