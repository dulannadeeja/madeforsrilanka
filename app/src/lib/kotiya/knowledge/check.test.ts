// Kotiya 2.0 knowledge data check (plan 2026-12-17 Phase 2, task 6b): one test per check, each fails on a hand-broken Knowledge.
import { it, expect, beforeAll, describe } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as t from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { loadKnowledge, type Db } from "./load";
import { sql } from "drizzle-orm";
import { checkKnowledge, knowledgeWarnings } from "./check";
import type { Knowledge } from "./types";

let K: Knowledge;
let d: ReturnType<typeof drizzle<typeof t>>;
beforeAll(async () => {
  d = drizzle(new PGlite(), { schema: t });
  await migrate(d, { migrationsFolder: "src/db/migrations" });
  await seed(d);
  K = await loadKnowledge(d as unknown as Db);
}, 60_000);

const copy = (): Knowledge => structuredClone(K);
const msgs = (k: Knowledge, check: string) => checkKnowledge(k).filter((m) => m.startsWith(check + ":"));

describe("loader", () => {
  it("reads clusters, skeletons and tags", () => {
    expect(Object.keys(K.clusters).sort()).toEqual(["deep-south-bays", "galle-coast"]);
    expect(K.clusters["galle-coast"]).toEqual({ region: "south-coast", stops: ["ahangama", "galle", "hikkaduwa"] });
    const sk = Object.values(K.skeletons);
    expect(sk.length).toBeGreaterThanOrEqual(8);
    expect(sk.length).toBeLessThanOrEqual(12);
    for (const s of sk) { expect(s.plainLine).toBeTruthy(); expect(s.nights.min).toBeLessThanOrEqual(s.nights.max); expect(s.stages.length).toBeGreaterThan(0); }
    expect(K.tags.coastal).toEqual({ kind: "feeling", name: "Coastal Living" });
    expect(Object.values(K.things).some((x) => x.tags.coastal === "primary")).toBe(true);
  });
});

