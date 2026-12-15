import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { getPlannerData, type PlannerData } from "@/lib/data/planner";
import { getMatchData } from "@/lib/data/match";
import { RULES } from "@/lib/kotiya-rules";
import { BANS, SCORE, matchTrips, rankTrips, tripAllowed, type Ask, type MatchTrip } from "@/lib/match";
import { alsoTrips, chooseTrip, fitsFor, startTrip, kotiyaNights, nightsDelta, nightsNote, planPrice, thingsFor, tripsFor, whyTrip, type Answers } from "@/lib/planner";
import { BEACH, BEACH_ORDER, beachPlan, beachRoom } from "@/lib/trips/days";
import { NIGHT_STEPS, beachTailLike, oneNightNewBeach, planLonger, thingValue, type LikeAsk, type Stay, type StayThing } from "@/lib/trips/liking";

/**
 * Kotiya's rule book (rules clean-up step 5, Dulan 2026-12-14; grouped by rule in review step F, Dulan 2026-12-15).
 * One section per stage of the engine, one test per rule, written as "these answers → this trip" or "these answers → never that".
 * Each test's title starts with the names of the rules it checks ("roughSea: …"): a BANS or SCORE id in match.ts or a RULES key in
 * kotiya-rules.ts. The last test fails when a rule has no test here, so a new rule comes with its test.
 * A change that may move answers also runs the sample compare (app/AGENTS.md). Why and when each rule was decided: decisions.md.
 */
let P: PlannerData, M: Awaited<ReturnType<typeof getMatchData>>;
beforeAll(async () => { P = await getPlannerData(); M = await getMatchData(); }, 120_000);

const ask = (x: Partial<Answers>) => ({ level: "Boutique", do: [], pace: [], sp: [], ...x }) as Answers;
const trip = (x: Partial<Answers>) => chooseTrip(ask(x), P.trips, P.match, P.things).slug;
const main = (slug: string) => M.trips.find((t: MatchTrip) => t.slug === slug)?.main;
const best = (feel: string[], who: string | null, when: string | number[] | null) => matchTrips({ feel, who, when } as never, M.trips, M.things)[0].slug;
/** The score parts of every ranked trip for one home-style ask: slug → part id → value. */
const parts = (a: Partial<Ask> & { feel: Ask["feel"] }) => Object.fromEntries(rankTrips(a as Ask, M.trips, M.things).map((r) => [r.trip.slug, r.parts]));
/** Kotiya's ranking value for one trip at the guest's nights (fitsFor), or undefined when it does not fit. */
const fit = (a: Answers, slug: string) => fitsFor(a, tripsFor(P.trips, a.mon as number), P.match).find((r) => r.slug === slug)?.s;
const FAMILY = { who: "family", kids: "2,1", ages: "5-12" } as const;
const MONTHS = [0, 3, 6, 9];
const EAST = ["green-season-east", "summer-island", "summer-family", "summer-honeymoon"];
const near = (x: number | undefined, y: number) => expect(x).toBeCloseTo(y, 9);

describe("Stage 1, the filter (BANS in match.ts): a banned trip is never scored", () => {
  it("ayurveda: Ayurveda trips only with Ayurveda as the first tile", () => {
    for (const feel of [["beach", "ayur"], ["hist", "tea", "ayur"], ["wild"]] as const) for (const mon of MONTHS) for (const len of [8, 12, 16])
      expect(["ayurveda-retreat", "culture-calm", "slow-coast-healing"], `${feel} ${mon} ${len}`).not.toContain(trip({ who: "couple", mon, len, feel: [...feel] }));
    expect(tripAllowed({ slug: "ayurveda-retreat", treatment: {} }, { feel: ["wild", "ayur"] })).toBe(false);
    expect(tripAllowed({ slug: "ayurveda-retreat", treatment: {} }, { feel: ["ayur", "wild"] })).toBe(true);
  });
  it("ayurveda: as the 2nd or 3rd tile, the first tile's trip wins, and the Ayurveda extra is in the price", () => {
    for (const first of ["adv", "wild", "tea", "beach"] as const) for (const mon of [1, 9]) for (const len of [8, 10, 14, 16, 24]) {
      const a = ask({ who: "solo", mon, len, feel: [first, "ayur"] }), t = chooseTrip(a, P.trips, P.match, P.things), at = `${first} ${mon} ${len}: ${t.slug}`;
      expect(!t.treatment || t.slug === "winter-sun", at).toBe(true); // A Month in the Sun's treatments are an option (ticked here)
      if (!t.treatment) expect(planPrice(a, t, P.settings, P.prices, P.vehicles).lines.some((l) => /ayurveda/i.test(l.key)), at).toBe(true);
    }
    expect(best(["adv", "ayur"], null, [1])).not.toBe("ayurveda-retreat");
  }, 300_000);
  it("honeymoon: honeymoon trips only for Honeymooners", () => {
    for (const who of ["couple", "friends", "solo", "slow"] as const) for (const mon of MONTHS) for (const len of [7, 10, 14])
      expect(["honeymoon", "summer-honeymoon"], `${who} ${mon} ${len}`).not.toContain(trip({ who, mon, len, feel: ["beach"] }));
  });
  it("winterSunSummer: with Ayurveda in May–Sep, A Month in the Sun only from 29 nights", () => {
    expect(trip({ who: "couple", mon: 6, len: 24, feel: ["ayur"] })).not.toBe("winter-sun");
    expect(trip({ who: "couple", mon: 6, len: 30, feel: ["ayur"] })).toBe("winter-sun");
  });
  it("teaHills: Tea hills first, every trip sleeps in the hills, at any length, on home and in Kotiya", () => {
    const hill = (slug: string) => P.trips[slug].stays?.some((s) => /nuwara|ella|haputale/.test(s.place)) ?? true;
    for (const who of ["couple", "slow", "solo", "friends"] as const) for (const mon of [0, 5, 9]) for (const len of [3, 5, 10, 14, 21, 28]) {
      expect(hill(trip({ who, mon, len, feel: ["tea"] })), `${who} ${mon} ${len}`).toBe(true);
      expect(hill(trip({ who, mon, len, feel: ["tea", "hist"], sp: ["train"], pace: ["noclimb"] } as Partial<Answers>)), `${who} ${mon} ${len} +`).toBe(true);
    }
    for (const slug of Object.keys(parts({ feel: ["tea"], when: [5] }))) expect(hill(slug), slug).toBe(true);
  }, 300_000);
  it("families: only trips listed for families, never the Ayurveda Retreat", () => {
    for (const feel of [["beach"], ["wild"], ["hist"], ["ayur"]] as const) for (const mon of MONTHS) {
      const t = trip({ ...FAMILY, mon, len: 10, feel: [...feel] });
      expect(M.trips.find((x) => x.slug === t)?.whoFor ?? ["families"], `${feel} ${mon}: ${t}`).toContain("families");
    }
  });
  it("month: a trip with a season is left out in a month neither great nor OK for it", () => {
    expect(Object.keys(parts({ feel: ["beach"], who: "couples", when: [5] }))).not.toContain("beach-romance"); // great Dec–Apr, June not OK
    expect(Object.keys(parts({ feel: ["beach"], who: "couples", when: [0] }))).toContain("beach-romance");
    expect(Object.keys(parts({ feel: ["hist"], who: "couples", when: [5] }))).toContain("the-classic"); // June is OK since the summer seasons (Dulan, 2026-12-15)
    expect(Object.keys(parts({ feel: ["beach"], who: "couples", when: [0] }))).not.toContain("summer-island"); // great May–Aug
  });
});

