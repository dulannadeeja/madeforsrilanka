import { describe, expect, it } from "vitest";
import golden from "./golden.test-data.json";
import { checkOwnHotel, depositUsd, experiencePrice, formatMoney, get, hotelAdjustment, leg, peakNights, priceHire, priceTrip, roadKm, ticketCost, ticketsUsd, type TicketPrice, type TripPlan } from "./index";
import { coords, experiences, legs, settings, vehicles } from "./test-context";

// The mockup priced tickets flat per trip (USD 110 an adult, 55 a child aged 2–11). Tickets are now added up per activity (decisions.md 2026-12-11);
// one activity at those prices gives the same line, except that children aged 2–5 now go free (ticketCost: under 6 free).
const FLAT: TicketPrice = { id: "flat", name: "Flat", adultUsd: 110, childUsd: 55, groupUsd: 0 };
const freeNow = (kids: number[] = []) => kids.filter((a) => a >= 2 && a < 6).length * 55;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toPlan = (i: any): TripPlan => ({ tickets: [FLAT],
  adults: i.people, childAges: i.kids ?? [], rooms: i.rooms, level: i.level, beachNights: i.beach ? i.bn || 2 : 0, shorterBy: i.sh ?? 0,
  upgrade4x4: i.up && i.up !== "none", honeymoon: i.style === "Honeymoon", ayurvedaAddon: !!i.ayx,
  treatment: i.tx ? { label: i.tx[0], perPersonUsd: i.tx[1] } : null, ownHotels: !!i.own, addOnIds: i.adds ?? [], hotelAdjustmentUsd: i.hadj ?? 0,
});

describe("trip prices match the mockup (golden cases)", () => {
  it.each(golden.cases.map((c) => [c.name, c] as const))("%s", (_n, c) => {
    const r = priceTrip(toPlan(c.input), c.base, settings, experiences), off = freeNow(c.input.kids);
    expect(r.lines.map((l) => l.amount)).toEqual(c.out.L.map((l) => (String(l[0]).startsWith("Tickets") ? (l[1] as number) - off : l[1])));
    expect(r.total).toBe(c.out.total - off);
    if (!off) expect(r.perPerson).toBe(c.out.per);
  });
});

describe("car hire prices match the mockup (golden cases)", () => {
  it.each(golden.hire.map((c) => [c.name, c] as const))("%s", (_n, c) => {
    const i = c.input;
    const r = priceHire({ adults: i.people, children: i.kids, start: i.start, end: i.end,
      days: i.d.map((d: { p: string; out?: boolean }) => ({ sleepAt: d.p, dayOut: !!d.out })), addOns: i.adds as Record<number, string[]> }, settings, vehicles, legs, coords, experiences);
    expect(r.lines.map((l) => l.amount)).toEqual(c.out.L.map((l) => l[1]));
    expect(r.total).toBe(c.out.total);
    expect(r.perPerson).toBe(c.out.per);
    expect(r.dayCount).toBe(c.out.D);
    expect(r.km).toBe(c.out.km);
  });
});

describe("distances, own hotels and things to do match the mockup", () => {
  it.each(golden.own.map((c) => [`${c.a} → ${c.b}`, c] as const))("own hotel km %s", (_n, c) => expect(roadKm(c.a, c.b, coords)).toBe(c.km));
  it.each(golden.xp.map((c) => [`${c.id} × ${c.n}`, c] as const))("thing to do %s", (_n, c) => expect(experiencePrice(experiences[c.id], c.n)).toBe(c.usd));
  it.each(golden.legs.map((c) => [`${c.a} → ${c.b}`, c] as const))("road leg %s", (_n, c) => expect(leg(c.a, c.b, legs, coords)).toEqual(c.leg));
});

describe("money rules (decisions.md)", () => {
  const base: TripPlan = { adults: 2, level: "Simple" };
  it("every trip total is a multiple of USD 5, and the lines add up to it exactly", () => {
    for (const n of [3, 7, 11, 14]) for (const a of [1, 2, 3, 5]) {
      const r = priceTrip({ ...base, adults: a, childAges: [4] }, n, settings, experiences);
      expect(r.total % 5).toBe(0);
      expect(r.lines.reduce((x, l) => x + l.amount, 0)).toBe(r.total);
    }
  });
  it("children: under 6 free, 6–11 child tickets, 12+ adult tickets (decisions.md 2026-12-11)", () => {
    expect(ticketsUsd({ ...base, tickets: [FLAT], childAges: [0, 5] })).toBe(220);
    expect(ticketsUsd({ ...base, tickets: [FLAT], childAges: [6, 11] })).toBe(220 + 55 + 55);
    expect(ticketsUsd({ ...base, tickets: [FLAT], childAges: [12] })).toBe(330);
  });
  it("own hotels: no hotel line, the driver-guide's stay per night instead", () => {
    const r = priceTrip({ ...base, ownHotels: true }, 14, settings);
    expect(r.lines.find((l) => l.key === "hotels")).toBeUndefined();
    expect(r.lines.find((l) => l.key === "driverStay")!.amount).toBe(25 * 14);
  });
  it("4×4 upgrade only for 1–2 guests", () => {
    expect(priceTrip({ ...base, upgrade4x4: true }, 7, settings).total).toBeGreaterThan(priceTrip(base, 7, settings).total);
    expect(priceTrip({ ...base, adults: 3, upgrade4x4: true }, 7, settings).total).toBe(priceTrip({ ...base, adults: 3 }, 7, settings).total);
  });
  it("a hotel changed at one stop costs the level difference × nights × rooms", () => {
    expect(hotelAdjustment({ mirissa: 5, galle: 1 }, { mirissa: "Luxury" }, "Simple", 1, settings)).toBe((260 - 70) * 5);
    expect(hotelAdjustment({ mirissa: 5 }, { kandy: "Luxury" }, "Simple", 1, settings)).toBe(0);
  });
  it("deposit is 30%, rounded up to USD 5", () => {
    expect(depositUsd(2760, settings)).toBe(830);
    expect(depositUsd(706, settings)).toBe(215);
  });
  it("own hotel: within 15 km free; further = there and back at the km rate", () => {
    expect(checkOwnHotel("galle", "unawatuna", coords, settings).withinFree).toBe(true);
    const far = checkOwnHotel("sigiriya", "dambulla", coords, settings);
    expect(far.withinFree).toBe(false);
    expect(far.extraUsd).toBe(Math.round(far.km! * 2 * 0.5));
    expect(checkOwnHotel("sigiriya", "nowhere", coords, settings).km).toBeNull();
  });
  it("car hire flags a day over about 6 hours of driving", () => {
    const r = priceHire({ adults: 2, children: 0, start: "airport", end: "airport", days: [{ sleepAt: "arugam" }] }, settings, vehicles, legs, coords);
    expect(r.rows[0].tooLong).toBe(true);
  });
  it("shows prices in the chosen currency, charged in USD", () => {
    expect(formatMoney(2760)).toBe("USD 2,760");
    expect(formatMoney(2760, "GBP")).toBe("£2,180");
  });
});

