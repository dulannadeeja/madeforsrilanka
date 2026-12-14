import { describe, expect, it } from "vitest";
import { goodForOf, mainFeelOf } from "@/db/seed/first-tile";
import golden from "./planner.test-data.json";
import data from "@/db/seed/mockup-data.json";
import xsea from "@/db/seed/xsea.json";
import TKT from "@/db/seed/ticket-prices.json";
import { maxShorter, type Day, type Leg, type LatLng } from "@/lib/trips/days";
import { buildStays, oneNightNewBeach } from "@/lib/trips/liking";
import POP from "@/db/seed/popularity.json";
import { settings, experiences } from "@/lib/pricing/test-context";
import { groupCalm, matchTrips, SEASONS, tripAllowed, type MatchThing, type MatchTrip } from "./match";
import { type Feel, cleanAnswers, todayOf, people, isHoneymoon, wantsAyur, alsoTrips, applyPick, chooseTrip, fitsFor, HONEYMOON_ONLY, kotiyaAsk, kotiyaNights, nights, nextStep, pickTripAnswers, undoAfter, paceOf, swapsFor, childAges, nightsDelta, planPrice, steps, thingsFor, type Answers, type PlannerThing, type PlannerTrip } from "./planner";
import { treatmentOptional } from "@/lib/trips/treatment";

// The mockup asked "Is this your honeymoon?" (hm) and had an Ayurveda tick box (ayur); now Honeymooners is a group and
// Ayurveda a feeling tile (Dulan, 2026-12-10).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const conv = (k: any): Answers => { const { hm, ayur, ...a } = k; if (a.who === "couple" && hm === 1) a.who = "honeymoon"; if (ayur) a.feel = [...(a.feel ?? []), "ayur"]; return a; };
// Golden answers from the mockup's own planner (kTrip, kND, kDoAll, kPrice), made by loading it in a browser.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
type G = { k: Answers & { hol?: number }; trip: string; also?: string[]; pace?: { stops: number; ones: number; nights: number }; nd: number; total: number; per: number; do: string[]; ages?: number[]; L?: string[]; inc?: string[]; good?: string[]; steps?: string[] };
const trips: Record<string, PlannerTrip> = {};
// Stays for Kotiya's nights (liking.ts, Dulan 2026-12-11), built from the mockup's days, roads and things (popularity from the seed).
const legs: Record<string, Leg> = {};
for (const [k, v] of Object.entries<[number, number]>(D.LEGS)) { const key = k.split("|").sort().join("|"); legs[key] ??= { km: v[0], minutes: v[1] }; }
const ld = { legs, coords: { ...D.PLL, ...D.PLLX } as Record<string, LatLng>, things: Object.fromEntries(D.EXP.map((x: { id: string; t: string }) => [x.id, { timeText: x.t, driveStop: null, driveMinutes: null }])) };
const info = Object.fromEntries(D.EXP.map((x: { id: string; f: string[] }) => [x.id, { feelings: x.f ?? [], popularity: (POP.scores as Record<string, number>)[x.id] ?? 0, slot: null, slotFixed: false }]));
for (const t of D.TRIPS) {
  const raw: unknown[][] = t.slug === "the-classic" ? D.STOPS.map((s: { d: string; n: string; t: string; e: string }, i: number) => [s.d, s.n, s.t, s.e, D.CINC[i], D.CADDS[i]])
    : t.alt ? Object.values<{ d: unknown[][] }>(t.alt)[0].d : D.TDAYS[t.slug] ?? [];
  const days: Day[] = raw.map((d) => ({ dayLabel: d[0] as string, placeText: d[1] as string, title: d[2] as string, effort: d[3] as Day["effort"], included: (d[4] as string[]) ?? [], addOns: (d[5] as string[]) ?? [] }));
  trips[t.slug] = { slug: t.slug, name: t.name, nights: t.n, maxShort: maxShorter(days), stays: buildStays(days, info, ld), east: D.TFT[t.slug] === "S", stops: "", included: days.flatMap((d) => d.included), adds: days.flatMap((d) => d.addOns),
    hard: days.filter((d) => d.effort === "Hard").map((d) => d.title),
    hardInc: [...new Set(days.filter((d) => d.effort === "Hard").flatMap((d) => d.included))].map((id) => { const k = (TKT as unknown as Record<string, number[]>)[id] ?? [0, 0, 0]; return { id, name: id, adultUsd: k[0], childUsd: k[1], groupUsd: k[2] }; }),
    treatment: t.tx ? { label: t.tx[0], perPersonUsd: t.tx[1] } : null };
  // The mockup priced tickets flat (USD 110 an adult, 55 a child 2–11), less the Hard days' tickets for "no hard climbs". Tickets are now added up per
  // activity (decisions.md 2026-12-11), so the mockup's line is rebuilt: the flat price, plus each Hard-day ticket and its negative (dropped with it).
  const hard = trips[t.slug].hardInc;
  trips[t.slug].tickets = [{ id: "flat", name: "Flat", adultUsd: 110, childUsd: 55, groupUsd: 0 }, ...hard, ...hard.map((k) => ({ ...k, id: `minus-${k.id}`, adultUsd: -k.adultUsd, childUsd: -k.childUsd, groupUsd: -k.groupUsd }))];
}
/** Children aged 2–5 paid the flat child ticket; they go free now (ticketCost: under 6 free). */
const freeNow = (a: Answers) => childAges(a).filter((x) => x >= 2 && x < 6).length * 55;
const months = xsea.months as Record<string, number[]>;
// The match's data, built like match.test.ts (listed trips, their first route; the mockup's 18 things).
const M = {
  trips: D.TRIPS.filter((t: { hide?: number; to?: string }) => !t.hide && !t.to).map((t: { slug: string; n: number; pick?: number; alt?: Record<string, { d: unknown[][] }> }): MatchTrip => {
    const raw: unknown[][] = t.slug === "the-classic" ? D.STOPS.map((s: { d: string; n: string; e: string }, i: number) => [s.d, s.n, "", s.e, D.CINC[i], D.CADDS[i]])
      : t.alt ? (t.alt.main ?? t.alt.w ?? t.alt.s).d : D.TDAYS[t.slug] ?? [];
    const ft = D.FT[D.TFT[t.slug]];
    return { slug: t.slug, nights: t.n, whoFor: D.TG[t.slug] ?? [], isPick: !!t.pick, treatment: !!(t as { tx?: unknown }).tx, main: mainFeelOf(t.slug), goodFor: goodForOf(t.slug), season: ft ? { great: ft[0], ok: ft[1], okNote: ft[2]?.ok ?? null } : null,
      days: raw.map((d) => ({ dayLabel: d[0] as string, placeText: d[1] as string, included: (d[4] as string[]) ?? [], addOns: (d[5] as string[]) ?? [], effort: d[3] as string, treat: /treatment|Ayurveda/i.test(d[2] as string) })) };
  }),
  things: Object.fromEntries(D.EXP.map((x: { id: string; n: string; f: string[] }) => [x.id, { name: x.n, feelings: x.f ?? [], months: (xsea.months as Record<string, number[]>)[x.id] ?? null }])) as Record<string, MatchThing>,
};
const things: Record<string, PlannerThing> = Object.fromEntries(D.EXP.map((x: { id: string; n: string; k?: number; e: string; f: string[]; img: string; t: string }) =>
  [x.id, { id: x.id, name: x.n, kids: !!x.k, effort: x.e, feelings: x.f ?? [], months: months[x.id] ?? null, offNote: null, image: x.img, timeText: x.t }]));

