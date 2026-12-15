import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { chooseTrip, kotiyaNights, nightsDelta, nightsNote, type Answers } from "@/lib/planner";

// Ayurveda night ranges (Dulan, 2026-12-06), on the real trips.
describe("Ayurveda trips by nights", () => {
  const ask = (len: number, mon = 1): Answers => ({ who: "couple", pace: [], mob: 0, mon, len, feel: ["ayur", "loc", "hist"], level: "Boutique" });
  it("8–9 Culture & Calm, 10–20 the Ayurveda Retreat, 21+ Winter Sun, at the nights asked", async () => {
    const D = await getPlannerData(), pick = (n: number) => chooseTrip(ask(n), D.trips, D.match, D.things);
    expect(pick(9).slug).toBe("culture-calm");
    for (const n of [14, 17, 20]) expect(pick(n).slug).toBe("ayurveda-retreat");
    for (const n of [21, 22, 28]) expect(pick(n).slug).toBe("winter-sun");
    for (const n of [17, 20, 21, 22]) { const t = pick(n); expect(t.nights + nightsDelta(ask(n), t)).toBe(n); }
  }, 120_000);
  it("10 nights: the Retreat at its shortest (13), and a tap on Culture & Calm gives the 10 nights asked", async () => {
    const D = await getPlannerData(), r = chooseTrip(ask(10), D.trips, D.match, D.things);
    expect(r.slug).toBe("ayurveda-retreat");
    expect(r.nights + nightsDelta(ask(10), r)).toBe(r.nights - r.maxShort);
    const c = chooseTrip({ ...ask(10), tpick: "culture-calm" }, D.trips, D.match, D.things);
    expect(c.slug).toBe("culture-calm");
    expect(c.nights + nightsDelta(ask(10), c)).toBe(10);
  }, 120_000);
  it("10–11 nights: the Retreat stays at its shortest (12) and says so with the fixedMin line, not closest (Dulan, 2026-12-12)", async () => {
    const D = await getPlannerData();
    // 12 since its new route, Bentota 11 + Galle 3 (answer 8, Dulan 2026-12-13): Galle can lose 2 nights; 13 before.
    // A guest who asks for fewer nights may get a 1-night stop (Dulan, 2026-12-13).
    for (const n of [10, 11]) {
      const t = chooseTrip(ask(n), D.trips, D.match, D.things), nn = t.nights + nightsDelta(ask(n), t);
      expect(t.slug).toBe("ayurveda-retreat");
      expect(nn).toBe(12);
      expect(nightsNote(nn, n, kotiyaNights(ask(n), t).keep, t)).toBe("fixed");
    }
    const r = chooseTrip(ask(12), D.trips, D.match, D.things);
    expect([r.slug, r.nights + nightsDelta(ask(12), r)]).toEqual(["ayurveda-retreat", 12]);
    const t = chooseTrip(ask(13), D.trips, D.match, D.things);
    expect(nightsNote(t.nights + nightsDelta(ask(13), t), 13, undefined, t)).toBe("set");
    expect(nightsNote(13, 10, undefined, { flags: [] })).toBe("closest"); // only the Retreat
    expect(nightsNote(13, 10, { thing: "x", short: 3, nights: 13 }, { flags: ["fixed-nights", "ayurveda"] })).toBe("keep"); // a tick in the way is named first
  }, 120_000);
  it("Winter Sun at its longest: Ayurveda + Tea + History, January, 44 nights gets 40 and says so with the fixedMax line (Dulan, 2026-12-12)", async () => {
    // 42 since its new route, Kandy 4, Ella 3 and three beach weeks (answer 8, Dulan 2026-12-13); 37 before.
    const D = await getPlannerData(), a: Answers = { ...ask(44), feel: ["ayur", "tea", "hist"] }, t = chooseTrip(a, D.trips, D.match, D.things), nn = t.nights + nightsDelta(a, t);
    expect(t.slug).toBe("winter-sun");
    expect(nn).toBe(40); // every stop full and every beach at 6 nights (Dulan, 2026-12-14; 42 before, when the last beach took the rest)
    expect(nightsNote(nn, 44, kotiyaNights(a, t).keep, t)).toBe("fixedMax");
    expect(nightsNote(37, 38, undefined, { flags: [] })).toBe("closest"); // only the fixed Ayurveda trips
    expect(nightsNote(13, 10, undefined, { flags: ["fixed-nights", "ayurveda"] })).toBe("fixed"); // shorter: still the fixedMin line
  }, 120_000);
  it("May–Sep: no Winter Sun for 21–28 nights (the Retreat holds them); from 29 nights Winter Sun on its east-coast route (Dulan, 2026-12-13)", async () => {
    const D = await getPlannerData();
    for (const mon of [4, 5, 6, 7, 8]) {
      for (const n of [21, 28]) expect(chooseTrip(ask(n, mon), D.trips, D.match, D.things).slug, `${mon} ${n}`).not.toBe("winter-sun");
      for (const n of [29, 35]) {
        const t = chooseTrip(ask(n, mon), D.trips, D.match, D.things);
        expect(t.slug, `${mon} ${n}`).toBe("winter-sun");
        expect(t.stays?.some((s) => s.place === "trinco"), `${mon} ${n}: the east-coast route`).toBe(true);
      }
    }
  }, 120_000);
});
