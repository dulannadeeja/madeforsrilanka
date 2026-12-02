import "server-only";
import { depositUsd, experiencePrice, formatMoney, get, priceHire, vehicleFor, type HirePlan, type LegTable } from "@/lib/pricing";
import { getTripDetail } from "@/lib/data/trip";
import { getThings } from "@/lib/data/things";
import { getHireData } from "@/lib/data/fleet";
import { derive, planFromQuery, planToQuery } from "@/lib/trips/plan";
import { lineText, vehicleText } from "@/lib/trips/lines";
import data from "@/content/things-data.json";

export type QuoteLine = { label: string; sub: string; amount: number };
export type Quote = {
  kind: "trip" | "day_trip" | "car_hire"; title: string; summary: string[]; lines: QuoteLine[]; total: number; dueNow: number; payInFull: boolean;
  dateLabel: string; minDate: string; date: string | null; tripSlug: string | null;
  /** the exact choices, as a link query: stored with the booking and used to price it again */
  query: string; own: boolean; ownStays: [string, number][]; people: number; childSeat: boolean; backHref: string;
};

/** Today in Sri Lanka (UTC+5:30), plus some days, as YYYY-MM-DD. */
export function lkDate(plusDays = 0, now = new Date()) {
  const d = new Date(now.getTime() + 5.5 * 3600_000 + plusDays * 86400_000);
  return d.toISOString().slice(0, 10);
}
const ppl = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;
const one = (q: URLSearchParams, k: string) => q.get(k) ?? "";
const isoDate = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null);

/**
 * What is being booked, priced again on the server from the link (never from a price sent by the browser).
 * Returns null when the link does not describe something we sell.
 */
export async function quote(search: string): Promise<Quote | null> {
  const q = new URLSearchParams(search);
  if (q.get("trip")) return tripQuote(q);
  if (q.get("do")) return dayTripQuote(q);
  if (q.get("hire")) return hireQuote(q);
  return null;
}

async function tripQuote(q: URLSearchParams): Promise<Quote | null> {
  const t = await getTripDetail(one(q, "trip"));
  if (!t || "redirect" in t) return null;
  const plan = planFromQuery(t, q.toString()), v = derive(t, plan), s = t.settings;
  const o = { heads: v.heads, up: plan.up, level: plan.level, changed: Object.keys(plan.hs).length, kids: plan.kids.length, stayRate: get(s, "driver.stay_per_night") };
  const lines = v.price.lines.map((l) => { const [label, sub] = lineText(l, o); return { label, sub, amount: l.amount }; });
  const kids = plan.kids.length;
  return {
    kind: "trip", title: `${t.name}, ${v.nights} nights`, lines, total: v.price.total, dueNow: depositUsd(v.price.total, s), payInFull: false,
    summary: [`${plan.adults} adult${plan.adults > 1 ? "s" : ""}${kids ? `, ${kids} ${kids > 1 ? "children" : "child"} (age${kids > 1 ? "s" : ""} ${plan.kids.join(", ")})` : ""}`,
      plan.own ? "Your own hotels" : `${plan.level} hotels · ${v.rooms} room${v.rooms > 1 ? "s" : ""}`, vehicleText(v.heads),
      ...(plan.fly ? ["Ends near the airport for your onward flight"] : []), ...(plan.mob ? ["Easy walking: easier choices on hard days"] : []),
      ...(plan.lang === "German" ? ["German-speaking driver-guide (we confirm before you pay)"] : []), ...(plan.style === "Honeymoon" ? ["Honeymoon cake and flowers"] : [])],
    dateLabel: "When do you arrive?", minDate: lkDate(14), date: isoDate(one(q, "from")), tripSlug: t.slug,
    query: `trip=${t.slug}&${planToQuery(plan)}`, own: plan.own, ownStays: plan.own ? Object.entries(v.stay) : [], people: v.heads,
    childSeat: plan.kids.some((a) => a <= 7), backHref: `/trips/${t.slug}?${planToQuery(plan)}`,
  };
}

