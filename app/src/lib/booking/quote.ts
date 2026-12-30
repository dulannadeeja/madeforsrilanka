import "server-only";
import { keepPlan } from "@/lib/kotiya/serve/serve";
import type { Db as KDb } from "@/lib/kotiya/knowledge/load";
import { randomBytes } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { applyHold, holdUntil, type Held, type HoldNotice } from "./hold";
import { planQuote } from "./plan-quote";
import { costModelOn, optionSelling, depositUsd, driverStayRate, experienceCost, experiencePrice, get, priceHire, vehicleFor, type ExperiencePrice, type HirePlan, type LegTable } from "@/lib/pricing";
import { getOptionCosts } from "@/lib/data/cost";
import { getTripDetail } from "@/lib/data/trip";
import { getThings, type Thing } from "@/lib/data/things";
import { getHireData } from "@/lib/data/fleet";
import { derive, planFromQuery, planToQuery } from "@/lib/trips/plan";
import { lineText, vehicleText } from "@/lib/trips/lines";
import data from "@/content/things-data.json";
import { P, type Text } from "@/i18n/phrase";

/** Words are phrases (src/i18n/phrase.ts), made into words when shown. Older saved bookings hold plain English. */
export type QuoteLine = { label: Text; sub: Text; amount: number };
export type Quote = {
  kind: "trip" | "day_trip" | "car_hire"; title: Text; summary: Text[]; lines: QuoteLine[]; total: number; dueNow: number; payInFull: boolean;
  dateLabel: Text; minDate: string; date: string | null; tripSlug: string | null;
  /** A Kotiya 2.0 trip: the saved plan's id (kotiya_answers), kept for good once the plan is sent or booked. */
  kotiyaPlan?: string | null;
  /** the exact choices, as a link query: stored with the booking and used to price it again */
  query: string; own: boolean; ownStays: [string, number][]; people: number; childSeat: boolean; backHref: string;
  /** What it costs us (step 7.7): each line's cost and their sum. Null when a cost is not known (the cost model is off). Never shown to guests. */
  cost: number | null; costLines: { label: Text; cost: number }[] | null;
};

/** The cost of a quote's lines: known only when every line has one. */
function costOf(lines: { cost?: number | null }[], labels: Text[]): Pick<Quote, "cost" | "costLines"> {
  if (!lines.length || lines.some((l) => l.cost == null)) return { cost: null, costLines: null };
  return { cost: lines.reduce((a, l) => a + l.cost!, 0), costLines: lines.map((l, i) => ({ label: labels[i], cost: l.cost! })) };
}
/** Trip and car-hire prices with our things-to-do costs added (server only), so the add-ons line has a cost. */
async function withCosts(prices: Record<string, ExperiencePrice>) {
  const c = await getOptionCosts();
  return Object.fromEntries(Object.entries(prices).map(([id, x]) => [id, { ...x, ...(c.onTrip[id]?.[0] ?? c.dayTrip[id]?.[0] ?? {}) }])); // the same option the catalog priced
}

/** Today in Sri Lanka (UTC+5:30), plus some days, as YYYY-MM-DD. */
export function lkDate(plusDays = 0, now = new Date()) {
  const d = new Date(now.getTime() + 5.5 * 3600_000 + plusDays * 86400_000);
  return d.toISOString().slice(0, 10);
}
const one = (q: URLSearchParams, k: string) => q.get(k) ?? "";
const isoDate = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null);

/**
 * What is being booked, priced again on the server from the link (never from a price sent by the browser).
 * Returns null when the link does not describe something we sell.
 */
export async function quote(search: string, o: { hidden?: boolean } = {}): Promise<Quote | null> {
  const q = new URLSearchParams(search);
  if (q.get("trip")) return tripQuote(q);
  if (q.get("plan")) return planQuote(q, lkDate(14));
  if (q.get("do")) return dayTripQuote(q, !!o.hidden);
  if (q.get("hire")) return hireQuote(q);
  return null;
}

