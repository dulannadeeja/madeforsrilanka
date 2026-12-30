// Regression WP1-02 (S06-05, Q06.2, audit A01; reproduced in research/kotiya-2/wp0/evidence/audit-A01.test.ts): the arrival
// month was used for the whole trip, so a trip from 24 April planned things on 1-3 May when they are closed, and the checker
// passed a corrupted trip with whale watching on 3 May.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { closedIn, type Knowledge } from "../knowledge/types";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { validate } from "../validate/validate";
import { monthOfDay } from "../dates";
import { candidateRoutes } from "../routing/routes";
import { splitNights } from "../nights/split";
import { scheduleDays } from "../schedule/days";
import { buildItinerary } from "../repair/repair";
import { scoreItinerary } from "../rank/score";
import type { Itinerary } from "../types";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const a = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: null, start: null, ...o });
const closedDays = (it: Itinerary) => it.days.flatMap((d) => d.items.filter((i) => {
  const t = k.things[i.thing];
  return t && closedIn(t, monthOfDay(it.start, it.month, d.n)!);
}).map((i) => `day ${d.n} ${i.thing}`));

describe("S06-05 every day is judged by its own date", () => {
  it("openInMonth: the planner puts no thing on a day whose own month is closed (month and year ends)", () => {
    const cases: [string, string[], number][] = [
      ["2026-04-24", ["beach"], 10], ["2026-04-24", ["wild"], 10], ["2026-08-25", ["wild"], 10], ["2026-12-26", ["wild"], 12],
      ["2026-03-27", ["beach"], 12], ["2026-09-26", ["wild"], 10], ["2026-10-25", ["beach"], 10],
    ];
    const hits = cases.flatMap(([start, tiles, nights]) =>
      planTrips(a({ start, tiles, nights }), k).options.flatMap((o) => closedDays(o.itinerary).map((h) => `${start} ${tiles} ${o.role}: ${h}`)));
    expect(hits).toEqual([]);
  }, 120_000);

  it("openInMonth: the checker rejects whale watching put on 3 May in a trip that starts on 28 April", () => {
    const ans = a({ start: "2026-04-28", tiles: ["beach"], nights: 8 });
    const it0: Itinerary = structuredClone(planTrips(ans, k).options[0].itinerary);
    it0.days[5].items = [{ thing: "whales", slot: "sunrise", minutes: 0, kind: "included" }]; // day 6 = 3 May
    const v = validate(it0, k, guestOf({ ...toProfile(ans), nights: it0.totalNights }));
    expect(v.some((x) => x.rule === "openInMonth")).toBe(true);
  }, 120_000);

  it("openInMonth: the day builder alone (before any repair) puts no thing on a day whose own month is closed", () => {
    const p = { ...toProfile(a({ start: "2026-04-24", tiles: ["beach"], nights: 10 })), nights: 10 };
    const hits: string[] = [];
    for (const r of candidateRoutes(p, k).slice(0, 25)) {
      const nights = splitNights(r, p, k)[0];
      if (!nights) continue;
      for (const d of scheduleDays(r, nights, p, k).days) {
        const m = monthOfDay(p.start, p.month, d.n)!;
        for (const i of d.items) if (k.things[i.thing] && closedIn(k.things[i.thing], m)) hits.push(`${r.bases.map((b) => b.stop).join(">")} day ${d.n} ${i.thing}`);
      }
    }
    expect(hits).toEqual([]);
  }, 120_000);

  it("season: each night is scored in its own month, so nights in May count May's scores", () => {
    // the same trip, once dated from 24 April (its last nights fall in May) and once with April only
    const p = { ...toProfile(a({ start: "2026-04-24", tiles: ["beach"], nights: 10 })), nights: 10 };
    const r = candidateRoutes(p, k).find((x) => buildItinerary(x, p, k))!;
    const it0 = buildItinerary(r, p, k)!.itinerary;
    const dated = scoreItinerary(it0, r, p, k).parts.season;
    const aprilOnly = scoreItinerary({ ...it0, start: null }, r, { ...p, start: null }, k).parts.season;
    // by hand: mean over the nights of each night's stop score in that night's own month
    let sum = 0, n = 0, night = 0;
    for (const st of it0.stays) {
      for (let j = night + 1; j <= night + st.nights; j++) {
        if (st.stop === "airport") continue;
        sum += k.stops[st.stop]?.months[monthOfDay(p.start, p.month, j)!]?.score ?? 100; n++;
      }
      night += st.nights;
    }
    expect(dated).toBeCloseTo(Math.min(1, sum / n / 100), 6);
    expect(dated).not.toBeCloseTo(aprilOnly, 6);
  }, 120_000);
});
