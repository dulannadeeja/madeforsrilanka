import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import { seed } from "@/db/seed/seed";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getCatalog } from "@/lib/data/catalog";
import { getMatchData } from "@/lib/data/match";
import { getPlannerData } from "@/lib/data/planner";
import { tripAllowed } from "@/lib/match";
import { planPrice, planQuery, tripsFor, type Answers } from "@/lib/planner";
import { sayEn } from "@/i18n/say";
import { derive, planFromQuery, planToQuery } from "./plan";
import { bookedDays } from "./in-trip";
import { treatmentOptional } from "./treatment";
import { dayLength } from "./days";

// A Month in the Sun shows to every guest; its Ayurveda treatments are an option (Dulan, 2026-12-11 and 2026-12-13):
// not ticked unless the guest picks Ayurveda (home tile, Kotiya) or ticks it on the trip page (ayx=1); the price follows.
const SLUG = "winter-sun";
const trip = async () => (await getTripDetail(SLUG)) as TripDetail;
const ask = (feel: Answers["feel"], extra: Partial<Answers> = {}): Answers => ({ who: "couple", feel, nights: 28, ...extra }) as Answers;

describe("A Month in the Sun: Ayurveda is an option", () => {
  it("only A Month in the Sun has an optional treatment", async () => {
    expect(Object.values((await getPlannerData()).trips).filter((x) => treatmentOptional(x)).map((x) => x.slug)).toEqual([SLUG]);
  });

  it("shows to every guest; the other treatment trips stay Ayurveda-only", async () => {
    const m = await getMatchData(), t = (s: string) => m.trips.find((x) => x.slug === s)!;
    expect(tripAllowed(t(SLUG), { feel: ["beach"] })).toBe(true);
    expect(tripAllowed(t(SLUG), { feel: ["ayur"] })).toBe(true);
    for (const s of ["ayurveda-retreat", "culture-calm"]) expect(tripAllowed(t(s), { feel: ["beach"] }), s).toBe(false);
  }, 60_000);

  it("without Ayurveda the treatment week can be shortened; ticking Ayurveda gives it back all 7 nights (Dulan, 2026-12-13)", async () => {
    const t = await trip(), i = t.routes[0].days.findIndex((d) => /Ayurveda|treatment/i.test(d.title)), n = 7;
    // Kotiya's cut on the treatment week is read without Ayurveda, and ignored with it.
    expect(planFromQuery(t, `adults=2&cut=${i}:2`).cut).toEqual({ [i]: 2 });
    expect(planFromQuery(t, `adults=2&ayx=1&cut=${i}:2`).cut).toBeUndefined();
    const off = derive(t, planFromQuery(t, `adults=2&cut=${i}:2`)), on = derive(t, planFromQuery(t, `adults=2&ayx=1&cut=${i}:2`));
    expect(off.nights).toBe(t.nights - 2);
    expect(on.nights).toBe(t.nights); // the week keeps its 7 nights again: the trip is longer
    expect(dayLength(on.rows.find((r) => r.i === i)!.dayLabel)).toBe(n);
    expect(dayLength(off.rows.find((r) => r.i === i)!.dayLabel)).toBe(n - 2);
    // Kotiya: without the Ayurveda tile the week counts as a normal stay.
    const P = await getPlannerData();
    expect(tripsFor(P.trips, 0)[SLUG].stays!.some((x) => x.treatment)).toBe(false);
    expect(tripsFor(P.trips, 0, true)[SLUG].stays!.some((x) => x.treatment)).toBe(true);
  }, 60_000);

  it("trip page: not ticked by default, the tick adds the treatment price per adult, and the link keeps it", async () => {
    const t = await trip(), pp = t.treatment!.perPersonUsd;
    const off = derive(t, planFromQuery(t, "adults=2")), on = derive(t, planFromQuery(t, "adults=2&ayx=1"));
    expect(off.price.lines.some((l) => l.key === "treatment")).toBe(false);
    expect(on.price.lines.find((l) => l.key === "treatment")?.amount).toBe(pp * 2);
    expect(on.price.total - off.price.total).toBe(pp * 2);
    expect(on.price.lines.some((l) => l.key === "ayurveda")).toBe(false); // never the generic 3-day add-on as well
    expect(planToQuery(planFromQuery(t, "adults=2&ayx=1")).get("ayx")).toBe("1");
    const solo = derive(t, planFromQuery(t, "adults=1&ayx=1")), soloOff = derive(t, planFromQuery(t, "adults=1"));
    expect(solo.price.total - soloOff.price.total).toBe(pp);
  }, 60_000);

  it("other treatment trips keep their treatment, and ayx can't add a second one", async () => {
    const t = (await getTripDetail("ayurveda-retreat")) as TripDetail;
    const plain = derive(t, planFromQuery(t, "adults=2")), x = derive(t, planFromQuery(t, "adults=2&ayx=1"));
    expect(plain.price.lines.some((l) => l.key === "treatment")).toBe(true);
    expect(x.price.total).toBe(plain.price.total);
  }, 60_000);

  it("the treatment week reads as a slow week by the sea unless ticked, on the trip page and in Your trip", async () => {
    const t = await trip(), say = sayEn("InTrip");
    const off = derive(t, planFromQuery(t, "adults=2")), on = derive(t, planFromQuery(t, "adults=2&ayx=1"));
    expect(off.rows.filter((r) => r.treatOff).map((r) => r.to)).toEqual(["tangalle"]);
    expect(on.rows.some((r) => r.treatOff)).toBe(false);
    expect(bookedDays(t, planFromQuery(t, "adults=2"), say).some((d) => d.title === "A slow week by the sea")).toBe(true);
    expect(bookedDays(t, planFromQuery(t, "adults=2&ayx=1"), say).some((d) => /Ayurveda/.test(d.title))).toBe(true);
  }, 60_000);

  it("cards: the from price has no treatment; the home card adds it per adult with the Ayurveda tile", async () => {
    const c = await getCatalog(), x = c.trips.find((y) => y.slug === SLUG)!, t = await trip();
    expect(x.totalFor2.Simple).toBe(derive(t, planFromQuery(t, "adults=2&level=Simple")).price.total);
    expect(x.optionalTreatPerAdult).toBe(t.treatment!.perPersonUsd);
    expect(c.trips.filter((y) => y.optionalTreatPerAdult > 0).map((y) => y.slug)).toEqual([SLUG]);
    expect((await getMatchData()).info[SLUG].treat).toBe(t.treatment!.perPersonUsd);
  }, 60_000);

  it("Kotiya: the price and link have the treatment only with the Ayurveda tile, and match the trip page", async () => {
    const D = await getPlannerData(), t = D.trips[SLUG], td = await trip();
    for (const feel of [["beach"], ["ayur", "beach"]] as Answers["feel"][]) {
      const a = ask(feel), q = planQuery(a, t, D.things), page = derive(td, planFromQuery(td, q.toString()));
      expect(q.get("ayx"), feel!.join()).toBe(feel!.includes("ayur") ? "1" : null);
      expect(page.price.lines.some((l) => l.key === "treatment"), feel!.join()).toBe(feel!.includes("ayur"));
      expect(planPrice(a, t, D.settings, D.prices, D.vehicles).total, feel!.join()).toBe(page.price.total);
    }
  }, 60_000);

  it("migration 0045 gives the live trip row the seed's words, and is safe to run twice", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const row = async () => JSON.stringify((await pg.query(`SELECT plain_line, lead, start_stops FROM trips WHERE slug = '${SLUG}'`)).rows);
    const want = await row();
    expect(want).not.toMatch(/a week of Ayurveda/i);
    await pg.exec(`UPDATE trips SET plain_line = 'easy days, Ayurveda, two beach weeks',
      lead = 'Four weeks away from the cold: easy days in the hills, a week of Ayurveda in Tangalle, then two slow beach weeks.',
      start_stops = ARRAY['Kandy','Tea hills','A week of Ayurveda','Two beach weeks'] WHERE slug = '${SLUG}'`);
    const file = readFileSync("src/db/migrations/0045_month_in_sun_ayur_option.sql", "utf8");
    for (let i = 0; i < 2; i++) await pg.exec(file);
    // 0048 adds the two-route sentence to the lead (Dulan, 2026-12-13).
    for (const s of (readFileSync("src/db/migrations/0048_month_summer_route.sql", "utf8") + "\n--> statement-breakpoint\n" + readFileSync("src/db/migrations/0050_month_summer_hills_first.sql", "utf8")) /* 0050: the summer route becomes "hills first" (Dulan, 2026-12-13) */.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    expect(await row()).toBe(want);
  }, 120_000);

  it("migration 0045 leaves plans and bookings saved before as they were: not marked with Ayurveda (Dulan, 2026-12-13: no guest uses the system yet)", async () => {
    const pg = new PGlite(), db = drizzle(pg, { schema });
    await migrate(db, { migrationsFolder: "src/db/migrations" });
    await seed(db);
    const t = await trip();
    const links = ["adults=2", "adults=2&ages=8&nd=2&mob=1&fly=1", "adults=1&level=Luxury&needs=pool&own=1", "adults=2&adds=whales&hs=kandy:Luxury&xn=galle:1"];
    const saved = (q: string, pk = "") => `trip=${SLUG}&${planToQuery(planFromQuery(t, q))}${pk}`;
    const cases = links.flatMap((q) => [[saved(q), saved(q + "&ayx=1")], [saved(q, "&pk=3"), saved(q + "&ayx=1", "&pk=3")]]);
    const other = `trip=ayurveda-retreat&${planToQuery(planFromQuery(t, "adults=2"))}`;
    const [{ id: guest }] = (await pg.query<{ id: number }>(`INSERT INTO guests (name) VALUES ('Sample guest') RETURNING id`)).rows;
    for (const [i, [old]] of cases.entries()) {
      await pg.query(`INSERT INTO quotes (code, source, kind, trip_slug, query, lines, total_usd, due_now_usd, expires_at) VALUES ($1, 'plan_email', 'trip', $2, $3, '[]', 1, 1, now())`, [`Q${i}`, SLUG, old]);
      await pg.query(`INSERT INTO bookings (ref, kind, guest_id, trip_slug, plan, price_lines, total_usd, due_now_usd) VALUES ($1, 'trip', $2, $3, $4, '[]', 1, 1)`, [`B${i}`, guest, SLUG, JSON.stringify({ query: old, title: "x" })]);
    }
    await pg.query(`INSERT INTO quotes (code, source, kind, trip_slug, query, lines, total_usd, due_now_usd, expires_at) VALUES ('QX', 'plan_email', 'trip', 'ayurveda-retreat', $1, '[]', 1, 1, now())`, [other]);
    const file = readFileSync("src/db/migrations/0045_month_in_sun_ayur_option.sql", "utf8");
    for (let i = 0; i < 2; i++) for (const s of file.split("--> statement-breakpoint")) if (s.trim()) await pg.exec(s);
    for (const [i, [old]] of cases.entries()) {
      expect((await pg.query<{ query: string }>(`SELECT query FROM quotes WHERE code = $1`, [`Q${i}`])).rows[0].query).toBe(old);
      expect((await pg.query<{ q: string }>(`SELECT plan->>'query' AS q FROM bookings WHERE ref = $1`, [`B${i}`])).rows[0].q).toBe(old);
    }
    expect((await pg.query<{ query: string }>(`SELECT query FROM quotes WHERE code = 'QX'`)).rows[0].query).toBe(other); // other trips untouched
  }, 120_000);
});
