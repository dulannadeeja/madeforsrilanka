// Switchover S4b: the "Your trip" page's data, from a saved Kotiya 2.0 plan (sample data).
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "./db";
import { getItineraryRates } from "./catalog";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { planAndSave } from "@/lib/kotiya/serve/serve";
import { priceItinerary } from "@/lib/pricing/itinerary";
import { experiencePrice, ticketCost } from "@/lib/pricing/experiences";
import { getYourTrip } from "./your-trip";
import { quote } from "@/lib/booking/quote";

let id: string;
const family = { who: "family", ages: [41, 39, 15, 6], tiles: ["wild", "beach"], nights: 9, month: 1, start: null };
beforeAll(async () => {
  const r = await planAndSave((await getDb()) as unknown as Db, family, null);
  if ("error" in r) throw new Error(r.error);
  id = r.id;
}, 120_000);

describe("S4b the Your trip page", () => {
  it("S4b: names every stop and planned thing (never a raw id), photos at most 5, one tab per option", async () => {
    const Y = (await getYourTrip(id, 0))!;
    for (const s of Y.it.stays) expect(Y.placeName(s.stop), s.stop).not.toBe("");
    for (const d of Y.it.days) for (const x of d.items) if (x.kind !== "free") expect(Y.thingName(x.thing), x.thing).not.toBe("");
    expect(Y.photos.length).toBeGreaterThan(0);
    expect(Y.photos.length).toBeLessThanOrEqual(5);
    expect(Y.options.length).toBe(Y.saved.result.options.length);
  }, 60_000);

  it("S4b: 'Ticket included' and 'Included in the price' things are charged; 'Free with your guide' adds nothing", async () => {
    const Y = (await getYourTrip(id, 0))!, rates = await getItineraryRates(), g = { ages: family.ages, level: "Simple" as const };
    const lines = priceItinerary(Y.it, g, rates).lines, amount = (k: string) => lines.find((l) => l.key === k)?.amount ?? 0;
    const adults = family.ages.filter((a) => a >= 18).length, kids = family.ages.filter((a) => a < 18);
    const w = [...Y.words];
    expect(amount("tickets") > 0).toBe(w.some(([, x]) => x === "ticket"));
    expect(amount("addOns") > 0).toBe(w.some(([, x]) => x === "price"));
    for (const [thing, x] of w) {
      const k = rates.tickets[thing], e = rates.experiences[thing];
      if (x === "ticket") expect(ticketCost(k, adults, kids), thing).toBeGreaterThan(0);
      if (x === "free" && k) expect(ticketCost(k, adults, kids), thing).toBe(0);
      if (x === "price") expect(experiencePrice(e, family.ages.length), thing).toBeGreaterThan(0);
    }
  }, 60_000);

  it("S4b: Kotiya's notes show what the guest asked for and did not get, on the best fit only", async () => {
    const r = await planAndSave((await getDb()) as unknown as Db, { ...family, mustDo: ["no-such-thing"] }, null);
    if ("error" in r) throw new Error(r.error);
    const Y = (await getYourTrip(r.id, 0))!;
    expect(Y.notes.map((n) => n.key).some((k) => k.startsWith("mustDo")), JSON.stringify(Y.notes)).toBe(true);
    expect(JSON.stringify(Y.notes)).not.toContain("no-such-thing"); // never a raw id: the page says "one thing you picked"
    if (Y.options.length > 1) expect((await getYourTrip(r.id, 1))!.notes.some((n) => n.key.startsWith("mustDo"))).toBe(false);
    expect((await getYourTrip(id, 0))!.notes.filter((n) => n.key === "tiles" || n.key === "season")).toEqual([]);
  }, 120_000);

  it("S4b: the page's Back link from Book opens the same choices; unknown plans and options give nothing", async () => {
    const Q = (await quote(`plan=${id}&o=0&level=Luxury&rooms=3`))!;
    expect(Q.backHref).toBe(`/your-trip/${id}?o=0&level=Luxury&rooms=3`);
    expect(await getYourTrip("nosuchplan00", 0)).toBeNull();
    expect(await getYourTrip(id, 9)).toBeNull();
    expect(await getYourTrip("../etc", 0)).toBeNull();
  }, 60_000);
});
