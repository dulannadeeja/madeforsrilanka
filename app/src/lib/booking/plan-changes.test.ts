// Switchover S4c: "Make it yours" on a Kotiya 2.0 trip: added nights and extras (sample data).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import { guestOf, toProfile } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import { planAndSave } from "@/lib/kotiya/serve/serve";
import { experiencePrice } from "@/lib/pricing/experiences";
import { priceItinerary } from "@/lib/pricing/itinerary";
import { addable, MAX_ADDED, nightStays, readChanges, withChanges, changesQuery } from "./plan-changes";
import { planContext, quoteFrom, type PlanContext } from "./plan-quote";
import { quote } from "./quote";

type Ctx = NonNullable<PlanContext>;
let db: Db, ctx: Ctx;
const family = { who: "family", ages: [41, 39, 15, 6], tiles: ["wild", "beach"], nights: 9, month: 1, start: null };
const save = async (a: object) => {
  const r = await planAndSave(db, a, null);
  if ("error" in r) throw new Error(r.error);
  return (await planContext(r.id, 0))!;
};
beforeAll(async () => {
  db = (await getDb()) as unknown as Db;
  ctx = await save(family);
}, 120_000);
const q = (s: string) => new URLSearchParams(s);

describe("S4c Make it yours on a Kotiya 2.0 trip", () => {
  it("S4c: an added night is a free day after its stay; later days move on; nights add up", () => {
    const it0 = ctx.opt.itinerary, i = nightStays(it0)[1], c = readChanges(q(`xn=${i}:2`), it0, ctx.opt.extras), it2 = withChanges(it0, c, ctx.opt.extras).it;
    expect(it2.totalNights).toBe(it0.totalNights + 2);
    expect(it2.stays[i].nights).toBe(it0.stays[i].nights + 2);
    expect(it2.days.length).toBe(it0.days.length + 2);
    expect(it2.days.map((d) => d.n)).toEqual(it2.days.map((_, k) => k + 1));
    const end = it0.stays.slice(0, i + 1).reduce((a, s) => a + s.nights, 0); // first new day index
    expect(it2.days[end].stop).toBe(it0.stays[i].stop);
    expect(it2.days[end].driveMin).toBe(0);
    expect(it2.days.at(-1)!.stop).toBe(it0.days.at(-1)!.stop); // the flight home stays last
  });

  it("S4c: a link can only add what the trip allows: up to 3 nights, no airport nights, only Kotiya's extras", () => {
    const it0 = ctx.opt.itinerary, air = it0.stays.findIndex((s) => s.stop === "airport"), offers = [...addable(it0, ctx.opt.extras).keys()];
    const c = readChanges(q(`xn=0:9,${air}:1,99:1,x:1&adds=yala,no-such,${offers.join(",")}`), it0, ctx.opt.extras);
    expect(c.xn).toEqual({ 0: MAX_ADDED });
    expect(c.adds).toEqual(offers.sort());
    expect(changesQuery(c).xn).toBe(`0:${MAX_ADDED}`);
    expect(withChanges(it0, { xn: {}, adds: offers }, ctx.opt.extras).changes.adds).toEqual([]); // no checks: no extras
  });

  it("S4c: the price follows: a night costs more; each added extra costs its 'On your trip' price; Book agrees", async () => {
    const base = quoteFrom(ctx, q(`o=0`), "2027-01-01")!, i = nightStays(ctx.opt.itinerary)[0];
    const night = (await quote(`plan=${ctx.id}&o=0&xn=${i}:1`))!;
    expect(night.total).toBeGreaterThan(base.total);
    expect(night.query).toBe(`plan=${ctx.id}&o=0&level=Simple&xn=${i}%3A1`);
    const g = { ages: family.ages, level: "Simple" as const }, r = ctx.rates;
    const took = ctx.changed(q(`adds=${[...addable(ctx.opt.itinerary, ctx.opt.extras).keys()].join(",")}`)).changes.adds.filter((x) => r.experiences[x]);
    expect(took.length).toBeGreaterThan(0); // the sample plan has an extra that fits, with an "On your trip" price
    const addOns = (adds: string[]) => priceItinerary(ctx.changed(q(`adds=${adds.join(",")}`)).it, { ...g, adds }, r).lines.find((l) => l.key === "addOns")?.amount ?? 0;
    for (const x of took) expect(addOns([x]) - addOns([]), x).toBe(experiencePrice(r.experiences[x], 4));
    expect((await quote(`plan=${ctx.id}&o=0&adds=${took[0]}`))!.total).toBe(quoteFrom(ctx, q(`adds=${took[0]}`), "2027-01-01")!.total);
    expect((await quote(`plan=${ctx.id}&o=0&adds=not-offered&xn=99:1`))!.total).toBe(base.total);
  }, 120_000);

  it("S4c: added extras, one or all together, break none of Kotiya's rules; never the flight home or a day Kotiya kept free", async () => {
    const k = (await loadPublishedKnowledge(db))!;
    const answers = [family, { who: "friends", ages: [30, 31, 29], tiles: ["adv", "loc"], nights: 6, month: 2, start: null },
      { who: "slow", ages: [68, 66], tiles: ["hist", "tea"], nights: 18, month: 0, start: null, pace: "relaxed" },
      { who: "couple", ages: [34, 33], tiles: ["beach", "ayur"], nights: 12, month: 11, start: null }];
    let placed = 0;
    for (const a of answers) {
      const c = await save(a), it0 = c.opt.itinerary, all = [...addable(it0, c.opt.extras).keys()];
      for (const set of [...all.map((x) => [x]), all]) {
        const { it: it2, changes } = c.changed(q(`adds=${set.join(",")}&xn=${nightStays(it0)[0]}:1`));
        const base = withChanges(it0, { xn: { [nightStays(it0)[0]]: 1 }, adds: [] }, c.opt.extras).it;
        const g = guestOf({ ...toProfile(c.saved.answers), nights: it2.totalNights }), was = new Set(validate(base, k, g).map((v) => v.rule + v.at));
        expect(validate(it2, k, g).filter((v) => !was.has(v.rule + v.at)), JSON.stringify(set)).toEqual([]);
        for (const x of changes.adds) {
          const d = it2.days.find((dd) => dd.items.some((i) => i.thing === x))!;
          expect(d.n).toBeLessThan(it2.days.length);
          // a day Kotiya kept free stays free (the guest's added night may take one: the day after that stay)
          const guestDay = it0.stays.slice(0, nightStays(it0)[0] + 1).reduce((a2, s2) => a2 + s2.nights, 0) + 1;
          if (d.n !== guestDay) expect(base.days[d.n - 1].items.some((i) => i.kind === "free"), x).toBe(false);
          placed++;
        }
      }
    }
    expect(placed).toBeGreaterThan(0);
  }, 300_000);

  it("S4c: a link that already has an extra keeps it while a day can take it, also once the thing is hidden (held prices)", async () => {
    const took = ctx.changed(q(`adds=${[...addable(ctx.opt.itinerary, ctx.opt.extras).keys()].join(",")}`)).changes.adds;
    expect(took.length).toBeGreaterThan(0);
    // the published knowledge is frozen (no hiding on the fly): the price of a link never asks whether a thing is
    // still offered (`live` only filters the page's offers), so a hidden thing in a held link keeps its price
    const before = quoteFrom(ctx, q(`adds=${took[0]}`), "2027-01-01")!;
    const after = quoteFrom({ ...ctx, live: () => false }, q(`adds=${took[0]}`), "2027-01-01")!;
    expect([after.query, after.total]).toEqual([before.query, before.total]);
    expect(before.query).toContain(`adds=${took[0]}`);
  }, 120_000);

  it("S4c: a new extra is offered only when every extra already added still fits with it", async () => {
    const { offerDays } = await import("@/lib/data/your-trip");
    const sets = [ctx, await save({ who: "friends", ages: [30, 31, 29], tiles: ["adv", "loc"], nights: 6, month: 2, start: null }),
      await save({ who: "slow", ages: [68, 66], tiles: ["hist", "tea"], nights: 18, month: 0, start: null, pace: "relaxed" })];
    let checked = 0;
    for (const c of sets) {
      for (const first of offerDays(c, { xn: {}, adds: [] }, () => true).keys()) {
        const now = { xn: {}, adds: [first] };
        for (const x of offerDays(c, now, () => true).keys()) {
          expect(c.changed(new URLSearchParams(changesQuery({ ...now, adds: [first, x] }))).changes.adds.sort(), `${first}+${x}`).toEqual([first, x].sort());
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  }, 300_000);
});
