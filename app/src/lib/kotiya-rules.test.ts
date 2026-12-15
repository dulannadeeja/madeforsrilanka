import { describe, expect, it } from "vitest";
import { getMatchData } from "@/lib/data/match";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { RULES, resetRules, setRules } from "@/lib/kotiya-rules";
import { BANS, SCORE, rankTrips } from "@/lib/match";
import type { Feel } from "@/lib/trips/tiles";
import MAIN_FEEL from "@/db/seed/main-feel.json";
import GOOD_FOR from "@/db/seed/good-for.json";

// The rules clean-up (Dulan, 2026-12-14): one rules table, and one filter stage before the scores.
describe("Kotiya's rules table and filter", () => {
  it("every rule says what it does and who decided it", () => {
    for (const [k, r] of Object.entries(RULES)) {
      expect(r.says.length, k).toBeGreaterThan(10);
      expect(r.decided, k).toMatch(/2026-1[12]-\d\d/);
    }
    for (const b of BANS) expect(b.decided, b.id).toMatch(/2026-1[12]-\d\d/);
    expect(new Set(BANS.map((b) => b.id)).size).toBe(BANS.length);
    for (const s of SCORE) { expect(s.says.length, s.id).toBeGreaterThan(10); expect(s.decided, s.id).toMatch(/2026-1[12]-\d\d/); }
    expect(new Set(SCORE.map((s) => s.id)).size).toBe(SCORE.length);
  });

  it("a rule's words follow its number, and setRules changes the number everywhere at once (review, 2026-12-15)", () => {
    const fewer = SCORE.find((s) => s.id === "fewerHotelChanges")!;
    expect(fewer.says).toContain("x0.4");
    try {
      setRules({ fewerHotelChanges: 0.3, roughSea: { nights: 5, factor: 0.5 } });
      expect(RULES.fewerHotelChanges.value).toBe(0.3);
      expect(fewer.says).toContain("x0.3");
      expect(SCORE.find((s) => s.id === "roughSea")!.says).toContain("5+");
      expect(() => setRules({ nope: 1 } as never)).toThrow(/Unknown Kotiya rule/);
    } finally { resetRules(); }
    expect(RULES.fewerHotelChanges.value).toBe(0.4);
    expect(RULES.roughSea.value).toEqual({ nights: 4, factor: 0.5 });
  });

  it("no file keeps its own copy of a rule's number (review, 2026-12-15): code reads RULES.<name>.value where it uses it", () => {
    const files = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []; });
    const copies = files(join(__dirname, "..")).flatMap((f) => (readFileSync(f, "utf8").match(/^(?:export )?(?:const|let|var) .*\b\w+(?::[^=,]+)? = RULES\.\w+\.value\b.*$/gm) ?? []).map((l) => `${f}: ${l}`));
    expect(copies).toEqual([]);
  });

  it("a trip's score is its SCORE parts multiplied in order, and each trip keeps its parts (review step C, 2026-12-15)", async () => {
    const M = await getMatchData();
    for (const ask of [{ feel: ["beach"] as Feel[], who: "couples", when: [6] }, { feel: ["hist", "wild"] as Feel[], who: "families", when: [9] }, { feel: ["tea"] as Feel[], who: null, when: null }])
      for (const r of rankTrips(ask, M.trips, M.things)) {
        expect(Object.keys(r.parts), r.trip.slug).toEqual(SCORE.map((s) => s.id));
        expect(r.score).toBe(SCORE.reduce((m, s) => m * r.parts[s.id], 1));
      }
    // the parts name the reason: in May a south-west beach trip is lowered by the rough sea, in January it is not
    const may = rankTrips({ feel: ["beach"], who: "couples", when: [4] }, M.trips, M.things), jan = rankTrips({ feel: ["beach"], who: "couples", when: [0] }, M.trips, M.things);
    const rough = may.filter((r) => r.parts.roughSea < 1).map((r) => r.trip.slug);
    expect(rough).toContain("beach-romance");
    expect(rankTrips({ feel: ["hist"], who: "couples", when: [9] }, M.trips, M.things).filter((r) => r.parts.october < 1).map((r) => r.trip.slug)).toContain("green-season-east");
    expect(jan.filter((r) => rough.includes(r.trip.slug)).every((r) => r.parts.roughSea === 1)).toBe(true);
  });

  it("the main feelings and the \"good for\" list name real trips and tiles (Dulan, 2026-12-14)", async () => {
    const M = await getMatchData(), slugs = new Set(M.trips.map((t) => t.slug)), tiles = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
    for (const [slug, f] of Object.entries(MAIN_FEEL)) if (!slug.startsWith("_")) { expect(slugs.has(slug), slug).toBe(true); expect(tiles).toContain(f); }
    for (const e of GOOD_FOR.entries) { expect(slugs.has(e.trip), e.trip).toBe(true); expect([...tiles, "honeymoon"]).toContain(e.for); }
    for (const t of M.trips) for (const e of t.goodFor ?? []) expect(GOOD_FOR.entries[e.rank].trip, t.slug).toBe(t.slug); // the database matches the list
  });

  it("a banned trip is never ranked, at any score", async () => {
    const M = await getMatchData();
    const feels: Feel[] = ["tea", "wild", "beach", "hist", "loc", "adv", "ayur"];
    for (const f of feels) for (const who of [null, "families", "couples", "honeymoon"]) for (const when of [null, [6], [0]] as const) {
      const r = rankTrips({ feel: [f], who, when: when ? [...when] : null }, M.trips, M.things);
      for (const x of r) {
        if (who === "families") expect(x.trip.whoFor, x.trip.slug).toContain("families");
        if (f === "tea") expect(x.tripDays.some((d) => /Nuwara|Ella|Haputale/.test(d.place)), x.trip.slug).toBe(true);
        if (who !== "honeymoon") expect(["honeymoon", "summer-honeymoon"]).not.toContain(x.trip.slug);
        expect(x.score).toBeGreaterThan(0);
      }
    }
  }, 120_000);
});

