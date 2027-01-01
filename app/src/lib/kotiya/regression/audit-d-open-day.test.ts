// Regression audit D (independent mid-implementation audit, 2026-12-28): a must-do closed in the arrival month was swapped for its
// open alternative though it is open on a later day of the trip. Couple, Wildlife, 10 nights, arrival 25 October 2026, must-do
// Yala (closed September and October): Best match slept at Yala on 1-2 November, when Yala is open, yet planned Udawalawe
// instead ("closed"), and the checker took it (closed on any day of the trip was enough).
// Fix (Dulan 2026-12-28, "Plan Yala on open day"): each day is judged by its own date; the must-do is planned on an open day first,
// the open alternative only when it is closed on every day it could be done (a day at a stop that lists it, or the move day that
// leaves one); the checker counts those days itself (shutOnTrip). With no start date (month only) every day is in the arrival
// month: the month-level reading, as before.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { closedIn, type Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import { monthOfDay } from "../dates";
import type { Itinerary } from "../types";
import { validateResult } from "../validate/result";
import { validate } from "../validate/validate";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const wild = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["wild"], nights: 10, month: 9, start: null, mustDo: ["yala"], ...o });
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
/** The days the thing is planned on, as "day n month m". */
const planned = (it: Itinerary, id: string) => it.days.filter((d) => d.items.some((i) => i.thing === id)).map((d) => ({ n: d.n, m: monthOfDay(it.start, it.month, d.n) }));
const honest = (a: Answers, r: PlanResult) => {
  expect(r.options.length, JSON.stringify(a)).toBeGreaterThan(0);
  for (const o of r.options) expect(validate(o.itinerary, k, guestAt(a, o.itinerary.totalNights)), JSON.stringify(a)).toEqual([]);
  expect(validateResult(r.options, k, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, r)).toEqual([]);
};

describe("audit D: a must-do closed on arrival is planned on an open day first", () => {
  it("Yala, arrival 25 October, 10 nights: planned in November at Yala, not swapped for Udawalawe", () => {
    expect(closedIn(k.things.yala, 9)).toBe(true);
    expect(closedIn(k.things.yala, 10)).toBe(false);
    const a = wild({ start: "2026-10-25" });
    const r = planTrips(a, k);
    honest(a, r);
    const best = r.options[0].itinerary;
    expect(best.substitutions.filter((s) => s.ref === "yala")).toEqual([]);
    const on = planned(best, "yala");
    expect(on.length).toBeGreaterThan(0);
    for (const x of on) expect(x.m, `day ${x.n}`).toBe(10);
    expect(planned(best, "udawalawe")).toEqual([]);
    // every option keeps Yala itself
    for (const o of r.options) expect(o.itinerary.substitutions.filter((s) => s.ref === "yala"), o.role).toEqual([]);
  }, 120_000);

  it("forged: Udawalawe in Yala's place on that trip, though Yala is open on its November days, is refused (mustDoKept)", () => {
    const a = wild({ start: "2026-10-25" });
    const it0 = planTrips(a, k).options[0].itinerary;
    const forged: Itinerary = {
      ...it0,
      days: it0.days.map((d) => ({ ...d, items: d.items.map((i) => (i.thing === "yala" ? { ...i, thing: "udawalawe" } : i)) })),
      substitutions: [...it0.substitutions, { kind: "mustDo", ref: "yala", replacedBy: "udawalawe", reason: "closed", authority: "rule" }],
    };
    expect(validate(forged, k, guestAt(a, forged.totalNights)).map((v) => `${v.rule} ${v.at}`)).toContain("mustDoKept yala");
    // the same trip with Yala dropped and "closed" said: refused too (Yala is open on a day it could be done)
    const said: Itinerary = {
      ...it0,
      days: it0.days.map((d) => ({ ...d, items: d.items.filter((i) => i.thing !== "yala") })),
      unresolved: [...it0.unresolved, { kind: "mustDo", ref: "yala", reason: "closed" }],
    };
    expect(validate(said, k, guestAt(a, said.totalNights)).map((v) => v.rule)).toContain("mustDoKept");
    // with no start date (October only) the month-level reading holds: the swap is true
    const m = wild({});
    const rm = planTrips(m, k);
    honest(m, rm);
    expect(rm.options[0].itinerary.substitutions).toContainEqual({ kind: "mustDo", ref: "yala", replacedBy: "udawalawe", reason: "closed", authority: "rule" });
  }, 120_000);

  it("the reverse: open on arrival, closed later: never planned on a closed day; the swap only when every day at Yala is closed", () => {
    for (const start of ["2026-08-25", "2026-08-27", "2026-08-29", "2026-08-30"]) for (const nights of [7, 10]) {
      const a = wild({ start, month: 7, nights });
      const r = planTrips(a, k);
      honest(a, r);
      for (const o of r.options) {
        for (const x of planned(o.itinerary, "yala")) expect(closedIn(k.things.yala, x.m!), `${start} ${nights} N ${o.role} day ${x.n}`).toBe(false);
        // a swap only when no day at Yala (or leaving it) is open
        if (o.itinerary.substitutions.some((s) => s.ref === "yala")) {
          const atYala = o.itinerary.days.slice(0, -1).filter((d) => d.stop === "yala" || (d.from === "yala" && d.n > 1));
          expect(atYala.length).toBeGreaterThan(0);
          for (const d of atYala) expect(closedIn(k.things.yala, monthOfDay(start, 7, d.n)!), `${start} ${nights} N ${o.role} day ${d.n}`).toBe(true);
        }
      }
    }
  }, 300_000);

  // audit D review, minor 1 (Dulan's words: the alternative "only when no open day FITS"): open on some days it could be done, but
  // none of them fits it. Couple, Wildlife, 5 nights, arrival 28 October 2027: Yala's days are in October (closed) and on 1-2
  // November (open), and the November days do not take it. Before: "does not fit" and nothing in its place; now Udawalawe.
  it("open on some days but no open day fits: its open alternative, and the checker proves no open day takes it", () => {
    const a = wild({ nights: 5, start: "2027-10-28" });
    const r = planTrips(a, k);
    honest(a, r);
    const it0 = r.options[0].itinerary;
    expect(planned(it0, "yala")).toEqual([]);
    expect(it0.substitutions.filter((s) => s.ref === "yala").map((s) => [s.replacedBy, s.reason])).toEqual([["udawalawe", "noOpenDay"]]);
    expect(planned(it0, "udawalawe").length).toBeGreaterThan(0);
    // some of Yala's days on the trip are open: it is not closed on all of them
    expect(it0.days.some((d) => { const m = monthOfDay(it0.start, it0.month, d.n); return m != null && !closedIn(k.things.yala, m); })).toBe(true);
    // the same trip a week later (every day open): the stand-in is refused
    const g = guestAt({ ...a, start: "2027-11-04", month: 10 }, it0.totalNights);
    expect(validate({ ...it0, start: "2027-11-04", month: 10 }, k, g).map((v) => v.rule)).toContain("mustDoKept");
  });
});
