/** A trip plan (the guest's choices) → days, stays and the price. Used by the trip page in the browser and by booking on the server. */
import { costModelOn, withMargin, experiencePrice, ticketCost, get, hotelAdjustment, peakNights, priceTrip, rooms as roomCount, heads as headCount, type HotelLevel, type TicketPrice, type TripPlan } from "@/lib/pricing";
import { RULES } from "@/lib/kotiya-rules";
import { tripCost, tripTickets } from "./cost-info";
import { EXT_NIGHTS, MAX_EXTENSIONS, extKinds, extParts, extQuery, HOME_NIGHT, readExt, type ExtPart, type ExtPick } from "@/lib/trips/extensions";
import { addNights, canLand, landFirst, beachPlan, beachRoom, dayPlaces, isDeparture, isEast, leg, stayNights, stopNumbers, untreated, type Day } from "@/lib/trips/days";
import { DRIVE_LIMIT, dayLoad, longer, type DayLoad, type LoadData } from "@/lib/trips/day-load";
import { orderDay, type Clash, type Placed } from "@/lib/trips/day-order";
import type { TripDetail } from "@/lib/data/trip";
import { LEVELS, NEEDS, type Need } from "./tiles";
import { SOFT } from "@/lib/kotiya/rules/soft";
import { ayxAllowed, treatmentFor, treatmentOptional } from "./treatment";
import { secondVisits, swapDays, swapIds } from "./swap";

export type Style = "Couple" | "Family" | "Honeymoon" | "Friends" | "Solo";
/** The guest's plan for one trip. Short field names (`xn`, `nd`) are the keys of the trip page link, kept short on
 * purpose (review, 2026-12-15): links Kotiya and our emails already sent must keep working, so they are never renamed. */
export type Plan = {
  adults: number; kids: number[]; rooms: number | null; style: Style; level: HotelLevel; hs: Record<string, HotelLevel>; own: boolean;
  nd: number; // beach nights added at the end (0–14). Fewer nights only in the planner (switchover S7b, Dulan 2026-12-30)
  mob: boolean; fly: boolean; ayx: boolean; lang: "English" | "German"; up: boolean; adds: string[]; variant: string;
  drop: string[]; // included activities the guest removed (Dulan, 2026-12-04)
  nc?: boolean; // "No hard climbs" (Dulan, 2026-12-06): each Hard day becomes a rest day, its ticket off the price
  xn?: Record<string, number>; // nights added at stops, e.g. { ella: 1 } ("Add a night in Ella", Dulan 2026-12-06)
  swap?: string[]; // things swapped for the guest's month, from Kotiya's link (`swap=yala`: Udawalawe instead, Sep–Oct; swap.ts, Dulan 2026-12-13)
  mon?: number; // the guest's month (0–11) from Kotiya's link: day words by month (month-words.ts; Dulan, 2026-12-14)
  land?: boolean; // Soft Landing (Dulan, 2026-12-15): a first night in Negombo, by the airport, before Day 1; +1 night, priced like an added night
  ext?: ExtPick[]; // extensions after the trip (`ext=wild:2,coast:4`; E2, Dulan 2026-12-30, EQ1–EQ9): where they go is extParts' choice
  needs?: Need[]; // told in the planner (Dulan, 2026-12-06): step-free room, vegan food, a pool. No price change; the crew asks each hotel
};

/** The day that replaces a Hard day for "No hard climbs" guests (Dulan, 2026-12-06). */
export const REST_DAY = "A slow day by the pool, with a view of Sigiriya Rock";
/** treatOff: an optional treatment day the guest has not ticked (A Month in the Sun): show it as a slow week by the sea (Dulan, 2026-12-13). */
export type Row = Day & { from: string; to: string; stop: number; i: number; treatOff?: boolean };
export { LEVELS };

export function firstPlan(t: TripDetail): Plan {
  return { adults: 2, kids: [], rooms: null, style: /honeymoon/.test(t.slug) ? "Honeymoon" : "Couple", level: "Simple", hs: {}, own: false, nd: 0,
    mob: false, fly: false, ayx: false, lang: "English", up: false, adds: [], drop: [], variant: t.routes[0]?.variant ?? "main" };
}