describe("Stage 2, the score (SCORE in match.ts): parts multiplied in order", () => {
  it("fewerHotelChanges: a trip with mostly one-night stops scores x0.4 for a guest who wants fewer hotel changes", () => {
    const calm = parts({ feel: ["hist"], who: "couples", when: [1], calm: { fewer: true, noClimb: false } }), plain = parts({ feel: ["hist"], who: "couples", when: [1] });
    expect(calm["the-classic"].fewerHotelChanges).toBe(RULES.fewerHotelChanges.value);
    expect(Object.values(calm).some((p) => p.fewerHotelChanges === 1)).toBe(true);
    expect(Object.values(plain).every((p) => p.fewerHotelChanges === 1)).toBe(true);
  });
  it("noHardClimbs: a trip with a Hard day scores x0.6 for a guest who wants no hard climbs", () => {
    const calm = parts({ feel: ["hist"], who: "couples", when: [1], calm: { fewer: false, noClimb: true } });
    expect(calm["the-classic"].noHardClimbs).toBe(RULES.noHardClimbs.value);
    expect(Object.values(calm).every((p) => p.noHardClimbs === 1 || p.noHardClimbs === RULES.noHardClimbs.value)).toBe(true);
    expect(Object.values(parts({ feel: ["hist"], who: "couples", when: [1] })).every((p) => p.noHardClimbs === 1)).toBe(true);
  });
  it("october, octoberWetShare: in October, without the Beaches tile, a trip loses twice its share of nights on the wet coast", () => {
    expect(parts({ feel: ["hist"], who: "couples", when: [9] })["green-season-east"].october).toBeLessThan(1);
    expect(parts({ feel: ["beach"], who: "couples", when: [9] })["green-season-east"]?.october ?? 1).toBe(1);
    expect(Object.values(parts({ feel: ["hist"], who: "couples", when: [0] })).every((p) => p.october === 1)).toBe(true);
  });
  it("october: without Beaches, no east-coast beach trip in October, even for its own main feeling", () => {
    for (const feel of ["hist", "wild", "loc"] as const) for (const len of [7, 10, 14]) for (const who of ["couple", "slow", "solo"] as const)
      expect(EAST, `${who} ${feel} ${len}`).not.toContain(trip({ who, mon: 9, len, feel: [feel] }));
  });
  it("roughSea: in May–Sep a trip with 4+ south-west beach nights scores half, so the summer trips win; Oct–Apr unchanged", () => {
    const may = parts({ feel: ["beach"], who: "couples", when: [4] }), jan = parts({ feel: ["beach"], who: "couples", when: [0] });
    expect(may["beach-romance"].roughSea).toBe(RULES.roughSea.value.factor);
    expect(may["full-island"].roughSea).toBe(1); // Two Weeks in Paradise: its May–Sep route has its beach days on the east coast (Dulan, 2026-12-15)
    expect(jan["full-island"].roughSea).toBe(1);
    expect(Object.values(jan).every((p) => p.roughSea === 1)).toBe(true);
    for (const mon of [4, 5, 6, 7, 8]) { const t = trip({ who: "couple", mon, len: 14, feel: ["beach"] }), p = parts({ feel: ["beach"], who: "couples", when: [mon] })[t]; expect(p, `month ${mon}: ${t}`).toBeDefined(); expect(p.roughSea, `month ${mon}: ${t}`).toBe(1); }
  });
  it("tiles, tileBase, tileWeights, tileFull, thingIncluded, thingExtra, treatmentDay: 0.15 + how well the trip fills the tapped tiles, the first tile counting most", () => {
    const wild = parts({ feel: ["wild"], who: "couples", when: [1] });
    for (const p of Object.values(wild)) { expect(p.tiles).toBeGreaterThanOrEqual(0.15); expect(p.tiles).toBeLessThanOrEqual(1.15 + 1e-9); }
    expect(wild["wildlife-birds"].tiles).toBeGreaterThan(wild["beach-romance"].tiles);
    // The Classic fills Wildlife fully and Beaches in part: it scores more when Wildlife is the first tile
    expect(parts({ feel: ["wild", "beach"], who: "couples", when: [1] })["the-classic"].tiles).toBeGreaterThan(parts({ feel: ["beach", "wild"], who: "couples", when: [1] })["the-classic"].tiles);
    expect(parts({ feel: ["ayur"], who: "couples", when: [1] })["ayurveda-retreat"].tiles).toBeGreaterThan(0.5); // treatment nights count
  });
  it("focus, focusBase: the share of days with something for the tiles; a trip with none keeps 60%", () => {
    const ayur = parts({ feel: ["ayur"], who: "couples", when: [1] }), wild = parts({ feel: ["wild"], who: "couples", when: [1] });
    near(ayur["the-classic"].focus, RULES.focusBase.value);
    expect(wild["wildlife-birds"].focus).toBeGreaterThan(RULES.focusBase.value);
    for (const p of Object.values(wild)) { expect(p.focus).toBeGreaterThanOrEqual(RULES.focusBase.value); expect(p.focus).toBeLessThanOrEqual(1); }
  });
  it("group, groupNotListed: a trip not listed for the guest's group scores half; no group, no change", () => {
    const solo = parts({ feel: ["hist"], who: "solo", when: [1] });
    expect(solo["deep-dive"].group).toBe(RULES.groupNotListed.value);
    for (const r of rankTrips({ feel: ["hist"], who: "solo", when: [1] }, M.trips, M.things)) expect(r.parts.group, r.trip.slug).toBe(r.trip.whoFor.includes("solo") ? 1 : RULES.groupNotListed.value);
    expect(Object.values(parts({ feel: ["hist"], when: [1] })).every((p) => p.group === 1)).toBe(true);
  });
  it("month, monthOk, shortSeasonNoMonth: an OK month scores x0.7, a great one 1; no month and a trip great in only 1–2 months x0.6", () => {
    expect(parts({ feel: ["beach"], who: "couples", when: [4] })["surf-chill"].month).toBe(RULES.monthOk.value);
    expect(parts({ feel: ["beach"], who: "couples", when: [0] })["surf-chill"].month).toBe(1);
    const none = parts({ feel: ["beach"], who: "couples", when: null });
    expect(none["christmas"].month).toBe(RULES.shortSeasonNoMonth.value);
    expect(none["the-classic"].month).toBe(1);
  });
  it("shortSeason, shortSeasonWider: a trip great in only 1–2 months scores x0.6 when the guest's time has other months too", () => {
    expect(parts({ feel: ["hist"], who: "couples", when: [6, 7, 8, 9] })["kandy-perahera"].shortSeason).toBe(RULES.shortSeasonWider.value);
    expect(parts({ feel: ["hist"], who: "couples", when: [6] })["kandy-perahera"].shortSeason).toBe(1);
  });
  it("tripLength, shortTrip, longTrip: a trip under 5 nights x0.8, over 16 nights x0.85 (home only: Kotiya divides it out)", () => {
    const { shortTrip: s, longTrip: l } = RULES;
    for (const r of rankTrips({ feel: ["beach"], who: "couples", when: [1] }, M.trips, M.things))
      expect(r.parts.tripLength, r.trip.slug).toBe(r.trip.nights < s.value.under ? s.value.factor : r.trip.nights > l.value.over ? l.value.factor : 1);
    const ranked = rankTrips({ feel: ["beach"], who: "couples", when: [1] }, P.match.trips, P.match.things).find((r) => r.trip.slug === "beach-romance")!;
    near(fit(ask({ who: "couple", mon: 1, len: ranked.trip.nights, feel: ["beach"] }), "beach-romance"), ranked.score / ranked.parts.tripLength);
  });
  it("closedThings, closedThing: -15% for each included thing closed in all the guest's months", () => {
    const oct = parts({ feel: ["wild"], who: "couples", when: [9] });
    near(oct["wildlife-birds"].closedThings, RULES.closedThing.value ** 2);
    expect(oct["the-classic"].closedThings).toBe(RULES.closedThing.value);
    expect(parts({ feel: ["wild"], who: "couples", when: [0] })["wildlife-birds"].closedThings).toBe(1);
  });
  it("favourite: Kotiya's favourite trip scores x1.05, no other trip", () => {
    const p = parts({ feel: ["hist"], who: "couples", when: [1] });
    expect(p["the-classic"].favourite).toBe(RULES.favourite.value);
    expect(Object.entries(p).filter(([, x]) => x.favourite !== 1).map(([s]) => s)).toEqual(["the-classic"]);
  });
  it("romance: Honeymooners get up to +25% for the share of romantic days; other groups no change", () => {
    const hm = parts({ feel: ["beach"], who: "honeymoon", when: [1] });
    expect(hm["honeymoon"].romance).toBeGreaterThan(1);
    for (const p of Object.values(hm)) expect(p.romance).toBeLessThanOrEqual(1 + RULES.romance.value);
    expect(Object.values(parts({ feel: ["beach"], who: "couples", when: [1] })).every((p) => p.romance === 1)).toBe(true);
  });
});