describe("removing an included activity (decisions.md 2026-12-04)", () => {
  // Sample ticket prices (seed/ticket-prices.json).
  const sigiriya: TicketPrice = { id: "sigiriya", name: "Sigiriya", adultUsd: 35, childUsd: 20, groupUsd: 15 };
  const yala: TicketPrice = { id: "yala", name: "Yala", adultUsd: 42, childUsd: 20, groupUsd: 55 };
  it("one activity's cost: adults and 12+ pay the adult price, 6–11 the child price, under 6 free, plus the group cost once", () => {
    expect(ticketCost(sigiriya, 2)).toBe(85);
    expect(ticketCost(sigiriya, 2, [4, 8, 12])).toBe(35 * 2 + 0 + 20 + 35 + 15);
  });
  it("the tickets line adds up each kept activity, and drops by a removed one's cost (decisions.md 2026-12-11)", () => {
    const p: TripPlan = { adults: 2, level: "Simple" };
    expect(ticketsUsd({ ...p, tickets: [sigiriya, yala] })).toBe(85 + 139);
    expect(ticketsUsd({ ...p, tickets: [yala], removed: [sigiriya] })).toBe(ticketsUsd({ ...p, tickets: [sigiriya, yala] }) - 85);
    const p3: TripPlan = { adults: 3, level: "Simple" };
    expect(ticketsUsd({ ...p3, tickets: [] })).toBe(ticketsUsd({ ...p3, tickets: [sigiriya, yala] }) - 120 - 181);
  });
  it("no included activity: no tickets", () => expect(ticketsUsd({ adults: 1, level: "Simple" })).toBe(0));
  it("the trip total drops too, and the tickets line names what was removed", () => {
    const p: TripPlan = { adults: 2, level: "Simple" }, a = priceTrip({ ...p, tickets: [sigiriya, yala] }, 7, settings), b = priceTrip({ ...p, tickets: [yala], removed: [sigiriya] }, 7, settings);
    expect(a.total - b.total).toBeGreaterThanOrEqual(80);
    expect(a.total - b.total).toBeLessThanOrEqual(90); // 85, then rounded up to USD 5 inside the car line
    expect(b.lines.find((l) => l.key === "tickets")?.names).toEqual(["Sigiriya"]);
    expect(a.lines.find((l) => l.key === "tickets")?.names).toBeUndefined();
  });
});

describe("Christmas–New Year hotel nights (decisions.md 2026-12-11)", () => {
  it("counts the nights from 20 Dec to 5 Jan, across the new year", () => {
    expect(peakNights("2026-12-18", 4)).toBe(2); // 18, 19 | 20, 21
    expect(peakNights("2026-12-30", 10)).toBe(7); // 30, 31, 1–5 | 6, 7, 8
    expect(peakNights("2027-01-05", 3)).toBe(1);
    expect(peakNights("2027-03-01", 14)).toBe(0);
    expect(peakNights(null, 7)).toBe(0);
    expect(peakNights("not-a-date", 7)).toBe(0);
  });
  it("adds hotel.peak_percent of the room rate for each peak night, and marks the hotel line", () => {
    const p: TripPlan = { adults: 2, level: "Boutique" }, a = priceTrip(p, 7, settings), b = priceTrip({ ...p, peakNights: 3 }, 7, settings);
    const pct = get(settings, "hotel.peak_percent"), extra = Math.round((get(settings, "hotel.Boutique.per_room_night") * 3 * pct) / 100);
    const h = (r: ReturnType<typeof priceTrip>) => r.lines.find((l) => l.key === "hotels")!;
    expect(h(b).amount - h(a).amount).toBe(extra);
    expect(h(b).peakNights).toBe(3);
    expect(h(a).peakNights).toBeUndefined();
    expect(b.total % 5).toBe(0);
  });
  it("own hotels: no Christmas extra (we don't book the rooms)", () => {
    const p: TripPlan = { adults: 2, level: "Simple", ownHotels: true };
    expect(priceTrip({ ...p, peakNights: 5 }, 7, settings).total).toBe(priceTrip(p, 7, settings).total);
  });
});