/**
 * A plan from the page link, e.g. ?adults=2&ages=8&level=Boutique&nd=2&hm=1&mob=1&ayx=1&adds=whales. Unknown values are ignored.
 * Kotiya 1's shorter-trip parts (`cut`, `sug`, `kb`, a negative `nd`) are ignored too: an old link opens the trip at its own
 * nights (switchover S7b, Dulan 2026-12-30: fewer nights only in the planner).
 */
export function planFromQuery(t: TripDetail, search: string): Plan {
  const p = firstPlan(t), q = new URLSearchParams(search), num = (k: string) => (q.has(k) ? Number(q.get(k)) : NaN);
  const adults = num("adults"); if (Number.isInteger(adults) && adults >= 1 && adults <= 12) p.adults = adults;
  const ages = (q.get("ages") ?? "").split(",").filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 17).slice(0, 8);
  if (ages.length) p.kids = ages;
  const level = q.get("level"); if (level && (LEVELS as string[]).includes(level)) p.level = level as Plan["level"];
  const nd = num("nd"); if (Number.isInteger(nd) && nd >= 0 && nd <= 14) p.nd = nd;
  if (q.get("hm") === "1") p.style = "Honeymoon"; else if (p.kids.length) p.style = "Family"; else if (p.adults === 1) p.style = "Solo";
  if (q.get("mob") === "1") p.mob = true;
  if (q.get("nc") === "1") p.nc = true;
  const mon = num("mon"); if (Number.isInteger(mon) && mon >= 0 && mon <= 11) p.mon = mon;
  if (q.get("ayx") === "1" && ayxAllowed(t, t.treatment)) p.ayx = true;
  const needs = NEEDS.filter((c) => (q.get("needs") ?? "").split(",").includes(c)); if (needs.length) p.needs = needs;
  const adds = (q.get("adds") ?? "").split(",").filter((id) => t.prices[id]); if (adds.length) p.adds = adds;
  const rooms = num("rooms"); if (Number.isInteger(rooms) && rooms >= 1 && rooms <= 12) p.rooms = rooms;
  if (q.get("own") === "1") p.own = true;
  if (q.get("fly") === "1") p.fly = true;
  if (q.get("lang") === "German") p.lang = "German";
  if (q.get("up") === "1") p.up = true;
  const variant = q.get("route"); if (variant && t.routes.some((r) => r.variant === variant)) p.variant = variant;
  if (q.get("land") === "1" && canLand(t.routes.find((r) => r.variant === p.variant)?.days ?? [])) p.land = true; // not where Day 1 already sleeps by the airport
  // Extensions (E2b; the wellness one since its daily treatment is priced, E3)
  const ext = readExt(q.get("ext")); if (ext.length) p.ext = ext;
  const style = q.get("style"); if (style && ["Couple", "Family", "Honeymoon", "Friends", "Solo"].includes(style)) p.style = style as Style;
  // Swapped things (Yala in Sep–Oct, Dulan 2026-12-13): only ones the chosen route includes and that can swap.
  const sw = swapIds(t.routes.find((r) => r.variant === p.variant)?.days ?? []).filter((id) => (q.get("swap") ?? "").split(",").includes(id)); if (sw.length) p.swap = sw;
  // Removed included activities: only ones with a ticket price that the chosen route includes.
  const inc = new Set(swapDays(t.routes.find((r) => r.variant === p.variant)?.days ?? [], p.swap).flatMap((d) => d.included)); // after the swap: Udawalawe can be removed (review 2026-12-13)
  const drop = [...new Set((q.get("drop") ?? "").split(","))].filter((id) => t.tickets?.[id] && inc.has(id)); if (drop.length) p.drop = drop;
  for (const pair of (q.get("xn") ?? "").split(",")) { const [place, n] = pair.split(":"), k = Number(n); if (place && t.places[place] && Number.isInteger(k) && k >= 1 && k <= RULES.addedPerStop.value) (p.xn ??= {})[place] = k; }
  for (const pair of (q.get("hs") ?? "").split(",")) { const [place, lv] = pair.split(":"); if (place && (LEVELS as string[]).includes(lv)) p.hs[place] = lv as HotelLevel; }
  return p;
}

