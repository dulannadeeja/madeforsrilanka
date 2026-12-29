// Is the Kotiya 2.0 knowledge complete? (plan 2026-12-17 Phase 2, task 6b)
// Each message is "<check>: <detail>"; an empty list means the data is complete.
import type { Knowledge } from "./types";

const OPEN_SCORE = 50; // a stop "open" in a month scores at least this and is not closed (same rule as the drafts test)
const MAX_LEG = 360; // minutes: the longest road a new stop may need to reach a neighbour
const BEACH_MIN_THINGS = 5; // Coastal Living needs at least this many live things

export function checkKnowledge(k: Knowledge): string[] {
  const out: string[] = [];
  const stops = Object.entries(k.stops);

  for (const [id, s] of stops) {
    const rows = Object.values(s.months);
    if (Object.keys(s.months).length !== 12)
      out.push(`twelveMonths: ${id} has ${Object.keys(s.months).length} month rows, not 12`);
    else if (rows.every((m) => m.closed)) out.push(`notAllClosed: ${id} is closed in every month`);
    const { minNights: lo, idealNights: mid, maxNights: hi } = s;
    if (lo == null || mid == null || hi == null || !(lo <= mid && mid <= hi))
      out.push(`nightsOrder: ${id} has nights min ${lo}, ideal ${mid}, max ${hi}`);
  }

  // regions next to each other in some skeleton's stage order
  const next = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    (next.get(a) ?? next.set(a, new Set()).get(a)!).add(b);
  };
  for (const sk of Object.values(k.skeletons)) {
    for (let i = 1; i < sk.stages.length; i++) {
      link(sk.stages[i - 1].region, sk.stages[i].region);
      link(sk.stages[i].region, sk.stages[i - 1].region);
    }
  }
  for (const [id, s] of stops) {
    if (id === "airport") continue;
    const near = (o: string) => {
      const r = k.stops[o]?.region;
      return !!r && !!s.region && (r === s.region || !!next.get(s.region)?.has(r));
    };
    const ok = k.legs.some(
      (l) => l.allowed && l.minutes <= MAX_LEG && (l.a === id ? near(l.b) : l.b === id && near(l.a)),
    );
    if (!ok)
      out.push(
        `stopReachable: ${id} has no allowed leg of ${MAX_LEG} minutes or less to a stop in its own or a next region`,
      );
  }

  const open = (stop: string, m: number) => {
    const r = k.stops[stop]?.months[m];
    return !!r && !r.closed && r.score >= OPEN_SCORE;
  };
  for (const [id, sk] of Object.entries(k.skeletons)) {
    // the gateway (the airport) is where the guest lands, not a place to enjoy: its score does not count (as in the
    // drafts test), but it must not be closed
    for (const st of sk.stages.filter((g) => g.required)) {
      const here = stops.filter(([, s]) => s.region === st.region).map(([sid]) => sid);
      const ok = (sid: string, m: number) =>
        st.region === "gateway" ? !k.stops[sid]?.months[m]?.closed : open(sid, m);
      const shut = sk.months.filter((m) => !here.some((sid) => ok(sid, m)));
      if (shut.length)
        out.push(
          `skeletonMonthsOpen: ${id} lists months ${shut.join(",")} but no stop in required stage ${st.region} is open then`,
        );
    }
    if (!sk.plainLine?.trim()) out.push(`skeletonComplete: ${id} has an empty plain line`);
    if (!(sk.nights.min > 0) || sk.nights.max < sk.nights.min)
      out.push(`skeletonComplete: ${id} has nights min ${sk.nights.min}, max ${sk.nights.max}`);
    const need = sk.stages.filter((g) => g.required).reduce((n, g) => n + g.minNights, 0);
    if (need > sk.nights.min)
      out.push(`skeletonNightsFit: ${id} required stages need ${need} nights, more than its minimum ${sk.nights.min}`);
    const room = sk.stages.reduce((n, g) => n + g.maxNights, 0);
    if (room < sk.nights.max)
      out.push(`skeletonNightsFit: ${id} stages allow ${room} nights, fewer than its maximum ${sk.nights.max}`);
  }

  let coastal = 0;
  for (const [id, th] of Object.entries(k.things)) {
    // without a map point the day count has no detour for a thing near the stop left that morning, so it would count 0
    // minutes of driving (Dulan, 2026-12-29); hidden things too, as a trip day may still have one
    if (th.driveStop != null && (th.lat == null || th.lng == null))
      out.push(`mapPointWithDriveStop: ${id} has a nearest stop (${th.driveStop}) but no map point`);
    if (!th.live) continue;
    const feelings = Object.entries(th.tags)
      .filter(([tag, v]) => v === "primary" && k.tags[tag]?.kind === "feeling")
      .map(([tag]) => tag);
    if (feelings.length !== 1) out.push(`onePrimaryFeeling: ${id} has ${feelings.length} primary feelings`);
    if (feelings.includes("coastal")) coastal++;
  }
  if (coastal < BEACH_MIN_THINGS)
    out.push(
      `coastalHasThings: ${coastal} live things have Coastal Living as the main feeling, need ${BEACH_MIN_THINGS}`,
    );

  return out;
}
