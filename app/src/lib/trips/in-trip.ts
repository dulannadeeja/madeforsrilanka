import { dayTitle } from "./month-words";
import type { TripDetail } from "@/lib/data/trip";
import { derive, type Plan } from "./plan";
import type { SayInTrip } from "@/i18n/say";

/** One line of the guest's trip: a day, or a few days at one place ("Day 4–5"). */
export type TripDayLine = { first: number; last: number; label: string; place: string; title: string; effort: string; things: string[]; note: string | null };

const span = (label: string): [number, number] | null => {
  const m = label.match(/(\d+)(?:–(\d+))?/);
  return m ? [+m[1], m[2] ? +m[2] : +m[1]] : null;
};

/**
 * The booked trip, day by day, built from the same plan the guest booked (shorter trips, extra beach nights,
 * the flight home). Like the trip page, the last day is the drive to the airport. Things listed are the tickets included (less any the guest removed) plus the extras the guest added.
 * Words made here (the extra beach nights, the airport day) come from messages ("InTrip"); day titles and places come from the content.
 */
export function bookedDays(t: TripDetail, plan: Plan, say: SayInTrip): TripDayLine[] {
  const v = derive(t, plan), name = (id: string) => t.places[id]?.name ?? id, exp = (id: string) => t.experiences[id]?.name ?? say("activity"); // hidden things keep their name; never a raw id
  const L: TripDayLine[] = [];
  for (const r of v.rows) {
    const s = span(r.dayLabel);
    if (!s) continue;
    const things = [...r.included.filter((id) => !v.drop.includes(id)), ...r.addOns.filter((id) => plan.adds.includes(id))].map(exp);
    L.push({ first: s[0], last: s[1], label: r.dayLabel, place: name(r.to), title: dayTitle(r, plan.mon, say as (k: string) => string), effort: r.effort, things, note: r.note ?? null });
  }
  // Extensions after the trip (E2), one line per stay, before any beach nights; their own thing is included.
  for (const x of v.ext) {
    const last = x.first + x.nights - 1;
    L.push({ first: x.first, last, label: x.nights > 1 ? say("days", { first: x.first, last }) : say("day", { n: x.first }), place: name(x.stop),
      title: say("extNights", { kind: x.kind, n: x.nights }), effort: "Easy", things: x.thing ? [exp(x.thing)] : [], note: null });
  }
  // Extra beach nights, one line per beach (at most 6 nights in one, Dulan 2026-12-11).
  let first = v.nights - v.beach + 1;
  for (const [place, n] of v.beachParts) {
    const last = first + n - 1;
    L.push({ first, last, label: n > 1 ? say("days", { first, last }) : say("day", { n: first }), place: v.beachParts.length > 1 ? name(place) : say(v.east ? "eastCoast" : "southCoast"),
      title: say("seaNights", { n }), effort: "Easy", things: [], note: null });
    first = last + 1;
  }
  // The last day is always the drive to the airport (as on the trip page).
  const fly = v.nights + 1;
  L.push({ first: fly, last: fly, label: say("day", { n: fly }), place: say("airport"), title: plan.fly ? say("flyOn") : v.departure?.title ?? say("flyHome"),
    effort: "Easy", things: [], note: null });
  return L;
}

/** Where the guest is in the trip on a given Sri Lanka date (YYYY-MM-DD). Day 1 is the arrival date. */
export function tripMoment(arrival: string, today: string, days: TripDayLine[]) {
  const day = Math.round((Date.parse(today + "T00:00:00Z") - Date.parse(arrival + "T00:00:00Z")) / 86400_000) + 1;
  const total = days.reduce((m, d) => Math.max(m, d.last), 0);
  if (day < 1) return { when: "before" as const, inDays: 1 - day, day: 0, total, today: null };
  if (day > total) return { when: "after" as const, inDays: 0, day, total, today: null };
  return { when: "during" as const, inDays: 0, day, total, today: days.find((d) => d.first <= day && day <= d.last) ?? null };
}