/** The plan as a link (the opposite of planFromQuery), for "Book" and for "Send me this plan". */
export function planToQuery(p: Plan) {
  const q = new URLSearchParams({ adults: String(p.adults), level: p.level });
  if (p.kids.length) q.set("ages", p.kids.join(","));
  if (p.rooms) q.set("rooms", String(p.rooms));
  if (p.nd) q.set("nd", String(p.nd));
  q.set("style", p.style); // also Couple: a honeymoon trip's page would read a link without it as Honeymoon (review 2026-12-14)
  if (p.style === "Honeymoon") q.set("hm", "1");
  if (p.mob) q.set("mob", "1");
  if (p.nc) q.set("nc", "1");
  if (p.mon !== undefined) q.set("mon", String(p.mon));
  if (p.fly) q.set("fly", "1");
  if (p.land) q.set("land", "1");
  if (p.ayx) q.set("ayx", "1");
  if (p.needs?.length) q.set("needs", p.needs.join(","));
  if (p.own) q.set("own", "1");
  if (p.up) q.set("up", "1");
  if (p.lang !== "English") q.set("lang", p.lang);
  if (p.variant !== "main") q.set("route", p.variant);
  if (p.adds.length) q.set("adds", p.adds.join(","));
  if (p.drop.length) q.set("drop", p.drop.join(","));
  if (p.ext?.length) q.set("ext", extQuery(p.ext));
  if (p.swap?.length) q.set("swap", p.swap.join(","));
  const hs = Object.entries(p.hs).map(([k, v]) => `${k}:${v}`).join(","); if (hs) q.set("hs", hs);
  const xn = Object.entries(p.xn ?? {}).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(","); if (xn) q.set("xn", xn);
  return q;
}

/** Nights the guest added: at stops, the Soft Landing night by the airport (Dulan, 2026-12-15) and the extensions' nights
 * (E2, priced like added nights). derive tidies `ext` first, so every count after it agrees. */
export const addedNights = (p: Pick<Plan, "xn" | "land" | "ext">) =>
  Object.values(p.xn ?? {}).reduce((a, n) => a + n, 0) + (p.land ? 1 : 0) + (p.ext ?? []).reduce((a, x) => a + x.nights, 0);

/** The things a day holds as the plan has it: included ones not removed, and extras the guest added (each on the first day that offers it). */
function thingsByDay(days: Day[], o: { drop?: string[]; adds?: string[] }) {
  const seen = new Set<string>();
  return days.map((d) => [...d.included.filter((id) => !o.drop?.includes(id)), ...d.addOns.filter((id) => o.adds?.includes(id) && !seen.has(id) && (seen.add(id), true))]);
}

export function toTripPlan(t: TripDetail, p: Plan, stay: Record<string, number>, days?: Day[], east = false, peak = 0, ext: ExtPart[] = []): TripPlan {
  const base: TripPlan = { adults: p.adults, childAges: p.kids, rooms: p.rooms ?? undefined, level: p.level };
  const r = roomCount(base), things = extThings(t, ext);
  // the night by the airport after a far last extension stay is priced as one more stop night (WP3 fix 6)
  return { ...base, beachNights: Math.max(0, p.nd), stopNights: addedNights(p) + ext.filter((x) => x.kind === "home").length, upgrade4x4: p.up, honeymoon: p.style === "Honeymoon",
    ayurvedaAddon: p.ayx && !t.treatment, treatment: treatmentFor(t, t.treatment, p.ayx), ownHotels: p.own, addOnIds: [...p.adds, ...things.added],
    removed: p.drop.map((id) => t.tickets?.[id] ?? t.lockedTickets?.[id]).filter((k) => k !== undefined),
    // Tickets: each included activity kept, at our cost (decisions.md 2026-12-11); Christmas–New Year nights, known only at Book (peak.ts)
    // an extension's own thing (a safari, the Nine Arches) is included: its ticket too (E2), else its "On your trip" price
    tickets: [...tripTickets(days ?? [], { ...t.tickets, ...t.lockedTickets }, p.drop), ...things.tickets], ...(peak ? { peakNights: peak } : {}), hotelAdjustmentUsd: p.own ? 0 : hotelAdjustment(stay, p.hs, p.level, r, t.settings),
    // Cost model (decisions.md 2026-12-04): this plan's km and kept tickets
    ...(costModelOn(t.settings) && days ? { cost: tripCost(days, { data: t.costData, adds: p.adds, drop: p.drop, beachNights: Math.max(0, p.nd), east, stay, perStop: p.own ? {} : p.hs, ext }) } : {}) };
}

