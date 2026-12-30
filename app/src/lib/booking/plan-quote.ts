import "server-only";
// Book and "Send me this plan" for a Kotiya 2.0 trip (switchover S4a; Dulan 2026-12-30): the link names the saved plan
// (`plan=<id>&o=<option>`) and the guest's choices; the server reads the saved trip and prices it again with the ready
// trips' rates (lib/pricing/itinerary.ts), never with a price from the browser. The group is the one the trip was
// planned for (the saved answers).
import { getDb } from "@/lib/data/db";
import { getItineraryRates } from "@/lib/data/catalog";
import { getOptionCosts } from "@/lib/data/cost";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { getSavedPlan } from "@/lib/kotiya/serve/serve";
import { costModelOn, depositUsd, driverStayRate, type HotelLevel } from "@/lib/pricing";
import { priceItinerary, type ItineraryRates } from "@/lib/pricing/itinerary";
import { lineText, vehicleText } from "@/lib/trips/lines";
import { P } from "@/i18n/phrase";
import type { Quote } from "./quote";

const LEVELS: readonly HotelLevel[] = ["Simple", "Boutique", "Luxury"];
const ADULT_FROM = 18; // as itinerary.ts and Book
const isoDate = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null);

/** Things-to-do prices with our costs added (cost model on), as the ready trips' quote does. */
async function withCosts(r: ItineraryRates): Promise<ItineraryRates> {
  if (!costModelOn(r.settings)) return r;
  const c = await getOptionCosts();
  return { ...r, experiences: Object.fromEntries(Object.entries(r.experiences).map(([id, x]) => [id, { ...x, ...(c.onTrip[id]?.[0] ?? c.dayTrip[id]?.[0] ?? {}) }])) };
}

export async function planQuote(q: URLSearchParams, minDate: string): Promise<Quote | null> {
  const id = q.get("plan") ?? "", o = Number(q.get("o") ?? "0");
  if (!Number.isInteger(o) || o < 0) return null;
  const saved = await getSavedPlan((await getDb()) as unknown as Db, id);
  const it = saved?.result.options[o]?.itinerary;
  if (!saved || !it) return null;
  const a = saved.answers, ages = a.ages;
  const level = LEVELS.find((l) => l === q.get("level")) ?? "Simple";
  const own = q.get("own") === "1";
  const roomsAsked = Number(q.get("rooms"));
  const rooms = Number.isInteger(roomsAsked) && roomsAsked >= 1 && roomsAsked <= ages.length ? roomsAsked : undefined;
  const arrival = isoDate(q.get("from") ?? "");
  const rates = await withCosts(await getItineraryRates());
  const guest = { ages, level, rooms, honeymoon: a.who === "honeymoon", ownHotels: own, ayurveda: a.tiles.includes("ayur"), arrival };
  let price;
  try {
    price = priceItinerary(it, guest, rates);
  } catch (e) {
    if (e instanceof RangeError) return null; // a group with no adult: not something we sell
    throw e;
  }
  const kids = ages.filter((x) => x < ADULT_FROM), adults = ages.length - kids.length;
  const pk = price.lines.find((l) => l.key === "hotels")?.peakNights ?? 0;
  const lo = { heads: price.heads, up: false, level, changed: 0, kids: kids.length, stayRate: driverStayRate(rates.settings) };
  const lines = price.lines.map((l) => { const [label, sub] = lineText(l, lo); return { label, sub, amount: l.amount }; });
  // nights per stop, added up when the route comes back to a stop, as a ready trip's own-hotel rows
  const perStop = new Map<string, number>();
  for (const s of it.stays) perStop.set(s.stop, (perStop.get(s.stop) ?? 0) + s.nights);
  const ownStays: [string, number][] = own ? [...perStop] : [];
  // the exact choices, written the same way every time, so a held price applies only to this same plan (hold.ts)
  const query = new URLSearchParams({ plan: id, o: String(o), level, ...(rooms ? { rooms: String(rooms) } : {}), ...(own ? { own: "1" } : {}), ...(pk ? { pk: String(pk) } : {}) }).toString();
  const known = price.lines.every((l) => l.cost != null);
  return {
    kind: "trip", title: P("Quote.tripTitle", { name: it.name, n: price.nights }), lines, total: price.total, dueNow: depositUsd(price.total, rates.settings), payInFull: false,
    summary: [P("Quote.people", { adults, kids: kids.length, ages: kids.join(", ") }),
      own ? P("Quote.ownHotels") : P("Quote.hotels", { level: P(`Levels.${level}`), rooms: price.rooms }), vehicleText(price.heads),
      ...(a.who === "honeymoon" ? [P("Quote.honeymoon")] : [])],
    dateLabel: P("Quote.arrive"), minDate, date: arrival, tripSlug: null, kotiyaPlan: id,
    query, own, ownStays, people: price.heads, childSeat: kids.some((x) => x <= 7), backHref: `/your-trip/${id}?${query.replace(/^plan=[^&]*&/, "").replace(/&pk=\d+$/, "")}`,
    cost: known && price.lines.length ? price.lines.reduce((s, l) => s + l.cost!, 0) : null,
    costLines: known && price.lines.length ? price.lines.map((l, i) => ({ label: lines[i].label, cost: l.cost! })) : null,
  };
}
