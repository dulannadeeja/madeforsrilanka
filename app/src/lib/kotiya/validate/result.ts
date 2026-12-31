// The checker over the whole result (audit G, 2026-12-28): every shipped option, with its final records, passes the
// hard rules at its own nights, and the records that point at the other shown options are true. Like rules.ts, it reads
// only the options, the Knowledge and the Guest: it never calls the engine that built them (S10-06). The single-trip
// rules take "another option has it" and "needs more nights" as given (corrupt/cases.ts LIMITS): one trip cannot prove
// them. Here the other shown options are known, so these records are tested.
import type { Itinerary } from "../types";
import type { Knowledge, KThing } from "../knowledge/types";
import { offered } from "./facts";
import { dayCost } from "./count";
import { hasFirstTileStop, type Guest } from "./rules";
import { validate, type Violation } from "./validate";
import { lineProblems } from "./lines";

/**
 * What the result checker reads of a shown option (structural: no import of the planner's types). `longer`: the option
 * adds nights for asked stops (WP1-14).
 */
export type ShownOption = { itinerary: Itinerary; longer?: unknown; reasons?: readonly Line[] };
/**
 * A guest line: its key under Kotiya2.reason in messages/en.json and its params (structural, as the result carries it).
 */
export type Line = { key: string; params: Record<string, string | number> };
/**
 * What the search found, carried in the result (audit C, 2026-12-28): flags the checker reads; it never runs the search
 * again. `cut`: the work budget or the time limit stopped a part of the search; `alone`: asked stops tried alone at the
 * asked nights in a search that was not cut or trimmed, with no trip; `fits`: asked stops some checked trip stays at;
 * `firstFits`: some checked trip has a stop for the first tile; `firstChecked`: no search for a trip with a first-tile
 * stop was cut or trimmed (beam, candidateLimit: audit C review I1); `nights`: the guest's asked nights, at which
 * `alone` was tried (null: none asked, any nights). The checker does not trust it blindly: the evidence rules below
 * test it against what the result shows (audit C review I2).
 */
export type SearchEvidence = {
  cut: boolean;
  alone: string[];
  fits: string[];
  firstFits: boolean;
  firstChecked: boolean;
  nights: number | null;
};
/**
 * One search the planner ran, kept as a record (WP2-05 part 3, audit B): `of` "asked" is a search for the trips with
 * only `keep` of the asked stops (every asked stop for the first search), at `nights` (null: any nights); "firstTile"
 * is the search again with a first-tile stop needed; "shown" is the options as the final check got them (their asked
 * stops in `stays`), so an option it drops later does not change what the evidence rests on. `cut`: the work budget,
 * the time limit or the search's width cut or trimmed it, so it proves nothing; `stays`: the asked stops the trips it
 * found stay at.
 */
export type SearchTry = {
  of: "asked" | "firstTile" | "shown";
  keep: string[];
  nights: number | null;
  cut: boolean;
  stays: string[];
};
/** What the result says of its own search (PlanResult's fields): why it was cut, and whether it ran to the end. */
export type SearchRun = {
  truncation: readonly string[];
  searchComplete: boolean;
  // the searches it ran, as records (WP2-05 part 3): the evidence's flags must be what they show
  tries?: readonly SearchTry[];
  // the whole result, once its status and lines are made (gate review I2, M1): the final check inside the planner runs
  // before them, so these rules read them only when they are given (the planner checks them again at the end)
  status?: string;
  asked?: number | null;
  closest?: Line | null;
  conflicts?: readonly Line[];
};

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
const records = (o: ShownOption, kind: string, reason: string) =>
  o.itinerary.unresolved.filter((u) => u.kind === kind && u.reason === reason);
const DECIDED_G =
  "decisions.md 2026-12-28 (audit G: a final check over every shipped option; builder, to confirm with Dulan)";
const DECIDED_C = 'decisions.md 2026-12-28 (audit C: Dulan, "Search longer", "Up to 5 seconds"; reviewer M3)';
const DECIDED_C_REVIEW = `${DECIDED_C}; the evidence cross-checked (audit C review I2; builder, to confirm with Dulan)`;
const DECIDED_GATE = "gate review 2026-12-29 (AI review, not human)";
/** The things planned in the days ("free" is not a thing). */
const plannedOf = (it: Itinerary) =>
  new Set(it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)));
