// Coordinator steps (WP2-05, 12-wp2-plan.md ticket 4; audit H). Every change the planner makes to a candidate trip is
// an operation: its revision number, its kind, the step that made it, the checker rules that asked for it and the
// trip's parts as they are after it. Operation 0 ("build" or "ready") is the trip as first made; each later one sets
// only the parts it changed. So a trip's id (its stays and days) and its revision name one exact state, also when only
// its records changed, and replaying the operations gives the trip as shipped (`replayOps`, tested on every golden
// answer). The guest's browser never gets them (`forGuest`).
import type { Itinerary } from "./types";

/** The parts of a trip that operations change: what the guest sees and what the checker reads. */
export const PARTS = [
  "name",
  "plainLine",
  "totalNights",
  "stays",
  "days",
  "provisional",
  "substitutions",
  "unresolved",
] as const;
export type Content = Pick<Itinerary, (typeof PARTS)[number]>;

/**
 * - `build` / `ready`: the trip as first made (a built route, or a ready trip); `set` holds every part.
 * - `restay`: the stays changed (repair split the nights again or rebuilt the route).
 * - `swap`: a thing was done as another (a new substitution).
 * - `move`: a thing left one day for another.
 * - `cut` / `add`: a thing left the trip, or joined it.
 * - `slot`: only the order or slots of the day's things changed.
 * - `record`: only the records, lines or name changed (the days are the same).
 */
export type OpKind = "build" | "ready" | "restay" | "swap" | "move" | "cut" | "add" | "slot" | "record";
export type Op = {
  /** The trip's revision after this operation: 0 for the first, then one more each time. */
  rev: number;
  kind: OpKind;
  /** The step that made it, e.g. "repair dayLimit", "records include", "gate repoint". */
  why: string;
  /** The checker rules that asked for it ("rule at"); empty for a step no rule asked for. */
  rules: string[];
  /** Every thing it moved, cut, added or swapped (sorted), for people; the kind is the biggest change. */
  things: string[];
  /** The trip's parts after it: every part for the first operation, else only the parts that changed. */
  set: Partial<Content>;
};

export const contentOf = (it: Content): Content =>
  Object.fromEntries(PARTS.map((p) => [p, it[p]])) as unknown as Content;

/** Operation 0 of a trip that was just made. */
export function made<T extends Omit<Itinerary, "id" | "ops" | "revision">>(
  it: T,
  kind: "build" | "ready",
  why: string,
): T & Pick<Itinerary, "ops" | "revision"> {
  return { ...it, revision: 0, ops: [{ rev: 0, kind, why, rules: [], things: [], set: contentOf(it) }] };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Each day's things (not the free hours), as "day:thing". */
const placed = (it: Content) =>
  it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => `${d.n}:${i.thing}`));

function kindOf(a: Content, b: Content): { kind: OpKind; things: string[] } {
  if (!same(a.stays, b.stays)) return { kind: "restay", things: [] };
  const was = new Set(placed(a)),
    now = new Set(placed(b));
  const gone = [...was].filter((x) => !now.has(x)).map((x) => x.slice(x.indexOf(":") + 1));
  const come = [...now].filter((x) => !was.has(x)).map((x) => x.slice(x.indexOf(":") + 1));
  const sorted = (xs: string[]) => [...new Set(xs)].sort();
  const newSubs = b.substitutions.filter((s) => !a.substitutions.some((x) => same(x, s)));
  // one round can do several changes: the kind is the biggest, `things` lists every thing it touched (review)
  const things = sorted([...gone, ...come, ...newSubs.flatMap((s) => [s.ref, s.replacedBy])]);
  if (newSubs.length) return { kind: "swap", things };
  if (gone.some((x) => come.includes(x))) return { kind: "move", things };
  if (gone.length) return { kind: come.length ? "swap" : "cut", things };
  if (come.length) return { kind: "add", things };
  if (!same(a.days, b.days)) return { kind: "slot", things: [] };
  return { kind: "record", things: [] };
}

/**
 * `after` with the change from `before` logged as one operation (`why`, `rules`), on `before`'s log. Nothing changed:
 * `after` with `before`'s log and revision, no operation.
 */
export function logged(before: Itinerary, after: Itinerary, why: string, rules: string[] = []): Itinerary {
  const set: Partial<Content> = {};
  for (const p of PARTS) if (!same(before[p], after[p])) Object.assign(set, { [p]: after[p] });
  if (!Object.keys(set).length) return { ...after, revision: before.revision, ops: before.ops };
  const rev = before.revision + 1;
  return { ...after, revision: rev, ops: [...before.ops, { rev, why, rules, ...kindOf(before, after), set }] };
}

/** The trip's parts after all its operations, in order: equal to the trip as shipped. */
export function replayOps(ops: readonly Op[]): Content {
  if (!ops.length || ops[0].rev !== 0) throw new Error("a trip's operations start with operation 0");
  let c = {} as Content;
  ops.forEach((op, i) => {
    if (op.rev !== i) throw new Error(`operation ${i} has revision ${op.rev}`);
    c = { ...c, ...op.set };
  });
  return c;
}
