import { describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { getThings } from "@/lib/data/things";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getPlannerData } from "@/lib/data/planner";
import { getHireData } from "@/lib/data/fleet";
import { bookQuote, lkDate, quote, saveQuote } from "@/lib/booking/quote";
import { saveBooking } from "@/lib/booking/guest";
import { priceBasket } from "@/lib/basket/price";
import { parseBasket } from "@/lib/basket/types";
import { pinsOf } from "@/lib/things-pins";
import { bookedDays } from "@/lib/trips/in-trip";
import { planFromQuery } from "@/lib/trips/plan";
import { sayEn } from "@/i18n/say";
import { hideThing, isThingUsed, removeThing, renameThing, showThing, thingIdsInQuery, thingUsedBy } from "./admin";

/** The full safety set for things to do (Dulan, 2026-12-05): packages must never break. Sample data only. */
const guest = { name: "Sample Guest", wa: "+44 7000 000000", email: "sample@example.com", method: "bank_transfer" as const, country: "", wish: null };
const newThing = async (id: string) => (await getDb()).insert(t.experiences).values({ id, name: "Sample " + id, placeLabel: "Sample place", lat: 7.29, lng: 80.64 }); // a sample point near Kandy: a thing at a place needs one (migration 0069)
/** Runs a raw SQL statement and returns the database's error message ("" when it worked). */
const fails = async (q: ReturnType<typeof sql>) => { try { await (await getDb()).execute(q); return ""; } catch (e) { const x = e as Error & { cause?: Error }; return `${x.message} ${x.cause?.message ?? ""}`; } };
/** Hide a thing for one test, then show it again. */
const whileHidden = async (id: string, f: () => Promise<void>) => { const db = await getDb(); await hideThing(db, id); try { await f(); } finally { await showThing(db, id); } };

describe("things to do: the live / hidden switch", () => {
  it("every thing is live after seeding except the 4 Elpitiya things, the elephant ride and the 3 removed products, and only live or hidden is allowed", async () => {
    const db = await getDb(), all = await db.select().from(t.experiences);
    expect(all.length).toBe(106); // + Phase 2 day trip polhena-snorkel, hidden (Dulan approved drafts 2026-12-17); + Seetha Amman (2026-12-12), + Mulkirigala and the Ella jeep day (no Elpitiya, 2026-12-12)
    expect(all.filter((x) => x.status !== "live").map((x) => x.id).sort()).toEqual(["cook", "elephant-ride", "falls", "homestay", "kandy-dance-show", "lotus-tower", "polhena-snorkel", "spice-garden-matale", "tube"]); // the spice garden, Lotus Tower and Kandy dance show hidden (Dulan, 2026-12-18); no Elpitiya (Dulan, 2026-12-12); no elephant rides (Dulan, 2026-12-13)
    expect(await fails(sql`UPDATE experiences SET status = 'gone' WHERE id = 'tooth'`)).toMatch(/experiences_status_check/);
  }, 60_000);
});

