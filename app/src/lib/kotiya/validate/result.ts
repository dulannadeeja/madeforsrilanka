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

export type ResultRule = {
  id: string;
  kind: "hard";
  says: string;
  decided: string;
  ref: string;
  /** where it fails for option `i` ("" lines are never returned) */
  check: (os: ShownOption[], i: number, k: Knowledge) => string[];
};

const stayAt = (o: ShownOption, s: string) => o.itinerary.stays.some((x) => x.stop === s && x.nights > 0);
const others = (os: ShownOption[], i: number) => os.filter((_, j) => j !== i);
const records = (o: ShownOption, kind: string, reason: string) => o.itinerary.unresolved.filter((u) => u.kind === kind && u.reason === reason);
const DECIDED_G = "decisions.md 2026-12-28 (audit G: a final check over every shipped option; builder, to confirm with Dulan)";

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
    says: "An asked stop said to fit no trip (noTripFits) has a night in no other shown option.",
    check: (os, i) => records(os[i], "include", "noTripFits").map((u) => u.ref).filter((s) => others(os, i).some((x) => stayAt(x, s))),
  },
  {
    id: "firstTileOtherOption", kind: "hard", ref: "S02", decided: `${DECIDED_G}; otherOption: decisions.md 2026-12-19 (WP0 question 2, "Show both as options"; WP1-16)`,
    says: "A first tile said to be in another option (otherOption) has a stop of its kind in another shown option.",
    check: (os, i, k) => records(os[i], "firstTile", "otherOption").map((u) => u.ref).filter((t) => !others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
  {
    id: "firstTileNoTripFits", kind: "hard", ref: "S02", decided: `${DECIDED_G}; noTripFits: decisions.md 2026-12-19 (Dulan, answer 2)`,
    says: "A first tile said to fit no trip (noTripFits) has a stop of its kind in no other shown option.",
    check: (os, i, k) => records(os[i], "firstTile", "noTripFits").map((u) => u.ref).filter((t) => others(os, i).some((x) => hasFirstTileStop(x.itinerary.stays, k, t))),
  },
];

/** One break of the result: the option's place in the list, and the rule (a hard rule of rules.ts or a result rule). */
export type ResultViolation = Violation & { option: number };

/**
 * Check every shown option as shipped: the hard rules at the option's own nights (the guest's full answers, `g` with the nights
 * set per option), then the result rules. An empty list means the result passes.
 */
export function validateResult(os: ShownOption[], k: Knowledge, g: Guest): ResultViolation[] {
  return os.flatMap((o, i) => [
    ...validate(o.itinerary, k, { ...g, nights: o.itinerary.totalNights }).map((v) => ({ ...v, option: i })),
    ...RESULT.flatMap((r) => r.check(os, i, k).map((at) => ({ rule: r.id, at, option: i }))),
  ]);
}