/** The route days for this plan: an optional treatment the guest has not ticked is a beach stay like any other (Dulan, 2026-12-13); its nights stay (S7b). */
const treated = (t: Pick<TripDetail, "flags">, p: Pick<Plan, "ayx">, days: Day[]) => (treatmentOptional(t) && !p.ayx ? untreated(days) : days);

/** `arrival` ("YYYY-MM-DD", Book only): its Christmas–New Year hotel nights are priced (decisions.md 2026-12-11). */
export function derive(t: TripDetail, p: Plan, arrival: string | null = null) {
  const route0 = t.routes.find((r) => r.variant === p.variant) ?? t.routes[0] ?? { variant: "main", label: null, placeIds: [], days: [] };
  const route1 = p.swap?.length ? { ...route0, days: swapDays(route0.days, p.swap) } : route0; // Udawalawe for Yala in Sep–Oct (swap.ts)
  const route = { ...route1, days: treated(t, p, route1.days) }; // an optional treatment week not ticked is a beach stay (Dulan, 2026-12-13)
  // A ready trip is never shorter than its own nights (switchover S7b, Dulan 2026-12-30): fewer nights only in the planner.
  if (p.nd < 0) p = { ...p, nd: 0 };
  const sh = { days: route.days };
  // "No hard climbs": a Hard day becomes a rest day; its included things leave the day and their tickets come off the price.
  // A Hard thing on an easier day leaves too, and Hard extras are not offered (Dulan, 2026-12-14: no hard climbs means no climbs).
  const hardThing = (id: string) => t.experiences[id]?.effort === "Hard";
  const hardIds = p.nc ? [...new Set(sh.days.flatMap((d) => (d.effort === "Hard" ? d.included : d.included.filter(hardThing))))] : [];
  const ncDays = p.nc ? sh.days.map((d) => (d.effort === "Hard" ? { ...d, title: REST_DAY, effort: "Easy" as const, included: [], swapped: undefined, addOns: d.addOns.filter((id) => !hardThing(id) || p.adds.includes(id)) }
    : { ...d, included: d.included.filter((id) => !hardThing(id)), addOns: d.addOns.filter((id) => !hardThing(id) || p.adds.includes(id)) })) : sh.days;
  // Added nights count only at a stop this route sleeps at (Dulan, 2026-12-06).
  const sleeps = new Set(dayPlaces(ncDays).filter((_, i) => i < ncDays.length - (ncDays.length > 0 && isDeparture(ncDays[ncDays.length - 1]) ? 1 : 0)).map((x) => x[1])); // not the drive to the airport
  if (p.xn && Object.keys(p.xn).some((k) => !sleeps.has(k) || !(p.xn![k] > 0))) p = { ...p, xn: Object.fromEntries(Object.entries(p.xn).filter(([k, n]) => sleeps.has(k) && n > 0)) };
  const landOk = canLand(ncDays);
  if (p.land && !landOk) p = { ...p, land: false };
  const days0 = addNights(ncDays, p.xn ?? {}), days = p.land ? landFirst(days0) : days0, off = p.land ? 1 : 0, dep = days.length > 0 && isDeparture(days[days.length - 1]);
  // A removed activity counts only while this route (after any shortening) still includes it.
  const inc = new Set(days.flatMap((d) => d.included));
  if (p.drop.some((id) => !inc.has(id))) p = { ...p, drop: p.drop.filter((id) => inc.has(id)) };
  const P = dayPlaces(days), N = stopNumbers(route.placeIds, days);
  const rows: Row[] = (dep ? days.slice(0, -1) : days).map((d, i) => ({ ...d, from: P[i][0], to: P[i][1], stop: N[i], i, }));
  const east = isEast(t.seasonType, p.variant);
  // Extensions (E2): after the trip's last stay, before any beach nights; tidied to what fits (extParts), so the link,
  // the nights and the price agree. A Coastal Living extension is the trip's one sea extension: no beach nights then (EQ5).
  let ext = p.ext?.length ? extParts(t, p.ext, stayNights(days), rows[rows.length - 1]?.to ?? "airport", p.mon, [...days.flatMap((d) => d.included), ...p.adds]) : []; // an extra the guest added is not taken again (money review)
  if (p.ext?.length) {
    const kinds = [...new Set(ext.map((x) => x.kind))] as ExtPick["kind"][];
    const picks = kinds.map((kind) => ({ kind, nights: ext.filter((x) => x.kind === kind).reduce((a, x) => a + x.nights, 0) }));
    p = { ...p, ext: picks.length ? picks : undefined };
  }
  const coastExt = ext.some((x) => x.kind === "coast");
  /** The most beach nights the guest can add: 6 a beach, at most 14 (Dulan, 2026-12-14). A hand-made link can't ask for more (review 2026-12-14).
   * A beach trip offers none: no extension of a trip's own kind (EQ1, EQ3, Dulan 2026-12-30). */
  const seaMax = extKinds(t.mainFeel).includes("beach") && !coastExt ? Math.min(EXT_NIGHTS.beach.max, beachRoom(stayNights(days), east)) : 0;
  // beach nights after a land extension: only when the first beach is at most a 6-hour drive from its stay (money review:
  // Udawalawe to Trincomalee is over 8 hours)
  const toBeach = ext.length && p.nd > 0 ? leg(ext[ext.length - 1].stop, beachPlan(stayNights(days), p.nd, east)[0]?.[0] ?? "airport", t.legs, t.coords) : null;
  const seaOk = !toBeach || toBeach.minutes <= DRIVE_LIMIT;
  if (p.nd > seaMax || !seaOk) p = { ...p, nd: seaOk ? seaMax : 0 };
  const beach = Math.max(0, p.nd);
  // a last extension stay over a light airport day's drive from the airport (Kotiya 2.0's airportDrive, 4 h): one more
  // night by the airport before the flight, priced as any night there (Dulan 2026-12-31, "Last night by the airport")
  const homeLeg = ext.length && !beach && !p.fly ? leg(ext[ext.length - 1].stop, "airport", t.legs, t.coords) : null;
  if (homeLeg && homeLeg.minutes > SOFT.airportDrive.value) ext = [...ext, HOME_NIGHT];
  const homeN = ext.some((x) => x.kind === "home") ? 1 : 0;
  const stay = ext.length ? withExt(stayNights(days, { beachNights: beach, east }), ext, beach > 0 ? beachPlan(stayNights(days), beach, east) : [], p.fly)
    : stayNights(days, { beachNights: beach, east, flyOn: p.fly });
  /** Extra beach nights by place, in order (at most 6 in one beach hotel, Dulan 2026-12-11). */
  const beachParts = beach > 0 ? beachPlan(stayNights(days), beach, east) : [];
  const pp = hardIds.length ? { ...p, drop: [...p.drop, ...hardIds] } : p; // for the price only
  const tp = toTripPlan(t, pp, stay, days, east, peakNights(arrival, t.nights + p.nd + addedNights(p) + homeN), ext);
  const price = priceTrip(tp, t.nights, t.settings, t.prices);
  // "Trip" + "Extensions" = total (SQ2, E3): the extensions are what the same plan costs more with them, so the two
  // always add up to the total, rounding included
  const tripOnly = ext.length ? priceTrip(toTripPlan(t, { ...pp, ext: undefined }, stayNights(days, { beachNights: beach, east, flyOn: p.fly }), days, east,
    peakNights(arrival, t.nights + p.nd + addedNights({ ...p, ext: undefined }))), t.nights, t.settings, t.prices).total : price.total;
  const split = ext.length ? { trip: tripOnly, ext: price.total - tripOnly } : null;
  const h = headCount(tp), r = roomCount(tp);
  const nights = t.nights + p.nd + addedNights(p) + homeN;
  // Day length (decisions.md 2026-12-06): each day as the guest has it, against the same day as we planned it.
  const ld: LoadData = { legs: t.legs, coords: t.coords, things: t.experiences, points: t.costData?.acts };
  const plannedP = dayPlaces(route.days), plannedT = thingsByDay(route.days, {}), nowT = thingsByDay(days, { drop: p.drop, adds: p.adds });
  const long: Record<number, DayLoad & { added: string[] }> = {};
  rows.forEach((r, i) => {
    const j = i - off, now = dayLoad(r, nowT[i], ld), pd = route.days[j] ? dayLoad({ dayLabel: route.days[j].dayLabel, from: plannedP[j][0], to: plannedP[j][1] }, plannedT[j], ld) : undefined; // Soft Landing: the planned days start one later
    if (longer(now, pd)) long[i] = { ...now, added: nowT[i].filter((id) => p.adds.includes(id)) };
  });
  // Order of things in each day (decisions.md 2026-12-06): our planned things are trusted; an added extra can clash.
  const order: { placed: Placed[]; clashes: Clash[] }[] = rows.map((r, i) => {
    const added = nowT[i].filter((id) => p.adds.includes(id) && !r.included.includes(id));
    return orderDay(r, nowT[i].filter((id) => !added.includes(id)), added, ld as Parameters<typeof orderDay>[3]);
  });
  /** Per-person price for a whole-trip hotel level (hotels changed one by one are left out). */
  const levelPrice = (level: HotelLevel) => priceTrip(toTripPlan(t, { ...pp, level, hs: {} }, stay, days, east, 0, ext), t.nights, t.settings, t.prices).perPerson;
  const full = p.land ? landFirst(addNights(route.days, p.xn ?? {})) : addNights(route.days, p.xn ?? {}); // the beach price is for the full-length trip, with any added nights
  const beachExtra = priceTrip(toTripPlan(t, { ...p, nd: 2 }, stayNights(full, { beachNights: 2, east, flyOn: p.fly }), full, east, 0), t.nights, t.settings, t.prices).total
    - priceTrip(toTripPlan(t, { ...p, nd: 0 }, stayNights(full, { east, flyOn: p.fly }), full, east, 0), t.nights, t.settings, t.prices).total;
  const addPrice = (id: string) => (t.prices[id] ? experiencePrice(t.prices[id], h) : 0);
  /** What removing an included activity takes off (0 when it has no ticket price). */
  const dropPrice = (id: string) => {
    if (!t.tickets?.[id]) return 0;
    const visits = 1 + secondVisits(days).filter((x) => x === id).length; // a swap's second Udawalawe safari: removing it takes off both (review 2026-12-14)
    const c = ticketCost(t.tickets[id], p.adults, p.kids) * visits;
    return costModelOn(t.settings) ? withMargin(c, t.settings, "tickets") : c; // with the cost model, the ticket's price includes the tickets margin
  };
  const rate = (l: HotelLevel) => get(t.settings, `hotel.${l}.per_room_night`);
  const xn = p.xn ?? {};
  /** What one more night at a stop adds to the total. */
  const np = new Map<string, number>();
  const nightPrice = (place: string) => np.get(place) ?? np.set(place, derive(t, { ...p, xn: { ...xn, [place]: (xn[place] ?? 0) + 1 } }).price.total - price.total).get(place)!;
  /** What the Soft Landing night adds to the total (Dulan, 2026-12-15), worked out the same way as an added night. */
  const landPrice = () => (p.land ? price.total - derive(t, { ...p, land: false }).price.total : derive(t, { ...p, land: true }).price.total - price.total);
  /** The extensions' stays, each with its first day number: after the trip's own nights, before any beach nights. */
  let firstExt = nights - beach - ext.reduce((a, x) => a + x.nights, 0) + 1;
  const extDays: (ExtPart & { first: number })[] = ext.map((x) => { const r = { ...x, first: firstExt }; firstExt += x.nights; return r; });
  // the extensions and beach nights as tidied here: Book saves these, so a saved link prices the same later (money review)
  const tidied = { ext: p.ext, nd: p.nd };
  return { ext: extDays, tidied, split, land: !!p.land, landOk, landPrice, seaMax, route, rows, departure: dep ? days[days.length - 1] : null, east, beach, beachParts, stay, price, heads: h, rooms: r, nights,
    levelPrice, beachExtra, addPrice, dropPrice, drop: p.drop, rate, dep, xn, long, nightPrice, order };
}