/** The name the guest sees: the thing's name, else its id. */
const nameOf = (k: Knowledge, id: string) => k.things[id]?.name ?? id;
/** Every stop the thing is listed at is one the guest asked to skip (the checker's own reading). */
const skipped = (t: KThing, g: Guest) => {
  const at = [t.stop, t.driveStop, ...Object.keys(t.drives)].filter((x): x is string => !!x);
  return at.length > 0 && at.every((x) => (g.exclude ?? []).includes(x));
};
/**
 * The line a must-do Best match does not plan must carry, from the trip's own records (gate review I2, M5): its key and
 * params.
 */
function mustLine(it: Itinerary, k: Knowledge, g: Guest, m: string): Line | null {
  const ids = plannedOf(it);
  if (ids.has(m)) return null;
  const thing = nameOf(k, m);
  const swap = (it.substitutions ?? []).find((x) => x.kind === "mustDo" && x.ref === m && ids.has(x.replacedBy));
  if (swap)
    return {
      key:
        swap.reason === "closed"
          ? "mustDoSwapped"
          : swap.reason === "noOpenDay"
            ? "mustDoSwappedNoDay"
            : "mustDoSwappedGroup",
      params: { thing, other: nameOf(k, swap.replacedBy) },
    };
  const t = k.things[m];
  if (!t || !offered(t)) return { key: "mustDoNotOffered", params: { thing } };
  const u = it.unresolved.find((x) => x.kind === "mustDo" && x.ref === m);
  if (!u) return { key: "mustDoMissing", params: { thing } };
  if (u.via != null || u.reason === "closed") return { key: "mustDoClosed", params: { thing } };
  if (u.reason === "age" || u.reason === "kids") return { key: "mustDoKids", params: { thing } };
  if (u.reason === "tooHard") return { key: "mustDoTooHard", params: { thing } };
  if (u.reason === "alreadyIn" && u.other)
    return { key: "mustDoAlreadyIn", params: { thing, other: nameOf(k, u.other) } };
  if (u.reason === "notOffered") return { key: "mustDoNotOffered", params: { thing } };
  return { key: u.reason === "noFit" && skipped(t, g) ? "mustDoExcluded" : "mustDoMissing", params: { thing } };
}
const sameLine = (a: Line, b: Line) =>
  a.key === b.key &&
  Object.keys(a.params).length === Object.keys(b.params).length &&
  Object.entries(a.params).every(([x, v]) => b.params[x] === v);
/**
 * The option keeps every must-do and chip with nothing open (the checker's own reading of "everything you asked for").
 */
const whole = (o: ShownOption, k: Knowledge, g: Guest) => {
  const it = o.itinerary,
    ids = plannedOf(it);
  return (
    (g.mustDo ?? []).every(
      (m) =>
        ids.has(m) || (it.substitutions ?? []).some((x) => x.kind === "mustDo" && x.ref === m && ids.has(x.replacedBy)),
    ) &&
    (g.chips ?? []).every((c) =>
      [...ids].some((id) => k.things[id]?.chip != null && `chip-${k.things[id].chip}` === c),
    ) &&
    !it.unresolved.some((u) => u.kind === "mustDo" || u.kind === "chip") &&
    !it.provisional.length
  );
};

/** Where the evidence's flags differ from what the search's records show (WP2-05 part 3). */
function triesProblems(ev: SearchEvidence, tries: readonly SearchTry[]): string[] {
  // the asked stops a found trip stays at; the options shown before the final check count too for `fits` (record
  // "shown"), not for `alone` (a stop the search found no trip with when tried alone, though a shown trip has it, stays
  // "tried alone"); the options in hand are not read: the final check may have dropped one since (AI review)
  const found = new Set(tries.filter((t) => t.of === "asked").flatMap((t) => t.stays));
  const fits = new Set([...found, ...tries.filter((t) => t.of === "shown").flatMap((t) => t.stays)]);
  const alone = new Set(
    tries
      .filter((t) => t.of === "asked" && t.keep.length === 1 && !t.cut && t.nights === ev.nights)
      .map((t) => t.keep[0])
      .filter((s) => !found.has(s)),
  );
  const same = (a: readonly string[], b: Set<string>) => [...a].sort().join(",") === [...b].sort().join(",");
  const out: string[] = [];
  if (!same(ev.alone, alone))
    out.push(`alone [${ev.alone.join(",")}], the records show [${[...alone].sort().join(",")}]`);
  if (!same(ev.fits, fits)) out.push(`fits [${ev.fits.join(",")}], the records show [${[...fits].sort().join(",")}]`);
  const checked = !tries.some((t) => t.of === "firstTile" && t.cut);
  if (ev.firstChecked !== checked) out.push(`firstChecked ${ev.firstChecked}, the records show ${checked}`);
  return out;
}

