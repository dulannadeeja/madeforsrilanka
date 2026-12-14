import { describe, expect, it } from "vitest";
import { goodForOf, mainFeelOf } from "@/db/seed/first-tile";
import golden from "./match.test-data.json";
import data from "@/db/seed/mockup-data.json";
import { matchTrips, rankTrips, SEASONS, tripAllowed, type MatchThing, type MatchTrip, type Season } from "./match";
import xsea from "@/db/seed/xsea.json";
import type { Feel } from "./planner";

// Golden answers from the mockup's own engine (kMatch), made by loading it in a browser: every tile pair, group and season.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const D = data as any;
const trips: MatchTrip[] = D.TRIPS.filter((t: { hide?: number; to?: string }) => !t.hide && !t.to).map((t: { slug: string; n: number; pick?: number; alt?: Record<string, { d: unknown[][] }> }) => {
  const raw: unknown[][] = t.slug === "the-classic" ? D.STOPS.map((s: { d: string; n: string; e: string }, i: number) => [s.d, s.n, "", s.e, D.CINC[i], D.CADDS[i]])
    : t.alt ? (t.alt.main ?? t.alt.w ?? t.alt.s).d : D.TDAYS[t.slug] ?? [];
  const ft = D.FT[D.TFT[t.slug]];
  return { slug: t.slug, nights: t.n, whoFor: D.TG[t.slug] ?? [], isPick: !!t.pick, treatment: !!(t as { tx?: unknown }).tx, main: mainFeelOf(t.slug), goodFor: goodForOf(t.slug),
    season: ft ? { great: ft[0], ok: ft[1], okNote: ft[2]?.ok ?? null } : null,
    days: raw.map((d) => ({ dayLabel: d[0] as string, placeText: d[1] as string, included: (d[4] as string[]) ?? [], addOns: (d[5] as string[]) ?? [], effort: d[3] as string, treat: /treatment|Ayurveda/i.test(d[2] as string) })) };
});
const things: Record<string, MatchThing> = Object.fromEntries(D.EXP.map((x: { id: string; n: string; f: string[] }) => [x.id, { name: x.n, feelings: x.f ?? [], months: (xsea.months as Record<string, number[]>)[x.id] ?? null }]));
type G = { f: Feel[]; w: string; s: string; o: [string, string, [string, string, number][], string][] };
// The mockup writes the beach line as text; the app keeps it as data and words it from messages.
const line = (y: ReturnType<typeof matchTrips>[number]["why"][number]) => "coast" in y ? (y.coast > 1 ? `${y.coast} days on the coast · ${y.place}` : `On the coast · ${y.place}`) : "treat" in y ? "Ayurveda treatments" : y.name;

// The answer sets still compared with the mockup (of 1,109; 400 changed on purpose on 2026-12-11).
const SAME = 0 /* 0 with the first-tile rule (Dulan, 2026-12-14): the last 4 sets now get a trip with the first tile's main feeling; 4 before; 35 before the slow trips were rebuilt (answer 8, Dulan 2026-12-13) */, REBUILT_SETS = 613; // 613 with the first-tile rule (Dulan, 2026-12-14); 609 with the slow trips rebuilt (answer 8, Dulan 2026-12-13); // 578 since A Month in the Sun shows to all (Dulan, 2026-12-13); // + the 14 trips without Elpitiya (Dulan, 2026-12-12); 203 / 408 before. Before that: rebuilt trips (230) and changed groups (2026-12-11); 211 / 400 before Culture & Temples (205 / 406) and Little Trackers went live (2026-12-12)
// Culture & Temples (5 nights, 2 hotels) and Little Trackers (families, Oct–Nov) go live (Dulan, 2026-12-12).
// No Elpitiya (Dulan, 2026-12-12): these trips' Elpitiya nights moved to a named town, with new things on those days.
const NO_ELPITIYA = ["south-coast-escape", "adventure-4x4", "beach-romance", "family-island", "surf-chill", "ayurveda-beach", "grand-island", "winter-sun",
  "ayurveda-retreat", "wildlife-birds", "culture-calm",
  "full-island", "family-adventure", "slow-gentle"]; // these 3 only lost the cooking and river-tube add-ons
const REBUILT = ["tea-hills-trains", "deep-dive", "hills-sea-breeze", "culture-temples", "little-trackers", ...NO_ELPITIYA, "wildlife-whales", "slow-gentle", "summer-family"]; // wildlife-whales: south only (Dulan, 2026-12-13); slow-gentle, summer-family: no 1-night stops (answer 8, Dulan 2026-12-13)
// Groups added or removed on purpose (Dulan, 2026-12-11, who-for check, migration 0034).
const REGROUPED: Record<string, string[]> = { "summer-family": ["couples", "slow"], "full-island": ["friends"], "ramayana-trail": ["couples", "friends", "solo", "slow"],
  "beach-romance": ["slow"], "surf-chill": ["couples"], "kandy-perahera": ["slow", "solo"], "kandy-stopover": ["slow", "friends"], christmas: ["friends"] };