/** The stays with the extensions added; flying on, the last night moves from the last stay (a beach, else the last extension) to the airport. */
function withExt(stay: Record<string, number>, ext: ExtPart[], beachParts: [string, number][], fly: boolean) {
  const m = { ...stay };
  for (const x of ext) m[x.stop] = (m[x.stop] ?? 0) + x.nights;
  if (fly) {
    const last = beachParts.length ? beachParts[beachParts.length - 1][0] : ext[ext.length - 1].stop;
    m[last]--; if (!m[last]) delete m[last];
    m.airport = (m.airport ?? 0) + 1;
  }
  return m;
}

/**
 * What the extensions' own things cost (E3): each its ticket, else its "On your trip" price (an extra), once a stay; the
 * wellness treatment once a night (Dulan 2026-12-30, "One per night"). Kotiya 2.0's copy prices them the same way.
 */
export function extThings(t: Pick<TripDetail, "tickets" | "lockedTickets" | "prices">, ext: ExtPart[]) {
  const tickets: TicketPrice[] = [], added: string[] = [];
  for (const x of ext) {
    if (!x.thing) continue;
    const k = t.tickets?.[x.thing] ?? t.lockedTickets?.[x.thing];
    for (let i = 0; i < (x.kind === "well" ? x.nights : 1); i++) {
      if (k) tickets.push(k);
      else if (t.prices[x.thing]) added.push(x.thing);
    }
  }
  return { tickets, added };
}

