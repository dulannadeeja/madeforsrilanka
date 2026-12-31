// WP1-03 (S10-11, Q06.9, audit A11): what a stop or thing with no season data counts. Dulan 2026-12-19 (replaces his WP0 answer 1
// "Unknown, to check" of the same day): "If no season data count it as always open", with a full score. The score part is
// replaced by Dulan 2026-12-31 (WP2-04, "Count it as OK, 75", confirmed against this rule): open in every month as before,
// but a month score we do not have counts 75 (OK), so a thing known to be great comes first. These tests pin that rule.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import { closedIn, plannable, type Knowledge } from "../knowledge/types";
import { toProfile, type Answers } from "../profile/profile";
import { planTrips } from "../plan";
import { candidateRoutes, nearThings } from "../routing/routes";
import { buildItinerary } from "../repair/repair";
import { scoreItinerary } from "../rank/score";
import { validate } from "../validate/validate";
import { guestOf } from "../profile/profile";

let k: Knowledge;
beforeAll(async () => { k = await loadKnowledge(await getDb()); }, 120_000);
const a = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["beach"], nights: 7, month: 5, start: null, ...o });
const noStopRows = (kk: Knowledge): Knowledge => ({ ...kk, stops: Object.fromEntries(Object.entries(kk.stops).map(([id, s]) => [id, { ...s, months: {} }])) });
const noData = () => Object.values(k.things).filter((t) => plannable(t) && !Object.keys(t.monthScores).length && t.months == null);

describe("S10-11 no season data = always open (Dulan 2026-12-19), an OK score (Dulan 2026-12-31)", () => {
  it("seasonNoData: a thing with no season data is open in every month", () => {
    const ids = noData();
    expect(ids.length).toBeGreaterThan(0);
    for (const t of ids) for (let m = 0; m < 12; m++) expect(closedIn(t, m)).toBe(false);
  }, 120_000);

  it("seasonNoData: a thing with no season data counts an OK month score (75) when Kotiya places nights", () => {
    const ids = new Set(noData().map((t) => t.id));
    for (const month of [0, 5, 9]) {
      const near = Object.values(nearThings({ ...toProfile(a({ month })), nights: 7 }, k)).flat();
      const hits = near.filter((x) => ids.has(x.id));
      expect(hits.length).toBeGreaterThan(0);
      for (const x of hits) expect(x.score).toBe(75);
    }
  }, 120_000);

  it("seasonNoData: a stop with no month rows counts an OK season score (0.75) and is never closed", () => {
    const p = { ...toProfile(a({})), nights: 7 };
    const r = candidateRoutes(p, k).find((x) => buildItinerary(x, p, k))!;
    const it0 = buildItinerary(r, p, k)!.itinerary;
    const kk = noStopRows(k);
    expect(scoreItinerary(it0, r, p, kk).parts.season).toBeCloseTo(0.75, 10);
    expect(validate(it0, kk, guestOf(p)).filter((v) => v.rule === "openInMonth")).toEqual([]);
  }, 120_000);

  it("seasonNoData: a thing with no season data is still planned in every month", () => {
    const ids = new Set(noData().map((t) => t.id));
    for (const month of [0, 5, 9]) {
      const planned = planTrips(a({ month, tiles: ["hist"] }), k).options.flatMap((o) => o.itinerary.days.flatMap((d) => d.items.map((i) => i.thing)));
      expect(planned.some((id) => ids.has(id))).toBe(true);
    }
  }, 120_000);
});