describe("things to do: delete = hide when used", () => {
  it("removeThing hides a thing a trip uses", async () => {
    const db = await getDb(), r = await removeThing(db, "tooth");
    try {
      expect(r.done).toBe("hidden");
      expect(r.done === "hidden" && r.usedBy).toContain("trip:the-classic");
      const [x] = await db.select().from(t.experiences).where(eq(t.experiences.id, "tooth"));
      expect(x.status).toBe("hidden");
    } finally { await showThing(db, "tooth"); }
  });

  it("removeThing deletes a thing nothing uses, with its price options", async () => {
    const db = await getDb();
    await newThing("sample-unused");
    await db.insert(t.experienceOptions).values({ experienceId: "sample-unused", position: 0, name: "Sample", priceFor2Usd: 10, extraPersonUsd: 5 });
    expect(await removeThing(db, "sample-unused")).toEqual({ done: "deleted" });
    expect(await db.select().from(t.experiences).where(eq(t.experiences.id, "sample-unused"))).toEqual([]);
    expect(await db.select().from(t.experienceOptions).where(eq(t.experienceOptions.experienceId, "sample-unused"))).toEqual([]);
    expect(await removeThing(db, "sample-unused")).toEqual({ done: "missing" });
  });

  it("a booking or a held quote keeps a thing; a longer id that starts the same does not count", async () => {
    const db = await getDb();
    await newThing("sample-boat");
    await newThing("sample-boat-ride");
    expect(thingIdsInQuery("trip=x&adds=a,sample-boat-ride&drop=b")).toEqual(["a", "sample-boat-ride", "b"]);
    await db.insert(t.quotes).values({ code: "sample-hold-1", source: "plan_email", kind: "trip", query: "trip=the-classic&adults=2&adds=sample-boat-ride", lines: [], total: 1, dueNow: 1, expiresAt: new Date(Date.now() + 86_400_000) });
    expect(await thingUsedBy(db, "sample-boat-ride")).toEqual(["quote:sample-hold-1"]);
    expect(await isThingUsed(db, "sample-boat")).toBe(false); // "sample-boat" is only the start of "sample-boat-ride"
    const { ref } = await saveBooking(guest, { kind: "day_trip", tripSlug: null, arrivalDate: lkDate(30), lines: [], total: 1, dueNow: 1, own: false, ownStays: [], cost: null, costLines: null,
      plan: { query: null, basket: { hotel: "Sample", days: [{ id: "sample-boat", query: "do=sample-boat&option=0&people=2", date: lkDate(30), price: 1 }] } } });
    expect(await thingUsedBy(db, "sample-boat")).toEqual(["booking:" + ref]);
    expect(await removeThing(db, "sample-boat")).toEqual({ done: "hidden", usedBy: ["booking:" + ref] });
  });

  it("renameThing changes the name only", async () => {
    const db = await getDb(), [before] = await db.select().from(t.experiences).where(eq(t.experiences.id, "tea"));
    try {
      expect(await renameThing(db, "tea", "  Sample tea name ")).toBe(true);
      const [after] = await db.select().from(t.experiences).where(eq(t.experiences.id, "tea"));
      expect(after).toEqual({ ...before, name: "Sample tea name" });
      expect(await renameThing(db, "tea", " ")).toBe(false);
      expect(await renameThing(db, "no-such-thing", "X")).toBe(false);
    } finally { await renameThing(db, "tea", before.name); }
  });
});

describe("things to do: the id never changes", () => {
  it("id cannot change", async () => {
    expect(await fails(sql`UPDATE experiences SET id = 'tooth-relic' WHERE id = 'tooth'`)).toMatch(/keeps its id/);
    expect((await (await getDb()).select().from(t.experiences).where(eq(t.experiences.id, "tooth"))).length).toBe(1);
  });

  it("an id is lowercase words joined by '-'", async () => {
    for (const bad of ["Sample", "sample thing", "sample--x", "-sample", "sample_x"])
      expect(await fails(sql`INSERT INTO experiences (id, name, place_label) VALUES (${bad}, 'Sample', 'Sample')`), bad).toMatch(/experiences_id_check/);
  });
});

describe("things to do: no dangling links", () => {
  it("deleting a used thing in SQL fails", async () => {
    expect(await fails(sql`DELETE FROM experiences WHERE id = 'tooth'`)).toMatch(/used by a trip or a place/);
    expect(await fails(sql`DELETE FROM experiences WHERE id = 'polonnaruwa'`)).toMatch(/used by a trip or a place/); // a place lists it
  });

  it("trip day cannot point to a missing thing", async () => {
    expect(await fails(sql`UPDATE trip_days SET add_ons = add_ons || '{no-such-thing}' WHERE trip_slug = 'the-classic' AND position = 1`)).toMatch(/does not exist: "no-such-thing"/);
    expect(await fails(sql`INSERT INTO trip_days (trip_slug, position, day_label, place_text, title, included) VALUES ('the-classic', 90, 'Day 90', 'Sample', 'Sample', '{no-such-thing}')`)).toMatch(/does not exist/);
  });

  it("place cannot point to a missing thing", async () => {
    expect(await fails(sql`UPDATE places SET things_to_do = '{no-such-thing}' WHERE id = 'kandy'`)).toMatch(/does not exist: "no-such-thing"/);
  });
});

