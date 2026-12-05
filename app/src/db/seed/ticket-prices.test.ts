import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "./mockup-data.json";
import TICKETS from "./ticket-prices.json";

/** Sample ticket prices of included activities (Dulan, 2026-12-04): one list for the seed, the live-database migration and the mockup. */
const list = Object.entries(TICKETS).filter(([k]) => !k.startsWith("_")) as [string, number[]][];
const locked = TICKETS._locked; // parks and rocks: the stop exists only for them, no Remove button (Dulan, 2026-12-04)

describe("ticket prices of included activities", () => {
  it("each is a thing to do, with 3 whole-dollar amounts", () => {
    const ids = new Set((data.EXP as { id: string }[]).map((x) => x.id));
    for (const [id, v] of list) {
      expect(ids.has(id), id).toBe(true);
      expect(v.length).toBe(3);
      for (const n of v) expect(Number.isInteger(n) && n >= 0).toBe(true);
    }
    for (const id of locked) expect(TICKETS, id).toHaveProperty(id);
  });
  it("the migration fills the live database with the same prices", () => {
    const sql = readFileSync(new URL("../migrations/0009_ticket_prices.sql", import.meta.url), "utf8"), lockSql = readFileSync(new URL("../migrations/0010_ticket_locked.sql", import.meta.url), "utf8");
    for (const [id, [a, c, g]] of list)
      expect(sql).toContain(`SET "ticket_adult_usd" = ${a}, "ticket_child_usd" = ${c}, "ticket_group_usd" = ${g} WHERE "id" = '${id}'`);
    expect(lockSql).toContain(`SET "ticket_locked" = true WHERE "id" IN (${locked.map((x) => `'${x}'`).join(", ")})`);
  });
  it("the mockup uses the same prices", () => {
    const html = readFileSync(new URL("../../../../website/fresh-short.html", import.meta.url), "utf8");
    const tkt = JSON.parse(html.match(/const TKT=(\{[^}]*\})/)![1].replace(/(\w+):/g, '"$1":')) as Record<string, number[]>;
    for (const [id, v] of list) expect(tkt[id], id).toEqual(v);
    for (const [id, v] of Object.entries(tkt)) if (v.some((n) => n)) expect(TICKETS, id).toHaveProperty(id);
    expect(JSON.parse(html.match(/const TKTLOCK=(\[[^\]]*\])/)![1])).toEqual(locked);
  });
});