// Sets compared with the mockup that changed on purpose (see the comments in the test).
const CHANGED = 268, /* 268 since A Month in the Sun shows to all (Dulan, 2026-12-13); 292 before */ NEW_ASK = 1307, REBUILT_SETS = 1086; // 1086 since Tea Hills first needs a hill stop (Dulan, 2026-12-14). 1087 after the last Kotiya review (Dulan, 2026-12-14: chips keep the trip, nights spread, 6 a beach);  1086 with the stronger "fewer hotel changes" score (x0.4, Dulan 2026-12-14): 2 sets now pick a rebuilt trip; the stretch limit (at most double) changes no golden set; 1084 with the slow trips rebuilt (answer 8, Dulan 2026-12-13); // 942 with the wildlife trips in the south (Dulan, 2026-12-13); // 795 since A Month in the Sun shows to all (Dulan, 2026-12-13); 771 with the 14 trips without Elpitiya (Dulan, 2026-12-12); 362 before. // rebuilt trips (166) and changed groups (2026-12-11); 326 until Little Trackers went live (2026-12-12)
// Nights by liking (Dulan, 2026-12-11): [all, only the pace count, the same trip with other nights or price, another trip].
// Was SPREAD_SETS 471 (412 only the pace count, 59 another trip) with PR #103's spread.
// [405, 311, 0, 94] until 2026-12-12. "Beaches first: 1 night by the sea" and "2 nights at a new beach" changed none of these sets (all 44
// Beaches-first sets with nights added already had a night by the sea by liking). "A new beach never gets just 1 night" (Dulan, 2026-12-12)
// moved them to [399, 315, 0, 84]: that night now goes to a stop, which changes some paces and trips.
const LIKING_SETS = [45, 33, 0, 12] /* 10 more another trip: Tea Hills first needs a hill stop (Dulan, 2026-12-14); [45, 43, 0, 2] before; fewer sets checked: the slow trips rebuilt (answer 8, Dulan 2026-12-13); [128, 117, 0, 11] before;  fewer sets checked: Leopards & Whales rebuilt (2026-12-13); [143, 125, 0, 18] before */; // with the 14 trips without Elpitiya counted as rebuilt (Dulan, 2026-12-12); [385, 305, 0, 80] before. // [399, 315, 0, 84] until Little Trackers went live (2026-12-12): 14 of these sets now have it and count as rebuilt
// Golden sets whose chosen trip is not in fitsFor's list, so its plan stops short of the nights (fix round 2, Dulan 2026-12-11):
// ayurveda-retreat at 10 or 12 nights (its own night range), and the closest core trip when nothing fits (the-classic 3, culture-calm 8).
const NIGHTS_OUTSIDE = 21; // 21 since Tea Hills first needs a hill stop (Dulan, 2026-12-14): those guests get the closest hill trip. 2 since Ayurveda trips need Ayurveda as the first tile (Dulan, 2026-12-14): the other 102 were Ayurveda trips at their own night ranges for a 2nd or 3rd Ayurveda tile. 104 after the last Kotiya review (2026-12-14): one more set gets the closest trip for its group and month when nothing fits;  fewer sets checked: the slow trips are rebuilt (answer 8, Dulan 2026-12-13); 154 before
// Golden sets whose ticks keep the chosen trip longer than asked, with Kotiya's "To keep {thing}…" line (Dulan, 2026-12-11: a tick keeps the trip).
const NIGHTS_KEPT = 2; // 2 since Ayurveda trips need Ayurveda first (Dulan, 2026-12-14): one more set keeps a ticked thing. 1 with the stronger "fewer hotel changes" score (Dulan, 2026-12-14): friends ticking snorkelling get Wings & Wild at 8 nights for 7 asked, with "To keep …"; 0 before
// Rebuilt on purpose (Dulan, 2026-12-11, final review): slower routes for 2 trips and the new Misty Hills & Sea Breeze.
// Culture & Temples (5 nights, 2 hotels) and Little Trackers (families, Oct–Nov) go live (Dulan, 2026-12-12).
// No Elpitiya (Dulan, 2026-12-12): these trips' Elpitiya nights moved to a named town, with new things on those days.
const NO_ELPITIYA = ["south-coast-escape", "adventure-4x4", "beach-romance", "family-island", "surf-chill", "ayurveda-beach", "grand-island", "winter-sun",
  "ayurveda-retreat", "wildlife-birds", "culture-calm",
  "full-island", "family-adventure", "slow-gentle"]; // these 3 only lost the cooking and river-tube add-ons
