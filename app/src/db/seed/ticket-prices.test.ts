import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "./mockup-data.json";
import NEW from "./things-new.json";
import ADDED from "./things-added.json";
import TICKETS from "./ticket-prices.json";

/** Sample ticket prices of included activities (Dulan, 2026-12-04): one list for the seed and the live-database migration (the mockup was removed, Dulan 2026-12-09). */
const list = Object.entries(TICKETS).filter(([k]) => !k.startsWith("_")) as [string, number[]][];
const locked = TICKETS._locked; // parks and rocks: the stop exists only for them, no Remove button (Dulan, 2026-12-04)

describe("ticket prices of included activities", () => {
  it("each is a thing to do, with 3 whole-dollar amounts", () => {
    const ids = new Set([...(data.EXP as { id: string }[]), ...NEW.experiences, ...ADDED.experiences].map((x) => x.id));
    for (const [id, v] of list) {
      expect(ids.has(id), id).toBe(true);
      expect(v.length).toBe(3);
      for (const n of v) expect(Number.isInteger(n) && n >= 0).toBe(true);
    }
    for (const id of locked) expect(TICKETS, id).toHaveProperty(id);
  });
  it("the migration fills the live database with the same prices", () => {
    const sql = readFileSync(new URL("../migrations/0009_ticket_prices.sql", import.meta.url), "utf8"), lockSql = readFileSync(new URL("../migrations/0010_ticket_locked.sql", import.meta.url), "utf8");
    // Kaudulla, included on Little Trackers, is priced the same way in 0043 (builder's call, 2026-12-12).
    const sql38 = ["0038_named_thing_included", "0043_little_trackers"].map((f) => readFileSync(new URL(`../migrations/${f}.sql`, import.meta.url), "utf8")).join("\n"), old = new Set((data.EXP as { id: string }[]).map((x) => x.id));
    // Mulkirigala and the Madu River boat come with migration 0044 (no Elpitiya; no-elpitiya-migration.test.ts checks it against the seed).
    for (const [id, [a, c, g]] of list)
      if (["mulkirigala", "madu-river"].includes(id)) continue;
      else if (old.has(id)) expect(sql).toContain(`SET "ticket_adult_usd" = ${a}, "ticket_child_usd" = ${c}, "ticket_group_usd" = ${g} WHERE "id" = '${id}'`);
      else expect(sql38, id).toContain(`SET "ticket_adult_usd" = ${a}, "ticket_child_usd" = ${c}, "ticket_group_usd" = ${g}, "ticket_locked" = false WHERE "id" = '${id}'`); // named things (Dulan, 2026-12-12)
    expect(lockSql).toContain(`SET "ticket_locked" = true WHERE "id" IN (${locked.map((x) => `'${x}'`).join(", ")})`);
  });
  it("a trip's named thing costs its sample 'On your trip' price: 2 adults pay exactly that price (Dulan, 2026-12-12)", () => {
    type Opt = { experienceId: string; priceFor2Usd: number; extraPersonUsd: number; onTrip?: boolean };
    const opts = [...NEW.options, ...ADDED.options] as Opt[], K = TICKETS as unknown as Record<string, number[]>;
    for (const id of ["sinharaja", "bundala", "esala-perahera", "weligama-surf", "arugam-bay-surf", "anuradhapura", "ravana-falls", "seetha-amman", "kaudulla"]) {
      const o = opts.filter((y) => y.experienceId === id && y.onTrip);
      expect(o.length, id).toBe(1);
      expect(K[id], id).toEqual([o[0].extraPersonUsd, o[0].extraPersonUsd, Math.max(0, o[0].priceFor2Usd - 2 * o[0].extraPersonUsd)]);
      expect(2 * K[id][0] + K[id][2], id).toBe(o[0].priceFor2Usd);
      expect(locked, id).not.toContain(id); // guests can Remove it
    }
    expect(K.sinharaja).toEqual([30, 30, 0]);
    expect(K.bundala).toEqual([15, 15, 55]);
    expect(K["ravana-falls"]).toEqual([0, 0, 0]);
    expect(K.kaudulla).toEqual([30, 30, 35]); // 95 for 2 adults, 30 each more (Little Trackers, 2026-12-12)
  });
});