/** One extension the trip page offers (E4): whether it fits, where, its night choices, its price, or why not. */
export type ExtOffer = {
  kind: ExtPick["kind"]; picked: boolean; ok: boolean; full: boolean; stop: string | null; nights: number;
  choices: number[]; price: number | null; reason: "month" | "far" | null;
};

/**
 * The extensions "Extend your trip" shows (E4): each kind the trip offers (not its own, not beach nights), tried with
 * derive so the stop, the nights and the price are exactly what the guest would get. `now` = derive(t, p).
 */
export function extOffers(t: TripDetail, p: Plan, now: ReturnType<typeof derive>): ExtOffer[] {
  const picks = now.tidied.ext ?? [];
  return EXT_ORDER.filter((k) => extKinds(t.mainFeel).includes(k)).map((kind) => {
    const picked = picks.some((x) => x.kind === kind), full = !picked && picks.length >= MAX_EXTENSIONS;
    // 2 stays picked: the others are greyed out, with no price (a third would not be taken)
    if (full) return { kind, picked, ok: false, full, stop: null, nights: 0, choices: [], price: null, reason: null };
    const min = EXT_NIGHTS[kind].min, tryP = { ...p, ext: picked ? picks : [...picks, { kind, nights: min }] };
    const d = picked ? now : derive(t, tryP), mine = d.ext.filter((x) => x.kind === kind);
    const ok = mine.length > 0;
    const reason = ok || full ? null : derive(t, { ...tryP, mon: undefined }).ext.some((x) => x.kind === kind) ? "month" : "far";
    const stop = mine[0]?.stop ?? null;
    // the nights this kind can take here: its range inside the stop's own; Coastal Living up to what its stops take
    let choices: number[] = [];
    if (ok && kind === "coast") {
      const most = derive(t, { ...tryP, ext: [...picks.filter((x) => x.kind !== kind), { kind, nights: EXT_NIGHTS.coast.max }] }).ext
        .filter((x) => x.kind === kind).reduce((a, x) => a + x.nights, 0);
      choices = COAST_CHOICES.filter((n) => n <= most);
    } else if (ok && stop) {
      const s = t.stopNights?.[stop], lo = Math.max(min, s?.min ?? 1), hi = Math.min(EXT_NIGHTS[kind].max, s?.max ?? EXT_NIGHTS[kind].max);
      for (let n = lo; n <= hi; n++) choices.push(n);
    }
    return { kind, picked, ok, full, stop, nights: mine.reduce((a, x) => a + x.nights, 0), choices,
      price: ok && !picked ? d.price.total - now.price.total : null, reason };
  });
}
/** The order "Add a stay after your trip" lists them in (DESIGN.md E4), and Coastal Living's night choices. */
const EXT_ORDER: ExtPick["kind"][] = ["wild", "hill", "well", "coast"];
const COAST_CHOICES = [2, 4, 7, 10, 14];
