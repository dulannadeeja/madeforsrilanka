import "server-only";
import type { Text } from "@/i18n/phrase";
import { quote } from "@/lib/booking/quote";
import { getTripDetail } from "@/lib/data/trip";
import { getThings } from "@/lib/data/things";
import { derive, planFromQuery, planToQuery } from "@/lib/trips/plan";
import { experiencePrice } from "@/lib/pricing";
import type { Basket } from "./types";

export type PricedExtra = { id: string; name: string; image: string | null; /** it is also sold as a day trip with pickup */ dayTrip: boolean; onRoute: boolean; included: boolean; dayLabel: string | null; price: number | null };
export type PricedDay = { id: string; name: string; image: string | null; option: string; date: string | null; ppl: number; zone: string | null; price: number; query: string };
export type PricedBasket = {
  trip: { slug: string; name: string; image: string | null; title: Text; summary: Text[]; price: number; href: string; /** the trip with its added extras, for checkout */ query: string; own: boolean; people: number } | null;
  extras: PricedExtra[]; days: PricedDay[];
  /** Things left out of the basket and why: "not_sold" = we stopped selling it (hidden; its name is kept), "unknown" = no such thing. */
  dropped: { id: string; name: string | null; reason: "not_sold" | "unknown" }[];
  /** trip = the round trip alone; extras = things added to its days; days = day trips. now = deposit on trip + extras, plus day trips in full. */
  sums: { trip: number; extras: number; days: number; total: number; now: number; rest: number };
};

/** Price a basket on the server from the database, the same way Book does (never from prices sent by the browser). */
export async function priceBasket(b: Basket): Promise<PricedBasket> {
  const things = await getThings(), thing = (id: string) => things.things.find((x) => x.id === id);
  const out: PricedBasket = { trip: null, extras: [], days: [], dropped: [], sums: { trip: 0, extras: 0, days: 0, total: 0, now: 0, rest: 0 } };
  // Hidden things (experiences.status) are not sold new: dropped, with the reason the page can show (Dulan, 2026-12-05).
  for (const i of b.items) if (!thing(i.id) && !out.dropped.some((x) => x.id === i.id))
    out.dropped.push({ id: i.id, name: things.names[i.id] ?? null, reason: things.names[i.id] ? "not_sold" : "unknown" });
  const extraIds = b.items.filter((i) => i.kind === "extra" && thing(i.id)).map((i) => i.id);

  const t = b.trip ? await getTripDetail(b.trip.slug) : null;
  if (t && !("redirect" in t)) {
    const plan = planFromQuery(t, b.trip!.query), v = derive(t, plan);
    const dayOf = (id: string, key: "included" | "addOns") => v.rows.find((r) => r[key].includes(id))?.dayLabel ?? null;
    const added = extraIds.filter((id) => dayOf(id, "addOns") && t.prices[id]);
    const base = await quote(`trip=${t.slug}&${planToQuery(plan)}`);
    const full = await quote(`trip=${t.slug}&${planToQuery({ ...plan, adds: [...new Set([...plan.adds, ...added])] })}`);
    if (base && full) {
      out.trip = { slug: t.slug, name: t.name, image: t.image, title: base.title, summary: base.summary, price: base.total, href: `/trips/${t.slug}?${planToQuery(plan)}`, query: full.query, own: full.own, people: v.heads };
      out.sums.trip = base.total;
      out.sums.extras = full.total - base.total;
      out.sums.now += full.dueNow;
    }
    for (const id of extraIds) {
      const x = thing(id)!, inc = dayOf(id, "included"), add = added.includes(id) ? dayOf(id, "addOns") : null;
      out.extras.push({ id, name: x.name, image: x.image, dayTrip: x.isDayTrip, onRoute: !!(inc || add), included: !!inc, dayLabel: inc ?? add,
        price: add && t.prices[id] ? experiencePrice(t.prices[id], v.heads) : inc ? 0 : null });
    }
  } else {
    for (const id of extraIds) { const x = thing(id)!; out.extras.push({ id, name: x.name, image: x.image, dayTrip: x.isDayTrip, onRoute: false, included: false, dayLabel: null, price: null }); }
  }

  for (const i of b.items.filter((y) => y.kind === "day")) {
    const x = thing(i.id);
    if (!x?.isDayTrip) continue;
    const ppl = i.ppl ?? 2, q = await quote(new URLSearchParams({ do: i.id, option: String(i.opt), people: String(ppl), ...(i.zone ? { pickup: i.zone } : {}) }).toString());
    if (!q) continue;
    out.days.push({ id: i.id, name: x.name, image: x.image, option: (x.options[i.opt] ?? x.options[0])?.name ?? "", date: i.date ?? null, ppl, zone: i.zone ?? null, price: q.total, query: q.query });
    out.sums.days += q.total;
  }
  out.sums.now += out.sums.days;
  out.sums.total = out.sums.trip + out.sums.extras + out.sums.days;
  out.sums.rest = out.sums.total - out.sums.now;
  return out;
}