describe("The one choice (pickTrip in match.ts): good-for entry, then main feeling, then the best score", () => {
  it("goodPick: Ayurveda first by nights: 3 → Slow Coast Healing, 8–9 → Temples, Tea & Calm, 10–20 → Heal & Restore, 21+ → A Month in the Sun", () => {
    expect(trip({ who: "couple", mon: 0, len: 3, feel: ["ayur"] })).toBe("slow-coast-healing");
    expect(trip({ who: "couple", mon: 0, len: 8, feel: ["ayur"] })).toBe("culture-calm");
    for (const len of [10, 14, 20]) expect(trip({ who: "couple", mon: 0, len, feel: ["ayur"] })).toBe("ayurveda-retreat");
    expect(trip({ who: "couple", mon: 0, len: 24, feel: ["ayur"] })).toBe("winter-sun");
  });
  it("goodPick: Ayurveda first with fewer nights than any Ayurveda trip: the shortest one, with the line that says its length", () => {
    for (const mon of [1, 6]) for (const len of [3, 4, 5]) {
      const a = ask({ who: "couple", mon, len, feel: ["ayur"] }), t = chooseTrip(a, P.trips, P.match, P.things);
      expect(t.slug, `${mon} ${len}`).toBe("slow-coast-healing");
      expect(nightsNote(t.nights + nightsDelta(a, t), len, undefined, t)).toBe("fixed"); // Plan.fixedMin: "{trip} needs at least {n} nights."
    }
    expect(trip({ who: "couple", mon: 6, len: 4, feel: ["tea", "ayur"] })).not.toBe("slow-coast-healing");
  });
  it("goodPick: Honeymooners: Barefoot South Coast up to 6 nights, Honeymoon Bliss for 7–14, the summer honeymoon in May–Sep", () => {
    expect(trip({ who: "honeymoon", mon: 0, len: 5, feel: ["beach"] })).toBe("beach-romance");
    expect(trip({ who: "honeymoon", mon: 0, len: 10, feel: ["beach"] })).toBe("honeymoon");
    expect(trip({ who: "honeymoon", mon: 6, len: 10, feel: ["beach"] })).toBe("summer-honeymoon");
    expect(trip({ who: "honeymoon", mon: 0, len: 12, feel: ["ayur"] })).toBe("ayurveda-retreat"); // Ayurveda first goes before the honeymoon trips
  });
  it("goodPick: Honeymooners with Ayurveda first get the couple's Ayurveda trip, else their honeymoon trip; the honeymoon trip leads \"Also good\"", () => {
    const AYUR = ["slow-coast-healing", "culture-calm", "ayurveda-retreat", "winter-sun"], HONEY = ["beach-romance", "honeymoon", "summer-honeymoon"];
    for (const mon of [0, 3, 6, 8, 11]) for (const len of [5, 8, 12]) { // nights the honeymoon trips are listed for
      const at = `${mon} ${len}`, hm = ask({ who: "honeymoon", mon, len, feel: ["ayur", "beach"] });
      const couple = trip({ who: "couple", mon, len, feel: ["ayur", "beach"] }), got = trip({ who: "honeymoon", mon, len, feel: ["ayur", "beach"] });
      if (AYUR.includes(couple)) {
        expect(got, at).toBe(couple);
        expect(HONEY, at).toContain(alsoTrips(hm, P.trips, P.match, P.things)[0]?.slug);
      } else expect(HONEY, `${at}: ${got}`).toContain(got);
    }
    expect(AYUR).toContain(trip({ who: "honeymoon", mon: 0, len: 12, feel: ["ayur", "beach"] }));
    expect(trip({ who: "honeymoon", mon: 6, len: 12, feel: ["ayur", "beach"] })).toBe("culture-calm"); // July: Temples, Tea & Calm's east-coast Ayurveda route (Dulan, 2026-12-15)
  }, 120_000);
  it("goodPick: Wildlife first in Nov–Apr: Leopards & Whales for 5–8 nights, Wings & Wild for 9–14", () => {
    expect(trip({ who: "couple", mon: 0, len: 7, feel: ["wild"] })).toBe("wildlife-whales");
    expect(trip({ who: "couple", mon: 0, len: 10, feel: ["wild"] })).toBe("wildlife-birds");
  });
  it("goodPick: Tea hills first, 4–9 nights: Misty Hills & Sea Breeze in Dec–Apr, Misty Hills & the Blue Train in May–Nov", () => {
    expect(trip({ who: "couple", mon: 1, len: 6, feel: ["tea"] })).toBe("hills-sea-breeze");
    expect(trip({ who: "couple", mon: 6, len: 6, feel: ["tea"] })).toBe("tea-hills-trains");
  });
  it("goodPick: the first tile's own trip follows the stretch and fewer-hotel-changes rules like any trip", () => {
    expect(trip({ who: "couple", mon: 6, len: 9, feel: ["tea"] })).not.toBe("tea-hills-trains"); // the Blue Train trip (4 nights): up to 8 nights only
    for (const f of ["wild", "tea"] as const) for (const mon of [0, 6, 11]) for (const len of [5, 7, 9, 12]) for (const pace of [[], ["fewer"]]) {
      const a = ask({ who: "couple", pace, mon, len, feel: [f] } as Partial<Answers>), t = chooseTrip(a, P.trips, P.match, P.things);
      if (["wildlife-whales", "wildlife-birds", "hills-sea-breeze", "tea-hills-trains"].includes(t.slug))
        expect(fitsFor(a, tripsFor(P.trips, mon), P.match).some((r) => r.slug === t.slug), `${f} ${mon} ${len} ${pace}`).toBe(true);
    }
  }, 300_000);
  it("firstPick: no good-for entry: a trip with the first tile's main feeling", () => {
    for (const [feel, mon, len] of [["wild", 6, 10], ["tea", 1, 12], ["hist", 0, 7], ["beach", 1, 10], ["adv", 1, 10]] as const)
      expect(main(trip({ who: "couple", mon, len, feel: [feel] })), `${feel} ${mon} ${len}`).toBe(feel);
  });
  it("firstPick: a main-feeling trip great in the guest's month goes before one that is only OK (summer review, Dulan 2026-12-15)", () => {
    const great = (t: string, mon: number) => { const s = M.trips.find((x) => x.slug === t)?.season; return !s || s.great.includes(mon); };
    for (const mon of [6, 7]) for (const who of ["couples", "friends"] as const) { // home asks no nights
      const t = matchTrips({ feel: ["hist"], who, when: [mon] }, M.trips, M.things)[0].slug;
      expect(great(t, mon), `home ${who} ${mon}: ${t}`).toBe(true);
    }
    for (const mon of [6, 7]) for (const who of ["couple", "friends"] as const) { // 7 nights: In the Footsteps of Sita is near
      const t = trip({ who, mon, len: 7, feel: ["hist"] });
      expect(great(t, mon), `${who} ${mon} 7: ${t}`).toBe(true);
    }
    // 10 nights: no great history trip is near the nights (mainFeelChange), so Heart of the Island (OK) may still win.
    // Only trips listed for the guest's group count: a couple in October never gets Little Trackers (families only).
    for (const len of [7, 10]) expect(trip({ who: "couple", mon: 9, len, feel: ["wild"] }), String(len)).not.toBe("little-trackers");
  });
  it("firstPick: Tea hills + Wildlife, February, 10 nights: Gentle Island, not the surf trip (the case found on 2026-12-14)", () => {
    expect(trip({ who: "couple", mon: 1, len: 10, feel: ["tea", "wild"] })).toBe("slow-gentle");
  });
  it("mainFeelChange: the main-feeling trip wins only with a small change in nights, else the best score (expert review, 2026-12-15)", () => {
    // C09: 21 nights, Beaches first: The Long Way Round (21n) instead of A Month in the Sun cut from 28n
    expect(trip({ who: "couple", mon: 0, len: 21, feel: ["beach", "hist", "tea"] })).toBe("grand-island");
    // C45: slow, 10 nights, history: Heart of the Island (11n), not Culture & Temples (5n) doubled
    expect(trip({ who: "slow", mon: 10, len: 10, feel: ["hist"] })).toBe("deep-dive");
    // C26: family, kids under 5, 10 nights: Little Explorers (12n), not Leopards & Whales (5n) doubled
    expect(trip({ ...FAMILY, ages: "u5", mon: 3, len: 10, feel: ["wild", "beach"] })).toBe("family-island");
    // C08: 9 nights, history: First Love (7n) +2 is more than a fifth; Heart of the Island (11n) −2 is within
    expect(trip({ who: "couple", mon: 10, len: 9, feel: ["hist"] })).toBe("deep-dive");
    // "Been here before" wins over the nights (Dulan, 2026-12-15): not Heart of the Island (classic loop), In the Footsteps of Sita stretched
    expect(trip({ who: "couple", mon: 1, len: 10, feel: ["hist"], sp: ["been"] })).toBe("ramayana-trail");
    // within a fifth the main feeling still wins: First Love at its own 7 nights
    expect(trip({ who: "couple", mon: 0, len: 7, feel: ["hist"] })).toBe("the-classic");
  });
  it("goodPick, firstPick: home's Best fit follows the same rule (home asks no nights)", () => {
    expect(best(["ayur"], "couples", null)).toBe("ayurveda-retreat");
    expect(best(["beach"], "honeymoon", "dec-mar")).toBe("honeymoon");
    expect(best(["beach"], "honeymoon", "jun-sep")).toBe("summer-honeymoon");
    expect(best(["tea"], "couples", "dec-mar")).toBe("hills-sea-breeze");
    expect(best(["tea"], "couples", "jun-sep")).toBe("tea-hills-trains");
    expect(best(["wild"], "couples", "dec-mar")).toBe("wildlife-birds");
    expect(best(["wild"], "families", "dec-mar")).toBe("wildlife-whales");
  });
  it("pillHalf: a season of several months shows a trip only when it is great or OK in half of them, and its Best fit is great in half (or its first-tile trip OK in all)", () => {
    const S = { "dec-mar": [11, 0, 1, 2], "oct-nov": [9, 10] } as const;
    for (const [pill, mo] of Object.entries(S)) for (const feel of [["wild"], ["beach"], ["hist"], ["tea"]]) for (const who of ["families", "couples", null]) {
      const res = matchTrips({ feel, who, when: pill } as never, M.trips, M.things), T = (slug: string) => M.trips.find((t) => t.slug === slug)!.season;
      for (const r of res) { const s = T(r.slug); if (s) expect(mo.filter((m) => s.great.includes(m) || s.ok.includes(m)).length * 2, `${pill} ${feel} ${who} ${r.slug}`).toBeGreaterThanOrEqual(mo.length); }
      const s = T(res[0].slug);
      // great in half of them, or (the first tile's own trip) at least OK in all of them
      if (s) expect(mo.filter((m) => s.great.includes(m)).length * 2 >= mo.length || mo.every((m) => s.great.includes(m) || s.ok.includes(m)), `${pill} ${feel} ${who} best ${res[0].slug}`).toBe(true);
    }
    expect(best(["beach"], "families", "dec-mar")).not.toBe("christmas"); // Christmas is great in December only
    expect(best(["wild"], "families", "oct-nov")).toBe("little-trackers"); // not the whale trip (OK in November only)
    expect(best(["beach"], "families", "oct-nov")).not.toBe("green-season-east"); // the east coast: OK in October only
    expect(best(["tea"], "couples", "oct-nov")).toBe("hills-sea-breeze"); // tea trips are OK in Oct and Nov: the tea trip still wins
    // the Honeymooners' own trip wins even when it is only OK (its month note shows); a trip scores as great only when great in half
    expect(best(["beach"], "honeymoon", "oct-nov")).toBe("honeymoon");
    const xmas = (when: string) => rankTrips({ feel: ["wild"], who: "couples", when } as never, M.trips, M.things).find((r) => r.trip.slug === "christmas")?.parts.month;
    expect(xmas("dec-mar")).toBe(RULES.monthOk.value); // great in December only: 1 of 4
    expect(xmas([11] as never)).toBe(1); // Kotiya's one month is unchanged
  });
  it("otherTrips: home's shorter and longer cards are trips whose main feeling is one of the guest's tiles, when one fits", () => {
    const three = (feel: string[], who: string, when: string) => matchTrips({ feel, who, when } as never, M.trips, M.things);
    const main = (slug: string) => M.trips.find((t) => t.slug === slug)!.main;
    for (const [feel, who, when] of [[["hist"], "slow", "dec-mar"], [["tea"], "slow", "jun-sep"], [["beach"], "couples", "jun-sep"]] as const)
      for (const r of three([...feel], who, when).filter((x) => x.role === "shorter" || x.role === "longer")) expect(main(r.slug), `${feel} ${who} ${when} ${r.role} ${r.slug}`).toBe(feel[0]);
  });
  it("familyNamed: every group but families (and guests with no group) get a family-named trip only when no other trip fits", () => {
    const FAMILY_NAMED = M.trips.filter((t) => t.flags?.includes("family-named")).map((t) => t.slug);
    for (const who of ["couples", "honeymoon", "slow", null]) for (const when of ["dec-mar", "jun-sep", "oct-nov", null]) for (const feel of [["wild"], ["tea"], ["hist"]])
      expect(matchTrips({ feel, who, when } as never, M.trips, M.things).map((r) => r.slug).filter((x) => FAMILY_NAMED.includes(x)), `${who} ${when} ${feel}`).toEqual([]);
    for (const who of ["solo", "friends"] as const) for (const mon of [0, 3, 4, 6, 9]) for (const len of [8, 12, 18, 24]) for (const feel of [["wild"], ["wild", "beach"]] as const)
      expect(FAMILY_NAMED, `${who} ${feel} ${mon} ${len}`).not.toContain(trip({ who, mon, len, feel: [...feel] }));
    expect(FAMILY_NAMED).toContain(trip({ ...FAMILY, mon: 6, len: 14, feel: ["wild"] }));
    for (const who of ["solo", "friends"] as const) for (const when of ["dec-mar", "jun-sep", null]) expect(FAMILY_NAMED).not.toContain(best(["wild"], who, when));
  });
  it("closest: when no trip fits the nights, a family gets the closest trip for families, never Winter Sun", () => {
    for (const mon of [0, 2, 6, 10]) for (const len of [3, 4, 29, 32, 35]) for (const ages of ["u5", "teen"]) {
      const t = trip({ who: "family", ages, kids: 1, mon, len, feel: ["wild"] } as unknown as Partial<Answers>);
      expect(M.trips.find((x) => x.slug === t)!.whoFor, `${mon} ${len} ${ages}: ${t}`).toContain("families");
    }
  }, 300_000);
  it("start: before the nights, the shortest start trip; a data slip with no start flags gives the shortest trip, never a crash", () => {
    const first = startTrip(P.trips)!;
    expect(first.flags, first.slug).toContain("start-main");
    for (const t of Object.values(P.trips)) if (t.flags?.includes("start-main")) expect(first.nights, t.slug).toBeLessThanOrEqual(t.nights);
    const bare = Object.fromEntries(Object.entries(P.trips).map(([k, t]) => [k, { ...t, flags: [] }]));
    expect(startTrip(bare)!.nights).toBe(Math.min(...Object.values(P.trips).map((t) => t.nights)));
    expect(chooseTrip(ask({ who: "couple", mon: 0, feel: ["beach"] }), bare, P.match, P.things).slug).toBeTruthy();
  });
  it("otherTrips: the other trips shown fit at least half as well as the best; home's shorter and longer cards differ by 2+ nights", () => {
    for (const feel of [["beach"], ["wild"], ["hist", "tea"]] as const) for (const when of ["dec-mar", "jun-sep"]) {
      const q = { feel: [...feel], who: "couples", when } as never, row = Object.fromEntries(rankTrips(q, M.trips, M.things).map((r) => [r.trip.slug, r]));
      const [b, ...rest] = matchTrips(q, M.trips, M.things).map((r) => row[r.slug]);
      expect(rest.length, `${feel} ${when}`).toBeGreaterThan(0);
      for (const r of rest) {
        expect(r.fit, `${feel} ${when} ${r.trip.slug}`).toBeGreaterThanOrEqual(b.fit * RULES.otherTrips.value.fit);
        expect(Math.abs(r.trip.nights - b.trip.nights), `${feel} ${when} ${r.trip.slug}`).toBeGreaterThanOrEqual(RULES.otherTrips.value.nights);
      }
    }
    for (const mon of [0, 6]) for (const feel of [["beach"], ["wild"]] as const) {
      const a = ask({ who: "couple", mon, len: 10, feel: [...feel] }), L = fitsFor(a, tripsFor(P.trips, mon), P.match);
      const best = L.find((r) => r.slug === chooseTrip(a, P.trips, P.match, P.things).slug)!;
      for (const t of alsoTrips(a, P.trips, P.match, P.things)) expect(L.find((r) => r.slug === t.slug)!.fit, t.slug).toBeGreaterThanOrEqual(best.fit * RULES.otherTrips.value.fit);
    }
  });
});

