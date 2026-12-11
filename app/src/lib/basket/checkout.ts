import "server-only";
import { quote, lkDate, type Quote } from "@/lib/booking/quote";
import { changedWhileBooking } from "@/lib/booking/hold";
import { formatMoney } from "@/lib/pricing";
import { clean, type NewBooking } from "@/lib/booking/guest";
import { getThings } from "@/lib/data/things";
import { priceBasket } from "./price";
import { parseBasket } from "./types";
import type { SayError } from "@/i18n/say";
import { P } from "@/i18n/phrase";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The basket checkout (decisions.md 2026-12-03, step 2): the whole basket becomes ONE booking with ONE payment due.
 * Everything is priced again here from the basket (never from prices sent by the browser):
 * pay now = the deposit on the round trip and the things added to its days, plus the day trips in full.
 * Form fields: date (arrival, with a round trip), day-<id> (each day trip's date), hotel (pickup hotel, with day trips).
 */
export async function basketBooking(raw: string, f: FormData, say: SayError): Promise<{ booking: NewBooking } | { error: string; field?: string; price?: number }> {
  let json: unknown = null;
  try { json = JSON.parse(raw); } catch { /* checked below */ }
  const p = await priceBasket(parseBasket(json));
  if (!p.trip && !p.days.length) return { error: say("basketEmpty") };

  const arrival = clean(f.get("date"), 10);
  if (p.trip && (!ISO.test(arrival) || arrival < lkDate(14))) return { error: say("arrival14"), field: "date" };
  const things = (await getThings()).things, dates: Record<string, string> = {};
  for (const d of p.days) {
    const v = clean(f.get(`day-${d.id}`), 10), x = things.find((y) => y.id === d.id);
    if (!ISO.test(v) || v < lkDate(1)) return { error: say("dayFor", { name: d.name }), field: `day-${d.id}` };
    if (x?.months?.length && !x.months.includes(Number(v.slice(5, 7)) - 1)) return { error: say("notThatMonth", { name: d.name, note: x.offNote ?? say("anotherDay") }), field: `day-${d.id}` };
    dates[d.id] = v;
  }
  const hotel = clean(f.get("hotel"), 120);
  if (p.days.length && hotel.length < 2) return { error: say("hotel"), field: "hotel" };

  const T = p.trip ? await quote(`${p.trip.query}&from=${arrival}`) : null; // the arrival prices Christmas–New Year nights (decisions.md 2026-12-11)
  if (p.trip && !T) return { error: say("tripNotFoundBasket") };
  const days = [];
  for (const d of p.days) {
    const q = await quote(d.query);
    if (!q) return { error: say("dayNotFound", { name: d.name }) };
    days.push({ d, q, date: dates[d.id] });
  }

  const n = days.length;
  const title = T ? (n ? P("Quote.basketTitle", { trip: T.title, n }) : T.title) : n === 1 ? days[0].d.name : P("Quote.dayTrips", { n });
  const summary = [...(T?.summary ?? []), ...days.map(({ d, date }) => P("Quote.dayLine", { name: d.name, date: { date }, people: d.ppl })), ...(n ? [P("Quote.pickupHotel", { hotel })] : [])];
  const lines = [...(T?.lines ?? []), ...days.flatMap(({ q, date }) => q.lines.map((l) => ({ ...l, label: P("Quote.withDate", { label: l.label, date: { date } }) })))];
  const total = (T?.total ?? 0) + days.reduce((a, x) => a + x.q.total, 0), dueNow = (T?.dueNow ?? 0) + days.reduce((a, x) => a + x.q.total, 0);
  // The two ways of adding up must agree; if not, something changed while the guest was paying. The basket has no date, so leave out Christmas nights.
  const T0 = T && T.query.includes("&pk=") ? await quote(p.trip!.query) : T, xmas = (T?.total ?? 0) - (T0?.total ?? 0), xmasNow = (T?.dueNow ?? 0) - (T0?.dueNow ?? 0);
  if (total - xmas !== p.sums.total || dueNow - xmasNow !== p.sums.now) return { error: say("priceChanged") };
  // The price changed since the guest opened checkout (decisions.md 2026-12-05): show it; pressing Book again books at the new price.
  const seen = f.get("seen") == null ? null : Number(f.get("seen"));
  if (changedWhileBooking(seen, total)) return { error: say("bookPriceChanged", { from: formatMoney(seen!), to: formatMoney(total) }), price: total };
  return {
    booking: {
      kind: T ? "trip" : "day_trip", tripSlug: T?.tripSlug ?? null, arrivalDate: T ? arrival : days.map((x) => x.date).sort()[0],
      plan: { query: T?.query ?? null, title, summary, basket: { hotel: n ? hotel : null, days: days.map(({ d, date }) => ({ id: d.id, query: d.query, date, price: d.price })) } },
      lines, total, dueNow, own: T?.own ?? false, ownStays: T?.ownStays ?? [], ...basketCost([...(T ? [T] : []), ...days.map((x) => x.q)], days.map((x) => x.date), !!T),
    },
  };
}

/** The basket's cost (step 7.7): known only when every part's cost is known. Day-trip lines carry their date, as in the price lines. */
function basketCost(parts: Quote[], dates: string[], hasTrip: boolean): Pick<NewBooking, "cost" | "costLines"> {
  if (parts.some((q) => q.cost == null || !q.costLines)) return { cost: null, costLines: null };
  const costLines = parts.flatMap((q, i) => { const j = i - (hasTrip ? 1 : 0); return j < 0 ? q.costLines! : q.costLines!.map((l) => ({ ...l, label: P("Quote.withDate", { label: l.label, date: { date: dates[j] } }) })); });
  return { cost: parts.reduce((a, q) => a + q.cost!, 0), costLines };
}
