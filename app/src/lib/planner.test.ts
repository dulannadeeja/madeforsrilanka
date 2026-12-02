import { describe, expect, it } from "vitest";
import golden from "./planner.test-data.json";
import data from "@/db/seed/mockup-data.json";
import xsea from "@/db/seed/xsea.json";
import { maxShorter, type Day } from "@/lib/trips/days";
import { settings, experiences } from "@/lib/pricing/test-context";
import { chooseTrip, childAges, nightsDelta, planPrice, steps, thingsFor, type Answers, type PlannerThing, type PlannerTrip } from "./planner";

// Golden answers from the mockup's own planner (kTrip, kND, kDoAll, kPrice), made by loading it in a browser.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
type G = { k: Answers & { hol?: number }; trip: string; nd: number; total: number; per: number; do: string[]; ages?: number[]; L?: string[]; inc?: string[]; good?: string[]; steps?: string[] };
const trips: Record<string, PlannerTrip> = {};
for (const t of D.TRIPS) {
  const raw: unknown[][] = t.slug === "the-classic" ? D.STOPS.map((s: { d: string; n: string; t: string; e: string }, i: number) => [s.d, s.n, s.t, s.e, D.CINC[i], D.CADDS[i]])
    : t.alt ? Object.values<{ d: unknown[][] }>(t.alt)[0].d : D.TDAYS[t.slug] ?? [];
  const days: Day[] = raw.map((d) => ({ dayLabel: d[0] as string, placeText: d[1] as string, title: d[2] as string, effort: d[3] as Day["effort"], included: (d[4] as string[]) ?? [], addOns: (d[5] as string[]) ?? [] }));
  trips[t.slug] = { slug: t.slug, name: t.name, nights: t.n, maxShort: maxShorter(days), stops: "", included: days.flatMap((d) => d.included), adds: days.flatMap((d) => d.addOns),
    hard: days.filter((d) => d.effort === "Hard").map((d) => d.title), treatment: t.tx ? { label: t.tx[0], perPersonUsd: t.tx[1] } : null };
}
const months = xsea.months as Record<string, number[]>;
const things: Record<string, PlannerThing> = Object.fromEntries(D.EXP.map((x: { id: string; n: string; k?: number; e: string; f: string[]; img: string; t: string }) =>
  [x.id, { id: x.id, name: x.n, kids: !!x.k, effort: x.e, feelings: x.f ?? [], months: months[x.id] ?? null, offNote: null, image: x.img, timeText: x.t }]));

describe("Kotiya planner matches the mockup", () => {
  const G = golden as unknown as G[];
  it(`chooses the same trip, nights and price (${G.length} answer sets)`, () => {
    const bad: string[] = [];
    for (const g of G) {
      const a: Answers = { ...g.k, level: "Boutique", do: g.do };
      const t = chooseTrip(a, trips), nd = nightsDelta(a, t), p = planPrice(a, t, settings, experiences);
      if (t.slug !== g.trip || nd !== g.nd || p.total !== g.total || p.perPerson !== g.per) bad.push(JSON.stringify({ k: g.k, want: [g.trip, g.nd, g.total, g.per], got: [t.slug, nd, p.total, p.perPerson] }));
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });
  it("offers the same things to add, picks and steps", () => {
    const bad: string[] = [];
    for (const g of (golden as unknown as G[]).filter((x) => x.L)) {
      const a: Answers = { ...g.k, level: "Boutique" }, t = trips[g.trip];
      if (t.slug === "surf-chill") continue; // the mockup loads this two-route trip's days only once its page is opened
      const r = thingsFor(a, t, things);
      const got = { L: r.list.map((x) => x.id), inc: r.included.map((x) => x.id), good: r.good, ages: childAges(a), steps: steps(a) };
      const want = { L: g.L, inc: g.inc, good: g.good, ages: g.ages, steps: g.steps };
      if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(JSON.stringify({ k: g.k, trip: g.trip, want, got }));
    }
    expect(bad.slice(0, 3)).toEqual([]);
  });
});
