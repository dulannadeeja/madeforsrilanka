// WP2-05 coordinator steps (12-wp2-plan.md ticket 4, audit H): every change to a candidate trip is an operation with a
// revision and a reason, and a trip's operations replay to the same trip.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "./knowledge/load";
import type { Knowledge } from "./knowledge/types";
import { contentOf, logged, made, replayOps } from "./ops";
import { planTrips } from "./plan";
import { forGuest } from "./serve/serve";
import type { Itinerary, ItineraryDay } from "./types";

const day = (n: number, things: string[], slot = "morning"): ItineraryDay => ({
  n, stop: "kandy", from: "kandy", driveMin: 0,
  items: things.map((thing) => ({ thing, slot, minutes: 60, kind: "included" as const })),
});
const base = (): Itinerary => ({
  id: "x",
  ...made(
    {
      source: { kind: "built", skeleton: "s" }, name: "N", plainLine: "L", start: null, month: 0, totalNights: 2,
      stays: [{ stop: "kandy", nights: 2, transport: "driver", hotel: null }],
      days: [day(1, ["temple", "garden"]), day(2, ["dance"]), day(3, [])],
      provisional: [], substitutions: [], unresolved: [], rulesVersion: "r", dataVersion: "d", algoVersion: "a",
    },
    "build",
    "build s 2",
  ),
});
const days = (it: Itinerary, d: ItineraryDay[]) => ({ ...it, days: d });

describe("WP2-05 operations", () => {
  it("WP2-05: operation 0 holds the whole trip; a change logs only what changed, with the next revision", () => {
    const b = base();
    expect([b.revision, b.ops.length, b.ops[0].kind, b.ops[0].why]).toEqual([0, 1, "build", "build s 2"]);
    expect(replayOps(b.ops)).toEqual(contentOf(b));
    const c = logged(b, days(b, [day(1, ["temple"]), day(2, ["dance"]), day(3, [])]), "repair day", ["dayLimit 1"]);
    expect(c.revision).toBe(1);
    expect(c.ops[1]).toEqual({ rev: 1, kind: "cut", why: "repair day", rules: ["dayLimit 1"], things: ["garden"], set: { days: c.days } });
    expect(replayOps(c.ops)).toEqual(contentOf(c));
  });

  it("WP2-05: each kind is named from what changed: move, add, swap, slot, restay, record", () => {
    const b = base();
    const kind = (after: Itinerary) => logged(b, after, "t").ops.at(-1)!;
    expect(kind(days(b, [day(1, ["temple"]), day(2, ["dance", "garden"]), day(3, [])]))).toMatchObject({ kind: "move", things: ["garden"] });
    expect(kind(days(b, [day(1, ["temple", "garden", "spice"]), day(2, ["dance"]), day(3, [])]))).toMatchObject({ kind: "add", things: ["spice"] });
    expect(kind(days(b, [day(1, ["temple", "spice"]), day(2, ["dance"]), day(3, [])]))).toMatchObject({ kind: "swap", things: ["garden", "spice"] });
    expect(kind({ ...b, substitutions: [{ kind: "mustDo", ref: "garden", replacedBy: "spice", reason: "closed", authority: "rule" }], days: [day(1, ["temple", "spice"]), day(2, ["dance"]), day(3, [])] }))
      .toMatchObject({ kind: "swap", things: ["garden", "spice"] });
    expect(kind(days(b, [day(1, ["temple", "garden"], "evening"), day(2, ["dance"]), day(3, [])]))).toMatchObject({ kind: "slot", things: [] });
    expect(kind({ ...b, stays: [{ stop: "kandy", nights: 1, transport: "driver", hotel: null }] })).toMatchObject({ kind: "restay" });
    // a move and a cut in one round: a move, listing both things
    expect(kind(days(b, [day(1, []), day(2, ["dance", "garden"]), day(3, [])]))).toMatchObject({ kind: "move", things: ["garden", "temple"] });
    expect(kind({ ...b, provisional: ["kandy: a line"] })).toMatchObject({ kind: "record", set: { provisional: ["kandy: a line"] } });
  });

  it("WP2-05: no change, no operation; a log that skips a revision is refused", () => {
    const b = base();
    const same = logged(b, { ...b }, "refresh");
    expect([same.revision, same.ops]).toEqual([0, b.ops]);
    const c = logged(b, { ...b, name: "M" }, "t");
    expect(() => replayOps([c.ops[1]])).toThrow();
    expect(() => replayOps([c.ops[0], { ...c.ops[1], rev: 2 }])).toThrow();
    expect(() => replayOps([])).toThrow();
  });
});

describe("WP2-05 operations in planTrips", () => {
  let k: Knowledge;
  beforeAll(async () => {
    k = await loadKnowledge(await getDb());
  }, 120_000);

  it("WP2-05: a record the planner adds after the search is an operation: the same id, a new revision", () => {
    const a = { who: "couple" as const, ages: [35, 33], tiles: ["hist"], nights: 3, month: 0, start: null, include: ["kalpitiya", "arugam"] };
    const r = planTrips(a, k);
    const o = r.options.find((x) => x.itinerary.ops.some((op) => op.why === "records include"))!;
    expect(o, "an option with the asked stops' records").toBeDefined();
    const op = o.itinerary.ops.find((x) => x.why === "records include")!;
    expect(op.kind).toBe("record");
    expect(Object.keys(op.set).sort()).toEqual(["provisional", "unresolved"]);
    expect(o.itinerary.revision).toBeGreaterThan(0);
    expect(replayOps(o.itinerary.ops)).toEqual(contentOf(o.itinerary));
  });

  it("WP2-05: the guest's browser gets the revision, not the change log", () => {
    const r = planTrips({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null }, k);
    for (const o of forGuest(r).options) {
      expect(o.itinerary.ops).toEqual([]);
      expect(o.itinerary.revision).toBeGreaterThanOrEqual(0);
    }
    expect(r.options.every((o) => o.itinerary.ops.length > 0)).toBe(true);
  });
});