/** The checker's own reading: a stop the guest can stay at (a stay stop we know, not closed in the trip's month). */
const stayable = (s: string, k: Knowledge, g: Guest) =>
  !!k.stops[s]?.roles.includes("stay") && !(g.month != null && k.stops[s].months[g.month]?.closed);

export const RESULT: ResultRule[] = [
  {
    id: "evidenceTries",
    kind: "hard",
    ref: "H11",
    decided: "WP2-05 part 3 (audit B: the search's evidence kept as records; builder, to confirm with Dulan)",
    says: "The search's evidence is what its records show: an asked stop said to be tried alone has a search for it alone at the asked nights that was not cut and found no trip with it; the stops said to fit are the ones a found or shown trip stays at; the first-tile search is said to be checked only when none of its searches was cut.",
    check: (_os, i, _k, _g, ev, run) => (i === 0 && run.tries ? triesProblems(ev, run.tries) : []),
  },
  {
    id: "lineRecord",
    kind: "hard",
    ref: "H11",
    decided: "WP2-05 part 2 (audit M2: a line-to-record check; builder, to confirm with Dulan)",
    says: "Each line the guest reads about a trip has the record that says it, in its words (or the trip's data proves it: tickets to confirm, month unknown), and each record the guest must be told about has its line.",
    check: (os, i, k) => lineProblems(os[i].itinerary, k),
  },
  {
    id: "needsNightsLonger",
    kind: "hard",
    ref: "H11",
    decided: `${DECIDED_G}; needsNights: decisions.md 2026-12-19 ("Offer a longer option", WP1-14)`,
    says: "An asked stop said to need more nights (needsNights) is in no shown option of the same nights, and a shown longer option (more nights, marked longer) stays there.",
    check: (os, i) =>
      records(os[i], "include", "needsNights")
        .map((u) => u.ref)
        .filter(
          (s) =>
            others(os, i).some((x) => x.itinerary.totalNights === os[i].itinerary.totalNights && stayAt(x, s)) ||
            !others(os, i).some(
              (x) => x.longer != null && x.itinerary.totalNights > os[i].itinerary.totalNights && stayAt(x, s),
            ),
        ),
  },
  {
    id: "includeOtherOption",
    kind: "hard",
    ref: "H11",
    decided: `${DECIDED_G}; otherOption: WP1-14 review 3`,
    says: "An asked stop said to be in another option (otherOption) has a night in another shown option.",
    check: (os, i) =>
      records(os[i], "include", "otherOption")
        .map((u) => u.ref)
        .filter((s) => !others(os, i).some((x) => stayAt(x, s))),
  },
  {
    id: "includeNoTripFits",
    kind: "hard",
    ref: "H11",
    decided: `${DECIDED_G}; noTripFits: decisions.md 2026-12-20 (WP1-05)`,
    says: "An asked stop said to fit no trip (noTripFits) has a night in no other shown option, and it is proved: no one can stay there (the checker's own reading), or the search tried it alone at the asked nights, was not cut, and found no trip (audit C).",
    check: (os, i, k, g, ev) =>
      records(os[i], "include", "noTripFits")
        .map((u) => u.ref)
        .filter((s) => others(os, i).some((x) => stayAt(x, s)) || (stayable(s, k, g) && !ev.alone.includes(s))),
  },
  {
    id: "includeNotChecked",
    kind: "hard",
    ref: "H11",
    decided: DECIDED_C,
    says: "An asked stop said not to be checked (notChecked) belongs to a search that did not run to the end (the result is not searchComplete: cut or trimmed), was not tried alone to the end, fits no checked trip, and has a night in no other shown option.",
    check: (os, i, _k, _g, ev, run) =>
      records(os[i], "include", "notChecked")
        .map((u) => u.ref)
        .filter(
          (s) =>
            run.searchComplete ||
            ev.alone.includes(s) ||
            ev.fits.includes(s) ||
            others(os, i).some((x) => stayAt(x, s)),
        ),
  },
  {
    id: "includeNotWithOthers",
    kind: "hard",
    ref: "H11",
    decided: DECIDED_C,
    says: "An asked stop said not to fit with the other answers (notWithOthers) has a night in some checked trip, and in no other shown option (else otherOption).",
    check: (os, i, _k, _g, ev) =>
      records(os[i], "include", "notWithOthers")
        .map((u) => u.ref)
        .filter((s) => !ev.fits.includes(s) || others(os, i).some((x) => stayAt(x, s))),
  },
  {
    id: "firstTileOtherOption",
    kind: "hard",
    ref: "S02",
    decided: `${DECIDED_G}; otherOption: decisions.md 2026-12-19 (WP0 question 2, "Show both as options"; WP1-16)`,
    says: "A first tile said to be in another option (otherOption) has a stop of its kind in another shown option.",
    check: (os, i, k) =>
      records(os[i], "firstTile", "otherOption")
        .map((u) => u.ref)
        .filter((t) => !others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  {
    id: "firstTileNoTripFits",
    kind: "hard",
    ref: "S02",
    decided: `${DECIDED_G}; noTripFits: decisions.md 2026-12-19 (Dulan, answer 2)`,
    says: "A first tile said to fit no trip (noTripFits) has a stop of its kind in no other shown option and in no checked trip, and the search was not cut, nor its search for a first-tile stop trimmed (audit C and its review).",
    check: (os, i, k, _g, ev) =>
      records(os[i], "firstTile", "noTripFits")
        .map((u) => u.ref)
        .filter(
          (t) =>
            ev.cut ||
            !ev.firstChecked ||
            ev.firstFits ||
            others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t)),
        ),
  },
  {
    id: "firstTileNotChecked",
    kind: "hard",
    ref: "S02",
    decided: DECIDED_C,
    says: "A first tile said not to be checked (notChecked) belongs to a search that was cut, or whose search for a first-tile stop was trimmed, in a result that is not searchComplete; no checked trip and no other shown option has a stop of its kind.",
    check: (os, i, k, _g, ev, run) =>
      records(os[i], "firstTile", "notChecked")
        .map((u) => u.ref)
        .filter(
          (t) =>
            run.searchComplete ||
            (!ev.cut && ev.firstChecked) ||
            ev.firstFits ||
            others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t)),
        ),
  },
  {
    id: "firstTileNotWithOthers",
    kind: "hard",
    ref: "S02",
    decided: DECIDED_C,
    says: "A first tile said not to fit with the other answers (notWithOthers) has a stop of its kind in some checked trip, and in no other shown option.",
    check: (os, i, k, _g, ev) =>
      records(os[i], "firstTile", "notWithOthers")
        .map((u) => u.ref)
        .filter((t) => !ev.firstFits || others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  // The evidence against what the result shows (audit C review I2): said of the whole result, on Best match (option 0),
  // so a result whose evidence is wrong ships no option.
  {
    id: "evidenceAlone",
    kind: "hard",
    ref: "H11",
    decided: DECIDED_C_REVIEW,
    says: "No shown option at the asked nights (any, when none were asked) stays at an asked stop the search says it tried alone at those nights with no trip (alone); a longer or nearer-nights option may.",
    check: (os, i, _k, _g, ev) =>
      i !== 0
        ? []
        : ev.alone.filter((s) =>
            os.some((x) => (ev.nights == null || x.itinerary.totalNights === ev.nights) && stayAt(x, s)),
          ),
  },
  {
    id: "evidenceFits",
    kind: "hard",
    ref: "H11",
    decided: DECIDED_C_REVIEW,
    says: "Every asked stop a shown option stays at is among the stops the search says some checked trip stays at (fits).",
    check: (os, i, _k, g, ev) =>
      i !== 0 ? [] : (g.include ?? []).filter((s) => !ev.fits.includes(s) && os.some((x) => stayAt(x, s))),
  },
  {
    id: "evidenceCut",
    kind: "hard",
    ref: "H11",
    decided: DECIDED_C_REVIEW,
    says: "The evidence agrees with the result's own search record: cut exactly when the truncation has workBudget or timeout; a trimmed first-tile search only when the truncation is not empty; searchComplete exactly when the truncation is empty.",
    check: (_os, i, _k, _g, ev, run) => {
      if (i !== 0) return [];
      const out: string[] = [];
      if (ev.cut !== (run.truncation.includes("workBudget") || run.truncation.includes("timeout")))
        out.push(`cut ${ev.cut}, truncation ${run.truncation.join(",") || "none"}`);
      if (!ev.firstChecked && !run.truncation.length) out.push("first-tile search trimmed, truncation none");
      if (run.searchComplete !== (run.truncation.length === 0))
        out.push(`searchComplete ${run.searchComplete}, truncation ${run.truncation.join(",") || "none"}`);
      return out;
    },
  },
  // Guest lines and status against the trip (gate review 2026-12-29, I2, I3, M1)
  {
    id: "paceHours",
    kind: "hard",
    ref: "S10",
    decided: `${DECIDED_GATE}, I3; WP1-12 (reason lines match the plan)`,
    says: 'An option that says "At most N hours of driving on any day" drives no more than N hours on any day, counted as the checker counts a day\'s driving: the road between stops and the driving to each thing and back.',
    check: (os, i, k) =>
      (os[i].reasons ?? [])
        .filter((r) => r.key === "pace")
        .flatMap((r) =>
          os[i].itinerary.days
            .filter((d) => dayCost(d, k).drive > Number(r.params.hours) * 60)
            .map((d) => `day ${d.n}: ${dayCost(d, k).drive} min, says ${r.params.hours} h`),
        ),
  },
  {
    id: "mustDoLine",
    kind: "hard",
    ref: "S09",
    decided: `${DECIDED_GATE}, I2, M5 (the wording: builder, to confirm with Dulan)`,
    says: 'Every must-do Best match does not plan itself has its guest line with the true cause: done as its stand-in ("… so we planned … instead"), closed on the dates, not for the children\'s ages, too hard for the walking asked, at a place the guest asked to skip, already in the trip as another visit, no longer offered; "does not fit this trip" only for a true "does not fit". No must-do has a line with another cause.',
    check: (os, i, k, g, _ev, run) => {
      if (i !== 0 || run.conflicts == null) return [];
      const lines = run.conflicts.filter((c) => c.key.startsWith("mustDo"));
      return (g.mustDo ?? []).filter((m) => {
        const want = mustLine(os[0].itinerary, k, g, m);
        const mine = lines.filter((c) => c.params.thing === nameOf(k, m));
        return want ? !(mine.length === 1 && sameLine(mine[0], want)) : mine.length > 0;
      });
    },
  },
  {
    id: "bestNights",
    kind: "hard",
    ref: "S08",
    decided: `${DECIDED_GATE}, M1`,
    says: 'Best match is at the asked nights, or the result is not "exact" and says the closest nights that work (closestNights).',
    check: (os, i, _k, _g, _ev, run) =>
      i !== 0 ||
      run.status == null ||
      run.asked == null ||
      os[0].itinerary.totalNights === run.asked ||
      (run.status !== "exact" && run.closest != null)
        ? []
        : [`${os[0].itinerary.totalNights} nights, asked ${run.asked}, status ${run.status}`],
  },
  {
    id: "exactWhole",
    kind: "hard",
    ref: "S08",
    decided: `${DECIDED_GATE}, M1; decisions.md 2026-12-28 (Dulan, "Any option is enough")`,
    says: '"Exact" only when some shown option at the asked nights keeps every must-do and chip with nothing left open, and Best match misses no asked stop, first choice or picked feeling.',
    check: (os, i, k, g, _ev, run) => {
      if (i !== 0 || run.status !== "exact") return [];
      const at = run.asked ?? os[0].itinerary.totalNights;
      const out: string[] = [];
      if (!os.some((o) => o.itinerary.totalNights === at && whole(o, k, g)))
        out.push("no whole option at the asked nights");
      const open = os[0].itinerary.unresolved.filter(
        (u) => u.kind === "include" || u.kind === "firstTile" || u.kind === "tile",
      );
      if (open.length) out.push(`Best match misses ${open.map((u) => `${u.kind} ${u.ref}`).join(", ")}`);
      return out;
    },
  },
];

/** One break of the result: the option's place in the list, and the rule (a hard rule of rules.ts or a result rule). */
export type ResultViolation = Violation & { option: number };

/**
 * Check every shown option as shipped: the hard rules at the option's own nights (the guest's full answers, `g` with
 * the nights set per option), then the result rules with the search's evidence the result carries (`ev`) and its own
 * search record (`run`: truncation, searchComplete). An empty list means the result passes.
 */
export function validateResult(
  os: ShownOption[],
  k: Knowledge,
  g: Guest,
  ev: SearchEvidence,
  run: SearchRun,
): ResultViolation[] {
  return os.flatMap((o, i) => [
    ...validate(o.itinerary, k, { ...g, nights: o.itinerary.totalNights }).map((v) => ({ ...v, option: i })),
    ...RESULT.flatMap((r) => r.check(os, i, k, g, ev, run).map((at) => ({ rule: r.id, at, option: i }))),
  ]);
}

/**
 * The result rules alone (no hard rules again), for the whole result once its status and lines are made (gate review
 * I2, M1).
 */
export function resultLines(
  os: ShownOption[],
  k: Knowledge,
  g: Guest,
  ev: SearchEvidence,
  run: SearchRun,
): ResultViolation[] {
  return os.flatMap((_, i) =>
    RESULT.flatMap((r) => r.check(os, i, k, g, ev, run).map((at) => ({ rule: r.id, at, option: i }))),
  );
}
