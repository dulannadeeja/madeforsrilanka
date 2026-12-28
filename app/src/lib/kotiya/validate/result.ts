// The checker over the whole result (audit G, 2026-12-28): every shipped option, with its final records, passes the hard rules at
// its own nights, and the records that point at the other shown options are true. Like rules.ts, it reads only the options, the
// Knowledge and the Guest: it never calls the engine that built them (S10-06).
// The single-trip rules take "another option has it" and "needs more nights" as given (corrupt/cases.ts LIMITS): one trip cannot
// prove them. Here the other shown options are known, so these records are tested.
import type { Itinerary } from "../types";
import type { Knowledge } from "../knowledge/types";
import { hasFirstTileStop, type Guest } from "./rules";
import { validate, type Violation } from "./validate";

/** What the result checker reads of a shown option (structural: no import of the planner's types). `longer`: the option adds nights
 * for asked stops (WP1-14). */
export type ShownOption = { itinerary: Itinerary; longer?: unknown };
/**
 * What the search found, carried in the result (audit C, 2026-12-28): flags the checker reads; it never runs the search again.
 * `cut`: the work budget or the time limit stopped a part of the search; `alone`: asked stops tried alone at the asked nights in a
 * search that was not cut or trimmed, with no trip; `fits`: asked stops some checked trip stays at; `firstFits`: some checked trip
 * has a stop for the first tile; `firstChecked`: no search for a trip with a first-tile stop was cut or trimmed (beam,
 * candidateLimit: audit C review I1); `nights`: the guest's asked nights, at which `alone` was tried (null: none asked, any nights).
 * The checker does not trust it blindly: the evidence rules below test it against what the result shows (audit C review I2).
 */
export type SearchEvidence = { cut: boolean; alone: string[]; fits: string[]; firstFits: boolean; firstChecked: boolean; nights: number | null };
/** What the result says of its own search (PlanResult's fields): why it was cut, and whether it ran to the end. */
export type SearchRun = { truncation: readonly string[]; searchComplete: boolean };

export type ResultRule = {
  id: string;
  kind: "hard";
  says: string;
  decided: string;
  ref: string;
  /** where it fails for option `i` ("" lines are never returned) */
  check: (os: ShownOption[], i: number, k: Knowledge, g: Guest, ev: SearchEvidence, run: SearchRun) => string[];
};

const stayAt = (o: ShownOption, s: string) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0);
const others = (os: ShownOption[], i: number) => os.filter((_, j) => j !== i);
const records = (o: ShownOption, kind: string, reason: string) => o.itinerary.unresolved.filter((u) => u.kind === kind && u.reason === reason);
const DECIDED_G = "decisions.md 2026-12-28 (audit G: a final check over every shipped option; builder, to confirm with Dulan)";
const DECIDED_C = "decisions.md 2026-12-28 (audit C: Dulan, \"Search longer\", \"Up to 5 seconds\"; reviewer M3)";
const DECIDED_C_REVIEW = `${DECIDED_C}; the evidence cross-checked (audit C review I2; builder, to confirm with Dulan)`;
/** The checker's own reading: a stop the guest can stay at (a stay stop we know, not closed in the trip's month). */
const stayable = (s: string, k: Knowledge, g: Guest) => !!k.stops[s]?.roles.includes("stay") && !(g.month != null && k.stops[s].months[g.month]?.closed);