async function dayTripQuote(q: URLSearchParams): Promise<Quote | null> {
  const d = await getThings(), x = d.things.find((y) => y.id === one(q, "do"));
  if (!x) return null;
  const i = Number(one(q, "option")) || 0, o = x.options[i] ?? x.options[0];
  if (!o) return null;
  const people = Math.min(12, Math.max(1, Number(one(q, "people")) || 2));
  const pickup = data.pickupZones.includes(one(q, "pickup")) ? one(q, "pickup") : null;
  const total = experiencePrice({ id: x.id, name: x.name, priceFor2Usd: o.priceFor2Usd, extraPersonUsd: o.extraPersonUsd }, people);
  return {
    kind: "day_trip", title: x.name, lines: [{ label: `${x.name} · ${o.name}`, sub: `${ppl(people)} · ${formatMoney(o.priceFor2Usd)} for 1–2${o.extraPersonUsd ? ` + ${formatMoney(o.extraPersonUsd)} for each extra person` : ""} · sample`, amount: total }],
    total, dueNow: total, payInFull: true, summary: [ppl(people), pickup ? `Pickup: ${pickup}` : "Pickup: tell us your hotel", ...(o.detail ? [o.detail] : [])],
    dateLabel: "Which day?", minDate: lkDate(1), date: isoDate(one(q, "from")), tripSlug: null,
    query: new URLSearchParams({ do: x.id, option: String(x.options.indexOf(o)), people: String(people), ...(pickup ? { pickup } : {}) }).toString(),
    own: false, ownStays: [], people, childSeat: false, backHref: `/things-to-do/${x.id}`,
  };
}

async function hireQuote(q: URLSearchParams): Promise<Quote | null> {
  const h = await getHireData(), stopIds = new Set(h.stops.map((s) => s.id));
  const days = one(q, "hire").split(",").filter(Boolean).slice(0, get(h.settings, "hire.max_days")).map((d) => ({ sleepAt: d.replace("*", ""), dayOut: d.endsWith("*") }));
  const start = one(q, "start"), end = one(q, "end");
  if (!stopIds.has(start) || !stopIds.has(end) || days.some((d) => !stopIds.has(d.sleepAt))) return null;
  const adults = Math.min(10, Math.max(1, Number(one(q, "adults")) || 2)), kids = Math.min(10 - adults, Math.max(0, Number(one(q, "kids")) || 0));
  const legs: LegTable = new Map(h.legs);
  const plan: HirePlan = { adults, children: kids, start, end, days };
  const p = priceHire(plan, h.settings, h.vehicles, legs, h.coords, h.prices), v = vehicleFor(adults + kids, h.vehicles), car = h.cars.find((c) => c.id === v.id);
  const name = (id: string) => h.stops.find((s) => s.id === id)?.name ?? id;
  const L: Record<string, string> = { dayRate: `${car?.name ?? "Car"} and driver-guide · ${p.dayCount} day${p.dayCount > 1 ? "s" : ""}`, extraKm: "Extra km", tolls: "Expressway tolls", driverStay: "Driver-guide's stay", addOns: "Things to do" };
  const one1 = p.dayCount === 1;
  // Nights for the own-hotels form: where the guest sleeps after each day (not the last day).
  const stays: Record<string, number> = {};
  p.rows.filter((r) => !r.last).forEach((r) => { stays[r.to] = (stays[r.to] ?? 0) + 1; });
  return {
    kind: "car_hire", title: `Car and driver-guide, ${p.dayCount} day${p.dayCount > 1 ? "s" : ""}`, lines: p.lines.map((l) => ({ label: L[l.key], sub: "sample", amount: l.amount })),
    total: p.total, dueNow: one1 ? p.total : depositUsd(p.total, h.settings), payInFull: one1,
    summary: [ppl(adults + kids), `${car?.name ?? "Car"} · ${vehicleText(adults + kids)}`, `Pickup at ${name(start)} · ends at ${name(end)}`,
      `Nights: ${days.filter((d) => !d.dayOut).map((d) => name(d.sleepAt)).join(", ") || "none"}`, "Your own hotels", ...(q.get("x4") === "1" ? ["4×4 asked (we confirm the price)"] : [])],
    dateLabel: "First day", minDate: lkDate(1), date: isoDate(one(q, "from")), tripSlug: null,
    query: new URLSearchParams({ hire: one(q, "hire"), start, end, adults: String(adults), kids: String(kids), ...(q.get("x4") === "1" ? { x4: "1" } : {}) }).toString(),
    own: true, ownStays: Object.entries(stays), people: adults + kids, childSeat: kids > 0, backHref: "/car-hire",
  };
}
