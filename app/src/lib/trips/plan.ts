/** A trip plan (the guest's choices) → days, stays and the price. Used by the trip page in the browser and by booking on the server. */
import { costModelOn, withMargin, experiencePrice, ticketCost, get, hotelAdjustment, priceTrip, rooms as roomCount, heads as headCount, type HotelLevel, type TripPlan } from "@/lib/pricing";
import { tripCost } from "./cost-info";
import { dayPlaces, isDeparture, maxShorter, shorten, stayNights, stopNumbers, type Day } from "@/lib/trips/days";
import type { TripDetail } from "@/lib/data/trip";
import { NEEDS, type Need } from "@/lib/planner";

export type Style = "Couple" | "Family" | "Honeymoon" | "Friends" | "Solo";
export type Plan = {
  adults: number; kids: number[]; rooms: number | null; style: Style; level: HotelLevel; hs: Record<string, HotelLevel>; own: boolean;
  nd: number; // nights changed: > 0 beach nights at the end, < 0 shorter
  mob: boolean; fly: boolean; ayx: boolean; lang: "English" | "German"; up: boolean; adds: string[]; variant: string;
  drop: string[]; // included activities the guest removed (Dulan, 2026-12-04)
  nc?: boolean; // "No hard climbs" (Dulan, 2026-12-06): each Hard day becomes a rest day, its ticket off the price
  needs?: Need[]; // told in the planner (Dulan, 2026-12-06): step-free room, vegan food, a pool. No price change; the crew asks each hotel
};

/** The day that replaces a Hard day for "No hard climbs" guests (Dulan, 2026-12-06). */
export const REST_DAY = "A slow day by the pool, with a view of Sigiriya Rock";
export type Row = Day & { from: string; to: string; stop: number; i: number };
export const LEVELS: HotelLevel[] = ["Simple", "Boutique", "Luxury"];

export function firstPlan(t: TripDetail): Plan {
  return { adults: 2, kids: [], rooms: null, style: /honeymoon/.test(t.slug) ? "Honeymoon" : "Couple", level: "Simple", hs: {}, own: false, nd: 0,
    mob: false, fly: false, ayx: false, lang: "English", up: false, adds: [], drop: [], variant: t.routes[0]?.variant ?? "main" };
}

/** A plan from the page link, e.g. from Kotiya: ?adults=2&ages=8&level=Boutique&nd=2&hm=1&mob=1&ayx=1&adds=whales. Unknown values are ignored. */
export function planFromQuery(t: TripDetail, search: string): Plan {
  const p = firstPlan(t), q = new URLSearchParams(search), num = (k: string) => (q.has(k) ? Number(q.get(k)) : NaN);
  const adults = num("adults"); if (Number.isInteger(adults) && adults >= 1 && adults <= 12) p.adults = adults;
  const ages = (q.get("ages") ?? "").split(",").filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 17).slice(0, 8);
  if (ages.length) p.kids = ages;
  const level = q.get("level"); if (level && (LEVELS as string[]).includes(level)) p.level = level as Plan["level"];
  const nd = num("nd"); if (Number.isInteger(nd) && nd >= -14 && nd <= 14) p.nd = nd;
  if (q.get("hm") === "1") p.style = "Honeymoon"; else if (p.kids.length) p.style = "Family"; else if (p.adults === 1) p.style = "Solo";
  if (q.get("mob") === "1") p.mob = true;
  if (q.get("nc") === "1") p.nc = true;
  if (q.get("ayx") === "1" && !t.treatment) p.ayx = true;
  const needs = NEEDS.filter((c) => (q.get("needs") ?? "").split(",").includes(c)); if (needs.length) p.needs = needs;
  const adds = (q.get("adds") ?? "").split(",").filter((id) => t.prices[id]); if (adds.length) p.adds = adds;
  const rooms = num("rooms"); if (Number.isInteger(rooms) && rooms >= 1 && rooms <= 12) p.rooms = rooms;
  if (q.get("own") === "1") p.own = true;
  if (q.get("fly") === "1") p.fly = true;
  if (q.get("lang") === "German") p.lang = "German";
  if (q.get("up") === "1") p.up = true;
  const variant = q.get("route"); if (variant && t.routes.some((r) => r.variant === variant)) p.variant = variant;
  const style = q.get("style"); if (style && ["Couple", "Family", "Honeymoon", "Friends", "Solo"].includes(style)) p.style = style as Style;
  // Removed included activities: only ones with a ticket price that the chosen route includes.
  const inc = new Set((t.routes.find((r) => r.variant === p.variant)?.days ?? []).flatMap((d) => d.included));
  const drop = [...new Set((q.get("drop") ?? "").split(","))].filter((id) => t.tickets?.[id] && inc.has(id)); if (drop.length) p.drop = drop;
  for (const pair of (q.get("hs") ?? "").split(",")) { const [place, lv] = pair.split(":"); if (place && (LEVELS as string[]).includes(lv)) p.hs[place] = lv as HotelLevel; }
  return p;
}