describe("Kotiya's limits (planner.ts): the guest's nights and answers", () => {
  it("stretch: a trip is set to at most double its own nights, unless no trip reaches the nights", () => {
    for (const feel of [["beach"], ["hist"], ["wild"], ["tea"]] as const) for (const len of [12, 18, 24]) {
      const a = ask({ who: "couple", mon: 1, len, feel: [...feel] }), w = whyTrip(a, P.trips, P.match);
      if (w.how !== "closest") expect(P.trips[w.slug].nights * RULES.stretch.value, `${feel} ${len}: ${w.slug}`).toBeGreaterThanOrEqual(len);
    }
  });
  it("shrink: a trip is cut to at least half its own nights, unless no trip fits", () => {
    expect(trip({ who: "couple", mon: 5, len: 13, feel: ["beach", "wild"] })).not.toBe("winter-sun"); // was cut from 28 to 13
    for (const feel of [["beach"], ["hist"], ["wild"], ["tea"], ["beach", "wild"]] as const) for (const mon of MONTHS) for (const len of [4, 6, 9, 13]) {
      const a = ask({ who: "couple", mon, len, feel: [...feel] }), w = whyTrip(a, P.trips, P.match);
      if (w.how !== "closest") expect(P.trips[w.slug].nights * RULES.shrink.value, `${feel} ${mon} ${len}: ${w.slug}`).toBeLessThanOrEqual(len);
    }
  });
  it("maxLonger: at most 14 nights added to a trip", () => {
    for (const len of [21, 28, 35]) for (const r of fitsFor(ask({ who: "couple", mon: 1, len, feel: ["beach"] }), tripsFor(P.trips, 1), P.match))
      expect(len - r.nights, `${len}: ${r.slug}`).toBeLessThanOrEqual(RULES.maxLonger.value);
  });
  it("nightChange: each night added or taken off costs 5% of the score", () => {
    const t = P.trips["the-classic"], at = (len: number) => fit(ask({ who: "couple", mon: 1, len, feel: ["hist"] }), t.slug);
    near(at(t.nights + 2)! / at(t.nights)!, 1 - 2 * RULES.nightChange.value.perNight);
    near(at(t.nights - 1)! / at(t.nights)!, 1 - RULES.nightChange.value.perNight);
  });
  it("beenBefore: \"Been here before\" lowers trips on the classic loop to x0.6, no other trip", () => {
    const a = ask({ who: "couple", mon: 1, len: 10, feel: ["hist"] }), b = { ...a, sp: ["been"] } as Answers;
    near(fit(b, "the-classic")! / fit(a, "the-classic")!, RULES.beenBefore.value);
    for (const r of fitsFor(a, tripsFor(P.trips, 1), P.match)) if (!P.trips[r.slug].flags?.includes("classic-loop")) near(fit(b, r.slug), r.s);
  });
  it("groupCalm: a slow traveller gets easy things before the pace question, then what they answered", () => {
    const t = P.trips["deep-dive"], hard = (ids: string[]) => ids.filter((id) => P.things[id]?.effort === "Hard");
    const base = { who: "slow", ssize: 2, mon: 1, len: 10, feel: ["hist"], level: "Boutique" } as unknown as Answers; // pace not asked yet
    expect(hard(thingsFor(base, t, P.things).list.map((x) => x.id))).toEqual([]);
    expect(hard(thingsFor({ ...base, pace: ["noclimb"] } as Answers, t, P.things).list.map((x) => x.id))).toEqual([]);
    expect(thingsFor({ ...base, pace: [] } as Answers, t, P.things).list.length).toBeGreaterThan(thingsFor(base, t, P.things).list.length);
  });
  it("chips: a chip under \"Anything special?\" or a ticked thing never changes the trip", () => {
    for (const feel of [["beach"], ["hist", "tea"], ["wild"]] as const) for (const mon of [0, 6]) {
      const a = { who: "couple" as const, mon, len: 10, feel: [...feel] }, t = trip(a);
      expect(trip({ ...a, sp: ["surf", "birds", "vegan"] as Answers["sp"] }), `${feel} ${mon}`).toBe(t);
      expect(trip({ ...a, do: P.trips[t].adds.slice(0, 2) }), `${feel} ${mon}`).toBe(t);
    }
  });
  it("reasons: always for the trip shown, naming only tiles the guest picked and score parts that lowered it", () => {
    for (const feel of [["beach"], ["hist", "loc"], ["ayur"]] as const) for (const mon of MONTHS) {
      const a = ask({ who: "couple", mon, len: 10, feel: [...feel] }), w = whyTrip(a, P.trips, P.match);
      expect(w.slug).toBe(chooseTrip(a, P.trips, P.match, P.things).slug);
      expect(w.tiles.every((f) => (feel as readonly string[]).includes(f))).toBe(true);
      expect(w.lower.every((id) => SCORE.some((s) => s.id === id) && id !== "tiles" && id !== "focus"), `${feel} ${mon}: ${w.lower}`).toBe(true);
    }
  });
});

