"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import { experiencePrice, get, hotelAdjustment, priceTrip, rooms as roomCount, heads as headCount, type HotelLevel, type TripPlan } from "@/lib/pricing";
import { dayPlaces, isDeparture, maxShorter, shorten, stayNights, stopNumbers, type Day } from "@/lib/trips/days";
import type { TripDetail } from "@/lib/data/trip";

export type Style = "Couple" | "Family" | "Honeymoon" | "Friends" | "Solo";
export type Plan = {
  adults: number; kids: number[]; rooms: number | null; style: Style; level: HotelLevel; hs: Record<string, HotelLevel>; own: boolean;
  nd: number; // nights changed: > 0 beach nights at the end, < 0 shorter
  mob: boolean; fly: boolean; ayx: boolean; lang: "English" | "German"; up: boolean; adds: string[]; variant: string;
};
export type Row = Day & { from: string; to: string; stop: number; i: number };
export const LEVELS: HotelLevel[] = ["Simple", "Boutique", "Luxury"];

export function firstPlan(t: TripDetail): Plan {
  return { adults: 2, kids: [], rooms: null, style: /honeymoon/.test(t.slug) ? "Honeymoon" : "Couple", level: "Simple", hs: {}, own: false, nd: 0,
    mob: false, fly: false, ayx: false, lang: "English", up: false, adds: [], variant: t.routes[0]?.variant ?? "main" };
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
  if (q.get("ayx") === "1" && !t.treatment) p.ayx = true;
  const adds = (q.get("adds") ?? "").split(",").filter((id) => t.prices[id]); if (adds.length) p.adds = adds;
  return p;
}
const noSubscribe = () => () => {};

/** The trip as the guest changes it: days, stays and the price, all from one plan. It starts from the page link (Kotiya) when there is one. */
export function usePlan(t: TripDetail) {
  const search = useSyncExternalStore(noSubscribe, () => location.search, () => "");
  const start = useMemo(() => planFromQuery(t, search), [t, search]);
  const [edits, setEdits] = useState<Plan | null>(null);
  const plan = edits ?? start;
  const setPlan = (f: Plan | ((x: Plan) => Plan)) => setEdits((x) => (typeof f === "function" ? f(x ?? start) : f));
  const set = (p: Partial<Plan>) => setPlan((x) => ({ ...x, ...p }));
  const v = useMemo(() => derive(t, plan), [t, plan]);
  return { plan, set, setPlan, ...v };
}

export function toTripPlan(t: TripDetail, p: Plan, stay: Record<string, number>): TripPlan {
  const base: TripPlan = { adults: p.adults, childAges: p.kids, rooms: p.rooms ?? undefined, level: p.level };
  const r = roomCount(base);
  return { ...base, beachNights: Math.max(0, p.nd), shorterBy: Math.max(0, -p.nd), upgrade4x4: p.up, honeymoon: p.style === "Honeymoon",
    ayurvedaAddon: p.ayx, treatment: t.treatment, ownHotels: p.own, addOnIds: p.adds, hotelAdjustmentUsd: p.own ? 0 : hotelAdjustment(stay, p.hs, p.level, r, t.settings) };
}

export function derive(t: TripDetail, p: Plan) {
  const route = t.routes.find((r) => r.variant === p.variant) ?? t.routes[0] ?? { variant: "main", label: null, placeIds: [], days: [] };
  const maxShort = maxShorter(route.days);
  const sh = p.nd < 0 ? shorten(route.days, -p.nd) : { days: route.days, changes: [], done: 0 };
  const days = sh.days, dep = days.length > 0 && isDeparture(days[days.length - 1]);
  const P = dayPlaces(days), N = stopNumbers(route.placeIds, days);
  const rows: Row[] = (dep ? days.slice(0, -1) : days).map((d, i) => ({ ...d, from: P[i][0], to: P[i][1], stop: N[i], i }));
  const east = t.seasonType === "S" || p.variant === "s";
  const beach = Math.max(0, p.nd);
  const stay = stayNights(days, { beachNights: beach, east, flyOn: p.fly });
  const tp = toTripPlan(t, p, stay);
  const price = priceTrip(tp, t.nights, t.settings, t.prices);
  const h = headCount(tp), r = roomCount(tp);
  const nights = t.nights + p.nd;
  /** Per-person price for a whole-trip hotel level (hotels changed one by one are left out). */
  const levelPrice = (level: HotelLevel) => priceTrip(toTripPlan(t, { ...p, level, hs: {} }, stay), t.nights, t.settings, t.prices).perPerson;
  const beachExtra = priceTrip(toTripPlan(t, { ...p, nd: 2 }, stayNights(route.days, { beachNights: 2, east, flyOn: p.fly })), t.nights, t.settings, t.prices).total
    - priceTrip(toTripPlan(t, { ...p, nd: 0 }, stayNights(route.days, { east, flyOn: p.fly })), t.nights, t.settings, t.prices).total;
  const addPrice = (id: string) => (t.prices[id] ? experiencePrice(t.prices[id], h) : 0);
  const rate = (l: HotelLevel) => get(t.settings, `hotel.${l}.per_room_night`);
  return { route, rows, departure: dep ? days[days.length - 1] : null, changes: sh.changes, maxShort, east, beach, stay, price, heads: h, rooms: r, nights,
    levelPrice, beachExtra, addPrice, rate, dep };
}