describe("things to do: a hidden thing keeps working where it is already used", () => {
  it("hidden thing is not listed but still shows on its trip", async () => {
    const before = (await quote("trip=the-classic&adults=2"))!;
    await whileHidden("tooth", async () => {
      const d = await getThings();
      expect(d.things.some((x) => x.id === "tooth")).toBe(false); // lists, its own page (404), the sitemap
      expect(pinsOf(d.things).some((p) => p.id === "tooth")).toBe(false);
      expect(d.areas.flatMap((a) => d.inArea(a)).some((x) => x.id === "tooth")).toBe(false);
      expect(d.names.tooth).toBeTruthy();
      const tr = (await getTripDetail("the-classic")) as TripDetail;
      expect(tr.experiences.tooth).toMatchObject({ hidden: true });
      expect(tr.tickets.tooth).toBeDefined(); // its ticket still counts, and it can still be removed
      expect((await quote("trip=the-classic&adults=2"))!.total).toBe(before.total);
      const days = bookedDays(tr, planFromQuery(tr, "adults=2"), sayEn("InTrip"));
      expect(days.some((x) => x.things.includes(tr.experiences.tooth.name))).toBe(true); // Your trip
    });
  });

  it("a hidden add-on already in a saved plan link still prices, but is not offered new", async () => {
    const link = "trip=the-classic&adults=2&adds=tea", before = (await quote(link))!;
    await whileHidden("tea", async () => {
      expect((await quote(link))!.total).toBe(before.total);
      expect((await getPlannerData()).trips["the-classic"].adds).not.toContain("tea"); // Kotiya
      expect((await getHireData()).stops.flatMap((s) => s.near)).not.toContain("tea"); // car hire
      const tr = (await getTripDetail("the-classic")) as TripDetail;
      expect(tr.prices.tea).toBeDefined();
      expect(tr.experiences.tea.hidden).toBe(true); // the trip page shows no new "Add" for it
    });
  });

  it("hidden thing stays in the held quote price", async () => {
    const Q = (await quote("do=ella-jeep&option=0&people=2"))!, { code } = await saveQuote(Q, "plan_email", 7);
    await whileHidden("ella-jeep", async () => {
      const B = (await bookQuote(`${Q.query}&quote=${code}`))!;
      expect(B.total).toBe(Q.total);
      expect(B.hold?.kind).toBe("held");
      expect(await bookQuote(Q.query)).toBeNull(); // without the held price it is not sold
    });
  });

  it("hidden day trip cannot be newly booked", async () => {
    await whileHidden("ella-jeep", async () => {
      expect(await quote("do=ella-jeep&option=0&people=2")).toBeNull();
      const p = await priceBasket(parseBasket({ trip: null, items: [{ id: "ella-jeep", kind: "day", opt: 0, ppl: 2 }, { id: "sample-none", kind: "day", opt: 0 }] }));
      expect(p.days).toEqual([]);
      expect(p.dropped).toEqual([{ id: "ella-jeep", name: (await getThings()).names["ella-jeep"], reason: "not_sold" }, { id: "sample-none", name: null, reason: "unknown" }]);
    });
  });

  it("Your trip never shows a raw id, even for a thing that is gone", async () => {
    const tr = (await getTripDetail("the-classic")) as TripDetail, { tooth: _gone, ...rest } = tr.experiences; // eslint-disable-line @typescript-eslint/no-unused-vars
    const days = bookedDays({ ...tr, experiences: rest }, planFromQuery(tr, "adults=2"), sayEn("InTrip"));
    expect(days.flatMap((x) => x.things)).toContain("An activity");
    expect(days.flatMap((x) => x.things)).not.toContain("tooth");
  });
});
