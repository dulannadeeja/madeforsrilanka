// Every guest line comes from a record (WP2-05 part 2; audit M2). A trip's lines ("<key>: <text>", `provisional`) are
// what the guest reads; the checker read only the typed records until now. Here each line must have its record and
// say what the record says, and each record a guest must be told about must have its line. Two lines need no record:
// the trip's data proves them ("tickets to confirm" for a planned thing whose tickets need booking; "month: unknown"
// when no month is known). Like the other checker files, the texts are written again here, never read from the planner.
import type { Itinerary, Unresolved } from "../types";
import type { Knowledge } from "../knowledge/types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const ASK_CREW_STOP = "we did not get to check a night here; ask our crew";
const ASK_CREW_FIRST = "we did not get to check every trip with a stay near it; ask our crew";
const OTHERS = "does not fit in this trip with your other answers";
const OTHER_OPTION = `${OTHERS}; another option has it`;

/** The line's key for a record that the guest is told about (tile records are told in Best match's lines only). */
const keyOf = (u: Unresolved): string | null =>
  u.kind === "mustDo" || u.kind === "chip"
    ? u.ref
    : u.kind === "include"
      ? `stop ${u.ref}`
      : u.kind === "firstTile"
        ? `first ${u.ref}`
        : null;

/** The texts a record's line may have (more than one where the words depend on a start date). */
function textsOf(u: Unresolved, it: Itinerary, k: Knowledge): string[] {
  const month = it.month != null ? MONTHS[it.month] : null;
  const nights = `does not fit in ${it.totalNights} nights`;
  if (u.kind === "mustDo" || u.kind === "chip") {
    switch (u.reason) {
      case "notOffered":
        return ["no longer offered"];
      case "closed":
        // a trip with a start date speaks of its days, else of its month (review: never both)
        return it.start ? ["closed on the trip's days there"] : month ? [`closed in ${month}`] : [];
      case "age":
        // the age of the thing it is (or its stand-in, `via`)
        return [`from age ${k.things[u.via ?? u.ref]?.minAge}`];
      case "kids":
        return ["not for young children"];
      case "tooHard":
        return ["too hard for the walking you chose"];
      case "ayurTileOnly":
        return ["an Ayurveda treatment, only with the Ayurveda tile"];
      case "alreadyIn":
        return [`${u.other ?? ""} is already in the trip`];
      case "noFit":
        return [nights];
      case "noOpenPlace":
        return it.start ? ["no open place on the trip's days"] : month ? [`no open place in ${month}`] : [];
      case "notForGroup":
        return ["not for this group"];
      case "noPlaceOnRoute":
        return ["no place on this route"];
    }
  }
  if (u.kind === "include")
    switch (u.reason) {
      case "needsNights":
        return ["needs more nights than asked; the longer trip has it"];
      case "otherOption":
        return [OTHER_OPTION];
      case "notWithOthers":
        return [OTHERS];
      case "noTripFits":
        return ["no trip with a night here fits your answers"];
      case "notChecked":
        return [ASK_CREW_STOP];
    }
  if (u.kind === "firstTile")
    switch (u.reason) {
      case "noTripFits":
        return ["no trip with a night at a stop for it fits the answers"];
      case "otherOption":
        return [OTHER_OPTION];
      case "notWithOthers":
        return [OTHERS];
      case "notChecked":
        return [ASK_CREW_FIRST];
    }
  return [];
}

/** The causes a stand-in's line may give, by its typed reason. */
const SWAP_CAUSES: Record<string, string[]> = {
  closed: ["closed on the trip's days there", "closed in the trip's month"],
  noOpenDay: ["no open day fits"],
  age: ["not for the youngest guest's age"],
  kids: ["not for young children"],
  tooHard: ["too hard for the walking you chose"],
};

const fits = (text: string, allowed: string[]) => allowed.includes(text);

/** The trip's lines with no record that says them, and its records with no line ("" never returned). */
export function lineProblems(it: Itinerary, k: Knowledge): string[] {
  const planned = new Set(it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)));
  const told = it.unresolved.filter((u) => keyOf(u) != null);
  const out: string[] = [];
  const lines = it.provisional.map((x) => [x.slice(0, x.indexOf(":")), x.slice(x.indexOf(":") + 2)] as const);
  for (const [key, text] of lines) {
    const ok =
      (text === "tickets to confirm" && planned.has(key) && !!k.things[key]?.needsBooking) ||
      (key === "month" && text === "unknown" && it.month == null) ||
      told.some((u) => keyOf(u) === key && fits(text, textsOf(u, it, k))) ||
      it.substitutions.some(
        (s) =>
          s.ref === key &&
          planned.has(s.replacedBy) &&
          (SWAP_CAUSES[s.reason] ?? []).some((c) => text === `${c}, ${s.replacedBy} instead`),
      );
    if (!ok) out.push(`line "${key}: ${text}" has no record that says it`);
  }
  const keys = new Set(lines.map(([key]) => key));
  for (const u of told) if (!keys.has(keyOf(u)!)) out.push(`record ${u.kind} ${u.ref} ${u.reason} has no line`);
  for (const s of it.substitutions)
    if (!lines.some(([key, text]) => key === s.ref && text.endsWith(`, ${s.replacedBy} instead`)))
      out.push(`stand-in ${s.ref} > ${s.replacedBy} has no line`);
  if (it.month == null && !lines.some(([key, text]) => key === "month" && text === "unknown"))
    out.push('no line "month: unknown" for a trip with no month');
  return out;
}
