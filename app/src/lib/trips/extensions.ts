/**
 * Extensions after a ready trip (switchover plan §5, E1; decisions.md 2026-12-30, EQ1–EQ7). A ready trip is never
 * shorter and never loses a fixed part; a guest can add up to 2 extensions after it, a sea one last.
 */
import { dayLength, dayPlaces, isDeparture, leg, type Day, type LatLng, type Leg } from "./days";
import { DRIVE_LIMIT } from "./day-load";

/** wild = wildlife, hill = hill country, well = wellness (an Ayurveda stay), coast = Coastal Living, beach = beach nights. */
/** "home": one night by the airport after a last extension stay over a light airport day's drive from it (Dulan
 * 2026-12-31, WP3 fix 6, "Last night by the airport"); never picked by the guest, never in the link. */
export type ExtKind = "wild" | "hill" | "well" | "coast" | "beach" | "home";
export const EXT_KINDS: ExtKind[] = ["wild", "hill", "well", "coast", "beach"];
/** The sea ones: at most one of them, and always last (EQ5). */
export const SEA_KINDS: ExtKind[] = ["coast", "beach"];
/** At most 2 extensions on one trip (EQ5). */
export const MAX_EXTENSIONS = 2;
/** The nights a guest can pick (EQ4). A stop's own nights rule can narrow them. */
export const EXT_NIGHTS: Record<ExtKind, { min: number; max: number }> = {
  wild: { min: 2, max: 3 },
  hill: { min: 2, max: 4 },
  well: { min: 3, max: 7 },
  coast: { min: 2, max: 14 },
  beach: { min: 1, max: 14 },
  home: { min: 1, max: 1 },
};

/** The extensions of a trip's own main kind (EQ1, EQ3): a beach trip gets no sea extension, and so on. */
const OWN_KIND: Record<string, ExtKind[]> = { wild: ["wild"], tea: ["hill"], ayur: ["well"], beach: ["coast", "beach"] };

/** The extensions a trip may offer, by its main feeling (`trips.main_feel`). */
export function extKinds(mainFeel: string | null): ExtKind[] {
  const own = OWN_KIND[mainFeel ?? ""] ?? [];
  return EXT_KINDS.filter((k) => !own.includes(k));
}

/** A fixed part of a ready trip: a stop in its order, with its own nights and the things it includes. */
export type FixedPart = { stop: string; nights: number; things: string[] };

/**
 * A ready trip's fixed parts: its stops in order, their own nights and their included things (E1). The trip's days in
 * the database are these parts; nothing a guest picks on the trip page may take one away.
 */
export function fixedParts(days: Day[]): FixedPart[] {
  const own = days.length && isDeparture(days[days.length - 1]) ? days.slice(0, -1) : days;
  const places = dayPlaces(own);
  const parts: FixedPart[] = [];
  own.forEach((d, i) => {
    const stop = places[i][1], last = parts[parts.length - 1];
    if (last && last.stop === stop) {
      last.nights += dayLength(d.dayLabel);
      last.things.push(...d.included);
    } else parts.push({ stop, nights: dayLength(d.dayLabel), things: [...d.included] });
  });
  return parts;
}

/**
 * Whether a trip as the guest has it keeps every fixed part: the same stops in the same order at the start, each with at
 * least its own nights. Things are not compared: the guest may take out an included activity (`drop`) or a hard climb.
 */
export function keepsFixed(fixed: FixedPart[], now: FixedPart[]): boolean {
  // Soft Landing's first night by the airport comes before Day 1 (Dulan 2026-12-15): the fixed parts start after it
  const at = now[0]?.stop === "airport" && fixed[0]?.stop !== "airport" ? now.slice(1) : now;
  return fixed.every((f, i) => at[i]?.stop === f.stop && at[i].nights >= f.nights);
}

/** An extension the guest picked: its kind and nights (the link's `ext=wild:2,coast:4`). Beach nights stay `nd`. */
export type ExtPick = { kind: Exclude<ExtKind, "beach" | "home">; nights: number };
/** One stay of an extension: where, how many nights, and the thing it is for (included, its ticket in the price). */
export type ExtPart = { kind: ExtKind; stop: string; nights: number; thing: string | null };

/** The night by the airport after the extensions (kind "home", priced as any night there). */
export const HOME_NIGHT: ExtPart = { kind: "home", stop: "airport", nights: 1, thing: null };

/**
 * Where each extension can go, in order of choice (builder's choice, 2026-12-30, to confirm with Dulan): the first that
 * fits is taken. Coastal Living spreads its nights over its stops in this order (EQ9: Ahangama, Hiriketiya, Tangalle).
 */
export const EXT_STOPS: Record<ExtPick["kind"], { stop: string; thing: string | null }[]> = {
  wild: [{ stop: "udawalawe", thing: "udawalawe" }, { stop: "yala", thing: "yala" }],
  hill: [{ stop: "ella", thing: "nine-arches" }, { stop: "nuwara", thing: "tea" }],
  well: [{ stop: "bentota", thing: "ayurveda-at-hotel" }, { stop: "galle", thing: "ayurveda-at-hotel" }],
  coast: [{ stop: "ahangama", thing: null }, { stop: "hiriketiya", thing: null }, { stop: "tangalle", thing: null }],
};

