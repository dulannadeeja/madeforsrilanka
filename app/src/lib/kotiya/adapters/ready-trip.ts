// Today's ready trip (Kotiya 1: TripDetail + the guest's Plan) as a Kotiya 2.0 Itinerary, so the independent
// checker can judge what Kotiya 1 builds (plan 2026-12-17, task 5). It reads what derive() gives the trip page,
// so the checker sees the same days, stays and things a guest sees.
import type { TripDetail } from "@/lib/data/trip";
import { derive, type Plan } from "@/lib/trips/plan";
import { dayLength } from "@/lib/trips/days";
import { DAY_LIMIT, DRIVE_LIMIT, REPLACES_DRIVE, thingLoad, type LoadData } from "@/lib/trips/day-load";
import type { Itinerary, ItineraryDay, ItineraryStay, DayItem } from "../types";
import type { Knowledge } from "../knowledge/types";
import { legOf } from "../knowledge/load";
import { ALGO_VERSION, RULES_VERSION, itineraryId } from "../version";
import { made } from "../ops";
import { slotDay } from "../schedule/slot-day";
import { loadData } from "../schedule/load";

/**
 * Which night of a stay each thing is on, as the trip page spreads them (spreadLoad in day-load.ts): the road is on
 * night 1, the biggest thing first, each to the first night with room, else the least loaded.
 */
function spread(ids: string[], len: number, from: string, to: string, t: TripDetail, road: number): number[] {
  const ld: LoadData = { legs: t.legs, coords: t.coords, things: t.experiences, points: t.costData?.acts };
  const nights = Array.from({ length: Math.max(1, len) }, (_, i) => ({ total: i ? 0 : road, drive: i ? 0 : road }));
  const at: number[] = ids.map(() => 0);
  ids
    .map((id, i) => ({ i, l: thingLoad(id, to, ld, from) }))
    .sort((p, q) => q.l.total - p.l.total)
    .forEach(({ i, l }) => {
      let j = nights.findIndex((x) => x.total + l.total <= DAY_LIMIT && x.drive + l.drive <= DRIVE_LIMIT);
      if (j < 0) j = nights.reduce((m, x, k) => (x.total < nights[m].total ? k : m), 0);
      nights[j].total += l.total;
      nights[j].drive += l.drive;
      at[i] = j;
    });
  return at;
}

/**
 * `openInstead`: each thing's nearby alternatives (seed/thing-chips.json, planner `openInstead`). A thing that is
 * closed in the guest's month is replaced by the first alternative open then, as the page tells the guest ("Open nearby
 * instead"; planner swapsFor). One with no open alternative stays in the trip, so the checker reports it.
 */
export function fromReadyTrip(
  t: TripDetail,
  p: Plan,
  month: number | null,
  k: Knowledge,
  openInstead: Record<string, string[] | undefined> = {},
): Itinerary {
  const d = derive(t, p);
  const closed = (id: string) => month != null && k.things[id]?.months != null && !k.things[id].months!.includes(month);
  const open = (id: string) => !!k.things[id] && !closed(id);
  const instead = (id: string) => (closed(id) ? ((openInstead[id] ?? []).find(open) ?? id) : id);
  const seen = new Set<string>();
  const stays: ItineraryStay[] = [];
  const days: ItineraryDay[] = [];
  let n = 0;
  let at: string | null = null;
  const stay = (stop: string, nights: number) => {
    const last = stays[stays.length - 1];
    if (last && last.stop === stop) last.nights += nights;
    else stays.push({ stop, nights, transport: "driver", hotel: null });
  };
  const drive = (from: string | null, stop: string) =>
    from && from !== stop ? (legOf(k, from, stop)?.minutes ?? 0) : 0;
  const info = (id: string) => t.experiences[id];
  const kd = loadData(k);
  const item = (id: string, kind: DayItem["kind"]): DayItem => ({
    thing: id,
    slot: info(id)?.slot ?? "any",
    minutes: k.things[id]?.minutes ?? 0,
    kind,
  });

  for (const r of d.rows) {
    // included things not removed, then extras the guest added (each on the first day that offers it): like thingsByDay
    // in plan.ts
    const inc = r.included.filter((id) => !p.drop.includes(id)).map(instead);
    const adds = r.addOns.filter((id) => p.adds.includes(id) && !seen.has(id) && (seen.add(id), true)).map(instead);
    const len = Math.max(1, dayLength(r.dayLabel)),
      moves = r.from !== r.to;
    const all = [...inc.map((id) => item(id, "included")), ...adds.map((id) => item(id, "extra"))];
    // like dayLoad: a day with the Ella train has no road
    const road = moves && !all.some((i) => REPLACES_DRIVE.has(i.thing)) ? drive(r.from, r.to) : 0;
    const on = spread(
      all.map((i) => i.thing),
      len,
      r.from,
      r.to,
      t,
      road,
    );
    for (let j = 0; j < len; j++) {
      n++;
      const from = j === 0 ? r.from : r.to;
      // slotDay writes the drive as counted: on the day into Ella with the train, the drive to the station, and the
      // train's minutes (WP1-08, audit A08; the trip page's tripFacts counts the train day the same way)
      days.push(
        slotDay({ n, stop: r.to, from, driveMin: drive(from, r.to), items: all.filter((_, i) => on[i] === j) }, k, kd),
      );
    }
    stay(r.to, dayLength(r.dayLabel));
    at = r.to;
  }
  // extensions after the trip (E2): each stay, its own thing on its first full day (the day after the drive there); the
  // wellness treatment is one a night from the arrival afternoon (E3): planned once (onceATrip), paid for each night
  const paidDays: Record<string, number> = {};
  for (const x of d.ext) {
    if (x.kind === "well" && x.thing) paidDays[x.thing] = x.nights;
    const on = x.kind === "well" ? 0 : Math.min(1, x.nights - 1);
    for (let j = 0; j < x.nights; j++) {
      n++;
      const from = j === 0 ? at : x.stop;
      const items = x.thing && j === on ? [item(instead(x.thing), "included")] : [];
      days.push(slotDay({ n, stop: x.stop, from, driveMin: drive(from, x.stop), items }, k, kd));
    }
    stay(x.stop, x.nights);
    at = x.stop;
  }
  // beach nights the guest added (Kotiya's `nd`): they go at the end, before the way to the airport
  for (const [b, nb] of d.beachParts) {
    for (let j = 0; j < nb; j++) {
      n++;
      const from = j === 0 ? at : b;
      days.push({ n, stop: b, from, driveMin: drive(from, b), items: [] });
    }
    stay(b, nb);
    at = b;
  }
  // the last day is always the drive to the airport (the page's "flight home" row; homeDrive in DayList.tsx)
  days.push({ n: n + 1, stop: "airport", from: at, driveMin: drive(at, "airport"), items: [] });

  const it = made(
    {
      source: {
        kind: "ready",
        trip: t.slug,
        variant: p.variant,
        ...(Object.keys(paidDays).length ? { paidDays } : {}),
      },
      name: t.name,
      plainLine: t.plainLine ?? "",
      start: null,
      month,
      totalNights: d.nights,
      stays,
      days,
      provisional: [],
      substitutions: [],
      unresolved: [],
      rulesVersion: RULES_VERSION,
      dataVersion: k.version,
      algoVersion: ALGO_VERSION,
    },
    "ready",
    `ready ${t.slug} ${p.variant}`,
  );
  return { id: itineraryId(it), ...it };
}
