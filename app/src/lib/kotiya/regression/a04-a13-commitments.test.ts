// Regression WP1-05 (R10.05, Q12.5; audits A04 and A13, reproduced in research/kotiya-2/wp0/evidence/audit-A04.test.ts and
// audit-A13.test.ts).
// A04: a must-do counted as kept on free text: any "<id>: <words>" line, or "<id>: … <x> instead" with <x> not in the days.
// A13: the 2 extras per stop were picked by value only; 38% fitted no day of their stay.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { slotDay } from "../schedule/slot-day";
import type { Itinerary } from "../types";
import { loadData } from "../schedule/load";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const base = (over: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...over });
const planned = (it: Itinerary) => new Set(it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)));

describe("R10.05 a must-do is kept only by a real planned occurrence (A04)", () => {
  it("mustDoKept: the evidence cases fail — the must-do taken out with an invented 'instead' line, or with 'sigiriya: x'", () => {
    const a = base({ mustDo: ["sigiriya"] });
    const it0 = structuredClone(planTrips(a, k).options[0].itinerary);
    expect(planned(it0).has("sigiriya")).toBe(true);
    for (const d of it0.days) d.items = d.items.filter((i) => i.thing !== "sigiriya");
    const g = guestOf({ ...toProfile(a), nights: it0.totalNights });
    for (const line of ["sigiriya: closed in the trip's month, no-such-thing instead", "sigiriya: x"]) {
      const v = validate({ ...it0, provisional: [...it0.provisional, line] }, k, g);
      expect(v.some((x) => x.rule === "mustDoKept"), line).toBe(true);
    }
    // a typed record that is not true fails too: Sigiriya is open in January and suits these guests
    const lie = validate({ ...it0, unresolved: [{ kind: "mustDo", ref: "sigiriya", reason: "closed" }] }, k, g);
    expect(lie.some((x) => x.rule === "mustDoKept")).toBe(true);
    const ghost = validate({ ...it0, substitutions: [{ kind: "mustDo", ref: "sigiriya", replacedBy: "no-such-thing", reason: "closed", authority: "rule" }] }, k, g);
    expect(ghost.some((x) => x.rule === "mustDoKept")).toBe(true);
  }, 120_000);

  it("every must-do of every option is planned, or done by a planned stand-in, or has a typed reason; 'exact' only when all are done", () => {
    // closed in some months (Minneriya), Hard (Sigiriya with No hard climbs), age-limited and far things, over groups and months
    const cases: Answers[] = [];
    for (const month of [0, 4, 8, 10]) {
      cases.push(base({ month, tiles: ["wild"], mustDo: ["minneriya"] }));
      cases.push(base({ month, mustDo: ["sigiriya"], needs: ["noclimb"] }));
      cases.push(base({ month, who: "family", ages: [40, 38, 6, 4], tiles: ["beach"], mustDo: ["whales", "sigiriya"] }));
      cases.push(base({ month, nights: 3, tiles: ["beach"], mustDo: ["sigiriya", "yala"] }));
    }
    let swaps = 0, misses = 0;
    for (const a of cases) {
      const r = planTrips(a, k);
      for (const o of r.options) {
        const it = o.itinerary, ids = planned(it);
        for (const m of a.mustDo ?? []) {
          const swap = it.substitutions.find((s) => s.ref === m);
          const miss = it.unresolved.find((u) => u.kind === "mustDo" && u.ref === m);
          if (swap) { swaps++; expect(ids.has(swap.replacedBy), `${m} -> ${swap.replacedBy}`).toBe(true); }
          if (miss) misses++;
          expect(ids.has(m) || !!swap || !!miss, `${JSON.stringify(a)}: ${m}`).toBe(true);
        }
      }
      if (r.status === "exact") {
        const best = r.options[0].itinerary, ids = planned(best);
        for (const m of a.mustDo ?? []) expect(ids.has(m) || best.substitutions.some((s) => s.ref === m && ids.has(s.replacedBy)), `exact keeps ${m}`).toBe(true);
      }
    }
    // the cases reach both paths
    expect(swaps).toBeGreaterThan(0);
    expect(misses).toBeGreaterThan(0);
  }, 300_000);
});

const WHO: [Answers["who"], number[]][] = [["couple", [35, 33]], ["family", [40, 38, 10, 7]], ["slow", [68, 66]], ["friends", [28, 29, 30]], ["honeymoon", [30, 29]], ["solo", [30]]];
const TILES = [["hist"], ["wild"], ["beach"], ["tea"], ["adv"], ["loc"], ["ayur"], ["coastal"], ["hist", "wild", "beach"], ["tea", "adv"], ["wild", "beach"], []];
/** The WP0 evidence grid: 8 months × 12 tile sets × 6 groups, every 6th (96 answers). */
function grid(): Answers[] {
  const nights = [3, 5, 7, 8, 10, 12, 14, 18, 21];
  const out: Answers[] = [];
  let i = 0;
  for (const month of [0, 2, 4, 6, 7, 8, 10, 11]) for (const tiles of TILES) for (const [who, ages] of WHO) out.push({ who, ages, tiles, nights: nights[i++ % nights.length], month, start: null });
  return out.filter((_, j) => j % 6 === 0);
}

describe("S03-04 an extra is offered only when a day of its stay can take it (A13)", () => {
  it("every extra fits one day of its stay (not the free day, not the flight home) and the trip still passes every hard rule", () => {
    const data = loadData(k);
    const bad: string[] = [];
    let total = 0;
    for (const a of grid()) for (const o of planTrips(a, k).options) {
      const it = o.itinerary;
      const g = guestOf({ ...toProfile(a), nights: it.totalNights });
      for (const [stop, ids] of Object.entries(o.extras)) for (const id of ids) {
        total++;
        const days = it.days.filter((d) => d.stop === stop && d.n !== it.days.length && !d.items.some((i) => i.kind === "free"));
        const ok = days.some((d) => {
          const day = slotDay({ ...d, items: [...d.items, { thing: id, slot: "any", minutes: 0, kind: "extra" }] }, k, data);
          // an extra whose main tag is a picked tile the trip says it could not serve ("noFit": nothing fits at the guest's pace) serves
          // it once the guest adds it, so that record goes (repair counts the records again from the days; WP1-12 review 2b)
          const unresolved = it.unresolved.filter((u) => !(u.kind === "tile" && u.reason !== "noStop" && k.things[id]?.tags[u.ref] === "primary"));
          return validate({ ...it, unresolved, days: it.days.map((x) => (x.n === d.n ? day : x)) }, k, g).length === 0;
        });
        if (!ok) bad.push(`${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N m${a.month} ${o.role}: ${id} at ${stop}`);
      }
    }
    expect(total).toBeGreaterThan(100);
    expect(bad.slice(0, 10)).toEqual([]);
  }, 600_000);
});