describe("Where the nights go (liking.ts, NIGHT_STEPS)", () => {
  // Every chosen trip for these answers, set to the guest's nights by Kotiya.
  const plans = () => {
    const out: { at: string; a: Answers; t: ReturnType<typeof chooseTrip>; k: ReturnType<typeof kotiyaNights> }[] = [];
    for (const feel of [["beach"], ["hist", "beach"], ["wild"], ["tea"], ["loc"]] as const) for (const mon of [0, 6]) for (const len of [9, 14, 21])
      for (const who of ["couple", "slow"] as const) {
        const a = ask({ who, mon, len, feel: [...feel] }), t = chooseTrip(a, P.trips, P.match, P.things);
        out.push({ at: `${who} ${feel} ${mon} ${len}: ${t.slug}`, a, t, k: kotiyaNights(a, t, P.things) });
      }
    return out;
  };
  const T = (id: string, o: Partial<StayThing> = {}): StayThing => ({ id, feelings: [], popularity: 0, total: 120, drive: 0, slot: null, slotFixed: false, included: true, ...o });
  const S = (things: StayThing[], o: Partial<Stay> = {}): Stay => ({ day: 1, place: "ella", nights: 2, road: 0, treatment: false, things, ...o });
  const like = (o: Partial<LikeAsk> = {}): LikeAsk => ({ feel: [], ticks: [], ...o });

  it("NIGHT_STEPS: the checks run in this order: a full beach, the way back to a beach, a lone night at a new beach", () => {
    expect(NIGHT_STEPS.map((x) => x.id)).toEqual(["beachFull", "beachHome", "noLoneNewBeach"]);
  });
  it("beachHome: a beach night after the trip goes back into a beach stop the trip slept at, unless that beach is the last stop", () => {
    const b = BEACH_ORDER.south[0], home = NIGHT_STEPS.find((x) => x.id === "beachHome")!;
    const before = S([], { place: b, nights: 2 }), hills = S([], { day: 3, place: "ella", nights: 2 });
    expect(home.run([before, hills], { xn: {}, nd: 1, sug: {} }, like())).toEqual({ xn: { [b]: 1 }, nd: 0, sug: {} });
    const last = [hills, S([], { day: 5, place: b, nights: 2 })];
    expect(home.run(last, { xn: {}, nd: 1, sug: {} }, like())).toEqual({ xn: {}, nd: 1, sug: {} });
  });
  it("addedPerStop, beachStay, beachFull, noLoneNewBeach: at most 3 nights added at a stop, never at the airport, at most 6 nights in one beach, never 1 night at a new beach", () => {
    for (const { at, t, k } of plans()) {
      for (const [place, n] of Object.entries(k.xn)) { expect(n, at).toBeLessThanOrEqual(RULES.addedPerStop.value); expect(place, at).not.toBe("airport"); }
      if (!t.stays) continue;
      const own: Record<string, number> = {};
      for (const st of t.stays) own[st.place] = (own[st.place] ?? 0) + st.nights;
      for (const [p, n] of Object.entries(k.xn)) own[p] = (own[p] ?? 0) + n;
      const after = beachPlan(own, k.nd, t.east);
      for (const [b, n] of after) expect((BEACH.includes(b) ? own[b] ?? 0 : 0) + n, `${at} ${b}`).toBeLessThanOrEqual(RULES.beachStay.value);
      expect(oneNightNewBeach(t.stays, { xn: k.xn, nd: k.nd, sug: {} }, t.east), at).toBe(false);
    }
  });
  it("beachStay: a long trip still reaches the guest's nights through the other stops", () => {
    for (const mon of [1, 6]) for (const len of [28, 32, 35]) for (const feel of [[], ["beach"], ["hist"]]) {
      const a = ask({ who: "couple", mon, len, feel } as Partial<Answers>), t = chooseTrip(a, P.trips, P.match, P.things);
      const k = kotiyaNights(a, t), own: Record<string, number> = { ...k.xn };
      for (const s of t.stays!) own[s.place] = (own[s.place] ?? 0) + s.nights;
      expect(k.nd, `${mon} ${len} ${feel}`).toBeLessThanOrEqual(beachRoom(own, t.east));
      for (const b of BEACH) if (k.xn[b]) expect(own[b], `${mon} ${len} ${feel}: ${b}`).toBeLessThanOrEqual(RULES.beachStay.value);
      expect(t.nights + nightsDelta(a, t), `${mon} ${len} ${feel}: ${t.slug}`).toBe(len);
    }
  }, 300_000);
  it("tickedThing, popularLiked: a ticked thing is worth 3, a liked thing gains up to 0.5 by its popularity", () => {
    expect(thingValue(T("a", { popularity: 80 }), like({ ticks: ["a"] }))).toBeCloseTo(RULES.tickedThing.value + RULES.popularLiked.value * 0.8);
    expect(thingValue(T("a", { feelings: ["wild"], popularity: 100 }), like({ feel: ["wild"] }))).toBeCloseTo(1 + RULES.popularLiked.value);
  });
  it("surfTail: the Surf chip makes the beach after the trip worth 1, like Beaches as the first tile", () => {
    expect(beachTailLike(like({ feel: ["wild"], sp: ["surf"] }))).toBe(RULES.surfTail.value);
    expect(beachTailLike(like({ feel: ["wild"] }))).toBe(0);
  });
  it("newBeachNights: Beaches first, when the only night by the sea would be 1 night at a new beach: with 2+ extra nights, 2 go to that beach", () => {
    const stays = [S([T("k", { feelings: ["wild"] }), T("k2", { feelings: ["wild"], included: false, popularity: 80 })], { day: 1, place: "kandy", nights: 1 }),
      S([T("y", { feelings: ["wild"] }), T("y2", { feelings: ["wild"], included: false, popularity: 90 })], { day: 2, place: "yala", nights: 1 }), S([], { day: 3, place: "airport", nights: 0 })];
    const ask2 = like({ feel: ["beach", "wild"] });
    expect(planLonger(stays, 2, ask2).nd).toBe(RULES.newBeachNights.value);
    expect(planLonger(stays, 1, ask2).nd).toBe(0); // 1 extra night: no forced night by the sea
  });
  it("newBeachNights: Beaches first with nights added: at least 1 of them by the sea", () => {
    for (const { at, a, t, k } of plans()) {
      if (a.feel?.[0] !== "beach" || (a.len as number) <= t.nights || k.keep) continue;
      expect(k.nd > 0 || Object.entries(k.xn).some(([p, n]) => n > 0 && BEACH.includes(p)), at).toBe(true);
    }
  });
});

describe("The rule book is complete", () => {
  it("every rule in BANS, SCORE, RULES and NIGHT_STEPS has a test here, named at the start of its title", () => {
    const named = new Set([...readFileSync(new URL(import.meta.url).pathname, "utf8").matchAll(/^\s*it\("([^"]+?):\s/gm)].flatMap((m) => m[1].split(/,\s*/)));
    const rules = [...BANS.map((b) => b.id), ...SCORE.map((s) => s.id), ...Object.keys(RULES), ...NIGHT_STEPS.map((x) => x.id)];
    expect(rules.filter((id) => !named.has(id))).toEqual([]);
  });
});
