// The checker's own facts (facts.ts) and the planner's (knowledge/types.ts, dates.ts) agree on every thing in the knowledge, every
// month, the ages that matter and the trip days of real start dates (register Q12.1; Phase B item 5, 2026-12-29). Where the two may
// differ (an unreal start date) the checker is stricter, and startMonth refuses the trip anyway.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { monthOfDay } from "../dates";
import { loadKnowledge } from "../knowledge/load";
import { CHILD_UNDER, closedIn, kidsOk, plannable, type Knowledge, type KThing } from "../knowledge/types";
import { YOUNG_CHILD, childFine, dayMonth, offered, shutIn } from "./facts";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const AGES: number[][] = [[], [Number.NaN], [35, Number.NaN], [35], [35, 33], [35, 33, 12], [35, 33, 11], [35, 33, 8, 4], [40, 2], [70, 68], [0], [12], [11, 13], [5, 5]];
// made-up things for the cases the data may not hold (labelled samples, never in the knowledge)
const sample = (o: Partial<KThing>): KThing => ({ ...Object.values(k.things)[0], monthScores: {}, months: null, kids: null, minAge: null, ...o } as KThing);

describe("checker facts = planner facts", () => {
  it("the young-child age is the same", () => expect(YOUNG_CHILD).toBe(CHILD_UNDER));

  it("offered = plannable for every thing in the knowledge", () => {
    const ts = Object.values(k.things);
    expect(ts.length).toBeGreaterThan(50);
    for (const t of ts) expect(offered(t), t.id).toBe(plannable(t));
  });

  it("offered = plannable for each way a thing can be not offered (sample things)", () => {
    for (const live of [true, false]) for (const facts of ["checked", "draft", "withheld", undefined]) for (const offer of ["paid", "discovery", "specialist", "editorial", "withheld", undefined]) {
      const t = sample({ live, facts, offer } as Partial<KThing>);
      expect(offered(t), JSON.stringify({ live, facts, offer })).toBe(plannable(t));
    }
  });

  it("shutIn = closedIn for every thing and month, and for sample season shapes", () => {
    const ts = [...Object.values(k.things),
      sample({ months: [0, 1, 2] }), sample({ months: [] }), sample({ months: null }),
      sample({ monthScores: { 3: { score: 0, closed: true } } as KThing["monthScores"], months: [3] }), sample({ monthScores: { 5: { score: 2, closed: false } } as KThing["monthScores"] })];
    for (const t of ts) for (let m = 0; m < 12; m++) expect(shutIn(t, m), `${t.id} ${m}`).toBe(closedIn(t, m));
  });

  it("childFine = kidsOk for every thing, the ages that matter and sample age limits", () => {
    const ts = [...Object.values(k.things), sample({ kids: true }), sample({ kids: false }), sample({ minAge: 4 }), sample({ minAge: 12 }), sample({ kids: false, minAge: 0 })];
    for (const t of ts) for (const ages of AGES) expect(childFine(t, ages), `${t.id} ${ages}`).toBe(kidsOk(t, ages));
  });

  it("dayMonth = monthOfDay on every real start date of 2026-2029, 2000 and 2100 (leap rules), days -40 to 60 and a long trip", () => {
    const pad = (n: number) => String(n).padStart(2, "0");
    const DAYS = [...Array.from({ length: 101 }, (_, i) => i - 40), 400];
    let n = 0;
    for (const y of [2026, 2027, 2028, 2029, 2000, 2100]) for (let mo = 1; mo <= 12; mo++) {
      const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
      for (let d = 1; d <= last; d++) for (const day of DAYS) {
        const s = `${y}-${pad(mo)}-${pad(d)}`;
        expect(dayMonth(s, 4, day), `${s} day ${day}`).toBe(monthOfDay(s, 4, day));
        n++;
      }
    }
    expect(n).toBeGreaterThan(200_000);
  });

  it("dayMonth = monthOfDay without a start date", () => {
    for (const m of [null, undefined, 0, 6, 11]) for (const s of [null, undefined, ""]) expect(dayMonth(s, m, 5)).toBe(monthOfDay(s, m, 5));
  });

  it("an unreal start date: the checker reads no date (the trip's month); startMonth refuses the trip on its own", () => {
    // the planner's Date reads 2026-02-30 as 2 March; the guest's answers never hold such a date (toProfile refuses it)
    expect(dayMonth("2026-02-30", 1, 1)).toBe(1);
    expect(dayMonth("2026-13-01", 1, 1)).toBe(1);
    expect(dayMonth("2026-1-5", null, 1)).toBeNull();
  });
});