async function tripQuote(q: URLSearchParams): Promise<Quote | null> {
  const t = await getTripDetail(one(q, "trip"));
  if (!t || "redirect" in t) return null;
  // The arrival date (Book) prices its Christmas–New Year hotel nights (decisions.md 2026-12-11); `pk` keeps their number in a saved booking's link.
  const arrival = isoDate(one(q, "from")), plan = planFromQuery(t, q.toString()), s = t.settings;
  const v = derive(costModelOn(s) ? { ...t, prices: await withCosts(t.prices) } : t, plan, arrival);
  const pk = v.price.lines.find((l) => l.key === "hotels")?.peakNights ?? 0;
  // with extensions, the link as derive tidied it (money review): a saved booking prices the same later
  const saved = v.ext.length || plan.ext?.length ? { ...plan, ...v.tidied } : plan;
  const o = { heads: v.heads, up: plan.up, level: plan.level, changed: Object.keys(plan.hs).length, kids: plan.kids.length, stayRate: driverStayRate(s) };
  const lines = v.price.lines.map((l) => { const [label, sub] = lineText(l, o); return { label, sub, amount: l.amount }; });
  const kids = plan.kids.length;
  return {
    kind: "trip", title: P("Quote.tripTitle", { name: t.name, n: v.nights }), lines, total: v.price.total, dueNow: depositUsd(v.price.total, s), payInFull: false,
    summary: [P("Quote.people", { adults: plan.adults, kids, ages: plan.kids.join(", ") }),
      plan.own ? P("Quote.ownHotels") : P("Quote.hotels", { level: P(`Levels.${plan.level}`), rooms: v.rooms }), vehicleText(v.heads),
      ...(plan.land ? [P("Quote.land")] : []), ...(plan.fly ? [P("Quote.fly")] : []), ...(plan.mob ? [P("Quote.mob")] : []),
      ...(plan.lang === "German" ? [P("Quote.german")] : []), ...(plan.style === "Honeymoon" ? [P("Quote.honeymoon")] : []), ...(plan.needs ?? []).map((c) => P(({ stepfree: "Quote.needStepfree", vegan: "Quote.needVegan", pool: "Quote.needPool" } as const)[c])),
      // Added nights and long days, for the guest and our crew (decisions.md 2026-12-06)
      ...(Object.keys(v.xn).length ? [P("Quote.addedNights", { list: Object.entries(v.xn).map(([k, n]) => `${t.places[k]?.name ?? k} ${n}`).join(", ") })] : []),
      // Extensions after the trip (E2b): where the guest sleeps, for the guest and our crew
      ...(v.ext.length ? [P("Quote.ext", { list: v.ext.map((x) => `${t.places[x.stop]?.name ?? x.stop} ${x.nights}`).join(", ") })] : []),
      ...Object.entries(v.long).map(([i, l]) => P("Quote.longDay", { day: v.rows[+i].dayLabel, hours: Math.round(l.minutes / 30) / 2 })),
      ...v.order.flatMap((o, i) => o.clashes.map((c) => P("Quote.clash", { name: t.experiences[c.id]?.name ?? c.id, day: v.rows[i].dayLabel })))],
    dateLabel: P("Quote.arrive"), minDate: lkDate(14), date: isoDate(one(q, "from")), tripSlug: t.slug,
    // A plan with Christmas nights is another plan, so a price held without them doesn't apply (hold.ts compares the query).
    query: `trip=${t.slug}&${planToQuery(saved)}${pk ? `&pk=${pk}` : ""}`, own: plan.own, ownStays: plan.own ? Object.entries(v.stay) : [], people: v.heads,
    childSeat: plan.kids.some((a) => a <= 7), backHref: `/trips/${t.slug}?${planToQuery(saved)}`,
    ...costOf(v.price.lines, lines.map((l) => l.label)),
  };
}

