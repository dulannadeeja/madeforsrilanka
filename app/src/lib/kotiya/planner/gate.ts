// The final check over the options as they ship (audit G). Split out of plan.ts (Phase B, 2026-12-29; no change).
import type { PlanOption } from "../explain/explain";
import type { Knowledge } from "../knowledge/types";
import { guestOf, type Profile } from "../profile/profile";
import type { MissReason, Unresolved } from "../types";
import { logged } from "../ops";
import { firstTileKey, hasFirstTileStop, stopKey } from "../validate/rules";
import { validateResult, type SearchEvidence, type SearchRun } from "../validate/result";
import type { Acc } from "./budget";

/** The first tile's line when the search was cut before it could prove that no trip with its stop fits (audit C). */
export const FIRST_NOT_CHECKED = "we did not get to check every trip with a stay near it; ask our crew";

/**
 * The final check over the options as they ship (audit G): `validateResult` with the guest's full answers. A failing
 * option is dropped with a diagnostic, and the rest checked again until none fails; a failing Best match drops every
 * option. Exported for the regression test (audit-g-final-gate.test.ts).
 */
export function finalGate(
  options: PlanOption[],
  k: Knowledge,
  p: Profile,
  acc: Pick<Acc, "diagnostics">,
  ev: SearchEvidence,
  run: SearchRun,
): PlanOption[] {
  let dropped = false;
  for (;;) {
    if (!options.length) return options;
    // after a drop, a record that pointed at the dropped option is said again from what is shown (reviewer M1): Best
    // match is not thrown away for a line about another trip
    if (dropped) options = options.map((o) => repoint(o, options, k, ev));
    const v = validateResult(options, k, guestOf({ ...p, nights: options[0].itinerary.totalNights }), ev, run);
    if (!v.length) return options;
    const bad = new Set(v.map((x) => x.option));
    for (const i of [...bad].sort((x, y) => x - y)) {
      const o = options[i];
      acc.diagnostics.push({
        stage: "validate",
        at: `final check, ${o.role} ${o.itinerary.id}`,
        detail: `dropped: ${v
          .filter((x) => x.option === i)
          .map((x) => `${x.rule} at ${x.at}`)
          .join("; ")}`,
      });
    }
    if (bad.has(0)) {
      acc.diagnostics.push({
        stage: "validate",
        at: "final check",
        detail: "Best match failed the final check: no option is shown",
      });
      return [];
    }
    options = options.filter((_, i) => !bad.has(i));
    dropped = true;
  }
}

/**
 * A shown option's records that point at another option ("another option has it", "the longer trip has it"), said again
 * when no shown option has it any more (a dropped option had it), from the search's evidence (audit C): notWithOthers
 * ("does not fit in this trip with your other answers": a trip that had it failed the final check), noTripFits only for
 * a stop tried alone in a search that was not cut, notChecked when the search was cut.
 */
function repoint(o: PlanOption, os: PlanOption[], k: Knowledge, ev: SearchEvidence): PlanOption {
  const others = os.filter((x) => x !== o);
  const stayAt = (x: PlanOption, s: string) => x.itinerary.stays.some((y) => y.stop === s && y.nights > 0);
  const gone = (u: Unresolved) =>
    (u.kind === "include" && u.reason === "otherOption" && !others.some((x) => stayAt(x, u.ref))) ||
    (u.kind === "include" &&
      u.reason === "needsNights" &&
      !others.some((x) => x.longer != null && x.itinerary.totalNights > o.itinerary.totalNights && stayAt(x, u.ref))) ||
    (u.kind === "firstTile" &&
      u.reason === "otherOption" &&
      !others.some((x) => hasFirstTileStop(x.itinerary.stays, k, u.ref)));
  const moved = o.itinerary.unresolved.filter(gone);
  if (!moved.length) return o;
  const keyOf = (u: Unresolved) => (u.kind === "include" ? stopKey(u.ref) : firstTileKey(u.ref));
  const reasonOf = (u: Unresolved): MissReason =>
    u.kind === "firstTile"
      ? ev.firstFits
        ? "notWithOthers"
        : ev.cut || !ev.firstChecked
          ? "notChecked"
          : "noTripFits"
      : ev.fits.includes(u.ref)
        ? "notWithOthers"
        : ev.alone.includes(u.ref)
          ? "noTripFits"
          : "notChecked";
  const lines = new Map(
    moved.map((u) => [
      keyOf(u),
      reasonOf(u) === "notChecked"
        ? u.kind === "include"
          ? "we did not get to check a night here; ask our crew"
          : FIRST_NOT_CHECKED
        : reasonOf(u) === "noTripFits"
          ? // the words of the records step for the same reason (WP2-05 part 2 review: the line says its record)
            u.kind === "include"
            ? "no trip with a night here fits your answers"
            : "no trip with a night at a stop for it fits the answers"
          : "does not fit in this trip with your other answers",
    ]),
  );
  const it = logged(
    o.itinerary,
    {
      ...o.itinerary,
      unresolved: o.itinerary.unresolved.map((u): Unresolved => (gone(u) ? { ...u, reason: reasonOf(u) } : u)),
      provisional: o.itinerary.provisional.map((x) => {
        const key = x.slice(0, x.indexOf(":"));
        return lines.has(key) ? `${key}: ${lines.get(key)}` : x;
      }),
    },
    "gate repoint",
  );
  return { ...o, itinerary: it };
}
