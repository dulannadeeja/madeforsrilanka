import { formatMoney, type TripLine } from "@/lib/pricing";

export const vehicleText = (h: number) => h <= 2 ? "Car with air conditioning · up to 3 guests and 2 big bags" : h <= 6 ? "Van · 6 seats and room for your bags" : "Large van · 10 seats and room for your bags";

/** One line of the price, in plain words (the mockup's price() labels). */
/** `money` formats the amounts in the text (the visitor's currency on the trip page; USD on Book and in emails). */
export function lineText(l: TripLine, o: { heads: number; up: boolean; level: string; changed: number; kids: number; stayRate: number }, money: (usd: number) => string = formatMoney): [string, string] {
  switch (l.key) {
    case "car": return ["Car, driver-guide and every km", o.heads <= 2 ? (o.up ? "4×4 upgrade" : o.heads === 1 ? "Car, just for you" : "Car, picked for 2") : vehicleText(o.heads)];
    case "hotels": return ["Hotels", `${o.level}${o.changed ? ` + ${o.changed} changed` : ""} · ${l.nights} nights · ${l.rooms} room${l.rooms === 1 ? "" : "s"}`];
    case "driverStay": return ["Driver-guide's stay", `${l.nights} nights · ${money(o.stayRate)} a night`];
    case "tickets": return ["Tickets and site guides", o.kids ? "under 2 free · ages 2–11 half price · 12+ adult price" : "for the places marked included"];
    case "ayurveda": return ["Ayurveda, 3 days", "partner to confirm"];
    case "treatment": return [l.label ?? "Treatments", "partner to confirm"];
    case "honeymoon": return ["Honeymoon surprise", "cake and room flowers"];
    case "addOns": return ["Things to do on your days", (l.names ?? []).join(", ")];
  }
}

