import { describe, expect, it } from "vitest";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { quote } from "@/lib/booking/quote";
import { applyPick, cleanAnswers, kotiyaNights, pickTripAnswers, planPrice, planQuery, toggleDo, todayOf, type Answers, type PlannerTrip } from "@/lib/planner";
import { derive, planFromQuery } from "./plan";

// Kotiya's "Your extra day" Add (final review, finding 1; Dulan 2026-12-11): adding the suggestion keeps the plan that suggested it.
// The same line shows it added (in `do`), the nights do not move, and Kotiya's price = the trip page's = Book's for the link.
const ask = (t: PlannerTrip, change: number, feel: Answers["feel"]) =>
  ({ who: /honeymoon/.test(t.slug) ? "honeymoon" : "couple", mon: 1, len: t.nights + change, feel, level: "Boutique", pace: [], do: [] }) as Answers;
const plan = (a: Answers, t: PlannerTrip, things: Parameters<typeof kotiyaNights>[2]) => { const { xn, nd, cut, sug } = kotiyaNights(a, t, things); return { xn, nd, cut, sug }; };

describe("Kotiya's extra-day Add", () => {
  it("on every trip, tile set and +n: each tap keeps the line, the nights and one price; a second tap undoes it", async () => {
    const D = await getPlannerData();
    let taps = 0, booked = 0;
    for (const t of Object.values(D.trips)) {
      const td = (await getTripDetail(t.slug)) as TripDetail;
      for (const feel of [["tea"], ["wild"], ["hist"], ["beach", "tea"], ["tea", "hist", "wild"]] as Answers["feel"][])
        for (const n of [1, 2, 4]) {
          const a = ask(t, n, feel), before = plan(a, t, D.things);
          for (const [place, ids] of Object.entries(before.sug)) {
            const id = ids[0], b = toggleDo(a, id, true), after = plan(b, t, D.things), at = `${t.slug} ${feel} +${n} ${place}:${id}`;
            expect(b.do, at).toContain(id); // the line shows ✓ (a free thing, e.g. a temple, adds no price)
            expect(after, at).toEqual(before); // same line, same thing; xn, nd and cut unchanged
            const q = planQuery(b, t, D.things), page = derive(td, planFromQuery(td, q.toString())).price.total, mine = planPrice(b, t, D.settings, D.prices, D.vehicles).total;
            expect(page, at).toBe(mine);
            expect(mine, at).toBeGreaterThanOrEqual(planPrice(a, t, D.settings, D.prices, D.vehicles).total);
            if (taps++ % 7 === 0) { expect((await quote(`trip=${t.slug}&${q}`))!.total, at).toBe(mine); booked++; } // Book, on every 7th tap (slow)
            expect(toggleDo(b, id, true), at).toEqual(a); // tap again: back to before
          }
        }
    }
    expect(taps).toBeGreaterThan(100);
    expect(booked).toBeGreaterThan(10);
  }, 600_000);

  it("The Classic, Tea, +4: adding Kandy's tea keeps the nights where they were", async () => {
    const D = await getPlannerData(), t = D.trips["the-classic"], a = ask(t, 4, ["tea"]), k = kotiyaNights(a, t, D.things);
    const [place, ids] = Object.entries(k.sug).find(([p]) => p === "kandy") ?? Object.entries(k.sug)[0];
    const b = toggleDo(a, ids[0], true);
    expect(kotiyaNights(b, t, D.things).xn).toEqual(k.xn);
    expect(kotiyaNights(b, t, D.things).sug[place][0]).toBe(ids[0]);
    // The same thing ticked in "Anything you'd love to do?" is a real tick (it counts 3) and may move nights, as before.
    expect(toggleDo(a, ids[0]).took).toBeUndefined();
  }, 60_000);

  it("took stays inside do: unticked elsewhere, a new do list or bad saved data drop it", async () => {
    const D = await getPlannerData(), t = D.trips["the-classic"], a = toggleDo(ask(t, 2, ["tea"]), "x", true);
    expect(a.took).toEqual(["x"]);
    expect(toggleDo(a, "x").took).toBeUndefined(); // the "You picked" chip takes it out too
    expect(applyPick(a, { do: [] }, D.trips, D.match, D.things).took).toBeUndefined();
    const today = todayOf(D.trips), id = t.adds[0], s = toggleDo(ask(t, 2, ["tea"]), id, true);
    expect(cleanAnswers(s, today).took).toEqual([id]);
    expect(cleanAnswers({ ...s, took: "x" as unknown as string[] }, today).took).toBeUndefined();
    expect(cleanAnswers({ ...s, took: [id, "gone"] }, today).took).toEqual([id]);
  }, 60_000);

  it("after a change of nights, feelings, extras or trip, a taken suggestion is a normal tick again (re-review ruling, Dulan 2026-12-11)", async () => {
    const D = await getPlannerData();
    let checked = 0;
    for (const t of Object.values(D.trips)) for (const feel of [["tea"], ["wild"], ["hist"], ["beach", "tea"]] as Answers["feel"][]) {
      const a = ask(t, 2, feel);
      for (const ids of Object.values(kotiyaNights(a, t, D.things).sug)) {
        const id = ids[0], b = toggleDo(a, id, true), tick = toggleDo(a, id);
        for (const m of [1, 2, 3, 4]) {
          if (t.nights - m < 3) continue;
          const len = t.nights - m, at = `${t.slug} ${feel} took ${id} -${m}`, s = applyPick(b, { len }, D.trips, D.match, D.things);
          expect(s.took, at).toBeUndefined();
          if (s.do) expect(s.do, at).toContain(id); // (a length that picks another trip asks the extras again)
          expect(kotiyaNights(s, t, D.things), at).toEqual(kotiyaNights(applyPick(tick, { len }, D.trips, D.match, D.things), t, D.things));
          checked++;
        }
        for (const p of [{ feel: ["wild"] }, { do: b.do }, { hol: 0 }] as Partial<Answers>[]) expect(applyPick(b, p, D.trips, D.match, D.things).took, `${t.slug} ${Object.keys(p)}`).toBeUndefined();
        const lv = applyPick(b, { level: "Luxury" }, D.trips, D.match, D.things); // the hotel level never re-plans the nights
        expect(lv.took, t.slug).toEqual(lv.do ? [id] : undefined); // (unless the trip it gives no longer offers the extras)
        const other = Object.values(D.trips).find((x) => x.slug !== t.slug)!;
        expect(pickTripAnswers(b, other.slug, D.trips, D.things).took, t.slug).toBeUndefined();
      }
    }
    expect(checked).toBeGreaterThan(100);
  }, 600_000);
});
