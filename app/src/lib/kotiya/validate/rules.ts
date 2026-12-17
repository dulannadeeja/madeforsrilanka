// The hard rules of the independent checker (plan 2026-12-17, task 4). Each rule reads only the
// Itinerary, the Knowledge and the Guest: it never calls the engine that built the trip (S10-06).
import type { Itinerary } from "../types";
import type { Knowledge } from "../knowledge/types";
import { legOf } from "../knowledge/load";
import { RULES } from "@/lib/kotiya-rules";
import { DAY_LIMIT, DRIVE_LIMIT, REPLACES_DRIVE, spreadLoad, thingLoad, type LoadData } from "@/lib/trips/day-load";
import type { Leg } from "@/lib/trips/days";

// ages: empty list = no age check, so planners must always send every guest's age
export type Guest = { ages: number[]; month: number | null; nights: number; mustDo: string[] };

export type HardRule = {
  id: string;
  kind: "hard" | "conditional";
  says: string;
  // a requirement id of research/kotiya-2/chatgpt-207-decisions-2026-12-16.md, or a dated decisions.md line
  decided: string;
  // where it fails ("" lines are never returned): a stop, a thing or "day N"
  check: (it: Itinerary, k: Knowledge, g: Guest) => string[];
};

/** The stay "says why" (the Itinerary has no reason field): `provisional` holds "<stop>: <reason>". */
const whyGiven = (it: Itinerary, id: string) => it.provisional.some((p) => p.startsWith(id + ":") && p.slice(id.length + 1).trim() !== "");

const nightsAt = (it: Itinerary) => {
  const n: Record<string, number> = {};
  for (const s of it.stays) n[s.stop] = (n[s.stop] ?? 0) + s.nights;
  return n;
};

const thingsOf = (it: Itinerary) => it.days.flatMap((d) => d.items.map((i) => ({ id: i.thing, day: d.n, stop: d.stop })));

/** The day's data in the shape the trip page counts with (day-load.ts): legs both ways, the stops' coordinates and the things' map points. */
function loadData(k: Knowledge): LoadData {
  const legs: Record<string, Leg> = {};
  for (const l of k.legs) { legs[l.a + "|" + l.b] = { km: l.km, minutes: l.minutes }; legs[l.b + "|" + l.a] = { km: l.km, minutes: l.minutes }; }
  const things: LoadData["things"] = {};
  for (const x of Object.values(k.things)) things[x.id] = { timeText: x.timeText, driveStop: x.driveStop, driveMinutes: x.driveMinutes };
  const coords: LoadData["coords"] = {}, points: NonNullable<LoadData["points"]> = {};
  for (const s of Object.values(k.stops)) coords[s.id] = s.lat != null && s.lng != null ? [s.lat, s.lng] : null;
  for (const x of Object.values(k.things)) points[x.id] = { lat: x.lat, lng: x.lng };
  return { legs, coords, things, points };
}

const moves = (it: Itinerary) => it.days.filter((d) => d.from && d.from !== d.stop);