/** A day trip. A hidden thing (experiences.status) is never sold new; `hidden` lets Book price one only to check a held price for it. */
async function dayTripQuote(q: URLSearchParams, hidden = false): Promise<Quote | null> {
  const d = await getThings(), x = d.things.find((y) => y.id === one(q, "do")) ?? (hidden ? await hiddenThing(one(q, "do")) : undefined);
  if (!x) return null;
  const i = Number(one(q, "option")) || 0, o = x.options[i] ?? x.options[0];
  if (!o) return null;
  const people = Math.min(12, Math.max(1, Number(one(q, "people")) || 2));
  const pickup = data.pickupZones.includes(one(q, "pickup")) ? one(q, "pickup") : null;
  const total = experiencePrice({ id: x.id, name: x.name, priceFor2Usd: o.priceFor2Usd, extraPersonUsd: o.extraPersonUsd }, people);
  const oc = d.settings && costModelOn(d.settings) ? (await getOptionCosts()).dayTrip[x.id]?.[x.options.indexOf(o)] : undefined, c = oc ? experienceCost(oc, people) : null;
  return {
    kind: "day_trip", title: x.name, lines: [{ label: P("Quote.dayLabel", { name: x.name, option: o.name }), sub: P("Quote.daySub", { people, price: { usd: o.priceFor2Usd }, hasExtra: o.extraPersonUsd ? "yes" : "no", extra: { usd: o.extraPersonUsd ?? 0 } }), amount: total }],
    total, dueNow: total, payInFull: true, summary: [P("Quote.personN", { n: people }), pickup ? P("Quote.pickup", { zone: pickup }) : P("Quote.pickupTell"), ...(o.detail ? [o.detail] : [])],
    dateLabel: P("Quote.which"), minDate: lkDate(1), date: isoDate(one(q, "from")), tripSlug: null,
    query: new URLSearchParams({ do: x.id, option: String(x.options.indexOf(o)), people: String(people), ...(pickup ? { pickup } : {}) }).toString(),
    own: false, ownStays: [], people, childSeat: false, backHref: `/things-to-do/${x.id}`,
    cost: c, costLines: c == null ? null : [{ label: P("Quote.dayLabel", { name: x.name, option: o.name }), cost: c }],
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
  const p = priceHire(plan, h.settings, h.vehicles, legs, h.coords, costModelOn(h.settings) ? await withCosts(h.prices) : h.prices), v = vehicleFor(adults + kids, h.vehicles), car = h.cars.find((c) => c.id === v.id);
  const name = (id: string) => h.stops.find((s) => s.id === id)?.name ?? id;
  const carName: Text = car?.name ?? P("Quote.car");
  const L: Record<string, Text> = { dayRate: P("Quote.dayRate", { car: carName, n: p.dayCount }), extraKm: P("Quote.extraKm"), tolls: P("Quote.tolls"), driverStay: P("Quote.driverStay"), addOns: P("Quote.addOns") };
  const one1 = p.dayCount === 1, nightsList = days.filter((d) => !d.dayOut).map((d) => name(d.sleepAt)).join(", ");
  // Nights for the own-hotels form: where the guest sleeps after each day (not the last day).
  const stays: Record<string, number> = {};
  p.rows.filter((r) => !r.last).forEach((r) => { stays[r.to] = (stays[r.to] ?? 0) + 1; });
  return {
    kind: "car_hire", title: P("Quote.hireTitle", { n: p.dayCount }), lines: p.lines.map((l) => ({ label: L[l.key], sub: "", amount: l.amount })),
    total: p.total, dueNow: one1 ? p.total : depositUsd(p.total, h.settings), payInFull: one1,
    summary: [P("Quote.personN", { n: adults + kids }), P("Quote.carLine", { car: carName, vehicle: vehicleText(adults + kids) }), P("Quote.pickupEnds", { start: name(start), end: name(end) }),
      nightsList ? P("Quote.nights", { list: nightsList }) : P("Quote.nightsNone"), P("Quote.ownHotels"), ...(q.get("x4") === "1" ? [P("Quote.x4")] : [])],
    dateLabel: P("Quote.first"), minDate: lkDate(1), date: isoDate(one(q, "from")), tripSlug: null,
    query: new URLSearchParams({ hire: one(q, "hire"), start, end, adults: String(adults), kids: String(kids), ...(q.get("x4") === "1" ? { x4: "1" } : {}) }).toString(),
    own: true, ownStays: Object.entries(stays), people: adults + kids, childSeat: kids > 0, backHref: "/car-hire",
    ...costOf(p.lines, p.lines.map((l) => L[l.key])),
  };
}

/** A hidden thing to do with its options, as Thing (only for a held price). */
async function hiddenThing(id: string): Promise<Thing | undefined> {
  const db = await getDb(), [x] = await db.select().from(t.experiences).where(and(eq(t.experiences.id, id), eq(t.experiences.status, "hidden")));
  if (!x) return undefined;
  const opts = (await db.select().from(t.experienceOptions).where(eq(t.experienceOptions.experienceId, id)).orderBy(asc(t.experienceOptions.position))).filter((o) => !o.onTrip); // day-trip options only
  const s = (await getThings()).settings;
  return { id: x.id, name: x.name, placeLabel: x.placeLabel, region: x.region, timeText: x.timeText, fromPriceUsd: x.fromPriceUsd ?? 0, bestMonths: x.bestMonths,
    effort: x.effort, kids: x.goodWithKids, older: x.goodForOlder, feelings: x.feelings, image: x.image, isDayTrip: x.isDayTrip, popularity: x.popularity, lat: x.lat, lng: x.lng,
    placePage: null, months: x.months, peakMonths: x.peakMonths, offNote: x.offNote,
    options: opts.map((o) => optionSelling(o, s)).map((o) => ({ name: o.name, detail: o.detail, priceFor2Usd: o.priceFor2Usd, extraPersonUsd: o.extraPersonUsd })) };
}

/**
 * Book's price: today's quote, or the saved price of a sent plan while it holds (decisions.md 2026-12-05).
 * `quote=<code>` in the link names the saved quote; it is never part of the plan itself.
 */
export async function bookQuote(search: string): Promise<(Quote & { hold: HoldNotice | null; holdCode: string | null }) | null> {
  const q = new URLSearchParams(search), code = (q.get("quote") ?? "").slice(0, 40);
  q.delete("quote");
  let held: Held | null = null;
  if (code) {
    const db = await getDb(), [row] = await db.select().from(t.quotes).where(eq(t.quotes.code, code));
    if (row) held = { code: row.code, query: row.query, lines: row.lines as QuoteLine[], total: row.total, dueNow: row.dueNow, expiresAt: row.expiresAt };
  }
  // A held price still books a thing that was hidden since (Dulan, 2026-12-05); without a hold that applies, a hidden day trip is not sold.
  const live = await quote(q.toString()), fresh = live ?? (held ? await quote(q.toString(), { hidden: true }) : null);
  if (!fresh) return null;
  const r = applyHold(fresh, held);
  if (!live && r.notice?.kind !== "held") return null; // the hold did not apply (another plan, or it ended)
  return { ...r.quote, hold: r.notice, holdCode: r.code };
}

/** Save a quote's price for `days` days (a sent plan; later, crew quotes). Returns its code for the Book link. */
export async function saveQuote(Q: Quote, source: "plan_email" | "crew", days: number, planRequestId: number | null = null) {
  const db = await getDb(), code = randomBytes(12).toString("base64url"), expiresAt = holdUntil(new Date(), days);
  // a sent Kotiya 2.0 plan is kept for good (Dulan 2026-12-29), before its price is held
  if (Q.kotiyaPlan && !(await keepPlan(db as unknown as KDb, Q.kotiyaPlan))) throw new Error("The saved plan is no longer there");
  await db.insert(t.quotes).values({ code, source, kind: Q.kind, tripSlug: Q.tripSlug, query: Q.query, lines: Q.lines, total: Q.total, dueNow: Q.dueNow, planRequestId, expiresAt });
  return { code, expiresAt };
}
