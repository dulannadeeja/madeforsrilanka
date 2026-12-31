// WP2-05 part 2 (audit M2): every guest line comes from a record. A line with no record fails, a record with no line
// fails, a line whose words differ from its record fails; the two lines the data proves need no record.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { planTrips } from "../plan";
import type { Answers } from "../profile/profile";
import type { Itinerary } from "../types";
import { lineProblems } from "./lines";
import { RESULT } from "./result";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => {
  k = await loadKnowledge(await getDb());
}, 120_000);

const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });
const firstWith = (a: Answers, has: (it: Itinerary) => boolean) => {
  const it = planTrips(a, k).options.map((o) => o.itinerary).find(has);
  expect(it, "a shown trip for the test").toBeDefined();
  return it!;
};

describe("WP2-05 part 2: lines from records (M2)", () => {
  it("M2: the rule is in the result checker", () => {
    expect(RESULT.map((r) => r.id)).toContain("lineRecord");
  });

  it("M2: a trip as shipped passes: its records and lines agree", () => {
    const it = firstWith(couple({ nights: 3, include: ["kalpitiya", "arugam"] }), (x) => x.unresolved.some((u) => u.kind === "include"));
    expect(lineProblems(it, k)).toEqual([]);
  });

  it("M2: a line with no record fails; a record with no line fails", () => {
    const it = firstWith(couple({ nights: 3, include: ["kalpitiya", "arugam"] }), (x) => x.unresolved.some((u) => u.kind === "include"));
    const u = it.unresolved.find((x) => x.kind === "include")!;
    expect(lineProblems({ ...it, provisional: [...it.provisional, "stop ella: no trip with a night here fits your answers"] }, k))
      .toEqual(['line "stop ella: no trip with a night here fits your answers" has no record that says it']);
    expect(lineProblems({ ...it, provisional: it.provisional.filter((x) => !x.startsWith(`stop ${u.ref}:`)) }, k))
      .toEqual([`record include ${u.ref} ${u.reason} has no line`]);
  });

  it("M2: a line whose words are not its record's fails (another reason, other nights)", () => {
    const it = firstWith(couple({ nights: 3, include: ["kalpitiya", "arugam"] }), (x) => x.unresolved.some((u) => u.kind === "include"));
    const u = it.unresolved.find((x) => x.kind === "include")!;
    const wrong = u.reason === "notChecked" ? "no trip with a night here fits your answers" : "we did not get to check a night here; ask our crew";
    const lines = it.provisional.map((x) => (x.startsWith(`stop ${u.ref}:`) ? `stop ${u.ref}: ${wrong}` : x));
    expect(lineProblems({ ...it, provisional: lines }, k)).toContain(`line "stop ${u.ref}: ${wrong}" has no record that says it`);
    const must = firstWith(couple({ nights: 35, month: 5, mustDo: ["delft-nainativu-islands", "arugam-bay-surf", "yala", "adams-peak"] }), (x) => x.unresolved.some((u) => u.kind === "mustDo" && u.reason === "noFit"));
    const other = must.provisional.map((x) => x.replace(/does not fit in \d+ nights/, "does not fit in 99 nights"));
    expect(lineProblems({ ...must, provisional: other }, k)).toContain('line "arugam-bay-surf: does not fit in 99 nights" has no record that says it');
  });

  it("M2: tickets to confirm only for a planned thing whose tickets need booking; month unknown only with no month", () => {
    const slow: Answers = { who: "slow", ages: [68, 66], tiles: ["tea"], nights: 7, month: 0, start: null };
    const it = firstWith(slow, (x) => x.provisional.some((l) => l.endsWith(": tickets to confirm")));
    const free = Object.values(k.things).find((t) => !t.needsBooking)!.id;
    expect(lineProblems({ ...it, provisional: [...it.provisional, `${free}: tickets to confirm`] }, k))
      .toEqual([`line "${free}: tickets to confirm" has no record that says it`]);
    expect(lineProblems({ ...it, provisional: [...it.provisional, "month: unknown"] }, k))
      .toEqual(['line "month: unknown" has no record that says it']);
    const none = firstWith(couple({ month: null }), () => true);
    expect(lineProblems(none, k)).toEqual([]);
    expect(lineProblems({ ...none, provisional: none.provisional.filter((x) => x !== "month: unknown") }, k))
      .toEqual(['no line "month: unknown" for a trip with no month']);
  });

  it("M2: a stand-in needs its line, with a cause its reason allows", () => {
    const it = firstWith(couple({ tiles: ["wild", "hist"], nights: 4, mustDo: ["minneriya"], month: 0 }), (x) => x.substitutions.length > 0);
    const s = it.substitutions[0];
    expect(lineProblems(it, k)).toEqual([]);
    expect(lineProblems({ ...it, provisional: it.provisional.filter((x) => !x.startsWith(`${s.ref}:`)) }, k))
      .toEqual([`stand-in ${s.ref} > ${s.replacedBy} has no line`]);
    const lie = it.provisional.map((x) => (x.startsWith(`${s.ref}:`) ? `${s.ref}: not for young children, ${s.replacedBy} instead` : x));
    expect(lineProblems({ ...it, provisional: lie }, k)).toContain(`line "${s.ref}: not for young children, ${s.replacedBy} instead" has no record that says it`);
  });
});