export const RESULT: ResultRule[] = [
  {
    id: "needsNightsLonger", kind: "hard", ref: "H11", decided: `${DECIDED_G}; needsNights: decisions.md 2026-12-19 ("Offer a longer option", WP1-14)`,
    says: "An asked stop said to need more nights (needsNights) is in no shown option of the same nights, and a shown longer option (more nights, marked longer) stays there.",
    check: (os, i) => records(os[i], "include", "needsNights").map((u) => u.ref).filter((s) =>
      others(os, i).some((x) => x.itinerary.totalNights === os[i].itinerary.totalNights && stayAt(x, s))
      || !others(os, i).some((x) => x.longer != null && x.itinerary.totalNights > os[i].itinerary.totalNights && stayAt(x, s))),
  },
  {
    id: "includeOtherOption", kind: "hard", ref: "H11", decided: `${DECIDED_G}; otherOption: WP1-14 review 3`,
    says: "An asked stop said to be in another option (otherOption) has a night in another shown option.",
    check: (os, i) => records(os[i], "include", "otherOption").map((u) => u.ref).filter((s) => !others(os, i).some((x) => stayAt(x, s))),
  },
  {
    id: "includeNoTripFits", kind: "hard", ref: "H11", decided: `${DECIDED_G}; noTripFits: decisions.md 2026-12-20 (WP1-05)`,
    says: "An asked stop said to fit no trip (noTripFits) has a night in no other shown option, and it is proved: no one can stay there (the checker's own reading), or the search tried it alone at the asked nights, was not cut, and found no trip (audit C).",
    check: (os, i, k, g, ev) => records(os[i], "include", "noTripFits").map((u) => u.ref).filter((s) => others(os, i).some((x) => stayAt(x, s))
      || (stayable(s, k, g) && !ev.alone.includes(s))),
  },
  {
    id: "includeNotChecked", kind: "hard", ref: "H11", decided: DECIDED_C,
    says: "An asked stop said not to be checked (notChecked) belongs to a search that did not run to the end (the result is not searchComplete: cut or trimmed), was not tried alone to the end, fits no checked trip, and has a night in no other shown option.",
    check: (os, i, _k, _g, ev, run) => records(os[i], "include", "notChecked").map((u) => u.ref).filter((s) => run.searchComplete || ev.alone.includes(s) || ev.fits.includes(s) || others(os, i).some((x) => stayAt(x, s))),
  },
  {
    id: "includeNotWithOthers", kind: "hard", ref: "H11", decided: DECIDED_C,
    says: "An asked stop said not to fit with the other answers (notWithOthers) has a night in some checked trip, and in no other shown option (else otherOption).",
    check: (os, i, _k, _g, ev) => records(os[i], "include", "notWithOthers").map((u) => u.ref).filter((s) => !ev.fits.includes(s) || others(os, i).some((x) => stayAt(x, s))),
  },
  {
    id: "firstTileOtherOption", kind: "hard", ref: "S02", decided: `${DECIDED_G}; otherOption: decisions.md 2026-12-19 (WP0 question 2, "Show both as options"; WP1-16)`,
    says: "A first tile said to be in another option (otherOption) has a stop of its kind in another shown option.",
    check: (os, i, k) => records(os[i], "firstTile", "otherOption").map((u) => u.ref).filter((t) => !others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  {
    id: "firstTileNoTripFits", kind: "hard", ref: "S02", decided: `${DECIDED_G}; noTripFits: decisions.md 2026-12-19 (Dulan, answer 2)`,
    says: "A first tile said to fit no trip (noTripFits) has a stop of its kind in no other shown option and in no checked trip, and the search was not cut, nor its search for a first-tile stop trimmed (audit C and its review).",
    check: (os, i, k, _g, ev) => records(os[i], "firstTile", "noTripFits").map((u) => u.ref).filter((t) => ev.cut || !ev.firstChecked || ev.firstFits || others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  {
    id: "firstTileNotChecked", kind: "hard", ref: "S02", decided: DECIDED_C,
    says: "A first tile said not to be checked (notChecked) belongs to a search that was cut, or whose search for a first-tile stop was trimmed, in a result that is not searchComplete; no checked trip and no other shown option has a stop of its kind.",
    check: (os, i, k, _g, ev, run) => records(os[i], "firstTile", "notChecked").map((u) => u.ref).filter((t) => run.searchComplete || (!ev.cut && ev.firstChecked) || ev.firstFits || others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  {
    id: "firstTileNotWithOthers", kind: "hard", ref: "S02", decided: DECIDED_C,
    says: "A first tile said not to fit with the other answers (notWithOthers) has a stop of its kind in some checked trip, and in no other shown option.",
    check: (os, i, k, _g, ev) => records(os[i], "firstTile", "notWithOthers").map((u) => u.ref).filter((t) => !ev.firstFits || others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  // The evidence against what the result shows (audit C review I2): said of the whole result, on Best match (option 0), so a
  // result whose evidence is wrong ships no option.
  {
    id: "evidenceAlone", kind: "hard", ref: "H11", decided: DECIDED_C_REVIEW,
    says: "No shown option at the asked nights (any, when none were asked) stays at an asked stop the search says it tried alone at those nights with no trip (alone); a longer or nearer-nights option may.",
    check: (os, i, _k, _g, ev) => i !== 0 ? [] : ev.alone.filter((s) => os.some((x) => (ev.nights == null || x.itinerary.totalNights === ev.nights) && stayAt(x, s))),
  },
  {
    id: "evidenceFits", kind: "hard", ref: "H11", decided: DECIDED_C_REVIEW,
    says: "Every asked stop a shown option stays at is among the stops the search says some checked trip stays at (fits).",
    check: (os, i, _k, g, ev) => i !== 0 ? [] : (g.include ?? []).filter((s) => !ev.fits.includes(s) && os.some((x) => stayAt(x, s))),
  },
  {
    id: "evidenceCut", kind: "hard", ref: "H11", decided: DECIDED_C_REVIEW,
    says: "The evidence agrees with the result's own search record: cut exactly when the truncation has workBudget or timeout; a trimmed first-tile search only when the truncation is not empty; searchComplete exactly when the truncation is empty.",
    check: (_os, i, _k, _g, ev, run) => {
      if (i !== 0) return [];
      const out: string[] = [];
      if (ev.cut !== (run.truncation.includes("workBudget") || run.truncation.includes("timeout"))) out.push(`cut ${ev.cut}, truncation ${run.truncation.join(",") || "none"}`);
      if (!ev.firstChecked && !run.truncation.length) out.push("first-tile search trimmed, truncation none");
      if (run.searchComplete !== (run.truncation.length === 0)) out.push(`searchComplete ${run.searchComplete}, truncation ${run.truncation.join(",") || "none"}`);
      return out;
    },
  },
];

/** One break of the result: the option's place in the list, and the rule (a hard rule of rules.ts or a result rule). */
export type ResultViolation = Violation & { option: number };

/**
 * Check every shown option as shipped: the hard rules at the option's own nights (the guest's full answers, `g` with the nights
 * set per option), then the result rules with the search's evidence the result carries (`ev`) and its own search record (`run`:
 * truncation, searchComplete). An empty list means the result passes.
 */
export function validateResult(os: ShownOption[], k: Knowledge, g: Guest, ev: SearchEvidence, run: SearchRun): ResultViolation[] {
  return os.flatMap((o, i) => [
    ...validate(o.itinerary, k, { ...g, nights: o.itinerary.totalNights }).map((v) => ({ ...v, option: i })),
    ...RESULT.flatMap((r) => r.check(os, i, k, g, ev, run).map((at) => ({ rule: r.id, at, option: i }))),
  ]);
}