describe("checkKnowledge", () => {
  it("the seeded knowledge is complete", () => {
    expect(checkKnowledge(K)).toEqual([]);
  });

  it("mapPointWithDriveStop: a thing with a nearest stop but no map point fails, hidden or live", () => {
    const [id, th] = Object.entries(K.things).find(([, x]) => x.driveStop != null && x.lat != null)!;
    for (const [live, half] of [[true, { lat: null }], [false, { lng: null }]] as const) {
      const k = copy();
      Object.assign(k.things[id], { live }, half);
      expect(msgs(k, "mapPointWithDriveStop")).toEqual([
        `mapPointWithDriveStop: ${id} has a nearest stop (${th.driveStop}) but no map point`,
      ]);
    }
    const k = copy();
    Object.assign(k.things[id], { driveStop: null, lat: null });
    expect(msgs(k, "mapPointWithDriveStop"), "no nearest stop: nothing to count").toEqual([]);
  });

  it("placeHasPoint: a thing at a place with no map point fails, hidden or live", () => {
    for (const live of [true, false]) {
      const k = copy();
      Object.assign(k.things.galle, { live, lat: null, lng: null });
      expect(msgs(k, "placeHasPoint")).toEqual(["placeHasPoint: galle happens at a place but has no map point"]);
    }
  });

  it("stayHasNoPlace: the 3 things that happen where the guest stays have no place; one with a point or stop fails", () => {
    const stays = Object.values(K.things).filter((x) => x.placeKind === "stay").map((x) => x.id).sort();
    expect(stays).toEqual(["ayurveda-at-hotel", "vesak-lantern-festival", "yoga-class-lanka"]);
    for (const extra of [{ lat: 7.29, lng: 80.64 }, { driveStop: "kandy" }]) {
      const k = copy();
      Object.assign(k.things["yoga-class-lanka"], extra);
      expect(msgs(k, "stayHasNoPlace")).toEqual([
        "stayHasNoPlace: yoga-class-lanka happens where the guest stays but has a map point or a nearest stop",
      ]);
    }
  });

  it("pointInSriLanka: a point outside Sri Lanka, swapped numbers or only one number fails; the edges pass", () => {
    const bad = [{ lat: 80.217, lng: 6.026 }, { lat: 6.026, lng: 100 }, { lat: 5.8, lng: 80.2 }, { lat: 6.026, lng: null }];
    for (const p of bad) {
      const k = copy();
      Object.assign(k.things.galle, p);
      expect(msgs(k, "pointInSriLanka"), JSON.stringify(p)).toEqual([`pointInSriLanka: galle has the map point ${p.lat}, ${p.lng}`]);
    }
    for (const p of [{ lat: 5.85, lng: 79.5 }, { lat: 9.9, lng: 81.95 }]) {
      const k = copy();
      Object.assign(k.things.galle, p);
      expect(msgs(k, "pointInSriLanka"), JSON.stringify(p)).toEqual([]);
    }
  });

  it("the database refuses a bad map point on a new or changed row", async () => {
    const tryIt = (q: ReturnType<typeof sql>) => d.execute(q).then(() => "ok", (e) => String(e?.cause?.message ?? e));
    expect(await tryIt(sql`update experiences set lat = null, lng = null where id = 'galle'`)).toMatch(/experiences_place_point_check/);
    expect(await tryIt(sql`update experiences set lng = 100 where id = 'galle'`)).toMatch(/experiences_point_check/);
    expect(await tryIt(sql`update experiences set lng = null where id = 'galle'`)).toMatch(/experiences_point_check/);
    expect(await tryIt(sql`update experiences set place_kind = 'home' where id = 'galle'`)).toMatch(/experiences_place_kind_check/);
    expect(await tryIt(sql`update experiences set lat = 7.0 where id = 'yoga-class-lanka'`)).toMatch(/experiences_point_check/);
    expect(await tryIt(sql`update experiences set lat = 7.0, lng = 80.6 where id = 'yoga-class-lanka'`)).toMatch(/experiences_stay_place_check/);
    expect(await tryIt(sql`update experiences set drive_stop = 'kandy' where id = 'yoga-class-lanka'`)).toMatch(/experiences_stay_place_check/);
    expect(await tryIt(sql`update experiences set lat = 6.03, lng = 80.22 where id = 'galle'`)).toBe("ok");
  });

  it("knowledgeWarnings: a point far closer than its drive minutes suggest, or impossibly far, is listed for a look", () => {
    const k = copy();
    Object.assign(k.things.galle, { driveMinutes: 120 }); // 0.8 km from Galle, 2 hours
    expect(knowledgeWarnings(k).filter((m) => m.startsWith("pointFitsStop: galle "))).toEqual([
      "pointFitsStop: galle is 0.8 km in a straight line from galle but 120 minutes",
    ]);
    Object.assign(k.things.galle, { driveMinutes: 10, lat: 7.29, lng: 80.64 }); // Kandy's point, 10 minutes from Galle
    expect(knowledgeWarnings(k).some((m) => m.startsWith("pointFitsStop: galle is 1"))).toBe(true);
    Object.assign(k.things.galle, { roadIncluded: true });
    expect(knowledgeWarnings(k).filter((m) => m.startsWith("pointFitsStop: galle "))).toEqual([]);
  });

  it("knowledgeWarnings: the seeded data has 3 points for Dulan to look at (2026-12-29), nothing else", () => {
    // listed in HANDOVER.md; change this list only when the data is checked (fixed, or confirmed right)
    expect(knowledgeWarnings(K)).toEqual([
      "pointFitsStop: lipton-seat is 9.3 km in a straight line from ella but 90 minutes",
      "pointFitsStop: train is 11.6 km in a straight line from nuwara but 110 minutes",
      "pointFitsStop: wasgamuwa is 25.9 km in a straight line from polonnaruwa but 230 minutes",
    ]);
  });

  it("twelveMonths: a stop with fewer than 12 month rows fails", () => {
    const k = copy();
    delete k.stops.ella.months[5];
    expect(msgs(k, "twelveMonths")).toEqual(["twelveMonths: ella has 11 month rows, not 12"]);
  });

  it("notAllClosed: a stop closed in all 12 months fails", () => {
    const k = copy();
    for (const m of Object.values(k.stops.ella.months)) m.closed = true;
    expect(msgs(k, "notAllClosed")).toEqual(["notAllClosed: ella is closed in every month"]);
  });

  it("nightsOrder: min above ideal fails", () => {
    const k = copy();
    k.stops.ella.minNights = 4; k.stops.ella.idealNights = 2; k.stops.ella.maxNights = 3;
    expect(msgs(k, "nightsOrder")).toEqual(["nightsOrder: ella has nights min 4, ideal 2, max 3"]);
  });

  it("nightsOrder: a stop with no nights fails", () => {
    const k = copy();
    k.stops.ella.idealNights = null;
    expect(msgs(k, "nightsOrder")).toHaveLength(1);
  });

  it("stopReachable: a stop with no allowed leg to a neighbour fails", () => {
    const k = copy();
    k.legs = k.legs.filter((l) => l.a !== "kalpitiya" && l.b !== "kalpitiya");
    expect(msgs(k, "stopReachable")).toEqual(["stopReachable: kalpitiya has no allowed leg of 360 minutes or less to a stop in its own or a next region"]);
  });

  it("stopReachable: a leg over 360 minutes does not count", () => {
    const k = copy();
    for (const l of k.legs) if (l.a === "kalpitiya" || l.b === "kalpitiya") l.minutes = 400;
    expect(msgs(k, "stopReachable")).toHaveLength(1);
  });

  it("skeletonMonthsOpen: a listed month with no open stop in a required stage fails", () => {
    const k = copy();
    const [id, sk] = Object.entries(k.skeletons)[0];
    const req = sk.stages.find((s) => s.required && s.region !== "gateway")!;
    const m = sk.months[0];
    for (const s of Object.values(k.stops)) if (s.region === req.region) s.months[m] = { score: 10, closed: false };
    expect(msgs(k, "skeletonMonthsOpen").some((x) => x.includes(id) && x.includes(req.region))).toBe(true);
  });

  it("skeletonMonthsOpen: a gateway stage skips the score threshold but fails if every gateway stop is closed", () => {
    const k = copy();
    const [id, sk] = Object.entries(k.skeletons).find(([, x]) => x.stages.some((s) => s.required && s.region === "gateway"))!;
    const m = sk.months[0];
    for (const s of Object.values(k.stops)) if (s.region === "gateway") s.months[m] = { score: 10, closed: false };
    expect(msgs(k, "skeletonMonthsOpen").some((x) => x.includes(id) && x.includes("gateway"))).toBe(false);
    for (const s of Object.values(k.stops)) if (s.region === "gateway") s.months[m] = { score: 10, closed: true };
    expect(msgs(k, "skeletonMonthsOpen").some((x) => x.includes(id) && x.includes("gateway"))).toBe(true);
  });

  it("skeletonComplete: empty plain line or bad nights fail", () => {
    const k = copy();
    const [id, sk] = Object.entries(k.skeletons)[0];
    sk.plainLine = " ";
    expect(msgs(k, "skeletonComplete").some((x) => x.includes(id) && x.includes("plain line"))).toBe(true);
    const k2 = copy(); k2.skeletons[id].nights.min = 0;
    expect(msgs(k2, "skeletonComplete").some((x) => x.includes(id))).toBe(true);
    const k3 = copy(); k3.skeletons[id].nights = { min: 9, max: 8 };
    expect(msgs(k3, "skeletonComplete").some((x) => x.includes(id))).toBe(true);
  });

  it("skeletonNightsFit: required minimum nights above the skeleton's minimum fails", () => {
    const k = copy();
    const [id, sk] = Object.entries(k.skeletons)[0];
    sk.nights.min = 1;
    expect(msgs(k, "skeletonNightsFit").some((x) => x.includes(id))).toBe(true);
  });

  it("skeletonNightsFit: stage maximums below the skeleton's maximum fails", () => {
    const k = copy();
    const [id, sk] = Object.entries(k.skeletons)[0];
    sk.nights.max = 99;
    expect(msgs(k, "skeletonNightsFit").some((x) => x.includes(id))).toBe(true);
  });

  it("onePrimaryFeeling: a live thing with no primary feeling fails", () => {
    const k = copy();
    const [id, th] = Object.entries(k.things).find(([, x]) => x.live)!;
    for (const tg of Object.keys(th.tags)) if (k.tags[tg]?.kind === "feeling") delete th.tags[tg];
    expect(msgs(k, "onePrimaryFeeling")).toEqual([`onePrimaryFeeling: ${id} has 0 primary feelings`]);
  });

  it("onePrimaryFeeling: a live thing with two primary feelings fails", () => {
    const k = copy();
    const [id, th] = Object.entries(k.things).find(([, x]) => x.live && Object.values(x.tags).includes("primary"))!;
    const other = Object.keys(k.tags).find((x) => k.tags[x].kind === "feeling" && th.tags[x] !== "primary")!;
    th.tags[other] = "primary";
    expect(msgs(k, "onePrimaryFeeling")).toEqual([`onePrimaryFeeling: ${id} has 2 primary feelings`]);
  });

  it("onePrimaryFeeling: a hidden thing is not checked", () => {
    const k = copy();
    const [id, th] = Object.entries(k.things).find(([, x]) => x.live)!;
    th.live = false; th.tags = {};
    expect(msgs(k, "onePrimaryFeeling").some((x) => x.includes(id))).toBe(false);
  });

  it("coastalHasThings: fewer than 5 live coastal things fails", () => {
    const k = copy();
    for (const th of Object.values(k.things)) if (th.tags.coastal === "primary") th.live = false;
    expect(msgs(k, "coastalHasThings")).toEqual(["coastalHasThings: 0 live things have Coastal Living as the main feeling, need 5"]);
  });
});
