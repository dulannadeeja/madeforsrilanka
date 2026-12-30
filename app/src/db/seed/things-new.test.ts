import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import data from "./mockup-data.json";
import NEW from "./things-new.json";
import OLDPH from "./old-thing-photos.json";
import POP from "./popularity.json";
import TICKETS from "./ticket-prices.json";

/** The 84 things to do from research/things-to-do (decisions.md 2026-12-05): one list for the seed and the live-database migration. */
type Photo = { src: string; by: string; lic: string; url: string };
const X = NEW.experiences as unknown as { id: string; isSample: boolean; isDayTrip: boolean; fromPriceUsd: number; image: string | null; details: { sample: boolean; ph?: Photo[] } }[], O = NEW.options;
const sql = readFileSync(new URL("../migrations/0015_things_new.sql", import.meta.url), "utf8");
const photoSql = readFileSync(new URL("../migrations/0016_thing_photos.sql", import.meta.url), "utf8");

describe("84 new things to do", () => {
  it("are 84 new ids, none clashing with the first 18", () => {
    const old = new Set((data.EXP as { id: string }[]).map((x) => x.id));
    expect(X.length).toBe(84);
    expect(new Set(X.map((x) => x.id)).size).toBe(84);
    for (const x of X) expect(old.has(x.id), x.id).toBe(false);
  });
  it("each is a sample day trip with one sample price option, whole dollars rounded up to 5", () => {
    for (const x of X) {
      expect([x.isSample, x.isDayTrip, x.details.sample], x.id).toEqual([true, true, true]);
      const o = O.filter((y) => y.experienceId === x.id && !(y as { onTrip?: boolean }).onTrip); // one day-trip option; "On your trip" apart
      expect(o.length, x.id).toBe(1);
      expect(o[0].isSample).toBe(true);
      expect(o[0].priceFor2Usd % 5, x.id).toBe(0);
      expect(o[0].extraPersonUsd % 5, x.id).toBe(0);
      expect(o[0].priceFor2Usd, x.id).toBe(x.fromPriceUsd);
    }
  });
  it("photos, when added, are downloaded, with an author, a free licence and a Commons link; photo 1 is the main photo with an author, a free licence and a Commons link; photo 1 is the main photo", () => {
    for (const x of X) {
      const ph = x.details.ph ?? [];
      expect(x.image).toBe(ph[0]?.src ?? null);
      for (const p of ph) {
        expect(existsSync(new URL(`../../../public/img/${p.src}.jpg`, import.meta.url)), p.src).toBe(true);
        expect(p.by.length, p.src).toBeGreaterThan(0);
        expect(p.url, p.src).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
        expect(p.lic, p.src).toMatch(/^(CC0|Public domain|CC BY(-SA)? [\d.]+)/i);
      }
    }
  });
  it("the migration adds the same things, options and areas to the live database", () => {
    for (const x of X) expect(sql, x.id).toContain(`VALUES ('${x.id}', `);
    for (const o of O) expect(sql, o.experienceId).toContain(`SELECT '${o.experienceId}', 0, 'Private day trip', `);
    for (const a of NEW.areas) expect(sql, a.slug).toContain(`VALUES ('${a.slug}', `);
  });
  it("the photo migration gives the live database the same example photos", () => {
    for (const x of X) if (x.image) expect(photoSql, x.id).toContain(`SET "image" = '${x.image}'`);
  });
  it("the first 18 get example photos the same way, in the seed and the live database", () => {
    const old = OLDPH.photos as Record<string, { image: string; ph: Photo[] }>, sql18 = readFileSync(new URL("../migrations/0017_old_thing_photos.sql", import.meta.url), "utf8");
    for (const [id, v] of Object.entries(old)) {
      expect(v.image).toBe(v.ph[0].src);
      for (const p of v.ph) expect(existsSync(new URL(`../../../public/img/${p.src}.jpg`, import.meta.url)), p.src).toBe(true);
      expect(sql18, id).toContain(`SET "image" = '${v.image}'`);
    }
  });
  it("the live database gets the same popularity as the seed (Kotiya's picks)", () => {
    const sql = readFileSync(new URL("../migrations/0021_thing_picks_fixes.sql", import.meta.url), "utf8"); // 0021 sets every score again (4 signals)
    const later = ["seetha-amman", "mulkirigala", "ella-jeep", "ayurveda-at-hotel"]; // added later with their scores (migrations 0037 and 0044, Dulan 2026-12-12; 0073, Dulan 2026-12-30)
    for (const [id, p] of Object.entries(POP.scores)) if (!later.includes(id)) expect(sql, id).toContain(`SET "popularity" = ${p} WHERE "id" = '${id}'`);
    for (const x of X) expect(POP.scores, x.id).toHaveProperty(x.id);
  });
  it("only a real closed season leaves a thing out; the live database gets the same months (decisions.md 2026-12-05)", () => {
    const sql = readFileSync(new URL("../migrations/0019_thing_months.sql", import.meta.url), "utf8");
    const M = NEW.experiences as unknown as { id: string; months: number[] | null; peakMonths: number[] | null }[];
    const arr = (l: number[] | null) => (l ? `ARRAY[${l.join(",")}]::smallint[]` : "NULL");
    const withMonths = M.filter((x) => x.months);
    expect(withMonths.length).toBe(20); // + Unawatuna palm beach and Hiriketiya Nov–Apr (expert audit, Dulan 2026-12-14, migration 0053); + Hikkaduwa snorkelling, south diving, Pasikudah water sports, Batticaloa lagoon (experts' fixes, Dulan 2026-12-13, migration 0049); + Trincomalee whales May–Sep (decisions.md 2026-12-06, migration 0028); + Kaudulla and Kalpitiya kitesurfing (2026-12-11, migration 0033)
    const sql33 = readFileSync(new URL("../migrations/0033_real_season_months.sql", import.meta.url), "utf8");
    const LATER = ["kaudulla", "kalpitiya-kitesurfing"];
    for (const x of M.filter((y) => LATER.includes(y.id))) expect(sql33, x.id).toContain(`SET "months" = ${arr(x.months)}, "off_note" = '${(x as unknown as { offNote: string }).offNote}' WHERE "id" = '${x.id}'`);
    expect(readFileSync(new URL("../migrations/0028_expert_fixes.sql", import.meta.url), "utf8")).toContain(`"months" = ARRAY[4,5,6,7,8]::smallint[]`);
    // Surf lessons widened to match Ride the Waves' routes (Dulan, 2026-12-12; SAMPLE, a guide checks): Weligama + April, Arugam Bay + October (migration 0040).
    const SURF = ["weligama-surf", "arugam-bay-surf"], sql40 = readFileSync(new URL("../migrations/0040_surf_lesson_months.sql", import.meta.url), "utf8");
    // Seasons from the local experts' review (Dulan, 2026-12-13): migration 0049 gives the live rows these months.
    const FIX49 = ["hikkaduwa-snorkel", "south-diving", "pasikudah-water-sports", "batticaloa-lagoon", "pigeon-island-snorkel", "arugam-bay-surf"], sql49 = readFileSync(new URL("../migrations/0049_expert_small_fixes.sql", import.meta.url), "utf8");
    for (const x of M.filter((y) => SURF.includes(y.id) && !FIX49.includes(y.id))) expect(sql40, x.id).toContain(`SET "months" = ${arr(x.months)} WHERE "id" = '${x.id}'`);
    for (const x of M.filter((y) => FIX49.includes(y.id))) expect(sql49, x.id).toContain(`"months" = ${arr(x.months)}, "off_note"`);
    expect(M.find((x) => x.id === "weligama-surf")!.months).toEqual([9, 10, 11, 0, 1, 2, 3]);
    expect(M.find((x) => x.id === "arugam-bay-surf")!.months).toEqual([3, 4, 5, 6, 7, 8, 9]); // + April (Dulan, 2026-12-13)
    const FIX53 = ["unawatuna-jungle-beach", "hiriketiya"], sql53 = readFileSync(new URL("../migrations/0053_audit_fixes.sql", import.meta.url), "utf8");
    for (const x of M.filter((y) => FIX53.includes(y.id))) expect(sql53, x.id).toContain(`SET "months" = ${arr(x.months)}`);
    for (const x of M) if (x.peakMonths && !LATER.includes(x.id) && !SURF.includes(x.id) && !FIX49.includes(x.id) && !FIX53.includes(x.id)) expect(sql, x.id).toContain(`SET "months" = ${arr(x.months)}, "peak_months" = ${arr(x.peakMonths)} WHERE "id" = '${x.id}'`);
  });
  it("park day trips include the jeep, the tickets and the service charge (Dulan, 2026-12-05; migration 0023)", () => {
    const sql = readFileSync(new URL("../migrations/0023_park_prices.sql", import.meta.url), "utf8");
    for (const id of ["kaudulla", "bundala", "wasgamuwa"]) {
      const x = X.find((y) => y.id === id)! as unknown as { fromPriceUsd: number; ticketAdultUsd: number; details: { inc: string[] } };
      const adult = (TICKETS as unknown as Record<string, number[]>)[id]?.[0] ?? x.ticketAdultUsd; // ticket-prices.json is the one source where it has the thing (2026-12-12)
      expect(adult, id).toBeGreaterThan(0);
      expect(x.fromPriceUsd, id).toBeGreaterThanOrEqual(Math.ceil(2 * adult * 1.18 + 10 * 1.18)); // never below the tickets alone
      expect(x.details.inc).toContain("Jeep and park service charge");
      for (const o of O.filter((y) => y.experienceId === id)) expect(o.priceFor2Usd, id).toBe(x.fromPriceUsd);
      expect(sql).toContain(`SET "price_for_2_usd" = ${x.fromPriceUsd}, "extra_person_usd" = ${O.find((y) => y.experienceId === id)!.extraPersonUsd} WHERE "experience_id" = '${id}'`);
    }
  });
  it("ticket-prices.json is the one source of a thing's trip ticket: no other ticket for it here (2026-12-12)", () => {
    const K = Object.keys(TICKETS).filter((k) => !k.startsWith("_")), T = NEW.experiences as unknown as { id: string; ticketAdultUsd: number | null; ticketChildUsd: number | null }[];
    for (const x of T.filter((y) => K.includes(y.id))) expect([x.ticketAdultUsd, x.ticketChildUsd], x.id).toEqual([null, null]);
  });
});
