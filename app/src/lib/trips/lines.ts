import type { TripLine } from "@/lib/pricing";
import { P, type Phrase, type Text } from "@/i18n/phrase";

/** The car for this many guests, as a phrase. */
export const vehicleText = (h: number): Phrase => P(h <= 2 ? "Quote.vehicleCar" : h <= 6 ? "Quote.vehicleVan" : "Quote.vehicleBig");

const level = (l: string): Phrase => P(`Levels.${l as "Simple" | "Boutique" | "Luxury"}`);

/** One line of the price, as phrases (the mockup's price() labels). Dollar amounts are formatted when shown. */
export function lineText(l: TripLine, o: { heads: number; up: boolean; level: string; changed: number; kids: number; stayRate: number }): [Text, Text] {
  switch (l.key) {
    case "car": return [P("Lines.car"), o.heads <= 2 ? P(o.up ? "Lines.carUp" : o.heads === 1 ? "Lines.carJust" : "Lines.carFor2") : vehicleText(o.heads)];
    case "hotels": return [P("Lines.hotels"), P("Lines.hotelsSub", { level: level(o.level), changed: o.changed, nights: l.nights ?? 0, rooms: l.rooms ?? 0, peak: l.peakNights ?? 0 })];
    case "driverStay": return [P("Lines.stay"), P("Lines.staySub", { nights: l.nights ?? 0, rate: { usd: o.stayRate } })];
    case "tickets": { const rest = P(o.kids ? "Lines.ticketsKids" : "Lines.ticketsPlain");
      return [P("Lines.tickets"), l.names?.length ? P("Lines.ticketsWithout", { names: l.names.join(", "), rest }) : rest]; }
    case "ayurveda": return [P("Lines.ayurveda"), P("Lines.partner")];
    case "treatment": return [l.label ?? P("Lines.treatments"), P("Lines.partner")];
    case "honeymoon": return [P("Lines.honeymoon"), P("Lines.honeymoonSub")];
    case "addOns": return [P("Lines.addOns"), (l.names ?? []).join(", ")];
  }
}
