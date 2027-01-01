/* eslint-disable @typescript-eslint/no-explicit-any -- this file only reads the untyped mockup export once, to load samples */
/**
 * Loads the mockup data (website/fresh-short.html, exported to mockup-data.json) as labelled samples.
 * Safe to run again: it clears the content tables first (never guests, bookings or payments).
 */
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { and, eq, inArray, isNull } from "drizzle-orm";
import * as t from "../schema";
import { COST_SETTINGS, PRICE_SETTINGS, VEHICLE_COSTS } from "../price-keys";
import data from "./mockup-data.json";
import xll from "./xll.json"; // approximate map pins for things to do (the mockup's XLL), samples
import xsea from "./xsea.json"; // months each thing runs, and why not (the mockup's XSEA, XWHY)
import PLAIN from "./plain-names.json"; // plain, search-friendly trip names shown first (Dulan, 2026-12-03)
import MIN_AGES from "./min-ages.json"; // child minimum ages with their sources (Dulan, 2026-12-31, WP3 fix 8; migration 0077)
import SEASON_MAIN from "./season-main.json"; // each route's main stop, thing or event for its calculated months (Dulan, 2026-12-31, WP3 Q3)
import REGIONS from "./regions.json"; // Kotiya 2.0 regions (builder, to confirm with Dulan; decisions.md 2026-12-17)
import K2STOPS from "./kotiya2/stops.json"; // the 24 launch stops: nights, roles, clusters (Dulan approved 2026-12-17)
import K2CLUSTERS from "./kotiya2/clusters.json";
import K2LOCATION_MONTHS from "./kotiya2/location-months.json";
import K2EXPERIENCE_MONTHS from "./kotiya2/experience-months.json";
import K2EVENTS from "./kotiya2/events.json";
import K2SKELETONS from "./kotiya2/skeletons.json";
import K2TAGS from "./kotiya2/tags.json";
import K2DAY_TRIPS from "./kotiya2/day-trips.json";
import K2ROADS from "./kotiya2/roads-new.json"; // roads from the 7 new stops
import K2DRIVES from "./kotiya2/thing-drives-new.json";
import K2HOTELS from "./kotiya2/hotels-new.json";
import STOPS from "./stops.json"; // stops, day words and day swaps (Dulan, 2026-12-15)
import { flagsOf, goodForOf, mainFeelOf, openInsteadOf, thingChipOf, tripChipOf } from "./first-tile"; // main feeling, good-for, flags and chips (Dulan, 2026-12-14 and 2026-12-15)
import NEW from "./things-new.json"; // 84 things to do from research/things-to-do, samples (Dulan, 2026-12-05)
import POP from "./popularity.json"; // popularity 0-100 for Kotiya's picks (Dulan, 2026-12-05)
import ADDED from "./things-added.json"; // things and "On your trip" options added later, samples (Dulan, 2026-12-12)
import SUMMER from "./summer-routes.json"; // summer routes on the east coast, May-Sep (Dulan, 2026-12-15)
import TADD from "./trip-addons.json"; // researched things as add-ons on trip days (Dulan, 2026-12-05)
import OLDPH from "./old-thing-photos.json"; // example photos for the first 18, replacing AI placeholders (Dulan, 2026-12-05)
import TICKETS from "./ticket-prices.json"; // sample ticket prices of included activities (Dulan, 2026-12-04)
import SLOTS from "./slots.json"; // time slot of each thing to do (decisions.md 2026-12-06)
import ROADS from "./roads.json"; // where each road time came from, and side trips from the nearest stop (OpenStreetMap, decisions.md 2026-12-06)

/** Day trips whose time label is the whole day from the pickup town (migration 0068; interim, WP1-15 review). */
export const ROAD_INCLUDED = ["ratnapura-gem-mining", "mannar-baobab-adams-bridge", "knuckles-trek", "falls"];
const XLL: Record<string, number[]> = xll;
const XSEA: Record<string, number[]> = xsea.months, XWHY: Record<string, string> = xsea.why;

type Db = PgDatabase<PgQueryResultHKT, any>;
type Day = [string, string, string, "Easy" | "Moderate" | "Hard", string[], string[]];
const D = data as any;

