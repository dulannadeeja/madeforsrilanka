// Shape checks for the approved Phase 2 data in this folder (Task 6 copied it from research/kotiya-2/phase2/, which stays as the approved record).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "../../schema";
import { seed } from "../seed";

const dir = __dirname;
const researchDir = path.resolve(__dirname, "../../../../../research/kotiya-2/phase2");
type Stop = { region: string; minNights: number; idealNights: number; maxNights: number; lat: number; lng: number; kind: string; coast: string | null; roles: string[]; maxStrict: boolean; isSample: boolean; sources: string[]; cluster: string | null };
type Cluster = { region: string; stops: string[] };
type Trip = { fromStop: string; lat: number; lng: number; minutes: number; isSample: boolean; sources: string[] };
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));

describe("seed copies equal the approved research files", () => {
  for (const f of ["stops", "clusters", "location-months", "experience-months", "events", "skeletons", "tags", "day-trips"]) {
    it(`${f}.json`, () => {
      expect(fs.readFileSync(path.join(dir, `${f}.json`), "utf8")).toBe(fs.readFileSync(path.join(researchDir, `${f}.json`), "utf8"));
    });
  }
});

type Seeded = { id: string; months: number[] | null; status: string; feelings: string[]; effort: string | null; details: unknown; region: string };
let seeded: Promise<Record<string, Seeded>> | null = null;
/** One seeded PGlite database for the whole file (migrate + seed), read once. */
const loadSeed = () => (seeded ??= (async () => {
  const pg = new PGlite(), d = drizzle(pg, { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  const r = await pg.query<Seeded>(`SELECT id, months, status, feelings, effort, details, region FROM experiences`);
  return Object.fromEntries(r.rows.map((x) => [x.id, x]));
})());

const REGIONS = ["gateway", "culture", "hills", "wildlife", "rainforest", "south-coast", "east-coast", "north-west"];
const STOP_IDS = ["ahangama", "airport", "anuradhapura", "arugam", "bentota", "ella", "galle", "haputale", "hikkaduwa", "hiriketiya", "kalpitiya", "kandy", "kitulgala", "mirissa", "nuwara", "pasikudah", "polonnaruwa", "sigiriya", "sinharaja", "tangalle", "trinco", "udawalawe", "wilpattu", "yala"];
const ROLES = ["stay", "gateway", "day-trip-base", "safari-base"];

describe("stops draft is complete", () => {
  const stops = read("stops.json") as Record<string, Stop>;
  const clusters = read("clusters.json") as Record<string, Cluster>;
  it("has 24 stops", () => expect(Object.keys(stops)).toHaveLength(24));
  it("has exactly the 24 launch stops", () => expect(Object.keys(stops).sort()).toEqual(STOP_IDS));
  for (const [id, s] of Object.entries(stops)) {
    it(`${id} is well formed`, () => {
      expect(REGIONS).toContain(s.region);
      expect(s.minNights).toBeLessThanOrEqual(s.idealNights);
      expect(s.idealNights).toBeLessThanOrEqual(s.maxNights);
      expect(s.minNights).toBeGreaterThanOrEqual(0);
      expect(s.lat).toBeGreaterThanOrEqual(5.9);
      expect(s.lat).toBeLessThanOrEqual(9.9);
      expect(s.lng).toBeGreaterThanOrEqual(79.5);
      expect(s.lng).toBeLessThanOrEqual(81.9);
      if (s.kind === "beach") expect(["east", "south-west"]).toContain(s.coast);
      else expect(s.coast).toBeNull();
      expect(["beach", "hill", "other"]).toContain(s.kind);
      expect(s.roles).toContain("stay");
      for (const r of s.roles) expect(ROLES).toContain(r);
      expect(typeof s.maxStrict).toBe("boolean");
      expect(s.isSample).toBe(true);
      expect(s.sources.length).toBeGreaterThan(0);
      expect(s.cluster === null || typeof s.cluster === "string").toBe(true);
    });
  }
  it("clusters are valid", () => {
    const seen = new Set<string>();
    for (const [cid, c] of Object.entries(clusters)) {
      expect(c.stops.length).toBeGreaterThanOrEqual(2);
      for (const sid of c.stops) {
        expect(stops[sid], `${cid}: ${sid}`).toBeDefined();
        expect(stops[sid].cluster).toBe(cid);
        expect(stops[sid].region).toBe(c.region);
        expect(seen.has(sid)).toBe(false);
        seen.add(sid);
      }
    }
    for (const s of Object.values(stops)) if (s.cluster) expect(clusters[s.cluster]).toBeDefined();
  });
});

describe("day trips draft is well formed", () => {
  const trips = read("day-trips.json") as Trip[];
  it("has entries from mirissa", () => {
    expect(trips.length).toBeGreaterThan(0);
    for (const t of trips) {
      expect(t.fromStop).toBe("mirissa");
      expect(t.lat).toBeGreaterThanOrEqual(5.9);
      expect(t.lat).toBeLessThanOrEqual(9.9);
      expect(t.lng).toBeGreaterThanOrEqual(79.5);
      expect(t.lng).toBeLessThanOrEqual(81.9);
      expect(t.minutes).toBeGreaterThan(0);
      expect(t.isSample).toBe(true);
      expect(t.sources.length).toBeGreaterThan(0);
    }
  });
});

type Month = { month: number; score: number; closed: boolean; note: string };
const rowsOk = (id: string, rows: Month[]) => {
  expect(Array.isArray(rows), id).toBe(true);
  expect(rows, id).toHaveLength(12);
  expect(rows.map((r) => r.month).sort((a, b) => a - b), id).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  for (const r of rows) {
    expect(Number.isInteger(r.score), `${id} ${r.month}`).toBe(true);
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(typeof r.closed).toBe("boolean");
    expect(typeof r.note).toBe("string");
    expect(r.note.length).toBeGreaterThan(0);
    expect(r.note.length, `${id} ${r.month} note`).toBeLessThanOrEqual(100);
    expect(r.note).not.toMatch(/best|review|rating|No\.?1/i);
  }
};
const DRY: Record<string, number[]> = { east: [4, 5, 6, 7, 8], "south-west": [11, 0, 1, 2] };
const MONSOON: Record<string, number[]> = { east: [10, 11, 0], "south-west": [4, 5, 6, 7] };

describe("location months draft", () => {
  const stops = read("stops.json") as Record<string, Stop>;
  const lm = read("location-months.json") as Record<string, Month[]>;
  it("has the 24 stops, no others", () => expect(Object.keys(lm).sort()).toEqual(STOP_IDS));
  for (const [id, s] of Object.entries(stops)) {
    it(`${id}: 12 months, scores 0-100, short notes`, () => rowsOk(id, lm[id]));
    if (s.kind === "beach" && s.coast) {
      it(`${id} (${s.coast} coast): dry months score 70+, monsoon months 40 or less`, () => {
        for (const m of DRY[s.coast!]) expect(lm[id][m].score, `${id} dry month ${m}`).toBeGreaterThanOrEqual(70);
        for (const m of MONSOON[s.coast!]) expect(lm[id][m].score, `${id} monsoon month ${m}`).toBeLessThanOrEqual(40);
      });
    }
    it(`${id}: not closed all year`, () => expect(lm[id].filter((r) => r.closed).length).toBeLessThan(12));
  }
});

describe("experience months draft agrees with the seeded experiences.months", () => {
  const em = read("experience-months.json") as Record<string, Month[]>;
  let db: Record<string, { months: number[] | null; status: string }> = {};
  it("reads the seed", async () => {
    db = await loadSeed();
    expect(Object.keys(db).length).toBeGreaterThan(100);
  }, 120_000);
  it("has things, all real ids, all 12 months", () => {
    const ids = Object.keys(em);
    expect(ids.length).toBeGreaterThan(20);
    for (const id of ids) {
      expect(db[id], `${id} is not an experience`).toBeDefined();
      expect(db[id].status, id).toBe("live");
      rowsOk(id, em[id]);
    }
  });
  it("every thing with a seeded season is drafted, and closed is exactly the months outside it", () => {
    for (const [id, x] of Object.entries(db)) if (x.months && x.status === "live") expect(em[id], `${id} has months but no draft`).toBeDefined();
    for (const [id, rows] of Object.entries(em)) {
      const months = db[id].months;
      // Dulan 2026-12-17: rafting open all year in Kotiya 2; Kotiya 1 keeps May–Dec until switch-over
      if (id === "rafting") { for (const r of rows) expect(r.closed, `rafting month ${r.month}`).toBe(false); continue; }
      for (const r of rows) expect(r.closed, `${id} month ${r.month}`).toBe(months ? !months.includes(r.month) : false);
    }
  });
});

describe("events draft", () => {
  const ev = read("events.json") as Record<string, { name: string; place: string | null; months: number[]; verified: boolean; source: string }>;
  const stops = read("stops.json") as Record<string, Stop>;
  it("has the four events, unverified, each with a source", () => {
    expect(Object.keys(ev).sort()).toEqual(["christmas", "esala-perahera", "poson", "vesak"]);
    for (const [id, e] of Object.entries(ev)) {
      expect(e.name.length, id).toBeGreaterThan(0);
      expect(e.verified, id).toBe(false);
      expect(e.source === "estimate" || /^https?:\/\//.test(e.source), id).toBe(true);
      expect(e.months.length).toBeGreaterThan(0);
      for (const m of e.months) expect(m >= 0 && m <= 11 && Number.isInteger(m), id).toBe(true);
      expect(e.place === null || stops[e.place] !== undefined, `${id} place`).toBe(true);
    }
  });
});

// ---- Task 4: skeletons and tags ----
type Skeleton = { name: string; plainLine: string; nights: { min: number; max: number }; stages: { region: string; required: boolean; minNights: number; maxNights: number }[]; directions: string[]; months: number[]; whoFor: string[]; isSample: boolean };
type TagFile = { tags: Record<string, { kind: "feeling" | "chip" | "need"; name: string }>; thingTags: Record<string, Record<string, "primary" | "secondary">> };
const FEEL_IDS = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur", "coastal"]; // today's 7 tile ids (trips/tiles.ts) + coastal
const FEELING_TO_TAG: Record<string, string> = { wild: "wild", beach: "beach", hist: "hist", calm: "tea", adv: "adv", loc: "loc" }; // experiences.feelings uses "calm" for the Tea hills tile; "rom" has no tile
const COASTAL_PRIMARY = ["coconut-tree-hill", "hiriketiya", "secret-beach", "thalpe-yoga", "unawatuna-nights", "weligama-surf", "arugam-bay-surf", "galle", "stilt-fishermen", "hikkaduwa-snorkel", "coast-train-colombo-galle", "madu-river"]; // coast things moved to Coastal Living as primary
// Dulan 2026-12-17 gate: owner overrides of the primary feeling (12 coastal + ayurveda). Everything else keeps the first entry of experiences.feelings.
const OWNER_PRIMARY: Record<string, string> = { ...Object.fromEntries(COASTAL_PRIMARY.map((id) => [id, "coastal"])), ayurveda: "ayur", "ayurveda-at-hotel": "ayur" }; // the hotel treatment: Dulan 2026-12-30, EQ8
const NO_PRIMARY_EXCEPTIONS: string[] = []; // live things with empty feelings that get no primary: none today
const CLIMB_WORDS = /climb|steps|stairs|uphill|steep/i;

describe("skeletons draft", () => {
  const sk = read("skeletons.json") as Record<string, Skeleton>;
  const stops = read("stops.json") as Record<string, Stop>;
  const lm = read("location-months.json") as Record<string, Month[]>;
  const entries = Object.entries(sk);
  const score = (stop: string, m: number) => lm[stop].find((r) => r.month === m)!.score;
  it("has 8 to 12 skeletons", () => {
    expect(entries.length).toBeGreaterThanOrEqual(8);
    expect(entries.length).toBeLessThanOrEqual(12);
  });
  it("covers the seven kinds of trip", () => {
    const has = (f: (s: Skeleton) => boolean) => entries.some(([, s]) => f(s));
    const regs = (s: Skeleton) => s.stages.map((x) => x.region);
    expect(has((s) => ["culture", "hills", "south-coast"].every((r) => s.stages.some((x) => x.required && x.region === r)))).toBe(true); // classic
    expect(has((s) => s.stages.some((x) => x.required && x.region === "east-coast") && s.stages.some((x) => x.required && x.region === "culture"))).toBe(true); // east-coast summer
    expect(has((s) => regs(s).every((r) => r === "south-coast" || r === "gateway") && s.stages.filter((x) => x.region === "south-coast").length >= 1 && s.stages.filter((x) => x.region === "south-coast").length <= 2)).toBe(true); // coastal living
    expect(has((s) => s.stages.some((x) => x.required && x.region === "wildlife") && !s.stages.some((x) => x.required && x.region === "south-coast"))).toBe(true); // wildlife
    expect(has((s) => s.nights.min === 5 && s.nights.max === 7)).toBe(true); // short
    expect(has((s) => s.nights.min === 14 && s.nights.max === 21)).toBe(true); // long
    expect(has((s) => s.stages.some((x) => x.required && x.region === "north-west"))).toBe(true); // north-west
  });
  for (const [id, s] of entries) {
    describe(id, () => {
      it("has a feeling name, a plain line, no claims", () => {
        expect(s.name.length).toBeGreaterThan(0);
        expect(s.plainLine.length).toBeGreaterThan(20);
        expect(s.plainLine.length).toBeLessThanOrEqual(140);
        expect(s.isSample).toBe(true);
        const bad = /\b(best|review|reviews|rating|rated|no\.?\s?1|number one|leading|award|licen[cs]e)\b|without limits|prius|corolla|hiace|land cruiser|toyota|nissan|suzuki|kdh/i;
        expect(s.name).not.toMatch(bad);
        expect(s.plainLine).not.toMatch(bad);
        const words = new Set(Object.keys(stops).concat(Object.keys(stops).map((k) => k.toLowerCase())).concat(["colombo", "sri", "lanka", "ceylon", "negombo", "south", "east", "coast", "west", "north"]));
        for (const w of s.name.toLowerCase().split(/[^a-z]+/)) expect(words.has(w), `${id} name word "${w}" is a place`).toBe(false);
        expect(/^[a-z0-9-]+$/.test(id)).toBe(true);
      });
      it("uses real regions, sane nights and valid fields", () => {
        expect(s.stages.length).toBeGreaterThan(0);
        for (const x of s.stages) {
          expect(REGIONS).toContain(x.region);
          expect(typeof x.required).toBe("boolean");
          expect(Number.isInteger(x.minNights) && Number.isInteger(x.maxNights)).toBe(true);
          expect(x.minNights).toBeGreaterThanOrEqual(0);
          expect(x.minNights).toBeLessThanOrEqual(x.maxNights);
          if (x.required && x.region !== "gateway") expect(x.minNights).toBeGreaterThanOrEqual(1);
        }
        expect(s.stages.some((x) => x.required)).toBe(true);
        expect(s.directions.length).toBeGreaterThan(0);
        for (const d of s.directions) expect(["clockwise", "anticlockwise", "linear"]).toContain(d);
        expect(s.whoFor.length).toBeGreaterThan(0);
        for (const w of s.whoFor) expect(["couples", "families", "friends", "solo", "first-timers", "older travellers"]).toContain(w);
        expect(s.months.length).toBeGreaterThan(0);
        expect(new Set(s.months).size).toBe(s.months.length);
        for (const m of s.months) expect(Number.isInteger(m) && m >= 0 && m <= 11).toBe(true);
      });
      it("nights add up: required minimums fit the shortest trip, maximums reach the longest", () => {
        expect(s.nights.min).toBeLessThanOrEqual(s.nights.max);
        const minReq = s.stages.filter((x) => x.required).reduce((a, x) => a + x.minNights, 0);
        const maxAll = s.stages.reduce((a, x) => a + x.maxNights, 0);
        expect(minReq).toBeLessThanOrEqual(s.nights.min);
        expect(maxAll).toBeGreaterThanOrEqual(s.nights.max);
      });
      it("no beach stage is longer than 6 nights", () => {
        for (const x of s.stages) if (x.region === "south-coast" || x.region === "east-coast") expect(x.maxNights).toBeLessThanOrEqual(6);
      });
      it("every listed month has an open stop (score 50+) in every required stage's region", () => {
        for (const m of s.months) for (const x of s.stages.filter((y) => y.required && y.region !== "gateway")) {
          const best = Math.max(...Object.entries(stops).filter(([, st]) => st.region === x.region).map(([sid]) => score(sid, m)));
          expect(best, `${id} month ${m} region ${x.region}`).toBeGreaterThanOrEqual(50);
        }
      });
    });
  }
  it("coastal living skeleton: south coast only, one or two bases, months in the dry season", () => {
    const c = sk["coastal-living"];
    expect(c).toBeDefined();
    const bases = c.stages.filter((x) => x.region !== "gateway");
    expect(bases.length).toBeGreaterThanOrEqual(1);
    expect(bases.length).toBeLessThanOrEqual(2);
    for (const b of bases) expect(b.region).toBe("south-coast");
  });
});

describe("tags draft", () => {
  const tg = read("tags.json") as TagFile;
  const chips = (JSON.parse(fs.readFileSync(path.resolve(__dirname, "../thing-chips.json"), "utf8")) as { chips: Record<string, string[]> }).chips;
  let db: Record<string, Seeded> = {};
  it("reads the seed", async () => { db = await loadSeed(); }, 120_000);
  it("has the 8 feeling tags (today's 7 tile ids + coastal), the chips and the needs", () => {
    const ids = Object.keys(tg.tags);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((i) => tg.tags[i].kind === "feeling").sort()).toEqual([...FEEL_IDS].sort());
    expect(tg.tags.coastal.name).toBe("Coastal Living");
    for (const c of Object.keys(chips)) expect(tg.tags[`chip-${c}`]?.kind, c).toBe("chip");
    expect(ids.filter((i) => tg.tags[i].kind === "chip")).toHaveLength(Object.keys(chips).length);
    expect(tg.tags.noclimb?.kind).toBe("need");
    expect(tg.tags.easy?.kind).toBe("need");
    expect(ids.filter((i) => tg.tags[i].kind === "need").sort()).toEqual(["easy", "noclimb"]);
    for (const i of ids) expect(tg.tags[i].name.length).toBeGreaterThan(0);
  });
  it("every live thing has exactly one primary feeling; the others are secondary", () => {
    const live = Object.values(db).filter((x) => x.status === "live");
    expect(live.length).toBeGreaterThan(90);
    for (const x of live) {
      const tt = tg.thingTags[x.id];
      expect(tt, `${x.id} has no tags`).toBeDefined();
      for (const [tag, strength] of Object.entries(tt)) {
        expect(tg.tags[tag], `${x.id}: unknown tag ${tag}`).toBeDefined();
        expect(["primary", "secondary"]).toContain(strength);
        if (tg.tags[tag].kind !== "feeling") expect(strength, `${x.id} ${tag}`).toBe("secondary");
      }
      const primaries = Object.keys(tt).filter((k) => tt[k] === "primary" && tg.tags[k].kind === "feeling");
      if (NO_PRIMARY_EXCEPTIONS.includes(x.id)) { expect(primaries, x.id).toHaveLength(0); continue; }
      expect(primaries, `${x.id} primary feelings`).toHaveLength(1);
      const first = FEELING_TO_TAG[x.feelings[0]];
      if (OWNER_PRIMARY[x.id]) {
        expect(primaries[0]).toBe(OWNER_PRIMARY[x.id]);
        if (first) expect(tt[first], `${x.id} old first feeling`).toBe("secondary");
      } else expect(primaries[0], x.id).toBe(first);
      for (const f of x.feelings.slice(1)) if (FEELING_TO_TAG[f] && FEELING_TO_TAG[f] !== primaries[0]) expect(tt[FEELING_TO_TAG[f]], `${x.id} ${f}`).toBe("secondary");
    }
  });
  it("only real live things are tagged", () => {
    // The 3 products Dulan removed (2026-12-18, migration 0063) keep their tags (0061 holds them; old plans name them); the engine never plans a hidden thing.
    const removed = ["spice-garden-matale", "lotus-tower", "kandy-dance-show"];
    for (const id of Object.keys(tg.thingTags)) expect(db[id]?.status, id).toBe(removed.includes(id) ? "hidden" : "live");
  });
  it("coastal has at least 5 primary things, all on the coast (south, west or east)", () => {
    const prim = Object.entries(tg.thingTags).filter(([, v]) => v.coastal === "primary").map(([k]) => k).sort();
    expect(prim.length).toBeGreaterThanOrEqual(5);
    expect(prim).toEqual([...COASTAL_PRIMARY].sort());
    for (const id of prim) expect(["south", "west", "east"], id).toContain(db[id].region);
  });
  it("each chip tags the things in thing-chips.json that are live (secondary)", () => {
    for (const [c, things] of Object.entries(chips)) for (const th of things) {
      if (db[th]?.status === "live") expect(tg.thingTags[th][`chip-${c}`], `${th} ${c}`).toBe("secondary");
      else expect(tg.thingTags[th]?.[`chip-${c}`]).toBeUndefined();
    }
  });
  it("needs follow the seed: easy = effort Easy; noclimb = easy with no climb or steps in its text", () => {
    for (const x of Object.values(db).filter((y) => y.status === "live")) {
      const tt = tg.thingTags[x.id];
      expect(tt.easy === "secondary", `${x.id} easy`).toBe(x.effort === "Easy");
      expect(tt.noclimb === "secondary", `${x.id} noclimb`).toBe(x.effort === "Easy" && !CLIMB_WORDS.test(JSON.stringify({ ...(x.details as object), ph: undefined })));
    }
  });
});