/** What extParts reads from the trip page's data. */
export type ExtData = {
  mainFeel: string | null;
  experiences: Record<string, { months: number[] | null; hidden: boolean } | undefined>;
  legs: Record<string, Leg>;
  coords: Record<string, LatLng | null>;
  /** Each stop's own nights rule (places.min_nights, max_nights); a stop without one keeps the extension's nights. */
  stopNights?: Record<string, { min: number; max: number }>;
};

/** The link's `ext=wild:2,coast:4` → picks (unknown kinds and bad nights are dropped; tidied by extParts). */
export function readExt(s: string | null): ExtPick[] {
  const out: ExtPick[] = [];
  for (const pair of (s ?? "").split(",")) {
    const [k, n] = pair.split(":"), nights = Number(n);
    if (k in EXT_STOPS && Number.isInteger(nights) && nights >= 1 && nights <= 14) out.push({ kind: k as ExtPick["kind"], nights });
  }
  return out;
}

/** The picks as the link writes them (`wild:2,coast:4`). */
export const extQuery = (picks: ExtPick[]) => picks.map((x) => `${x.kind}:${x.nights}`).join(",");

/**
 * The extensions' stays after the trip (E2): the kinds this trip offers, each once, at most 2, the sea one last (EQ5).
 * Each goes to the first stop of its list that the trip has not slept at, whose thing runs in the guest's month and is
 * not hidden and not in the trip already, that is at most a 6-hour drive from where the guest is (the long-day rule), and,
 * for the last stay, at most 6 hours from the airport (checked with Kotiya 2.0's checker, E2c); its nights stay inside
 * both its own range (EQ4) and the stop's. An extension with no such stop is left out. Kotiya 2.0's checker judges
 * the joined trip too (E2c).
 */
export function extParts(t: ExtData, picks: ExtPick[], own: Record<string, number>, end: string, month?: number, have: string[] = []): ExtPart[] {
  const offered = extKinds(t.mainFeel), seen = new Set<string>();
  const wanted = picks.filter((x) => offered.includes(x.kind) && !seen.has(x.kind) && (seen.add(x.kind), true));
  const ordered = [...wanted.filter((x) => !SEA_KINDS.includes(x.kind)), ...wanted.filter((x) => SEA_KINDS.includes(x.kind))].slice(0, MAX_EXTENSIONS);
  const parts: ExtPart[] = [], used = new Set(Object.keys(own));
  let at = end;
  const reach = (stop: string) => { const l = leg(at, stop, t.legs, t.coords); return !!l && l.minutes <= DRIVE_LIMIT; };
  // its thing runs in the month, is not hidden, and is not already in the trip (Kotiya's once-a-trip rule: no second tea factory)
  const runs = (id: string | null) => {
    const x = id ? t.experiences[id] : null;
    return !id || (!!x && !x.hidden && !have.includes(id) && (month === undefined || !x.months || x.months.includes(month)));
  };
  // the way home: the last stay is at most a 6-hour drive from the airport (E2c: Ella is 7 hours, too far for the last day)
  const home = (stop: string) => { const l = leg(stop, "airport", t.legs, t.coords); return !!l && l.minutes <= DRIVE_LIMIT; };
  const range = (kind: ExtKind, stop: string) => {
    const k = EXT_NIGHTS[kind], s = t.stopNights?.[stop];
    return { min: Math.max(k.min, s?.min ?? 1), max: Math.min(k.max, s?.max ?? k.max) };
  };
  for (const pick of ordered) {
    if (pick.kind === "coast") {
      const room = EXT_STOPS.coast.filter((c) => !used.has(c.stop));
      let left = Math.min(Math.max(pick.nights, EXT_NIGHTS.coast.min), EXT_NIGHTS.coast.max);
      const coast: ExtPart[] = [];
      for (const c of room) {
        if (left <= 0) break;
        if (!reach(c.stop)) break;
        const r = range("coast", c.stop), n = Math.min(left, r.max);
        if (n < Math.min(r.min, left)) break;
        coast.push({ kind: "coast", stop: c.stop, nights: n, thing: null });
        left -= n;
        at = c.stop;
      }
      // a last coast stop of 1 night takes one from the one before (no 1-night stays, as beachPlan)
      const L = coast.length;
      if (L > 1 && coast[L - 1].nights === 1 && coast[L - 2].nights > 2) { coast[L - 2].nights--; coast[L - 1].nights++; }
      for (const c of coast) { used.add(c.stop); parts.push(c); }
      continue;
    }
    const last = pick === ordered[ordered.length - 1];
    const c = EXT_STOPS[pick.kind].find((s) => !used.has(s.stop) && runs(s.thing) && reach(s.stop) && (!last || home(s.stop))
      && range(pick.kind, s.stop).min <= range(pick.kind, s.stop).max);
    if (!c) continue;
    const r = range(pick.kind, c.stop);
    parts.push({ kind: pick.kind, stop: c.stop, nights: Math.min(Math.max(pick.nights, r.min), r.max), thing: c.thing });
    used.add(c.stop);
    at = c.stop;
  }
  // a coast extension that could not be placed leaves a land one last: it must reach the airport too
  while (parts.length && !home(parts[parts.length - 1].stop)) {
    const k = parts[parts.length - 1].kind;
    while (parts.length && parts[parts.length - 1].kind === k) parts.pop();
  }
  return parts;
}
