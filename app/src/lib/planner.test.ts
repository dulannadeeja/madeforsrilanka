import { describe, expect, it } from "vitest";
import golden from "./planner.test-data.json";
import data from "@/db/seed/mockup-data.json";
import xsea from "@/db/seed/xsea.json";
import TKT from "@/db/seed/ticket-prices.json";
import { maxShorter, type Day } from "@/lib/trips/days";
import { settings, experiences } from "@/lib/pricing/test-context";
import { groupCalm, matchTrips, SEASONS, tripAllowed, type MatchThing, type MatchTrip } from "./match";
import { type Feel, alsoTrips, applyPick, chooseTrip, HONEYMOON_ONLY, nextStep, pickTripAnswers, undoAfter, paceOf, swapsFor, childAges, nightsDelta, planPrice, steps, thingsFor, type Answers, type PlannerThing, type PlannerTrip } from "./planner";

// Golden answers from the mockup's own planner (kTrip, kND, kDoAll, kPrice), made by loading it in a browser.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
type G = { k: Answers & { hol?: number }; trip: string; also?: string[]; pace?: { stops: number; ones: number; nights: number }; nd: number; total: number; per: number; do: string[]; ages?: number[]; L?: string[]; inc?: string[]; good?: string[]; steps?: string[] };
const trips: Record<string, PlannerTrip> = {};
for (const t of D.TRIPS) {
  const raw: unknown[][] = t.slug === "the-classic" ? D.STOPS.map((s: { d: string; n: string; t: string; e: string }, i: number) => [s.d, s.n, s.t, s.e, D.CINC[i], D.CADDS[i]])
    : t.alt ? Object.values<{ d: unknown[][] }>(t.alt)[0].d : D.TDAYS[t.slug] ?? [];
  const days: Day[] = raw.map((d) => ({ dayLabel: d[0] as string, placeText: d[1] as string, title: d[2] as string, effort: d[3] as Day["effort"], included: (d[4] as string[]) ?? [], addOns: (d[5] as string[]) ?? [] }));
  trips[t.slug] = { slug: t.slug, name: t.name, nights: t.n, maxShort: maxShorter(days), stops: "", included: days.flatMap((d) => d.included), adds: days.flatMap((d) => d.addOns),
    hard: days.filter((d) => d.effort === "Hard").map((d) => d.title),
    hardInc: [...new Set(days.filter((d) => d.effort === "Hard").flatMap((d) => d.included))].map((id) => { const k = (TKT as unknown as Record<string, number[]>)[id] ?? [0, 0, 0]; return { id, name: id, adultUsd: k[0], childUsd: k[1], groupUsd: k[2] }; }),
    treatment: t.tx ? { label: t.tx[0], perPersonUsd: t.tx[1] } : null };
}
const months = xsea.months as Record<string, number[]>;
// The match's data, built like match.test.ts (listed trips, their first route; the mockup's 18 things).
const M = {
  trips: D.TRIPS.filter((t: { hide?: number; to?: string }) => !t.hide && !t.to).map((t: { slug: string; n: number; pick?: number; alt?: Record<string, { d: unknown[][] }> }): MatchTrip => {
    const raw: unknown[][] = t.slug === "the-classic" ? D.STOPS.map((s: { d: string; n: string; e: string }, i: number) => [s.d, s.n, "", s.e, D.CINC[i], D.CADDS[i]])
      : t.alt ? (t.alt.main ?? t.alt.w ?? t.alt.s).d : D.TDAYS[t.slug] ?? [];
    const ft = D.FT[D.TFT[t.slug]];
    return { slug: t.slug, nights: t.n, whoFor: D.TG[t.slug] ?? [], isPick: !!t.pick, treatment: !!(t as { tx?: unknown }).tx, season: ft ? { great: ft[0], ok: ft[1], okNote: ft[2]?.ok ?? null } : null,
      days: raw.map((d) => ({ dayLabel: d[0] as string, placeText: d[1] as string, included: (d[4] as string[]) ?? [], addOns: (d[5] as string[]) ?? [], effort: d[3] as string })) };
  }),
  things: Object.fromEntries(D.EXP.map((x: { id: string; n: string; f: string[] }) => [x.id, { name: x.n, feelings: x.f ?? [], months: (xsea.months as Record<string, number[]>)[x.id] ?? null }])) as Record<string, MatchThing>,
};
const things: Record<string, PlannerThing> = Object.fromEntries(D.EXP.map((x: { id: string; n: string; k?: number; e: string; f: string[]; img: string; t: string }) =>
  [x.id, { id: x.id, name: x.n, kids: !!x.k, effort: x.e, feelings: x.f ?? [], months: months[x.id] ?? null, offNote: null, image: x.img, timeText: x.t }]));

