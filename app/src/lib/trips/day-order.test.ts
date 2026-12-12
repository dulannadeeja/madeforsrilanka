import { describe, expect, it } from "vitest";
import { orderDay, type OrderData } from "./day-order";

// The order of things in a day (decisions.md 2026-12-06). Sample things.
const T = (slot: string, time: string, o: Partial<{ alt: string; fixed: boolean; hard: boolean }> = {}) =>
  ({ slot, slotAlt: o.alt ?? null, slotFixed: !!o.fixed, effort: o.hard ? "Hard" : "Easy", timeText: time, driveStop: "b", driveMinutes: 0 });
const D: OrderData = { legs: { "a|b": { km: 150, minutes: 240 } }, coords: {}, things: {
  rise: T("sunrise", "2 h"), rock: T("sunrise", "5 h", { hard: true }), peak: T("sunrise", "3 h", { hard: true }), view: T("morning", "1 h"),
  show: T("evening", "1 h", { fixed: true }), drums: T("evening", "2 h", { fixed: true }), safari: T("sunrise", "4 h", { alt: "afternoon", fixed: true }) } };
const ids = (r: ReturnType<typeof orderDay>) => r.placed.map((p) => `${p.next ? "next " : ""}${p.day}:${p.slot}:${p.id}`);

describe("the order of a day", () => {
  it("on a travel day the drive takes the morning; a morning thing moves later", () => {
    expect(ids(orderDay({ dayLabel: "Day 2", from: "a", to: "b" }, [], ["view"], D))).toEqual(["0:midday:view"]); // arrive about noon
  });
  it("a short sunrise thing can happen the next morning, before the next drive", () => {
    const r = orderDay({ dayLabel: "Day 2", from: "a", to: "b" }, [], ["rise"], D);
    expect(ids(r)).toEqual(["next 0:sunrise:rise"]);
  });
  it("a long sunrise thing on a travel day does not fit and says the drive is why", () => {
    expect(orderDay({ dayLabel: "Day 2", from: "a", to: "b" }, [], ["rock"], D).clashes).toEqual([{ id: "rock", why: "late" }]);
  });
  it("short things share the evening; fixed times first; sorted by slot", () => {
    expect(ids(orderDay({ dayLabel: "Day 2", from: "b", to: "b" }, ["view"], ["show", "drums"], D))).toEqual(["0:morning:view", "0:evening:show", "0:evening:drums"]);
  });
  it("a stay of several nights spreads things; never two hard things on one day", () => {
    expect(ids(orderDay({ dayLabel: "Day 2–3", from: "b", to: "b" }, ["rock"], ["peak"], D))).toEqual(["0:sunrise:rock", "1:sunrise:peak"]);
    expect(orderDay({ dayLabel: "Day 2", from: "b", to: "b" }, ["rock"], ["peak"], D, { nextMorning: false }).clashes).toEqual([{ id: "peak", why: "hard" }]);
  });
  it("our planned things are trusted: they never clash", () => {
    const r = orderDay({ dayLabel: "Day 2", from: "a", to: "b" }, ["rock", "safari"], [], D);
    expect(r.clashes).toEqual([]);
    expect(r.placed.map((p) => p.id).sort()).toEqual(["rock", "safari"]);
  });
});

describe("slots in the live database", () => {
  it("migration 0031 fills the same slots as the seed", async () => {
    const { readFileSync } = await import("node:fs"), S = (await import("@/db/seed/slots.json")).default as Record<string, unknown>;
    const sql = readFileSync(new URL("../../db/migrations/0031_thing_slots.sql", import.meta.url), "utf8");
    const later = new Set((await import("@/db/seed/things-added.json")).default.experiences.map((x: { id: string }) => x.id)); // added later with their slot (migration 0037)
    for (const [id, v] of Object.entries(S)) {
      if (!Array.isArray(v) || later.has(id)) continue;
      const [a, b, f] = v as [string, string | null, number];
      expect(sql).toContain(`SET "slot" = '${a}', "slot_alt" = ${b ? `'${b}'` : "NULL"}, "slot_fixed" = ${f ? "true" : "false"} WHERE "id" = '${id}'`);
    }
  });
});
