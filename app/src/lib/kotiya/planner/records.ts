// The typed records and lines of the shown options that point at other options or at the search's proof (WP1-14,
// WP1-16, audit C). Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { PlanOption } from "../explain/explain";
import type { Knowledge } from "../knowledge/types";
import type { MissReason, Unresolved } from "../types";
import { logged } from "../ops";
import { FIRST_TILE_STOPS, firstTileKey, hasFirstTileStop, stopKey } from "../validate/rules";
import { budgetCut, type Acc, type Cand } from "./budget";
import type { Asked } from "./asked";
import { FIRST_NOT_CHECKED } from "./gate";
import type { Policy } from "./policy";

/**
 * The records said again for what is shown; `firstFits`: a checked trip keeps the first choice; `needs`: the longer
 * trip has the stop and it does not fit at the asked nights (a guest line says so only while the longer trip ships:
 * lines.ts).
 */
export function sayRecords(
  k: Knowledge,
  acc: Acc,
  pol: Policy,
  st: Asked,
  options: PlanOption[],
  byId: Map<string, Cand>,
  shown: Cand | null,
  needsMore: (s: string) => boolean,
): { options: PlanOption[]; firstFits: boolean; needs: (s: string) => boolean } {
  const { tile, thin, stays } = pol;
  // A shown trip without a stop for the first tile says the truth when another shown option has one: its typed record
  // is otherOption, not "no trip … fits" (WP1-16: Best match that keeps a must-do in place of the first choice; also
  // the "most places" and longer trips of WP1-14, whose record said no trip fits while Best match had the stop).
  if (tile && FIRST_TILE_STOPS[tile]) options = firstTileOtherOption(k, tile, options, byId);
  // "No trip that stays near it fits" only when proven (audit C; Dulan 2026-12-28, "Search longer"): a checked trip
  // with a stop for it makes it notWithOthers ("does not fit in this trip with your other answers"); a search for it
  // that was cut or trimmed (audit C review I1) makes it notChecked, and its line says we did not get to check (a thin
  // trip, with the stop and nothing planned for the tile, does not keep the first choice: Dulan 2026-12-27, "Park only
  // if activity"; so it is no trip that fits)
  const firstFits = !!tile && st.cands.some((c) => hasFirstTileStop(c.it.stays, k, tile) && !thin(c));
  if (tile && (firstFits || budgetCut(acc) || acc.firstTrimmed))
    options = firstTileProven(tile, firstFits, options, byId);
  // Each shown trip says why it lacks an asked stop ("stop <id>: …" and a typed record, as includedStops reads it):
  // needsNights only for a stop that does not fit at the asked nights and that the shown longer trip has (WP1-14 review
  // 2).
  const needs = (s: string) => !!shown && stays(shown, s) && needsMore(s);
  options = stopRecords(pol, st, options, byId, shown, needs);
  return { options, firstFits, needs };
}

/** The first tile's record becomes otherOption ("another option has it") where another shown option has its stop. */
function firstTileOtherOption(
  k: Knowledge,
  tile: string,
  options: PlanOption[],
  byId: Map<string, Cand>,
): PlanOption[] {
  const fk = firstTileKey(tile);
  const hasStop = (o: PlanOption) => hasFirstTileStop(o.itinerary.stays, k, tile);
  return options.map((o) => {
    if (hasStop(o) || !options.some((x) => x !== o && hasStop(x))) return o;
    if (!o.itinerary.unresolved.some((u) => u.kind === "firstTile" && u.ref === tile && u.reason === "noTripFits"))
      return o;
    const c = byId.get(o.itinerary.id)!;
    const it = logged(
      c.it,
      {
        ...c.it,
        provisional: c.it.provisional.map((x) =>
          x.startsWith(`${fk}:`)
            ? `${fk}: does not fit in this trip with your other answers; another option has it`
            : x,
        ),
        unresolved: c.it.unresolved.map((u): Unresolved =>
          u.kind === "firstTile" && u.ref === tile ? { ...u, reason: "otherOption" } : u,
        ),
      },
      "records firstTile otherOption",
    );
    byId.set(it.id, { ...c, it });
    return { ...o, itinerary: it };
  });
}

/** The first tile's "no trip fits" becomes notWithOthers (a checked trip keeps it) or notChecked (search cut). */
function firstTileProven(
  tile: string,
  firstFits: boolean,
  options: PlanOption[],
  byId: Map<string, Cand>,
): PlanOption[] {
  const fk = firstTileKey(tile);
  const why: MissReason = firstFits ? "notWithOthers" : "notChecked";
  const line = firstFits ? "does not fit in this trip with your other answers" : FIRST_NOT_CHECKED;
  return options.map((o) => {
    if (!o.itinerary.unresolved.some((u) => u.kind === "firstTile" && u.ref === tile && u.reason === "noTripFits"))
      return o;
    const c = byId.get(o.itinerary.id)!;
    const it = logged(
      c.it,
      {
        ...c.it,
        provisional: c.it.provisional.map((x) => (x.startsWith(`${fk}:`) ? `${fk}: ${line}` : x)),
        unresolved: c.it.unresolved.map((u): Unresolved =>
          u.kind === "firstTile" && u.ref === tile && u.reason === "noTripFits" ? { ...u, reason: why } : u,
        ),
      },
      `records firstTile ${why}`,
    );
    byId.set(it.id, { ...c, it });
    return { ...o, itinerary: it };
  });
}

/** Each shown trip's record and line for each asked stop it lacks. */
function stopRecords(
  pol: Policy,
  st: Asked,
  options: PlanOption[],
  byId: Map<string, Cand>,
  shown: Cand | null,
  needs: (s: string) => boolean,
): PlanOption[] {
  const { missingAt, canStay } = pol;
  const { fitsAsked, triedAlone } = st;
  return options.map((o) => {
    const c = byId.get(o.itinerary.id)!;
    const miss = missingAt(c);
    if (!miss.length) return o;
    // the reason of each missing stop: needsNights; otherOption (another shown option stays there, WP1-14 review 3);
    // then, with proof only (audit C): noTripFits for a stop no one can stay at, or tried alone in a search that was
    // not cut, with no trip; notWithOthers for a stop some trip at the asked nights stays at; else notChecked (the
    // search did not get to it)
    const why = (s: string): MissReason =>
      needs(s) && c !== shown
        ? "needsNights"
        : options.some(
              (x) => x.itinerary.id !== o.itinerary.id && x.itinerary.stays.some((y) => y.stop === s && y.nights > 0),
            )
          ? "otherOption"
          : fitsAsked.has(s)
            ? "notWithOthers"
            : !canStay(s) || triedAlone.has(s)
              ? "noTripFits"
              : "notChecked";
    const LINE: Partial<Record<MissReason, string>> = {
      needsNights: "needs more nights than asked; the longer trip has it",
      otherOption: "does not fit in this trip with your other answers; another option has it",
      notWithOthers: "does not fit in this trip with your other answers",
      noTripFits: "no trip with a night here fits your answers",
      notChecked: "we did not get to check a night here; ask our crew",
    };
    const it = logged(
      c.it,
      {
        ...c.it,
        provisional: [...c.it.provisional, ...miss.map((s) => `${stopKey(s)}: ${LINE[why(s)]}`)],
        unresolved: [...c.it.unresolved, ...miss.map((s): Unresolved => ({ kind: "include", ref: s, reason: why(s) }))],
      },
      "records include",
    );
    byId.set(it.id, { ...c, it });
    return { ...o, itinerary: it };
  });
}
