// The checker's own reading of four facts it used to share with the planner (register Q12.1, "Independent validator
// architecture"; Phase B item 5, 2026-12-29): is a thing offered, is it closed in a month, is it fine for the children,
// which month is a trip day. Written again from the rules, not copied from knowledge/types.ts or dates.ts, so a fault
// in the planner's helper does not hide in the checker too. facts.test.ts checks that both readings agree on every
// thing in the knowledge, every month, sample ages and the trip days of real start dates. They may differ only for a
// start that is not a real YYYY-MM-DD date ("2026-02-30", "2026", "+002026-02-01") or a day number that is not a
// number: the checker then reads the trip's month, and the rule startMonth refuses the trip on its own. An agreement
// test cannot catch a rule both readings get wrong the same way: the rule tests do that.
import type { KThing } from "../knowledge/types";

/** A guest younger than this is a young child (decisions.md 2026-12-17 Q5). */
export const YOUNG_CHILD = 12;

/**
 * Planned only when live, its facts checked, and offered as paid or discovery: anything else (or a missing fact) is not
 * offered.
 */
export function offered(t: KThing): boolean {
  if (!t.live) return false;
  if (t.facts !== "checked") return false;
  return t.offer === "paid" || t.offer === "discovery";
}

/**
 * Closed in month `m` (0-11): with month rows, the row says closed; with no month rows, a list of open months that
 * leaves `m` out; no rows and no list: open (Dulan 2026-12-19, "no season data = always open").
 */
export function shutIn(t: KThing, m: number): boolean {
  const rows = Object.keys(t.monthScores);
  if (rows.length > 0) return t.monthScores[m]?.closed === true;
  if (t.months == null) return false;
  return t.months.indexOf(m) < 0;
}

/**
 * Runs in 3 months or fewer a year (a festival): with no month it is never planned (WP3 finish check; the checker's own
 * copy of the planner's shortSeason).
 */
export function fewMonths(t: KThing): boolean {
  let open = 0;
  for (let m = 0; m < 12; m++) if (!shutIn(t, m)) open++;
  return open <= 3;
}

/**
 * Fine for the group's children: a thing with a minimum age, when the youngest meets it; else no one under
 * YOUNG_CHILD, or the thing is marked good with kids. Unknown is never fine (kids not true and no minimum age).
 */
export function childFine(t: KThing, ages: readonly number[]): boolean {
  let youngest = Infinity;
  // an age that is not a number is a child of unknown age: fine only with kids true (never by a minimum age)
  for (const a of ages)
    if (!Number.isFinite(a)) youngest = -Infinity;
    else if (a < youngest) youngest = a;
  // a stated minimum age wins over the kids flag and the YOUNG_CHILD line (WP3 fix 8, Dulan 2026-12-31)
  if (t.minAge != null) return youngest >= t.minAge;
  if (youngest >= YOUNG_CHILD) return true;
  return t.kids === true;
}

const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y: number, m: number) => (m === 1 && leap(y) ? 29 : DAYS[m]);

/**
 * The month (0-11) of day `n` (day 1 = the start date) of a trip: counted on the calendar from a real start date
 * (YYYY-MM-DD); with no start date, or one that is not a real YYYY-MM-DD date, the trip's month (null: not known). Such
 * a start is refused on its own by the rule startMonth.
 */
export function dayMonth(start: string | null | undefined, month: number | null | undefined, n: number): number | null {
  const m = start ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(start) : null;
  if (!m) return month ?? null;
  let y = Number(m[1]),
    mo = Number(m[2]) - 1,
    d = Number(m[3]);
  if (mo < 0 || mo > 11 || d < 1 || d > daysIn(y, mo)) return month ?? null;
  // walk forward n - 1 days, a month at a time
  let left = n - 1;
  while (left > 0) {
    const toEnd = daysIn(y, mo) - d;
    if (left <= toEnd) break;
    left -= toEnd + 1;
    d = 1;
    mo++;
    if (mo === 12) {
      mo = 0;
      y++;
    }
  }
  // days before the start (n < 1) are not trip days; read like day 1's month by walking back
  while (left < 0) {
    if (-left < d) break;
    left += d;
    mo--;
    if (mo < 0) {
      mo = 11;
      y--;
    }
    d = daysIn(y, mo);
  }
  return mo;
}