export const HARD: HardRule[] = [
  {
    id: "nightsAddUp", kind: "hard", decided: "S07-15",
    says: "The nights of all stays add up to the trip's nights.",
    check: (it) => (it.stays.reduce((a, s) => a + s.nights, 0) === it.totalNights ? [] : ["totalNights"]),
  },
  {
    id: "askedNights", kind: "hard", decided: "S07-15",
    says: "The trip has the nights the guest asked for.",
    check: (it, _k, g) => (it.totalNights === g.nights ? [] : ["totalNights"]),
  },
  {
    id: "knownStops", kind: "hard", decided: "S10-10",
    says: "Every stop in the trip is a stop we know.",
    check: (it, k) => [...new Set([...it.stays.map((s) => s.stop), ...it.days.flatMap((d) => [d.stop, ...(d.from ? [d.from] : [])])])].filter((s) => !k.stops[s]),
  },
  {
    id: "stopNights", kind: "conditional", decided: "S02-04, S02-05, S07-02",
    says: "Nights at a stop stay between its minimum and maximum. Over the maximum only when the maximum is not strict and the stay says why.",
    check: (it, k) => Object.entries(nightsAt(it)).filter(([id, n]) => {
      const s = k.stops[id];
      if (!s) return false;
      if (s.minNights != null && n < s.minNights) return true;
      return s.maxNights != null && n > s.maxNights && (s.maxStrict || !whyGiven(it, id));
    }).map(([id]) => id),
  },
  {
    id: "legAllowed", kind: "hard", decided: "S05-02",
    says: "Every move between stops uses a road leg that is allowed.",
    check: (it, k) => moves(it).filter((d) => !legOf(k, d.from as string, d.stop)?.allowed).map((d) => `day ${d.n}`),
  },
  {
    id: "dayLimit", kind: "hard", decided: "S05-03, S05-05, decisions.md 2026-12-17 point 5",
    says: `A day is at most ${DAY_LIMIT / 60} hours and has at most ${DRIVE_LIMIT / 60} hours of driving (a day to or from the airport is exempt).`,
    check: (it, k) => {
      const d0 = loadData(k);
      return it.days.filter((d) => {
        if (d.stop === "airport" || d.from === "airport") return false;
        // "free" is protected free time, not a thing: the trip page has no such item, so it adds no load and is skipped.
        const used = d.items.filter((i) => i.kind !== "free");
        // like dayLoad in day-load.ts: a day with the Ella train has no road (the bags go by road, the guest by train)
        const train = used.some((i) => REPLACES_DRIVE.has(i.thing));
        const road = d.from && d.from !== d.stop && !train ? (legOf(k, d.from, d.stop)?.minutes ?? 0) : 0;
        const loads = used.map((i) => thingLoad(i.thing, d.stop, d0, d.from ?? undefined));
        return spreadLoad(road, loads, 1).over;
      }).map((d) => `day ${d.n}`);
    },
  },
  {
    id: "openInMonth", kind: "hard", decided: "S06-07",
    says: "No thing is planned in a month it is closed, and no stop in a month it is closed.",
    check: (it, k) => {
      const m = it.month;
      if (m == null) return [];
      const things = thingsOf(it).filter((x) => {
        const t = k.things[x.id];
        if (!t) return false;
        // Kotiya 2 month rows win (rafting is open all year, Dulan 2026-12-17); Kotiya 1 months are the fallback
        if (Object.keys(t.monthScores).length) return !!t.monthScores[m]?.closed;
        return t.months != null && !t.months.includes(m);
      }).map((x) => x.id);
      const stops = it.stays.filter((s) => k.stops[s.stop]?.months[m]?.closed).map((s) => s.stop);
      return [...new Set([...things, ...stops])];
    },
  },
  {
    id: "ageLimit", kind: "hard", decided: "S09-07",
    says: "No guest is younger than the minimum age of a thing in the trip.",
    check: (it, k, g) => {
      const youngest = g.ages.length ? Math.min(...g.ages) : Infinity;
      return [...new Set(thingsOf(it).map((x) => x.id))].filter((id) => { const a = k.things[id]?.minAge; return a != null && youngest < a; });
    },
  },
  {
    id: "beachStay", kind: "hard", decided: "decisions.md 2026-12-11",
    says: `At most ${RULES.beachStay.value} nights in one beach stop.`,
    check: (it, k) => Object.entries(nightsAt(it)).filter(([id, n]) => k.stops[id]?.kind === "beach" && n > RULES.beachStay.value).map(([id]) => id),
  },
  {
    id: "mustDoKept", kind: "hard", decided: "S09-12",
    says: "Every must-do is in the trip, or the trip says why it is not.",
    check: (it, _k, g) => {
      const inTrip = new Set([...thingsOf(it).map((x) => x.id), ...it.stays.map((s) => s.stop)]);
      return g.mustDo.filter((id) => !inTrip.has(id) && !whyGiven(it, id));
    },
  },
];