describe("Kotiya planner matches the mockup", () => {
  const G = golden as unknown as G[];
  it(`chooses the same trip, nights and price (${G.length} answer sets)`, () => {
    const bad: string[] = [];
    let changed = 0;
    for (const g of G) {
      const a: Answers = { ...g.k, level: "Boutique", do: g.do };
      // Changed on purpose (Dulan, 2026-12-10): Ayurveda trips only with Ayurveda ticked, honeymoon trips only for a honeymoon.
      const off = (s: string) => (!a.ayur && !!trips[s]?.treatment) || (a.hm !== 1 && HONEYMOON_ONLY.includes(s));
      if (off(g.trip) || (g.also ?? []).some(off)) { changed++; continue; }
      const t = chooseTrip(a, trips, M, things), nd = nightsDelta(a, t), p = planPrice(a, t, settings, experiences), also = alsoTrips(a, trips, M, things).map((x) => x.slug);
      const mt = M.trips.find((x: MatchTrip) => x.slug === t.slug)!, pace = paceOf(mt.days, mt.nights, t.nights + nd);
      if (g.pace && JSON.stringify(pace) !== JSON.stringify(g.pace)) bad.push(JSON.stringify({ k: g.k, trip: t.slug, want: g.pace, got: pace }));
      if (t.slug !== g.trip || nd !== g.nd || p.total !== g.total || p.perPerson !== g.per || JSON.stringify(also) !== JSON.stringify(g.also ?? [])) bad.push(JSON.stringify({ k: g.k, want: [g.trip, g.nd, g.total, g.per, g.also], got: [t.slug, nd, p.total, p.perPerson, also] }));
    }
    expect(bad.slice(0, 5)).toEqual([]);
    // 444 of the sets had an Ayurveda or honeymoon trip the guest did not choose; any other change is a failure.
    expect(changed).toBe(444);
  });
  it("offers Ayurveda trips only with Ayurveda ticked, and honeymoon trips only for a honeymoon (Dulan, 2026-12-10)", () => {
    for (const g of G) {
      const a: Answers = { ...g.k, level: "Boutique", do: g.do };
      for (const t of [chooseTrip(a, trips, M, things), ...alsoTrips(a, trips, M, things)]) {
        if (!a.ayur) expect(t.treatment, `${t.slug} for ${JSON.stringify(g.k)}`).toBeNull();
        if (a.hm !== 1) expect(HONEYMOON_ONLY, `${t.slug} for ${JSON.stringify(g.k)}`).not.toContain(t.slug);
      }
    }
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
  it("a tapped 'Also good' trip becomes the trip; one that no longer fits is ignored (Dulan, 2026-12-06)", () => {
    const a: Answers = { who: "solo", mob: 0, mon: 0, len: 10, feel: ["wild"], ayur: false, level: "Boutique", do: [] };
    const first = chooseTrip(a, trips, M), also = alsoTrips(a, trips, M);
    expect(also.length).toBe(2);
    expect(chooseTrip({ ...a, tpick: also[0].slug }, trips, M).slug).toBe(also[0].slug);
    expect(alsoTrips({ ...a, tpick: also[0].slug }, trips, M).map((x) => x.slug)).toContain(first.slug); // the first trip moves to "Also good"
    expect(chooseTrip({ ...a, tpick: "no-such-trip" }, trips, M).slug).toBe(first.slug);
  });
  it("honeymoon keeps its fixed trip; families never get a trip not for families", () => {
    expect(chooseTrip({ who: "couple", hm: 1, mob: 0, mon: 0, len: 10, feel: ["wild"] }, trips, M).slug).toBe("honeymoon");
    for (const mon of [0, 5, 9]) expect(M.trips.find((x: MatchTrip) => x.slug === chooseTrip({ who: "family", kids: "2,1", ages: "5-12", mob: 0, mon, len: 10, feel: ["beach"] }, trips, M).slug)?.whoFor ?? ["families"]).toContain("families");
  });
  it("suggests a nearby open thing when an included one is closed (Dulan, 2026-12-06)", () => {
    const th = (id: string, months: number[] | null): PlannerThing => ({ id, name: id, kids: true, effort: "Easy", feelings: [], months, offNote: null, image: null, timeText: null });
    const all = { yala: th("yala", [0, 1]), udawalawe: th("udawalawe", null), minneriya: th("minneriya", [6]), kaudulla: th("kaudulla", [6]) };
    expect(swapsFor(["yala", "minneriya"], all, 9).map((x) => x.id)).toEqual(["udawalawe"]); // Kaudulla is closed too: no swap
    expect(swapsFor(["tooth"], all, 9)).toEqual([]);
  });
  it("counts the stops and one-night stops at the guest's nights (Dulan, 2026-12-06)", () => {
    const d = [{ dayLabel: "Day 1", placeText: "Airport to Kandy" }, { dayLabel: "Day 2–3", placeText: "Ella" }, { dayLabel: "Day 4–5", placeText: "Mirissa" }, { dayLabel: "Day 6", placeText: "Mirissa to the airport" }]
      .map((x) => ({ ...x, included: [], addOns: [] }));
    expect(paceOf(d, 5, 5)).toEqual({ stops: 3, ones: 1, nights: 5 });
    expect(paceOf(d, 5, 4)).toEqual({ stops: 3, ones: 2, nights: 4 }); // a beach night goes first
    expect(paceOf(d, 5, 8)).toEqual({ stops: 3, ones: 1, nights: 8 }); // extra nights at the last beach stop
  });
});

// Changing answers from "Your trip so far" (Dulan, 2026-12-10).
describe("changing one answer", () => {
  const full: Answers = { who: "couple", hm: 0, pace: [], mon: 1, len: 10, feel: ["beach"], sp: [], do: [], level: "Boutique" };
  it("a new pick changes only that answer", () => {
    expect(applyPick(full, { mon: 2 }, trips, M, things)).toMatchObject({ ...full, mon: 2 });
    expect(nextStep(applyPick(full, { level: "Luxury" }, trips, M, things))).toBeNull();
  });
  it("a new group asks its follow-up questions; the same group keeps them", () => {
    const fam = applyPick(full, { who: "family" }, trips, M, things);
    expect(fam.hm).toBeUndefined();
    expect(nextStep(fam)).toBe("kids");
    expect(applyPick(full, { who: "couple" }, trips, M, things).hm).toBe(0);
  });
  it("nights as a number drop the holiday length; 'Help me choose' keeps it", () => {
    const help: Answers = { ...full, len: "help", hol: 2 };
    expect(applyPick(help, { len: 14 }, trips, M, things).hol).toBeUndefined();
    expect(applyPick(help, { len: "help" }, trips, M, things).hol).toBe(2);
  });
  it("extras the new trip does not offer are asked again; offered ones stay", () => {
    const t = chooseTrip(full, trips, M, things), id = thingsFor(full, t, things).list[0].id, picked = { ...full, do: [id] };
    expect(applyPick(picked, { level: "Luxury" }, trips, M, things).do).toEqual([id]);
    expect(applyPick({ ...full, do: ["no-such-thing"] }, { mon: 2 }, trips, M, things).do).toBeUndefined();
  });
  it("Back after changes that ask new questions puts back the plan from before the first change", () => {
    const fam = applyPick(full, { who: "family" }, trips, M, things);
    const u1 = undoAfter(true, null, full, fam);
    expect(u1).toEqual(full);
    const longer = applyPick(fam, { len: 14 }, trips, M, things);
    expect(undoAfter(true, u1, fam, longer)).toEqual(full); // a second change keeps the first plan
    const kids = applyPick(longer, { kids: "2,1" }, trips, M, things);
    expect(undoAfter(false, u1, longer, kids)).toEqual(full); // still questions left
    const done = { ...kids, ages: "5-12" as const };
    expect(undoAfter(false, u1, kids, done)).toBeNull(); // every answer in: nothing to put back
    expect(undoAfter(true, null, full, applyPick(full, { mon: 3 }, trips, M, things))).toBeNull();
  });
  it("a tapped 'Also good' trip keeps the extras it also offers", () => {
    const also = alsoTrips(full, trips, M, things)[0], ids = thingsFor({ ...full, tpick: also.slug }, also, things).list.map((x) => x.id);
    const picked = { ...full, do: [ids[0], "no-such-thing"] };
    const n = pickTripAnswers(picked, also.slug, trips, things);
    expect(n.tpick).toBe(also.slug);
    expect(n.do).toContain(ids[0]);
    expect(n.do).not.toContain("no-such-thing");
  });
});

// One engine (Dulan, 2026-12-10): home "Plan your kind of trip" and the planner give the same trip for the same answers.
describe("one engine with home", () => {
  const F: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc"];
  const feels: Feel[][] = [[], ...F.map((f) => [f]), ...F.flatMap((x) => F.filter((y) => y !== x).map((y) => [x, y]))];
  const GROUPS: [Answers["who"] | undefined, string | null, Partial<Answers>][] = [[undefined, null, {}], ["couple", "couples", { hm: 0 }],
    ["family", "families", { kids: "2,1", ages: "5-12" }], ["friends", "friends", { size: 2 }], ["slow", "slow", { ssize: 2 }], ["solo", "solo", {}]];
  // The planner knows the nights: it may pick a shorter trip stretched with beach nights (fewer hotel changes), so those may differ (Dulan, 2026-12-10).
  it("the planner picks home's best fit when the guest takes its nights", () => {
    let n = 0; const other: string[] = [];
    for (const fs of feels) for (const [who, home, extra] of GROUPS) for (let mon = 0; mon < 12; mon++) {
      if (!fs.length && !who) continue;
      const best = matchTrips({ feel: fs, who: home, when: [mon] }, M.trips, M.things)[0];
      if (!best) continue;
      const len = trips[best.slug].nights, t = chooseTrip({ who, mon, len, ...(fs.length ? { feel: fs } : {}), ...extra }, trips, M, things);
      n++;
      if (t.slug !== best.slug) { other.push(`${fs.join("+")} ${who} ${mon}: ${best.slug} → ${t.slug}`); expect(t.nights, other.at(-1)).toBeLessThan(len); }
    }
    expect(n).toBe(2652);
    expect(other.length).toBe(52);
  });
  it("home shows no Ayurveda or honeymoon-only trip, like the planner", () => {
    const off = M.trips.filter((t: MatchTrip) => !tripAllowed(t, {})).map((t: MatchTrip) => t.slug);
    expect(off).toEqual(expect.arrayContaining(["honeymoon", "summer-honeymoon", "ayurveda-retreat"]));
    for (const fs of feels) for (const [, home] of GROUPS) for (const s of Object.values(SEASONS))
      for (const r of matchTrips({ feel: fs, who: home, when: s }, M.trips, M.things)) expect(off, `${fs} ${home}`).not.toContain(r.slug);
  });
  it("pace by group is the same on home and in the planner", () => {
    expect(groupCalm("families")).toEqual({ fewer: true, noClimb: false });
    expect(groupCalm("families", { young: false })).toEqual({ fewer: false, noClimb: false });
    expect(groupCalm("slow")).toEqual({ fewer: true, noClimb: true }); // before the pace question, as on home
    expect(groupCalm("slow", { pace: [] })).toEqual({ fewer: true, noClimb: false });
    expect(groupCalm("couples", { pace: ["easy"] })).toEqual({ fewer: false, noClimb: true });
  });
});