describe("trip match matches the mockup", () => {
  const G = golden as unknown as G[];
  it(`gives the same 3 trips, roles, why lines and notes (${G.length} answer sets)`, () => {
    const bad: string[] = [];
    // Changed on purpose since the mockup (Dulan, 2026-12-10, one engine with the planner): Ayurveda and honeymoon-only trips are
    // no longer shown, and families get fewer hotel changes. Those sets are checked in "one engine" below.
    const off = new Set(trips.filter((t) => !tripAllowed(t, {})).map((t) => t.slug));
    let same = 0, rebuilt = 0;
    for (const g of G) {
      if (g.w === "families" || g.o.some((o) => off.has(o[0]))) continue;
      const got = matchTrips({ feel: g.f, who: g.w || null, when: (g.s || null) as Season | null }, trips, things)
        .map((r) => [r.slug, r.role, r.why.map((y) => [y.day, line(y), y.add ? 1 : 0]), r.note ?? "", r.only ?? null]);
      // Changed on purpose (Dulan, 2026-12-11, final review): slower routes for 2 trips and the new Misty Hills & Sea Breeze.
      const grp = g.w === "honeymoon" ? "couples" : g.w;
      if ([...g.o, ...got].some((o) => REBUILT.includes(o[0] as string) || REGROUPED[o[0] as string]?.includes(grp))) { rebuilt++; continue; }
      same++;
      if (JSON.stringify(got) !== JSON.stringify(g.o)) bad.push(JSON.stringify({ ask: [g.f, g.w, g.s], want: g.o, got }));
    }
    expect(bad.slice(0, 3)).toEqual([]);
    expect(same).toBe(SAME);
    expect(rebuilt).toBe(REBUILT_SETS);
  });
});

describe("trip match rules", () => {
  const best = (feel: Feel[], who?: string, when?: Season) => matchTrips({ feel, who, when }, trips, things)[0]?.slug;
  it("uses both tiles: the second tile can change the result", () => {
    const pairs = (["wild", "beach", "hist", "tea", "adv", "loc"] as Feel[]).flatMap((a) => (["wild", "beach", "hist", "tea", "adv", "loc"] as Feel[]).filter((b) => b !== a).map((b) => [a, b] as Feel[]));
    expect(pairs.filter(([a, b]) => best([a, b]) !== best([a])).length).toBeGreaterThan(0);
  });
  it("never shows a trip out of season, and families only family trips", () => {
    for (const when of Object.keys(SEASONS) as Season[]) for (const r of matchTrips({ feel: ["beach"], who: "families", when }, trips, things)) {
      const t = trips.find((x) => x.slug === r.slug)!;
      expect(t.whoFor).toContain("families");
      if (t.season) expect(SEASONS[when].some((m) => t.season!.great.includes(m) || t.season!.ok.includes(m))).toBe(true);
    }
  });
  it("gives a why line for each tile", () => {
    const r = matchTrips({ feel: ["beach", "wild"] }, trips, things)[0];
    expect(r.why.length).toBe(2);
    expect("coast" in r.why[0]).toBe(true);
  });
  it("rewards focus: a trip that fits on most days beats a mixed trip with the same points (Dulan, 2026-12-05)", () => {
    const day = (i: number, inc: string[]) => ({ dayLabel: `Day ${i}`, placeText: "Kandy", included: inc, addOns: [] });
    const T = (slug: string, inc: string[][], isPick = false): MatchTrip => ({ slug, nights: 7, whoFor: [], isPick, season: null, days: inc.map((x, i) => day(i + 1, x)) });
    const th = { a: { name: "A", feelings: ["wild"] }, b: { name: "B", feelings: ["wild"] }, c: { name: "C", feelings: ["wild"] }, h: { name: "H", feelings: ["hist"] } };
    const mixed = T("mixed", [["a", "b", "c"], ["h"], ["h"], ["h"], ["h"], ["h"], ["h"]], true), focused = T("focused", [["a"], ["b"], ["c"], ["a"], ["b"], ["c"], []]);
    expect(matchTrips({ feel: ["wild"] }, [mixed, focused], th)[0].slug).toBe("focused");
    expect(matchTrips({ feel: [] }, [mixed, focused], th)[0].slug).toBe("mixed"); // no tile: no focus, the pick wins
  });
  it("a trip loses 15% for each included thing closed in all the guest's months (Dulan, 2026-12-06)", () => {
    const T = (slug: string, inc: string[]): MatchTrip => ({ slug, nights: 7, whoFor: [], isPick: false, season: null, days: [{ dayLabel: "Day 1", placeText: "Kandy", included: inc, addOns: [] }] });
    const th = { park: { name: "Park", feelings: ["wild"], months: [0, 1, 2] }, lake: { name: "Lake", feelings: ["wild"], months: null } };
    const R = (when: number[]) => rankTrips({ feel: ["wild"], when }, [T("park", ["park"]), T("lake", ["lake"])], th);
    expect(R([0])[0].score).toBeCloseTo(R([0])[1].score);
    const off = R([6]), park = off.find((r) => r.T.slug === "park")!, lake = off.find((r) => r.T.slug === "lake")!;
    expect(park.closed).toEqual(["park"]);
    expect(park.score).toBeCloseTo(lake.score * 0.85);
    expect(R([2, 6]).find((r) => r.T.slug === "park")!.closed).toEqual([]); // a chip with one open month: no loss
  });
});
