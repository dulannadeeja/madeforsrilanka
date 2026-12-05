import { describe, expect, it } from "vitest";
import { P, renderEn } from "./phrase";
import { lineText, vehicleText } from "@/lib/trips/lines";

const r = renderEn();

describe("saved words are phrases, made into words when shown (decisions.md 2026-12-04)", () => {
  it("plain text from older bookings shows as it is", () => {
    expect(r("First Love, 7 nights")).toBe("First Love, 7 nights");
  });
  it("gives the same English as the old code", () => {
    expect(r(P("Quote.tripTitle", { name: "First Love", n: 7 }))).toBe("First Love, 7 nights");
    expect(r(P("Quote.people", { adults: 2, kids: 0, ages: "" }))).toBe("2 adults");
    expect(r(P("Quote.people", { adults: 1, kids: 1, ages: "5" }))).toBe("1 adult, 1 child (age 5)");
    expect(r(P("Quote.people", { adults: 2, kids: 2, ages: "4, 9" }))).toBe("2 adults, 2 children (ages 4, 9)");
    expect(r(P("Quote.hotels", { level: P("Levels.Boutique"), rooms: 1 }))).toBe("Boutique hotels · 1 room");
    expect(r(P("Quote.daySub", { people: 3, price: { usd: 110 }, hasExtra: "yes", extra: { usd: 25 } }))).toBe("3 people · USD 110 for 1–2 + USD 25 for each extra person");
    expect(r(P("Quote.daySub", { people: 1, price: { usd: 110 }, hasExtra: "no", extra: { usd: 0 } }))).toBe("1 person · USD 110 for 1–2");
    expect(r(P("Quote.withDate", { label: P("Quote.dayLabel", { name: "Galle Fort", option: "Walk" }), date: { date: "2027-02-10" } }))).toBe("Galle Fort · Walk · 10 Feb 2027");
    expect(r(P("Quote.basketTitle", { trip: P("Quote.tripTitle", { name: "First Love", n: 7 }), n: 2 }))).toBe("First Love, 7 nights + 2 day trips");
    expect(r(vehicleText(4))).toBe("Van · 6 seats and room for your bags");
  });
  it("price lines", () => {
    const o = { heads: 2, up: false, level: "Simple", changed: 1, kids: 0, stayRate: 15 };
    expect(lineText({ key: "hotels", amount: 1, nights: 7, rooms: 2 }, o).map(r)).toEqual(["Hotels", "Simple + 1 changed · 7 nights · 2 rooms"]);
    expect(lineText({ key: "driverStay", amount: 1, nights: 7 }, o).map(r)).toEqual(["Driver-guide's stay", "7 nights · USD 15 a night"]);
    expect(lineText({ key: "car", amount: 1 }, o).map(r)).toEqual(["Car, driver-guide and every km", "Car, picked for 2"]);
    expect(lineText({ key: "tickets", amount: 1, names: ["Sigiriya", "Yala"] }, o).map(r)[1]).toMatch(/^without Sigiriya, Yala · /);
    expect(lineText({ key: "treatment", amount: 1, label: "Massage" }, o).map(r)).toEqual(["Massage", "partner to confirm"]);
  });
  it("phrases survive being saved as JSON", () => {
    const x = P("Quote.dayLine", { name: "Snorkel", date: { date: "2027-02-10" }, people: 2 });
    expect(r(JSON.parse(JSON.stringify(x)))).toBe("Snorkel · 10 Feb 2027 · 2 people");
  });
});
