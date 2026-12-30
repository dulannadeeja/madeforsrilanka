import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { chipThings, listedData as getPlannerData } from "@/lib/data/listed-trips.testdata";
import { getCatalog } from "@/lib/data/catalog";
import { SPECIALS, type Special } from "@/lib/planner";
import TRIP_FLAGS from "@/db/seed/trip-flags.json";
import MOCKUP from "@/db/seed/mockup-data.json";
import THING_CHIPS from "@/db/seed/thing-chips.json";
import { BEACH, BEACH_ORDER, DAY_SWAPS, EAST_STOPS, HILL_STOPS, PLACE_WORDS, SW_BEACH } from "@/lib/trips/stops";
import STOPS from "@/db/seed/stops.json";

// The lists of trips, things and stops live in data, not in the code (Dulan, 2026-12-15): trips.flags and trips.chip, experiences.chip,
// chip_rank and open_instead (seed/trip-flags.json, seed/thing-chips.json, migration 0055) and the stops in places, stop_words and experiences.day_swap_* (migration 0056).
describe("lists in data", () => {
  it("the trips carry the same lists the code had (2026-12-15)", async () => {
    const D = await getPlannerData(), C = await getCatalog();
    const flagged = (f: string) => Object.values(D.trips).filter((t) => t.flags?.includes(f)).map((t) => t.slug).sort();
    expect(flagged("honeymoon-only")).toEqual(["honeymoon", "summer-honeymoon"]);
    expect(flagged("honeymoon-trip")).toEqual(["beach-romance", "honeymoon", "summer-honeymoon"]);
    expect(flagged("family-named")).toEqual(["big-kids-island", "family-island", "little-trackers", "summer-family"]); // Family Adventure is flagged too, but hidden
    expect(flagged("classic-loop")).toEqual(["deep-dive", "family-island", "full-island", "honeymoon", "the-classic"]);
    expect(flagged("start-summer")).toEqual(["green-season-east", "summer-family", "summer-island"]);
    expect(flagged("start-main")).toEqual(["deep-dive", "full-island", "grand-island", "the-classic", "winter-sun"]);
    expect(flagged("treatment-optional")).toEqual(["winter-sun"]);
    expect(flagged("ayur-summer-long")).toEqual(["winter-sun"]);
    expect(flagged("ayurveda")).toEqual(["ayurveda-retreat", "culture-calm", "slow-coast-healing", "winter-sun"]);
    expect(flagged("fixed-nights")).toEqual(["ayurveda-retreat", "slow-coast-healing"]);
    expect(flagged("ayur-shortest")).toEqual(["slow-coast-healing"]);
    expect(Object.fromEntries(Object.values(D.trips).filter((t) => t.chip).map((t) => [t.chip, t.slug])))
      .toEqual({ surf: "surf-chill", birds: "wildlife-birds", train: "tea-hills-trains", ramayana: "ramayana-trail" });
    // the catalog (home, trip lists) reads the same flags
    expect(C.trips.filter((t) => t.flags?.includes("family-named")).map((t) => t.slug).sort()).toEqual(flagged("family-named"));
  }, 120_000);

  it("the things carry the same chips and swaps the code had (2026-12-15)", async () => {
    const D = await getPlannerData();
    expect(Object.fromEntries((SPECIALS.filter((c) => c !== "been") as Exclude<Special, "been">[]).map((c) => [c, chipThings(c, D.things)]))).toEqual({
      surf: ["weligama-surf", "hiriketiya", "arugam-bay-surf"], birds: ["bundala", "sinharaja", "anawilundawa-birdwatching"],
      train: ["train", "coast-train-colombo-galle"], snorkel: ["snorkel", "pigeon-island-snorkel", "hikkaduwa-snorkel"],
      ramayana: ["ravana-falls"], diving: ["south-diving"], north: ["jaffna-city-temples", "jaffna-food"] });
    expect(Object.fromEntries(Object.values(D.things).filter((x) => x.openInstead?.length).map((x) => [x.id, x.openInstead])))
      .toEqual({ yala: ["udawalawe"], minneriya: ["kaudulla", "hurulu"], rafting: ["kitulgala-canyoning"] });
  }, 120_000);

  it("the stops from the database carry the same lists the code had (2026-12-15)", async () => {
    await getPlannerData(); // loads the database, and the stops with it (getDb)
    const sorted = (x: readonly string[]) => [...x].sort();
    expect(sorted(BEACH)).toEqual(["ahangama", "arugam", "bentota", "galle", "hikkaduwa", "hiriketiya", "mirissa", "tangalle", "trinco"]); // + Ahangama and Hiriketiya (Dulan 2026-12-30, EQ9; no extra beach nights)
    expect({ south: [...BEACH_ORDER.south], east: [...BEACH_ORDER.east] }).toEqual({ south: ["mirissa", "galle", "hikkaduwa"], east: ["trinco", "arugam"] });
    expect(sorted(SW_BEACH)).toEqual(["ahangama", "bentota", "galle", "hikkaduwa", "hiriketiya", "mirissa", "tangalle"]);
    expect(sorted(EAST_STOPS)).toEqual(["arugam", "trinco"]);
    expect(sorted(HILL_STOPS)).toEqual(["ella", "nuwara"]);
    expect(PLACE_WORDS.map((w) => w.join(":"))).toEqual(STOPS.words.map((w) => w.join(":"))); // in order: the first match wins
    expect(Object.fromEntries(Object.entries(DAY_SWAPS))).toEqual({ whales: { to: null, months: [8, 9] }, yala: { to: "udawalawe", months: [8, 9] } });
  }, 120_000);

  it("every trip and thing named in the data exists, and each chip keeps a thing a trip still offers", async () => {
    const D = await getPlannerData(), live = new Set(Object.values(D.trips).flatMap((t) => [...t.adds, ...t.included]));
    const allTrips = new Set((MOCKUP.TRIPS as { slug: string }[]).map((t) => t.slug)); // hidden trips too
    expect(Object.keys(TRIP_FLAGS).filter((k) => k !== "_note" && !allTrips.has(k))).toEqual([]);
    const C = THING_CHIPS as { chips: Record<string, string[]>; openInstead: Record<string, string[]> };
    const named = [...Object.values(C.chips).flat(), ...Object.keys(C.openInstead), ...Object.values(C.openInstead).flat()];
    expect(named.filter((id) => !D.things[id])).toEqual([]);
    // except the chips no ready trip has yet (scuba diving and the north: "We plan it with you", decisions.md 2026-12-06)
    const noneYet = ["diving", "north"];
    for (const [chip, ids] of Object.entries(C.chips)) if (!noneYet.includes(chip)) expect(ids.some((id) => live.has(id)), chip).toBe(true);
  }, 120_000);

  it("the engine code names no trip: a new trip needs no code change", async () => {
    const D = await getPlannerData(), slugs = Object.keys(D.trips).filter((s) => s !== "honeymoon"); // "honeymoon" is also the group's id
    for (const f of ["src/lib/planner.ts", "src/lib/kotiya-rules.ts", "src/components/planner/Planner.tsx"]) {
      const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*\*)/.test(l)).join("\n");
      expect(slugs.filter((s) => code.includes(`"${s}"`)), f).toEqual([]);
    }
  }, 120_000);
});
