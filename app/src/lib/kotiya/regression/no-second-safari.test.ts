// Regression "No second safari" (Dulan 2026-12-29). A closed must-do was counted as kept by a stand-in that was already in the trip
// for another reason: the scheduler took a must-do whose id was already planned as kept (`used.includes(id)`), so a closed must-do
// whose stand-in was the guest's own later must-do was "done as" it, and the checker's swapKept took any planned stand-in. With
// today's data every stand-in sorts before its must-do, so the scheduler did not hit it on real answers; with a stand-in that sorts
// after (Hurulu closed in August with Minneriya as its stand-in, below) it did.
// Fix: a stand-in is never a thing already planned nor another of the guest's must-dos (the scheduler and repair); when no other
// open stand-in is free, the must-do gets its honest "closed" record. The checker counts it itself: a stand-in kept for a must-do
// is not another of the guest's must-dos and stands in for that must-do only.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { closedIn, type Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips, type PlanResult } from "../plan";
import type { Itinerary } from "../types";
import { validateResult } from "../validate/result";
import { validate } from "../validate/validate";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);

const wild = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["wild"], nights: 7, month: 8, start: null, mustDo: ["yala"], ...o });
const guestAt = (a: Answers, n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
const honest = (a: Answers, r: PlanResult, kn: Knowledge = k) => {
  expect(r.options.length, JSON.stringify(a)).toBeGreaterThan(0);
  for (const o of r.options) expect(validate(o.itinerary, kn, guestAt(a, o.itinerary.totalNights)), `${o.role} ${JSON.stringify(a)}`).toEqual([]);
  expect(validateResult(r.options, kn, guestAt(a, r.options[0].itinerary.totalNights), r.evidence, r)).toEqual([]);
};
const planned = (it: Itinerary, id: string) => it.days.some((d) => d.items.some((i) => i.thing === id));

describe("no second safari: a closed must-do is not kept by a stand-in planned for another reason", () => {
  it("Hurulu closed (test data, Minneriya its only stand-in), must-dos Hurulu + Minneriya: Hurulu gets an honest 'closed'", () => {
    const hurulu = { ...k.things.hurulu, months: [...Array(12).keys()].filter((m) => m !== 7), openInstead: ["minneriya"] };
    const k2: Knowledge = { ...k, things: { ...k.things, hurulu } };
    expect(closedIn(k2.things.hurulu, 7)).toBe(true);
    expect(closedIn(k2.things.minneriya, 7)).toBe(false);
    for (const nights of [5, 7, 10]) {
      const a = wild({ month: 7, nights, mustDo: ["hurulu", "minneriya"] });
      const r = planTrips(a, k2);
      honest(a, r, k2);
      expect(planned(r.options[0].itinerary, "minneriya"), `${nights} best`).toBe(true);
      for (const o of r.options) {
        const it = o.itinerary;
        expect(it.substitutions.filter((s) => s.ref === "hurulu"), `${nights} ${o.role}`).toEqual([]);
        expect(it.unresolved.filter((u) => u.kind === "mustDo" && u.ref === "hurulu").map((u) => u.reason), `${nights} ${o.role}`).toEqual(["closed"]);
      }
    }
  }, 120_000);

  it("real data, must-dos Udawalawe + Yala in September: Yala is not 'done as' Udawalawe; it says closed", () => {
    expect(k.things.yala.openInstead).toEqual(["udawalawe"]);
    const a = wild({ mustDo: ["udawalawe", "yala"] });
    const r = planTrips(a, k);
    honest(a, r);
    for (const o of r.options) {
      expect(o.itinerary.substitutions.filter((s) => s.ref === "yala"), o.role).toEqual([]);
      expect(o.itinerary.unresolved.filter((u) => u.kind === "mustDo" && u.ref === "yala").map((u) => u.reason), o.role).toEqual(["closed"]);
    }
  }, 120_000);

  it("forged: Yala 'done as' Udawalawe, the guest's own must-do, is refused (mustDoKept)", () => {
    const a = wild({ mustDo: ["udawalawe", "yala"] });
    const it0 = planTrips(a, k).options[0].itinerary;
    expect(planned(it0, "udawalawe")).toBe(true);
    const forged: Itinerary = {
      ...it0,
      unresolved: it0.unresolved.filter((u) => u.ref !== "yala"),
      substitutions: [...it0.substitutions, { kind: "mustDo", ref: "yala", replacedBy: "udawalawe", reason: "closed", authority: "rule" }],
    };
    expect(validate(forged, k, guestAt(a, forged.totalNights)).map((v) => `${v.rule} ${v.at}`)).toContain("mustDoKept yala");
    // the same stand-in for Yala alone is still kept
    const alone: Answers = wild({ mustDo: ["yala"] });
    expect(validate(forged, k, guestAt(alone, forged.totalNights)).map((v) => v.rule)).not.toContain("mustDoKept");
  }, 120_000);

  it("forged: one stand-in claimed by two must-dos keeps neither", () => {
    const a = wild({ mustDo: ["yala"] });
    const it0 = planTrips(a, k).options[0].itinerary;
    expect(it0.substitutions).toContainEqual({ kind: "mustDo", ref: "yala", replacedBy: "udawalawe", reason: "closed", authority: "rule" });
    // a test knowledge where Udawalawe is also the stand-in of a closed Wilpattu
    const k2: Knowledge = { ...k, things: { ...k.things, wilpattu: { ...k.things.wilpattu, months: [0], monthScores: {}, openInstead: ["udawalawe"] } } };
    const forged: Itinerary = { ...it0, substitutions: [...it0.substitutions, { kind: "mustDo", ref: "wilpattu", replacedBy: "udawalawe", reason: "closed", authority: "rule" }] };
    const g = { ...guestAt(a, it0.totalNights), mustDo: ["wilpattu", "yala"] };
    const at = validate(forged, k2, g).filter((v) => v.rule === "mustDoKept").map((v) => v.at);
    expect(at).toContain("yala");
    expect(at).toContain("wilpattu");
    expect(validate(it0, k, guestAt(a, it0.totalNights))).toEqual([]);
  }, 120_000);

  it("control: must-do Yala alone in September still gets Udawalawe as its stand-in", () => {
    for (const nights of [5, 7, 10]) {
      const a = wild({ nights });
      const r = planTrips(a, k);
      honest(a, r);
      for (const o of r.options) {
        expect(o.itinerary.substitutions, `${nights} ${o.role}`).toEqual([{ kind: "mustDo", ref: "yala", replacedBy: "udawalawe", reason: "closed", authority: "rule" }]);
        expect(planned(o.itinerary, "udawalawe"), `${nights} ${o.role}`).toBe(true);
      }
    }
  }, 120_000);
});