/** The plan as a link (the opposite of planFromQuery), for "Book" and for "Send me this plan". */
export function planToQuery(p: Plan) {
  const q = new URLSearchParams({ adults: String(p.adults), level: p.level });
  if (p.kids.length) q.set("ages", p.kids.join(","));
  if (p.rooms) q.set("rooms", String(p.rooms));
  if (p.nd) q.set("nd", String(p.nd));
  if (p.style !== "Couple") q.set("style", p.style);
  if (p.style === "Honeymoon") q.set("hm", "1");
  if (p.mob) q.set("mob", "1");
  if (p.nc) q.set("nc", "1");
  if (p.fly) q.set("fly", "1");
  if (p.ayx) q.set("ayx", "1");
  if (p.needs?.length) q.set("needs", p.needs.join(","));
  if (p.own) q.set("own", "1");
  if (p.up) q.set("up", "1");
  if (p.lang !== "English") q.set("lang", p.lang);
  if (p.variant !== "main") q.set("route", p.variant);
  if (p.adds.length) q.set("adds", p.adds.join(","));
  if (p.drop.length) q.set("drop", p.drop.join(","));
  const hs = Object.entries(p.hs).map(([k, v]) => `${k}:${v}`).join(","); if (hs) q.set("hs", hs);
  return q;
}

export function toTripPlan(t: TripDetail, p: Plan, stay: Record<string, number>, days?: Day[], east = false): TripPlan {
  const base: TripPlan = { adults: p.adults, childAges: p.kids, rooms: p.rooms ?? undefined, level: p.level };
  const r = roomCount(base);
  return { ...base, beachNights: Math.max(0, p.nd), shorterBy: Math.max(0, -p.nd), upgrade4x4: p.up, honeymoon: p.style === "Honeymoon",
    ayurvedaAddon: p.ayx, treatment: t.treatment, ownHotels: p.own, addOnIds: p.adds,
    removed: p.drop.map((id) => t.tickets?.[id] ?? t.lockedTickets?.[id]).filter((k) => k !== undefined), hotelAdjustmentUsd: p.own ? 0 : hotelAdjustment(stay, p.hs, p.level, r, t.settings),
    // Cost model (decisions.md 2026-12-04): this plan's km and kept tickets
    ...(costModelOn(t.settings) && days ? { cost: tripCost(days, { data: t.costData, adds: p.adds, drop: p.drop, beachNights: Math.max(0, p.nd), east, stay, perStop: p.own ? {} : p.hs }) } : {}) };
}

export function derive(t: TripDetail, p: Plan) {
  const route = t.routes.find((r) => r.variant === p.variant) ?? t.routes[0] ?? { variant: "main", label: null, placeIds: [], days: [] };
  const maxShort = maxShorter(route.days);
  const sh = p.nd < 0 ? shorten(route.days, -p.nd) : { days: route.days, changes: [], done: 0 };
  // "No hard climbs": a Hard day becomes a rest day; its included things leave the day and their tickets come off the price.
  const hardIds = p.nc ? [...new Set(sh.days.filter((d) => d.effort === "Hard").flatMap((d) => d.included))] : [];
  const days = p.nc ? sh.days.map((d) => (d.effort === "Hard" ? { ...d, title: REST_DAY, effort: "Easy" as const, included: [] } : d)) : sh.days, dep = days.length > 0 && isDeparture(days[days.length - 1]);
  // A removed activity counts only while this route (after any shortening) still includes it.
  const inc = new Set(days.flatMap((d) => d.included));
  if (p.drop.some((id) => !inc.has(id))) p = { ...p, drop: p.drop.filter((id) => inc.has(id)) };
  const P = dayPlaces(days), N = stopNumbers(route.placeIds, days);
  const rows: Row[] = (dep ? days.slice(0, -1) : days).map((d, i) => ({ ...d, from: P[i][0], to: P[i][1], stop: N[i], i }));
  const east = t.seasonType === "S" || p.variant === "s";
  const beach = Math.max(0, p.nd);
  const stay = stayNights(days, { beachNights: beach, east, flyOn: p.fly });
  const pp = hardIds.length ? { ...p, drop: [...p.drop, ...hardIds] } : p; // for the price only
  const tp = toTripPlan(t, pp, stay, days, east);
  const price = priceTrip(tp, t.nights, t.settings, t.prices);
  const h = headCount(tp), r = roomCount(tp);
  const nights = t.nights + p.nd;
  /** Per-person price for a whole-trip hotel level (hotels changed one by one are left out). */
  const levelPrice = (level: HotelLevel) => priceTrip(toTripPlan(t, { ...pp, level, hs: {} }, stay, days, east), t.nights, t.settings, t.prices).perPerson;
  const beachExtra = priceTrip(toTripPlan(t, { ...p, nd: 2 }, stayNights(route.days, { beachNights: 2, east, flyOn: p.fly }), route.days, east), t.nights, t.settings, t.prices).total
    - priceTrip(toTripPlan(t, { ...p, nd: 0 }, stayNights(route.days, { east, flyOn: p.fly }), route.days, east), t.nights, t.settings, t.prices).total;
  const addPrice = (id: string) => (t.prices[id] ? experiencePrice(t.prices[id], h) : 0);
  /** What removing an included activity takes off (0 when it has no ticket price). */
  const dropPrice = (id: string) => {
    if (!t.tickets?.[id]) return 0;
    const c = ticketCost(t.tickets[id], p.adults, p.kids);
    return costModelOn(t.settings) ? withMargin(c, t.settings, "tickets") : c; // with the cost model, the ticket's price includes the tickets margin
  };
  const rate = (l: HotelLevel) => get(t.settings, `hotel.${l}.per_room_night`);
  return { route, rows, departure: dep ? days[days.length - 1] : null, changes: sh.changes, maxShort, east, beach, stay, price, heads: h, rooms: r, nights,
    levelPrice, beachExtra, addPrice, dropPrice, drop: p.drop, rate, dep };
}