const MOST_LOVED = ["the-classic", "full-island", "deep-dive", "family-island", "grand-island"];

export async function seed(db: Db) {
  await db.transaction(async (tx) => {
    // Trip days and places go before things to do: the database stops a thing from being deleted while they use it (migration 0014).
    for (const table of [t.tripDays, t.tripRoutes, t.tripGroups, t.trips, t.stopWords, t.places, t.locationMonths, t.experienceMonths, t.events, t.thingTags, t.tags, t.thingDrives, t.legStops, t.skeletons, t.clusters, t.regions, t.experienceOptions, t.experiences, t.hotels,
      t.roadLegs, t.areas, t.seasonTypes, t.monthNotes, t.priceSettings, t.vehicles, t.driverGuides]) {
      await tx.delete(table);
    }

    // Things to do first: trip days and places may only point to things that exist (migration 0014).
    await tx.insert(t.experiences).values(D.EXP.map((x: any, i: number) => ({ position: i,
      id: x.id, name: x.n, placeLabel: x.pl, region: x.rg, timeText: x.t, fromPriceUsd: x.p, bestMonths: x.mo,
      effort: x.e, goodWithKids: !!x.k, goodForOlder: !!x.o, months: XSEA[x.id] ?? null, offNote: XWHY[x.id] ?? null, lat: XLL[x.id]?.[0] ?? null, lng: XLL[x.id]?.[1] ?? null, feelings: x.f ?? [], image: x.img, isDayTrip: !!x.day,
      easierChoice: D.TALT[x.id] ?? null, details: D.EXD[x.id] ?? null,
      placeId: Object.entries<any>(D.PLC).find(([, p]) => p.p && p.x?.length === 1 && p.x[0] === x.id)?.[0] ?? null,
    })));
    await tx.insert(t.experiences).values((NEW as any).experiences);
    await tx.insert(t.experiences).values((ADDED as any).experiences); // Seetha Amman Temple (Dulan, 2026-12-12; migration 0037)
    // Day trips from a stop: hidden things until Dulan adds a photo and a price (decisions.md 2026-12-17; migration 0061). Minutes = how long the day trip takes.
    await tx.insert(t.experiences).values(K2DAY_TRIPS.map((d) => ({ id: d.id, status: "hidden", name: d.name, placeLabel: "Polhena, near Mirissa", region: "south",
      lat: d.lat, lng: d.lng, isDayTrip: true, minutes: d.minutes, driveStop: d.fromStop })));
    // No Elpitiya (Dulan, 2026-12-12; migration 0044): its 4 things stay in the database, hidden (old plans and quotes may name them).
    await tx.update(t.experiences).set({ status: "hidden" }).where(inArray(t.experiences.id, (ADDED as any).hidden));
    // Kotiya 2.0 catalogue layers (migration 0064; builder choices, to confirm with Dulan): a live thing with no price is offered as a discovery; the 2 train rides need booking; the 3 removed products are editorial.
    await tx.update(t.experiences).set({ offer: "discovery" }).where(and(eq(t.experiences.status, "live"), isNull(t.experiences.fromPriceUsd)));
    await tx.update(t.experiences).set({ needsBooking: true }).where(inArray(t.experiences.id, ["train", "coast-train-colombo-galle"]));
    // The Ella train, Nanu Oya to Ella, takes about 3.5 hours (Dulan 2026-12-19, answer 5; migration 0066). Kotiya 2.0 reads minutes.
    await tx.update(t.experiences).set({ minutes: 210 }).where(eq(t.experiences.id, "train"));
    // the label follows the 3.5 hours too (Dulan, 2027-01-01, "Change to about 3 h 30"; migration 0079; was "7 h")
    await tx.update(t.experiences).set({ timeText: "3½ h" }).where(eq(t.experiences.id, "train"));
    // Child minimum ages (Dulan, 2026-12-31, WP3 fix 8, "Use it, higher age"; seed/min-ages.json, migration 0077): AI
    // research with a source link each, not checked by a person yet (no checked_on).
    for (const [id, x] of Object.entries(MIN_AGES as Record<string, { minAge: number; source: string }>)) {
      await tx.update(t.experiences).set({ minAge: x.minAge }).where(eq(t.experiences.id, id));
      await tx.insert(t.factSources).values({ thingId: id, fact: "min_age", source: x.source, checkedOn: null });
    }
    // 4 day trips whose label is the whole day from the pickup town, road included (migration 0068; WP1-15 review, interim until Dulan
    // gives their time at the place, Dulan 2026-12-28 "I will give the times"). Kotiya 2.0 adds no road for them.
    await tx.update(t.experiences).set({ roadIncluded: true }).where(inArray(t.experiences.id, ROAD_INCLUDED));
    await tx.update(t.experiences).set({ offer: "editorial" }).where(inArray(t.experiences.id, ["spice-garden-matale", "lotus-tower", "kandy-dance-show"]));
    // Ticket costs of included activities (seed/ticket-prices.json): the first 18, and since 2026-12-12 the thing each trip is named for (migration 0038).
    for (const [id, k] of Object.entries(TICKETS)) if (Array.isArray(k) && typeof k[0] === "number")
      await tx.update(t.experiences).set({ ticketAdultUsd: k[0], ticketChildUsd: k[1] as number, ticketGroupUsd: k[2] as number, ticketLocked: TICKETS._locked.includes(id) }).where(eq(t.experiences.id, id));
    for (const [id, v] of Object.entries<any>(OLDPH.photos))
      await tx.update(t.experiences).set({ image: v.image, details: { ...(D.EXD[id] ?? {}), ph: v.ph } }).where(eq(t.experiences.id, id));
    for (const [id, p] of Object.entries(POP.scores)) await tx.update(t.experiences).set({ popularity: p }).where(eq(t.experiences.id, id));
    // Chips and "open instead" (seed/thing-chips.json; Dulan, 2026-12-15, migration 0055).
    for (const x of await tx.select({ id: t.experiences.id }).from(t.experiences)) {
      const c = thingChipOf(x.id), o = openInsteadOf(x.id);
      if (c.chip || o.length) await tx.update(t.experiences).set({ chip: c.chip, chipRank: c.chipRank, openInstead: o }).where(eq(t.experiences.id, x.id));
      const sw = (STOPS.swaps as Record<string, { to: string | null; months: number[] }>)[x.id]; // day swaps (Dulan, 2026-12-15)
      if (sw) await tx.update(t.experiences).set({ daySwapTo: sw.to, daySwapMonths: sw.months }).where(eq(t.experiences.id, x.id));
    }
    for (const [id, v] of Object.entries(SLOTS)) {
      if (!Array.isArray(v)) continue;
      const [slot, alt, fixed] = v as [string, string | null, number];
      await tx.update(t.experiences).set({ slot, slotAlt: alt, slotFixed: !!fixed }).where(eq(t.experiences.id, id));
    }
    for (const [id, v] of Object.entries(ROADS.things)) {
      if (!Array.isArray(v)) continue;
      const [stop, km, min] = v as [string, number, number];
      await tx.update(t.experiences).set({ kmFromStay: km, kmCheckedAt: new Date(ROADS.measured), driveStop: stop, driveMinutes: min }).where(eq(t.experiences.id, id));
    }

    // Places: place pages (PLC), route stops (PNAME + PLL) and towns for the own-hotel check (OWNTOWN)
    const coords = (id: string): [number, number] | null => D.PLL[id] ?? D.PLLX[id] ?? null;
    const rows: (typeof t.places.$inferInsert)[] = [];
    for (const [pos, [id, p]] of Object.entries<any>(D.PLC).entries()) {
      const c = coords(p.p ?? id);
      rows.push({ id, name: p.n, parentId: p.p ?? null, area: p.a ?? null, lat: c?.[0] ?? null, lng: c?.[1] ?? null,
        what: p.what, more: p.more, bestTimeOfDay: p.tod, bestMonths: p.mo, howLong: p.dur, howHard: p.eff,
        templeDress: !!p.wear, images: p.imgs ?? [], isPage: true, position: pos, thingsToDo: p.x ?? [], alsoHere: p.s ?? [] });
    }
    for (const [id, name] of Object.entries<string>(D.PNAME)) {
      if (D.PLC[id]) continue;
      const c = coords(id);
      rows.push({ id, name, lat: c?.[0] ?? null, lng: c?.[1] ?? null, images: D.PIMG[id] ? [D.PIMG[id]] : [] });
    }
    for (const [id, v] of Object.entries<any>(D.OWNTOWN)) {
      if (rows.some((r) => r.id === id)) continue;
      rows.push({ id, name: v[0], lat: v[1], lng: v[2] });
    }
    // Stops: kind, coast and extra-night order on the place, the day words in order (Dulan, 2026-12-15: stops in the database)
    // Ahangama and Hiriketiya (Kotiya 2.0 launch stops, trip-page stops since Dulan 2026-12-30, EQ9; migration 0073) get their stop
    // kind after the Kotiya 2.0 loop below, as on the live database, where 0061 made them places before 0073 made them stops.
    const LATE_STOPS = ["ahangama", "hiriketiya"];
    const stopKinds = Object.entries(STOPS.stops as Record<string, { kind: string; coast?: string; extraNights?: number }>);
    const setStopKind = ([, s]: (typeof stopKinds)[number], r: (typeof rows)[number]) => Object.assign(r, { stopKind: s.kind, coast: s.coast ?? null, extraNights: s.extraNights ?? null });
    for (const e of stopKinds) {
      if (LATE_STOPS.includes(e[0])) continue;
      const r = rows.find((x) => x.id === e[0]);
      if (!r) throw new Error(`stops.json: stop ${e[0]} is not a place`);
      setStopKind(e, r);
    }
    // Kotiya 2.0 launch stops (kotiya2/stops.json): the 7 new ones become places; all 24 get nights, roles, max_strict and cluster. The migration 0061 does the same.
    for (const [id, s] of Object.entries(K2STOPS)) {
      const k2 = { stayKind: s.kind, clusterId: s.cluster, roles: s.roles, minNights: s.minNights, idealNights: s.idealNights, maxNights: s.maxNights, maxStrict: s.maxStrict };
      const r = rows.find((x) => x.id === id);
      // stop_kind stays empty for the 7 new stops: Kotiya 1 reads stop_kind and must not see them. Ahangama, Haputale and Kitulgala are already towns: keep their name and point.
      if (r) {
        Object.assign(r, k2, r.stopKind ? { stayKind: r.stopKind } : { coast: s.coast, status: "live" });
        // Ahangama's old town point (80.37) becomes the approved draft point (5.973, 80.364), as migration 0065.
        if (id === "ahangama") Object.assign(r, { lat: s.lat, lng: s.lng });
      } else rows.push({ id, name: s.name, lat: s.lat, lng: s.lng, coast: s.coast, regionId: s.region, status: "live", ...k2 });
    }
    for (const e of stopKinds.filter(([id]) => LATE_STOPS.includes(id))) {
      const r = rows.find((x) => x.id === e[0]);
      if (!r) throw new Error(`stops.json: stop ${e[0]} is not a place`);
      setStopKind(e, r);
    }
    // Kotiya 2.0 regions: each stop gets its region and the stay role (regions.json)
    const regionRows = Object.entries(REGIONS.regions as Record<string, { name: string; kind: string; stops: string[] }>);
    await tx.insert(t.regions).values(regionRows.map(([id, r]) => ({ id, name: r.name, kind: r.kind })));
    for (const [id, r] of regionRows) for (const stop of r.stops) {
      const row = rows.find((x) => x.id === stop);
      if (!row) throw new Error(`regions.json: stop ${stop} is not a place`);
      if ((K2STOPS as Record<string, { region: string }>)[stop]?.region !== id) throw new Error(`regions.json: ${stop} is not in ${id} in kotiya2/stops.json`);
      Object.assign(row, { regionId: id });
    }
    await tx.insert(t.clusters).values(Object.entries(K2CLUSTERS).map(([id, c]) => ({ id, regionId: c.region, name: c.name })));
    await tx.insert(t.places).values(rows);
    await tx.insert(t.stopWords).values((STOPS.words as [string, string][]).map(([word, placeId], position) => ({ position, word, placeId })));

    // Road legs: km and minutes (LEGS), towns passed (PASS), tolls (HTOLL). One row per sorted pair.
    const legs = new Map<string, typeof t.roadLegs.$inferInsert>();
    const leg = (x: string, y: string) => {
      const [a, b] = [x, y].sort();
      const k = a + "|" + b;
      if (!legs.has(k)) legs.set(k, { a, b });
      return legs.get(k)!;
    };
    // The mockup stores two roads in both directions with slightly different values (e.g. Yala–Mirissa 141 / 139 km). A road is one length: keep the first.
    for (const [k, v] of Object.entries<any>(D.LEGS)) { const [a, b] = k.split("|"); const l = leg(a, b); if (l.km == null) Object.assign(l, { km: v[0], minutes: v[1] }); }
    for (const [k, v] of Object.entries<string>(D.PASS)) { const [a, b] = k.split("|"); leg(a, b).passBy = v; }
    for (const [a, b, usd] of D.HTOLL as [string, string, number][]) leg(a, b).tollUsd = usd;
    for (const [k, from] of Object.entries(ROADS.legs)) { const [a, b] = k.split("|"); Object.assign(leg(a, b), { source: from, measuredOn: ROADS.measured }); }
    for (const [k, v] of Object.entries(K2ROADS.legs)) { const [a, b] = k.split("|"); Object.assign(leg(a, b), { km: v.km, minutes: v.minutes, source: v.source, measuredOn: v.measured }); }
    await tx.insert(t.roadLegs).values([...legs.values()]);

    await tx.insert(t.areas).values(D.AREAS.map((a: any, i: number) => ({ slug: a.slug, name: a.n, position: i, regions: a.regs, image: a.img, line: a.line, tip: a.tip })));
    await tx.insert(t.areas).values((NEW as any).areas);
    const opts: (typeof t.experienceOptions.$inferInsert)[] = [];
    for (const [id, list] of Object.entries<any>(D.XOPT)) (list as any[]).forEach((o, i) =>
      opts.push({ experienceId: id, position: i, name: o[0], detail: o[1], priceFor2Usd: o[2], extraPersonUsd: o[3] }));
    await tx.insert(t.experienceOptions).values(opts);

    // Seasons
    await tx.insert(t.seasonTypes).values(Object.entries<any>(D.FT).map(([code, f]) => ({
      code, greatMonths: f[0], okMonths: f[1], okNote: f[2]?.ok ?? null, badNote: f[2]?.bad ?? null })));
    await tx.insert(t.monthNotes).values(Object.entries<string>(D.HOLI).map(([m, note]) => ({ month: +m, note })));

    // Trips
    const themesOf = (slug: string) => Object.entries<string[]>(D.TTHEME).filter(([, l]) => l.includes(slug)).map(([k]) => k);
    await tx.insert(t.trips).values(D.TRIPS.map((x: any) => ({
      slug: x.slug, name: D.TNAME[x.slug]?.[0] ?? x.name, plainName: (PLAIN as Record<string, string>)[x.slug] ?? null, plainLine: D.TNAME[x.slug]?.[1] ?? x.sub ?? null, oldName: x.name,
      nights: x.n, image: x.img, pickThisIf: D.TWHY[x.slug] ?? null, lead: x.lead ?? null, bestFor: x.best ?? null,
      seasonType: D.TFT[x.slug] ?? null, bestMonthsText: D.TBEST[x.slug] ?? null, startStops: x.stops ?? [],
      whoFor: D.TG[x.slug] ?? [], themes: themesOf(x.slug), isPick: !!x.pick, isHidden: !!x.hide, redirectTo: x.to ?? null,
      listOnlyUnderTheme: x.india ? "faith" : null, treatmentLabel: x.tx?.[0] ?? null, treatmentPerPersonUsd: x.tx?.[1] ?? null,
      mainFeel: mainFeelOf(x.slug), goodFor: goodForOf(x.slug), flags: flagsOf(x.slug), chip: tripChipOf(x.slug),
    })));

    // Routes and days (The Classic is built from its stops; trips with two routes keep both)
    const routes: (typeof t.tripRoutes.$inferInsert)[] = [];
    const days: (typeof t.tripDays.$inferInsert)[] = [];
    const addDays = (slug: string, variant: string, list: Day[]) => list.forEach((d, i) => days.push({
      tripSlug: slug, variant, position: i, dayLabel: d[0], placeText: d[1], title: d[2], effort: d[3], included: d[4] ?? [], addOns: d[5] ?? [] }));
    for (const x of D.TRIPS) {
      if (x.slug === "the-classic") {
        routes.push({ tripSlug: x.slug, variant: "main", placeIds: D.CLASSIC });
        D.STOPS.forEach((s: any, i: number) => days.push({ tripSlug: x.slug, variant: "main", position: i, dayLabel: s.d,
          placeText: s.n, title: s.t, effort: s.e, included: D.CINC[i] ?? [], addOns: D.CADDS[i] ?? [], note: s.w }));
      } else if (x.alt) {
        for (const [variant, a] of Object.entries<any>(x.alt)) { routes.push({ tripSlug: x.slug, variant, label: a.label, placeIds: a.r, months: a.mo ?? null }); addDays(x.slug, variant, a.d); }
      } else {
        if (D.TROUTE[x.slug]) routes.push({ tripSlug: x.slug, variant: "main", placeIds: D.TROUTE[x.slug] });
        if (D.TDAYS[x.slug]) addDays(x.slug, "main", D.TDAYS[x.slug]);
      }
    }
    // Summer routes (Dulan, 2026-12-15): the main route runs Oct–Apr, route "s" May–Sep
    for (const [slug, x] of Object.entries<any>(SUMMER.trips)) {
      const main = routes.find((r) => r.tripSlug === slug && r.variant === "main");
      if (!main) throw new Error(`Summer route for ${slug}: no main route`);
      Object.assign(main, { label: SUMMER.mainLabel, months: SUMMER.mainMonths });
      routes.push({ tripSlug: slug, variant: "s", label: SUMMER.label, placeIds: x.r, months: SUMMER.months });
      addDays(slug, "s", x.d);
    }
    // Each route's main stop, thing or event for its calculated months (Dulan, 2026-12-31, WP3 Q3; seed/season-main.json)
    for (const r of routes) r.seasonMain = (SEASON_MAIN as Record<string, string>)[`${r.tripSlug}/${r.variant ?? "main"}`] ?? null;
    await tx.insert(t.tripRoutes).values(routes);
    // Add-ons from the researched things to do, by stop (Dulan, 2026-12-05; seed/trip-addons.json)
    for (const d of days) d.addOns = [...(d.addOns ?? []), ...((TADD.days as Record<string, Record<string, Record<string, string[]>>>)[d.tripSlug]?.[d.variant ?? "main"]?.[String(d.position)] ?? [])];
    await tx.insert(t.tripDays).values(days);
    await tx.insert(t.tripGroups).values([
      { name: "Most loved", position: 0, tripSlugs: MOST_LOVED, isMostLoved: true },
      ...D.TGRP.map((g: [string, string[]], i: number) => ({ name: g[0], position: i + 1, tripSlugs: g[1] })),
    ]);

    // Hotels: 3 example hotels per stop (Simple, Boutique, Luxury)
    const levels = ["Simple", "Boutique", "Luxury"] as const;
    await tx.insert(t.hotels).values(Object.entries<string[]>(D.HOT).flatMap(([placeId, names]) =>
      names.map((name, i) => ({ placeId, level: levels[i], name, isPartnerGuesthouse: /partner/i.test(name) }))));
    await tx.insert(t.hotels).values(Object.entries(K2HOTELS).flatMap(([placeId, list]) => list.map((h) => ({ placeId, level: h.level as (typeof levels)[number], name: h.name, isSample: h.isSample }))));

    // Kotiya 2.0 knowledge (Dulan approved 2026-12-17; every row is a sample). The migration 0061 loads the same rows into the live database.
    const monthRows = <K extends string>(key: K, all: Record<string, { month: number; score: number; closed: boolean; note: string }[]>) =>
      Object.entries(all).flatMap(([id, rows]) => rows.map((r) => ({ [key]: id, month: r.month, score: r.score, closed: r.closed, note: r.note }) as Record<K, string> & { month: number; score: number; closed: boolean; note: string }));
    await tx.insert(t.locationMonths).values(monthRows("placeId", K2LOCATION_MONTHS));
    await tx.insert(t.experienceMonths).values(monthRows("experienceId", K2EXPERIENCE_MONTHS));
    await tx.insert(t.events).values(Object.entries(K2EVENTS).map(([id, e]) => ({ id, name: e.name, placeId: e.place, months: e.months, verified: e.verified, source: e.source })));
    await tx.insert(t.tags).values(Object.entries(K2TAGS.tags).map(([id, g]) => ({ id, kind: g.kind, name: g.name })));
    // thing_tags.strength: 2 = primary, 1 = secondary
    await tx.insert(t.thingTags).values(Object.entries(K2TAGS.thingTags).flatMap(([thingId, m]) => Object.entries(m as Record<string, string>).map(([tagId, v]) => ({ thingId, tagId, strength: v === "primary" ? 2 : 1 }))));
    await tx.insert(t.thingDrives).values(Object.entries(K2DRIVES as Record<string, Record<string, number>>).flatMap(([stopId, m]) => Object.entries(m).map(([thingId, minutes]) => ({ thingId, stopId, minutes, source: "map", checkedOn: K2ROADS.measured }))));
    await tx.insert(t.skeletons).values(Object.entries(K2SKELETONS).map(([id, k]) => ({ id, name: k.name, plainLine: k.plainLine, nightsMin: k.nights.min, nightsMax: k.nights.max, stages: k.stages, directions: k.directions, months: k.months, whoFor: k.whoFor, forTile: (k as { forTile?: string }).forTile ?? null, forRegion: (k as { forRegion?: string }).forRegion ?? null, status: "live" })));

    // Prices, vehicles, driver-guides
    await tx.insert(t.priceSettings).values(PRICE_SETTINGS);
    await tx.insert(t.priceSettings).values(COST_SETTINGS); // samples, cost model off
    await tx.insert(t.vehicles).values([
      ...Object.entries<any>(D.HV).map(([id, v]) => ({ id, name: v.n, seats: v.seats, bigBags: v.bags, image: v.img, dayRateUsd: v.rate, extraKmUsd: v.km, line: v.line })),
      ...D.CARS.filter((c: string[]) => !D.HV[c[0]]).map((c: string[]) => ({ id: c[0], name: c[1], seats: +c[2], bigBags: +c[3], image: c[4], onRequest: true })),
    ]);
    await tx.insert(t.driverGuides).values(D.GUIDES.map((g: string[]) => ({
      firstName: g[0], languages: g[1], yearsWithGuests: +g[2], homeArea: g[3], line: g[4] })));
    // Prices are real (owner, 2026-12-02: "sell at the sample prices"). Hotel names, photos and driver-guides stay samples.
    for (const table of [t.priceSettings, t.vehicles, t.experienceOptions]) await tx.update(table).set({ isSample: false });
    await tx.insert(t.experienceOptions).values((NEW as any).options); // the 84 new things keep sample prices (decisions.md 2026-12-05)
    await tx.insert(t.experienceOptions).values((ADDED as any).options); // and the ones added later (things-added.json)
    // Cost + margin values stay samples until the owner gives real ones (decisions.md 2026-12-04).
    await tx.update(t.priceSettings).set({ isSample: true }).where(inArray(t.priceSettings.key, COST_SETTINGS.map((c) => c.key)));
    await tx.update(t.priceSettings).set({ isSample: true }).where(eq(t.priceSettings.key, "hotel.peak_percent")); // until Dulan gives the real % (decisions.md 2026-12-11)
    for (const [id, c] of Object.entries(VEHICLE_COSTS)) await tx.update(t.vehicles).set({ costDayUsd: c.dayUsd, costPerKmUsd: c.perKmUsd }).where(eq(t.vehicles.id, id));
  });
}