// The 4 Elpitiya things are hidden, so no trip offers them to add (Dulan, 2026-12-12).
const GONE = ["cook", "falls", "homestay", "tube"];
const REBUILT = ["tea-hills-trains", "deep-dive", "hills-sea-breeze", "culture-temples", "little-trackers", ...NO_ELPITIYA, "wildlife-whales", "slow-gentle", "summer-family"]; // wildlife-whales: south only (Dulan, 2026-12-13); slow-gentle, summer-family: no 1-night stops (answer 8, Dulan 2026-12-13)
// Groups added or removed on purpose (Dulan, 2026-12-11, who-for check, migration 0034).
const REGROUPED: Record<string, string[]> = { "summer-family": ["couples", "slow"], "full-island": ["friends"], "ramayana-trail": ["couples", "friends", "solo", "slow"],
  "beach-romance": ["slow"], "surf-chill": ["couples"], "kandy-perahera": ["slow", "solo"], "kandy-stopover": ["slow", "friends"], christmas: ["friends"] };

describe("Kotiya planner matches the mockup", () => {
  const G = golden as unknown as G[];
  it(`chooses the same trip, nights and price (${G.length} answer sets)`, () => {
    const bad: string[] = [];
    let changed = 0, newAsk = 0, rebuilt = 0, likePace = 0, likeNights = 0, likeTrip = 0;
    for (const g of G) {
      const a: Answers = { ...conv(g.k), level: "Boutique", do: g.do };
      // Changed on purpose (Dulan, 2026-12-10): Ayurveda is now a feeling tile and Honeymooners a group, so those sets score differently
      // (checked in "Ayurveda tile and Honeymooners" below).
      if (wantsAyur(a) || isHoneymoon(a)) { newAsk++; continue; }
      // Changed on purpose (Dulan, 2026-12-10): Ayurveda trips only with Ayurveda ticked, honeymoon trips only for a honeymoon.
      const off = (s: string) => (!wantsAyur(a) && !!trips[s]?.treatment && !treatmentOptional(s)) || (!isHoneymoon(a) && HONEYMOON_ONLY.includes(s));
      if (off(g.trip) || (g.also ?? []).some(off)) { changed++; continue; }
      const t = chooseTrip(a, trips, M, things), nd = nightsDelta(a, t), p = planPrice(a, t, settings, experiences), also = alsoTrips(a, trips, M, things).map((x) => x.slug);
      const grp = ({ couple: "couples", honeymoon: "couples", family: "families" } as Record<string, string>)[a.who ?? ""] ?? a.who ?? "";
      if ([g.trip, ...(g.also ?? []), t.slug, ...also].some((s) => REBUILT.includes(s) || REGROUPED[s]?.includes(grp))) { rebuilt++; continue; }
      const mt = M.trips.find((x: MatchTrip) => x.slug === t.slug)!, pace = paceOf(mt.days, mt.nights, t.nights + nd, { stays: t.stays, ask: kotiyaAsk(a, t), east: t.east });
      const free = freeNow(a);
      // Changed on purpose (Dulan, 2026-12-11, nights by liking): Kotiya adds nights where the guest likes it and cuts where they like it
      // least, only where everything still fits; over 6 beach nights a second beach. So a stretched or shortened trip can change its pace
      // count, its nights (a cut that would not fit is not made) or, through the pace check and canCut, the trip. Counted in LIKING_SETS.
      const n = nights(a) ?? 0, resized = [g.trip, ...(g.also ?? []), t.slug, ...also].some((x) => n !== trips[x].nights);
      const sameTrip = t.slug === g.trip && JSON.stringify(also) === JSON.stringify(g.also ?? []);
      const same = sameTrip && nd === g.nd && p.total === g.total - free && (free > 0 || p.perPerson === g.per) && (!g.pace || JSON.stringify(pace) === JSON.stringify(g.pace));
      const sameNights = nd === g.nd && p.total === g.total - free && (free > 0 || p.perPerson === g.per);
      if (!same && resized) { if (!sameTrip) likeTrip++; else if (sameNights) likePace++; else likeNights++; continue; }
      if (g.pace && JSON.stringify(pace) !== JSON.stringify(g.pace)) bad.push(JSON.stringify({ k: g.k, trip: t.slug, want: g.pace, got: pace }));
      if (t.slug !== g.trip || nd !== g.nd || p.total !== g.total - free || (!free && p.perPerson !== g.per) || JSON.stringify(also) !== JSON.stringify(g.also ?? [])) bad.push(JSON.stringify({ k: g.k, want: [g.trip, g.nd, g.total, g.per, g.also], got: [t.slug, nd, p.total, p.perPerson, also] }));
    }
    expect(bad.slice(0, 5)).toEqual([]);
    // 444 of the sets had an Ayurveda or honeymoon trip the guest did not choose; any other change is a failure.
    expect(changed).toBe(CHANGED);
    expect(newAsk).toBe(NEW_ASK);
    expect(rebuilt).toBe(REBUILT_SETS);
    expect([likePace + likeNights + likeTrip, likePace, likeNights, likeTrip]).toEqual(LIKING_SETS);
  });
  it(`the chosen trip's plan gives exactly the asked nights when the trip is offered at them (fix round 2, Dulan 2026-12-11)`, () => {
    // fitsFor offers a trip at the nights the tiles can cut; when the guest's ticks stop a cut, kotiyaNights says so (keep, Dulan 2026-12-11).
    // The others are not in fitsFor's list: Ayurveda trips by their own night ranges, or the closest core trip when nothing fits (counted).
    const bad: string[] = []; let outside = 0, kept = 0;
    for (const g of G) {
      const a: Answers = { ...conv(g.k), level: "Boutique", do: g.do }, n = nights(a);
      if (!n) continue;
      const t = chooseTrip(a, trips, M, things), nd = nightsDelta(a, t), k = kotiyaNights(a, t), keep = k.keep;
      // A new beach never gets just 1 night (Dulan, 2026-12-12): a trip that would need it is not offered at that length.
      if (t.stays && oneNightNewBeach(t.stays, { xn: k.xn, nd: k.nd, sug: {} }, t.east)) bad.push(`${t.slug} ${n}: 1 night at a new beach`);
      if (nd === n - t.nights) continue;
      if (keep && keep.nights === t.nights + nd && keep.nights - keep.short === n) { kept++; continue; }
      if (fitsFor(a, trips, M).some((r) => r.slug === t.slug)) bad.push(`${t.slug} ${t.nights}→${n}: ${nightsDelta(a, t)} ${JSON.stringify(g.k)}`); else outside++;
    }
    expect(bad).toEqual([]);
    expect(outside).toBe(NIGHTS_OUTSIDE);
    expect(kept).toBe(NIGHTS_KEPT);
  });
  it("a tick never changes the trip: every golden set with each single tick the chosen trip offers (Dulan, 2026-12-11)", () => {
    const bad: string[] = []; let tried = 0;
    for (const g of G) {
      const a: Answers = { ...conv(g.k), level: "Boutique", do: [] };
      if (!nights(a)) continue;
      const t = chooseTrip(a, trips, M, things), also = alsoTrips(a, trips, M, things).map((x) => x.slug).join();
      for (const id of new Set(t.adds)) {
        const b = { ...a, do: [id] }; tried++;
        if (chooseTrip(b, trips, M, things).slug !== t.slug || alsoTrips(b, trips, M, things).map((x) => x.slug).join() !== also) bad.push(`${t.slug} tick ${id} ${JSON.stringify(g.k)}`);
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(tried).toBeGreaterThan(6500); // 6,567 with the first-tile rule (Dulan, 2026-12-14: more sets get a trip with the main feeling, which offers other extras); 6,952 since the three new trips went live (Dulan, 2026-12-13; they win some sets and offer fewer extras); 7,212 since the slow trips were rebuilt (answer 8, Dulan 2026-12-13); 7,557 since Leopards & Whales was rebuilt (2026-12-13), its sets are skipped; 8,182 golden set × tick pairs (9,148 before the 4 Elpitiya things left the add-ons, 2026-12-12)
  }, 90_000); // about 32 s on a busy machine, over the 30 s default (it timed out before the Elpitiya change too)
  it("offers Ayurveda trips only with Ayurveda ticked, and honeymoon trips only for a honeymoon (Dulan, 2026-12-10)", () => {
    for (const g of G) {
      const a: Answers = { ...conv(g.k), level: "Boutique", do: g.do };
      for (const t of [chooseTrip(a, trips, M, things), ...alsoTrips(a, trips, M, things)]) {
        if (!wantsAyur(a) && !treatmentOptional(t.slug)) expect(t.treatment, `${t.slug} for ${JSON.stringify(g.k)}`).toBeNull(); // A Month in the Sun shows to all (Dulan, 2026-12-11)
        if (!isHoneymoon(a)) expect(HONEYMOON_ONLY, `${t.slug} for ${JSON.stringify(g.k)}`).not.toContain(t.slug);
      }
    }
  });
  it("offers the same things to add, picks and steps", () => {
    const bad: string[] = [];
    for (const g of (golden as unknown as G[]).filter((x) => x.L)) {
      const a: Answers = { ...conv(g.k), level: "Boutique" }, t = trips[g.trip];
      if (t.slug === "surf-chill") continue; // the mockup loads this two-route trip's days only once its page is opened
      if (REBUILT.includes(t.slug)) continue; // new days on purpose (Dulan, 2026-12-11)
      const r = thingsFor(a, t, things);
      const easyNow = !g.L?.includes("adams"); // Little Adam's Peak is Easy now, so slow guests may see it (Fix 7, Dulan, 2026-12-13)
      // A slow traveller who answered the walking question (mob 0) gets what they answered: harder extras show too (builder, 2026-12-14);
      // the mockup showed them Easy things only. The Easy list must still match.
      const answered = a.who === "slow" && a.mob === 0, easy = (x: string) => things[x]?.effort === "Easy";
      const got = { L: r.list.map((x) => x.id).filter((x) => !(easyNow && x === "adams") && (!answered || easy(x))), inc: r.included.map((x) => x.id), good: r.good, ages: childAges(a), steps: steps(a) };
      const want = { L: g.L?.filter((x) => !GONE.includes(x)), inc: g.inc, good: g.good, ages: g.ages, steps: g.steps?.filter((x) => x !== "hm") }; // no honeymoon question: Honeymooners is a group (Dulan, 2026-12-10)
      if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(JSON.stringify({ k: g.k, trip: g.trip, want, got }));
    }
    expect(bad.slice(0, 3)).toEqual([]);
  });
  it("a tapped 'Also good' trip becomes the trip; one that no longer fits is ignored (Dulan, 2026-12-06)", () => {
    const a: Answers = { who: "solo", mob: 0, mon: 0, len: 10, feel: ["wild"], level: "Boutique", do: [] };
    const first = chooseTrip(a, trips, M), also = alsoTrips(a, trips, M);
    expect(also.length).toBe(2);
    expect(chooseTrip({ ...a, tpick: also[0].slug }, trips, M).slug).toBe(also[0].slug);
    expect(alsoTrips({ ...a, tpick: also[0].slug }, trips, M).map((x) => x.slug)).toContain(first.slug); // the first trip moves to "Also good"
    expect(chooseTrip({ ...a, tpick: "no-such-trip" }, trips, M).slug).toBe(first.slug);
  });
  it("honeymoon keeps its fixed trip; families never get a trip not for families", () => {
    expect(chooseTrip({ who: "honeymoon", mob: 0, mon: 0, len: 10, feel: ["wild"] }, trips, M).slug).toBe("honeymoon");
    for (const mon of [0, 5, 9]) expect(M.trips.find((x: MatchTrip) => x.slug === chooseTrip({ who: "family", kids: "2,1", ages: "5-12", mob: 0, mon, len: 10, feel: ["beach"] }, trips, M).slug)?.whoFor ?? ["families"]).toContain("families");
  });
  it("suggests a nearby open thing when an included one is closed (Dulan, 2026-12-06)", () => {
    const th = (id: string, months: number[] | null): PlannerThing => ({ id, name: id, kids: true, effort: "Easy", feelings: [], months, offNote: null, image: null, timeText: null, popularity: 0 });
    const all = { yala: th("yala", [0, 1]), udawalawe: th("udawalawe", null), minneriya: th("minneriya", [6]), kaudulla: th("kaudulla", [6]) };
    expect(swapsFor(["yala", "minneriya"], all, 9).map((x) => x.id)).toEqual(["udawalawe"]); // Kaudulla is closed too: no swap
    expect(swapsFor(["tooth"], all, 9)).toEqual([]);
    // Minneriya closed: Kaudulla when it is open, else Hurulu (Dulan, 2026-12-11)
    const more = { ...all, kaudulla: th("kaudulla", [7, 8, 9, 10, 11]), hurulu: th("hurulu", null) };
    expect(swapsFor(["minneriya"], more, 5).map((x) => x.id)).toEqual(["hurulu"]);
    expect(swapsFor(["minneriya"], more, 10).map((x) => x.id)).toEqual(["kaudulla"]);
  });
  it("counts the stops and one-night stops at the guest's nights (Dulan, 2026-12-06)", () => {
    const d = [{ dayLabel: "Day 1", placeText: "Airport to Kandy" }, { dayLabel: "Day 2–3", placeText: "Ella" }, { dayLabel: "Day 4–5", placeText: "Mirissa" }, { dayLabel: "Day 6", placeText: "Mirissa to the airport" }]
      .map((x) => ({ ...x, included: [], addOns: [] }));
    expect(paceOf(d, 5, 5)).toEqual({ stops: 3, ones: 1, nights: 5 });
    expect(paceOf(d, 5, 4)).toEqual({ stops: 3, ones: 2, nights: 4 }); // a beach night goes first
    expect(paceOf(d, 5, 8)).toEqual({ stops: 3, ones: 1, nights: 8 }); // without stays (home): extra nights by the sea
    expect(paceOf(d, 5, 13)).toEqual({ stops: 4, ones: 1, nights: 13 }); // 2 + 8 = 10: Mirissa 6, then Galle 4
    // With the stays and the guest's tiles (Kotiya, nights by liking; Dulan 2026-12-11)
    const tea = { id: "t", feelings: ["calm"], popularity: 0, total: 120, drive: 0, slot: null, slotFixed: false };
    const st = [{ day: 0, place: "kandy", nights: 1, road: 0, treatment: false, things: [{ ...tea, included: false }] }, { day: 1, place: "ella", nights: 2, road: 0, treatment: false, things: [{ ...tea, id: "w", feelings: ["wild"], included: true }] },
      { day: 2, place: "mirissa", nights: 2, road: 0, treatment: false, things: [] }];
    expect(paceOf(d, 5, 6, { stays: st, ask: { feel: ["tea"], ticks: [] } })).toEqual({ stops: 3, ones: 0, nights: 6 }); // the tea stop gets the night
    expect(paceOf(d, 5, 6, { stays: st, ask: { feel: ["wild"], ticks: [] } })).toEqual({ stops: 3, ones: 1, nights: 6 }); // the wild stop
    expect(paceOf(d, 5, 4, { stays: st, ask: { feel: ["beach"], ticks: [] } })).toEqual({ stops: 3, ones: 2, nights: 4 }); // a beach guest keeps the beach: Ella loses one
  });
});

// Changing answers from "Your trip so far" (Dulan, 2026-12-10).
describe("changing one answer", () => {
  const full: Answers = { who: "couple", pace: [], mon: 1, len: 10, feel: ["beach"], sp: [], do: [], level: "Boutique" };
  it("a new pick changes only that answer", () => {
    expect(applyPick(full, { mon: 2 }, trips, M, things)).toMatchObject({ ...full, mon: 2 });
    expect(nextStep(applyPick(full, { level: "Luxury" }, trips, M, things))).toBeNull();
  });
  it("a new group asks its follow-up questions; the same group keeps them", () => {
    const fam = applyPick(full, { who: "family" }, trips, M, things);
    expect(nextStep(fam)).toBe("kids");
    const kids = { ...fam, kids: "2,1", ages: "5-12" as const };
    expect(applyPick(kids, { who: "family" }, trips, M, things)).toMatchObject({ kids: "2,1", ages: "5-12" });
    expect(applyPick(kids, { who: "honeymoon" }, trips, M, things).kids).toBeUndefined();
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

const ENGINE_SETS = 7128, ENGINE_OTHER = 275; // 275 with the first-tile rule (Dulan, 2026-12-14; 20 more sets where Kotiya, at home's nights, picks another trip than home: in the step 4 compare for Dulan); 255 with the Tea Hills hill-stop rule (Dulan, 2026-12-14). 254 with the half score for south-west beach trips in May–Sep (Dulan, 2026-12-14). 240 since Ayurveda trips need Ayurveda as the first tile (Dulan, 2026-12-14). 267 after the last Kotiya review (Dulan, 2026-12-14): almost all families, whose "fewer hotel changes" check now sees the nights spread and the moving-day detours (Full Island → Family Island instead of The Classic; The Classic → Leopards & Whales), and Ayurveda first under 6 nights (the shortest Ayurveda trip); 250 250 with the stronger "fewer hotel changes" score (x0.4, Dulan 2026-12-14; in the 56 new cases the planner picks a shorter trip stretched to the nights, never a longer one); 194 with the first-tile trips (wildlife, tea) and October inland first (local experts, Dulan 2026-12-13); // 196 with the slow trips rebuilt (answer 8, Dulan 2026-12-13); // 198 with the wildlife trips in the south (Dulan, 2026-12-13); // 254 since A Month in the Sun shows to all (Dulan, 2026-12-13); // 287 with the trips without Elpitiya (Dulan, 2026-12-12; "wrong" stays empty); // 93 after the slower routes, 88 after the who-for check, 241 with extra nights at stops, 249 with nights by liking (all 2026-12-11); 221 with Little Trackers (2026-12-12): home and Kotiya now both pick it for many Oct–Nov family sets
// One engine (Dulan, 2026-12-10): home "Plan your kind of trip" and the planner give the same trip for the same answers.
describe("one engine with home", () => {
  const F: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
  // No tile, 1, 2 and 3 tiles (up to 3, Dulan 2026-12-10); 3 tiles in tile order, as the order of the first 2 is already tested.
  const feels: Feel[][] = [[], ...F.map((f) => [f]), ...F.flatMap((x) => F.filter((y) => y !== x).map((y) => [x, y])),
    ...F.flatMap((x, i) => F.slice(i + 1).flatMap((y, j) => F.slice(i + j + 2).map((z) => [x, y, z])))];
  const GROUPS: [Answers["who"] | undefined, string | null, Partial<Answers>][] = [[undefined, null, {}], ["couple", "couples", {}], ["honeymoon", "honeymoon", {}],
    ["family", "families", { kids: "2,1", ages: "5-12" }], ["friends", "friends", { size: 2 }], ["slow", "slow", { ssize: 2 }], ["solo", "solo", {}]];
  // The planner knows the nights: it may pick a shorter trip stretched with beach nights (fewer hotel changes), so those may differ (Dulan, 2026-12-10).
  it("the planner picks home's best fit when the guest takes its nights", () => {
    let n = 0; const other: string[] = [], wrong: string[] = [];
    for (const fs of feels) for (const [who, home, extra] of GROUPS) for (let mon = 0; mon < 12; mon++) {
      if (!fs.length && !who) continue;
      const best = matchTrips({ feel: fs, who: home, when: [mon] }, M.trips, M.things)[0];
      if (!best) continue;
      const len = trips[best.slug].nights, t = chooseTrip({ who, mon, len, ...(fs.length ? { feel: fs } : {}), ...extra }, trips, M, things);
      n++;
      // Ayurveda first, fewer nights than any Ayurveda trip: its shortest Ayurveda trip, longer than asked (Dulan, 2026-12-14).
      const ayurShortest = fs[0] === "ayur" && t.slug === "slow-coast-healing";
      if (t.slug !== best.slug) { other.push(`${fs.join("+")} ${who} ${mon}: ${best.slug} → ${t.slug}`); if (t.nights >= len && !ayurShortest) wrong.push(other.at(-1)!); }
    }
    expect(wrong).toEqual([]);
    expect(n).toBe(ENGINE_SETS);
    expect(other.length).toBe(ENGINE_OTHER);
  });
  it("home shows Ayurveda trips only with the Ayurveda tile, honeymoon-only trips only to Honeymooners, like the planner", () => {
    expect(M.trips.filter((t: MatchTrip) => !tripAllowed(t, {})).map((t: MatchTrip) => t.slug)).toEqual(expect.arrayContaining(["honeymoon", "summer-honeymoon", "ayurveda-retreat"]));
    for (const fs of feels) for (const [, home] of GROUPS) for (const s of Object.values(SEASONS))
      for (const r of matchTrips({ feel: fs, who: home, when: s }, M.trips, M.things)) {
        const t = M.trips.find((x: MatchTrip) => x.slug === r.slug)!;
        if (!fs.includes("ayur") && !treatmentOptional(r.slug)) expect(t.treatment, `${fs} ${home} ${r.slug}`).toBeFalsy(); // A Month in the Sun shows to all (Dulan, 2026-12-11)
        if (home !== "honeymoon") expect(HONEYMOON_ONLY, `${fs} ${home}`).not.toContain(r.slug);
      }
  });
  it("pace by group is the same on home and in the planner", () => {
    expect(groupCalm("families")).toEqual({ fewer: true, noClimb: false });
    expect(groupCalm("families", { young: false })).toEqual({ fewer: false, noClimb: false });
    expect(groupCalm("slow")).toEqual({ fewer: true, noClimb: true }); // before the pace question, as on home
    expect(groupCalm("slow", { pace: [] })).toEqual({ fewer: true, noClimb: false });
    expect(groupCalm("couples", { pace: ["easy"] })).toEqual({ fewer: false, noClimb: true });
  });
});

// Ayurveda as a feeling tile, Honeymooners as a group, up to 3 tiles (Dulan, 2026-12-10).
describe("Ayurveda tile and Honeymooners", () => {
  const ask = (x: Partial<Answers>): Answers => ({ who: "couple", pace: [], mon: 1, len: 14, feel: ["beach"], ...x });
  it("the Ayurveda tile picks the Ayurveda trip by nights; without it, no Ayurveda trip", () => {
    expect(chooseTrip(ask({ feel: ["ayur", "beach"] }), trips, M, things).slug).toBe("ayurveda-retreat");
    expect(chooseTrip(ask({ feel: ["ayur", "beach"], len: 9 }), trips, M, things).slug).toBe("culture-calm");
    // Ayurveda as the 2nd tile: the first tile's trip wins, never a trip with treatments (Dulan, 2026-12-14)
    expect(chooseTrip(ask({ feel: ["beach", "ayur"] }), trips, M, things).treatment).toBeNull();
    expect(chooseTrip(ask({}), trips, M, things).treatment).toBeNull();
  });
  it("families get no Ayurveda Retreat (not a family trip), on home and in the planner", () => {
    const fam = ask({ who: "family", kids: "2,1", ages: "5-12", feel: ["beach", "ayur"] });
    expect(chooseTrip(fam, trips, M, things).slug).not.toBe("ayurveda-retreat");
    expect(matchTrips({ feel: ["beach", "ayur"], who: "families", when: [1] }, M.trips, M.things).map((r) => r.slug)).not.toContain("ayurveda-retreat");
  });
  it("Honeymooners get the honeymoon trip, the summer one in summer; Couples never do", () => {
    expect(chooseTrip(ask({ who: "honeymoon", len: 10 }), trips, M, things).slug).toBe("honeymoon");
    expect(chooseTrip(ask({ who: "honeymoon", len: 10, mon: 6 }), trips, M, things).slug).toBe("summer-honeymoon");
    expect(matchTrips({ feel: ["beach"], who: "honeymoon", when: [1] }, M.trips, M.things)[0].slug).toBe("honeymoon");
    expect(["honeymoon", "summer-honeymoon"]).not.toContain(matchTrips({ feel: ["beach"], who: "couples", when: [1] }, M.trips, M.things)[0].slug);
    expect(people({ who: "honeymoon" })).toEqual([2, 0]);
    expect(steps({ who: "honeymoon" })).not.toContain("kids");
  });
  it("Ayurveda goes before the honeymoon trip, outside summer", () => {
    // The "good for" list checks Ayurveda before the Honeymooners' trips (seed/good-for.json, Dulan 2026-12-14).
    expect(matchTrips({ feel: ["ayur"], who: "honeymoon", when: [1] }, M.trips, M.things)[0].slug).toBe("ayurveda-retreat");
    expect(matchTrips({ feel: ["ayur"], who: "honeymoon", when: [6] }, M.trips, M.things)[0].slug).toBe("summer-honeymoon");
  });
  it("a third tile counts, the first most; a fourth is not kept", () => {
    const two = matchTrips({ feel: ["hist", "tea"], who: "couples", when: [1] }, M.trips, M.things)[0].slug;
    const changes = (["wild", "beach", "adv", "loc"] as Feel[]).filter((f) => matchTrips({ feel: ["hist", "tea", f], who: "couples", when: [1] }, M.trips, M.things)[0].slug !== two);
    expect(changes.length).toBeGreaterThan(0);
    expect(cleanAnswers({ feel: ["wild", "beach", "hist"] }, todayOf(trips)).feel).toHaveLength(3);
    expect(cleanAnswers({ feel: ["wild", "beach", "hist", "tea"] }, todayOf(trips)).feel).toBeUndefined();
  });
  it("why it fits names the treatment days for the Ayurveda tile", () => {
    const r = matchTrips({ feel: ["ayur"], who: "couples", when: [1] }, M.trips, M.things)[0];
    expect(r.why.some((y) => "treat" in y)).toBe(true);
  });
});