// Step 3 (Dulan, 2026-12-14): Kotiya returns her reasons with the trip; guests see a short "Why this trip" line.
describe("Kotiya's reasons", () => {
  it("names how she chose, the tiles the trip has and the month", async () => {
    const { getPlannerData } = await import("@/lib/data/planner");
    const { chooseTrip, whyTrip } = await import("@/lib/planner");
    const P = await getPlannerData();
    const ask = (x: object) => ({ level: "Boutique", do: [], ...x }) as import("@/lib/planner").Answers;
    const ayur = whyTrip(ask({ who: "couple", mon: 0, len: 12, feel: ["ayur"] }), P.trips, P.match);
    expect([ayur.slug, ayur.how]).toEqual(["ayurveda-retreat", "first"]);
    expect(ayur.tiles).toEqual(["ayur"]);
    const tea = whyTrip(ask({ who: "couple", mon: 1, len: 10, feel: ["tea", "wild"] }), P.trips, P.match);
    expect(tea.tiles[0]).toBe("tea");
    expect(["best", "first"]).toContain(tea.how);
    expect(whyTrip(ask({ who: "couple", feel: ["tea"] }), P.trips, P.match).how).toBe("start");
    const other = P.trips[tea.slug === "the-classic" ? "first-love" : "the-classic"].slug;
    const picked = ask({ who: "couple", mon: 1, len: 10, feel: ["tea", "wild"], tpick: other });
    if (chooseTrip(picked, P.trips, P.match).slug === other) expect(whyTrip(picked, P.trips, P.match).how).toBe("pick");
    // The reasons are always for the trip Kotiya shows.
    for (const feel of [["beach"], ["hist", "loc"], ["wild", "adv", "tea"]]) for (const mon of [0, 5, 9]) for (const len of [5, 9, 14, 21]) {
      const a = ask({ who: "friends", mon, len, feel });
      const w = whyTrip(a, P.trips, P.match);
      expect(w.slug).toBe(chooseTrip(a, P.trips, P.match).slug);
      expect(w.tiles.every((f) => feel.includes(f))).toBe(true);
    }
  }, 300_000);
});
