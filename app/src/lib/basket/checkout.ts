import "server-only";
import { quote, lkDate } from "@/lib/booking/quote";
import { clean, type NewBooking } from "@/lib/booking/guest";
import { getThings } from "@/lib/data/things";
import { priceBasket } from "./price";
import { parseBasket } from "./types";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const short = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const ppl = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/**
 * The basket checkout (decisions.md 2026-12-03, step 2): the whole basket becomes ONE booking with ONE payment due.
 * Everything is priced again here from the basket (never from prices sent by the browser):
 * pay now = the deposit on the round trip and the things added to its days, plus the day trips in full.
 * Form fields: date (arrival, with a round trip), day-<id> (each day trip's date), hotel (pickup hotel, with day trips).
 */
export async function basketBooking(raw: string, f: FormData): Promise<{ booking: NewBooking } | { error: string; field?: string }> {
  let json: unknown = null;
  try { json = JSON.parse(raw); } catch { /* checked below */ }
  const p = await priceBasket(parseBasket(json));
  if (!p.trip && !p.days.length) return { error: "Your basket has nothing to book yet. Add a round trip or a day trip first." };

  const arrival = clean(f.get("date"), 10);
  if (p.trip && (!ISO.test(arrival) || arrival < lkDate(14))) return { error: "Please pick an arrival date at least 14 days from today.", field: "date" };
  const things = (await getThings()).things, dates: Record<string, string> = {};
  for (const d of p.days) {
    const v = clean(f.get(`day-${d.id}`), 10), x = things.find((y) => y.id === d.id);
    if (!ISO.test(v) || v < lkDate(1)) return { error: `Please pick a day for ${d.name}, from tomorrow on.`, field: `day-${d.id}` };
    if (x?.months?.length && !x.months.includes(Number(v.slice(5, 7)) - 1)) return { error: `${d.name} doesn't run in that month. ${x.offNote ?? "Please pick another day."}`, field: `day-${d.id}` };
    dates[d.id] = v;
  }
  const hotel = clean(f.get("hotel"), 120);
  if (p.days.length && hotel.length < 2) return { error: "Please write your hotel for the pickups (the town is fine if you don't know it yet).", field: "hotel" };

  const T = p.trip ? await quote(p.trip.query) : null;
  if (p.trip && !T) return { error: "This trip could not be found. Please go back to the basket." };
  const days = [];
  for (const d of p.days) {
    const q = await quote(d.query);
    if (!q) return { error: `${d.name} could not be found. Please go back to the basket.` };
    days.push({ d, q, date: dates[d.id] });
  }

  const n = days.length, dayWord = `${n} day trip${n > 1 ? "s" : ""}`;
  const title = T ? `${T.title}${n ? ` + ${dayWord}` : ""}` : n === 1 ? days[0].d.name : dayWord;
  const summary = [...(T?.summary ?? []), ...days.map(({ d, date }) => `${d.name} · ${short(date)} · ${ppl(d.ppl)}`), ...(n ? [`Pickup hotel: ${hotel}`] : [])];
  const lines = [...(T?.lines ?? []), ...days.flatMap(({ q, date }) => q.lines.map((l) => ({ ...l, label: `${l.label} · ${short(date)}` })))];
  const total = (T?.total ?? 0) + days.reduce((a, x) => a + x.q.total, 0), dueNow = (T?.dueNow ?? 0) + days.reduce((a, x) => a + x.q.total, 0);
  // The two ways of adding up must agree; if not, something changed while the guest was paying.
  if (total !== p.sums.total || dueNow !== p.sums.now) return { error: "A price changed just now. Please go back to the basket and check it." };
  return {
    booking: {
      kind: T ? "trip" : "day_trip", tripSlug: T?.tripSlug ?? null, arrivalDate: T ? arrival : days.map((x) => x.date).sort()[0],
      plan: { query: T?.query ?? null, title, summary, basket: { hotel: n ? hotel : null, days: days.map(({ d, date }) => ({ id: d.id, query: d.query, date, price: d.price })) } },
      lines, total, dueNow, own: T?.own ?? false, ownStays: T?.ownStays ?? [],
    },
  };
}
