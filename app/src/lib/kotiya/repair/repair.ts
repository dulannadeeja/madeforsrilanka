// Build, check and repair (plan 2026-12-17 phase 3, task 7; S10-07…09, S06-06, S10-10): a route -> its night splits ->
// days -> one checked Itinerary. A trip the checker fails gets at most 5 bounded repair rounds; a trip that still
// fails, or that would only pass by dropping a must-do, is null and the caller skips the route. Pure and deterministic:
// no clock, no random.
import { DAY_LIMIT, DRIVE_LIMIT, REPLACES_DRIVE, labelMinutes, spreadLoad } from "@/lib/trips/day-load";
import { closedIn, type Knowledge, type KThing } from "../knowledge/types";
import { monthOfDay } from "../dates";
import { guestOf, type Profile } from "../profile/profile";
import type { Route } from "../routing/routes";
import { splitNights } from "../nights/split";
import { listedAt, nearBase, openAlternative, scheduleDays, suitable, thingValue } from "../schedule/days";
import { relaxedReserve } from "../rules/soft";
import { fitsTimeline, slotDay } from "../schedule/slot-day";
import { FIRST_TILE_STOPS, firstTileKey, hasFirstTileStop, tileHasStop, tileServed } from "../validate/rules";
import { loadData, roadOf, thingLoad, withTravel } from "../schedule/load";
import { validate, type Violation } from "../validate/validate";
import type { DayItem, Itinerary, ItineraryDay, Substitution, Unresolved } from "../types";
import { ALGO_VERSION, RULES_VERSION, itineraryId } from "../version";
import { logged, made } from "../ops";

export type Built = { itinerary: Itinerary; extras: Record<string, string[]> };

const AIRPORT = "airport";
/** S10-07, S10-08: repair is bounded. */
const MAX_ROUNDS = 5;
const SLOTS = ["sunrise", "morning", "midday", "afternoon", "evening"];
/**
 * A short route (3-4 nights, `short:<region>[+<region>]`) has no skeleton row: it is named here (builder; to confirm
 * with Dulan).
 */
export const SHORT_NAME = "A Short Escape";
/**
 * "A Short Escape" is for very short trips, 3-4 nights (Dulan 2026-12-19, question 3); a longer short route (5-6
 * nights, WP1-13) is a trip no route type's nights fit, so it gets the neutral name (builder, to confirm with Dulan).
 */
const SHORT_NAME_MAX = 4;
/**
 * A route stretched outside its route type's nights gets this neutral name (final review I3; builder, to confirm with
 * Dulan).
 */
export const OTHER_NAME = "Island Days, Your Way";
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const rank = (s: string) => {
  const i = SLOTS.indexOf(s);
  return i < 0 ? SLOTS.length : i;
};
const sortItems = (items: DayItem[]) => [...items].sort((a, b) => rank(a.slot) - rank(b.slot) || cmp(a.thing, b.thing));

// The checker's rules each repair step answers (the repair order of the plan).
const DAY = new Set(["dayLimit", "timeline"]);
const THING = new Set(["openInMonth", "ageLimit", "kidsOnly", "noHardClimbs"]);
const NIGHTS = new Set(["stopNights", "beachStay"]);
const ENDS = new Set(["airportDays"]);
const STEPS = [DAY, THING, NIGHTS, ENDS];

/**
 * The plain words of each region in a line made from the regions (Dulan 2026-12-19, answer 3: "8 nights in the hills
 * and the south coast."; builder words, to confirm with Dulan).
 */
const REGION_WORDS: Record<string, string> = {
  culture: "the old cities",
  hills: "the hills",
  wildlife: "the safari parks",
  rainforest: "the rainforest",
  "south-coast": "the south coast",
  "east-coast": "the east coast",
  "north-west": "the north-west",
};
/**
 * The words in a route type's plain line that name a region, and the regions that make them true (builder reading of
 * the 10 lines; to confirm with Dulan). A plain "coast", "beach", "surf" or "sea" is true on either coast.
 */
const REGION_CLAIMS: { re: RegExp; regions: string[] }[] = [
  { re: /\b(old cit(y|ies)|ancient|temples?|kings)\b/gi, regions: ["culture"] },
  { re: /\b(hills?|tea)\b/gi, regions: ["hills"] },
  { re: /\bjungle\b/gi, regions: ["rainforest"] },
  { re: /\bsouth coast\b/gi, regions: ["south-coast"] },
  { re: /\beast coast\b/gi, regions: ["east-coast"] },
  { re: /\b((?<!(south|east) )coast|beach(es)?|surf|sunsets?|sea)\b/gi, regions: ["south-coast", "east-coast"] },
  { re: /\bkalpitiya\b/gi, regions: ["north-west"] },
];
/**
 * The safari things: a jeep or boat drive in a national park or eco park, as the data names them (place "… National
 * Park", "Eco Park", or "safari" in the id or name; checked against the data in repair.test.ts). Whale trips, turtle
 * hatcheries, forest walks, Horton Plains, dolphins, bird walks and the elephant homes are wildlife but not a safari
 * (WP1-12 review 2; builder, to confirm with Dulan). LEOPARD_PARKS: the safaris whose park the data names for leopards
 * (Yala, Wilpattu, Kumana).
 */
export const SAFARI_THINGS = [
  "yala",
  "udawalawe",
  "minneriya",
  "kaudulla",
  "wasgamuwa",
  "kumana-safari",
  "gal-oya-boat-safari",
  "hurulu",
  "wilpattu-leopard-safari",
  "bundala",
];
export const LEOPARD_PARKS = ["yala", "wilpattu-leopard-safari", "kumana-safari"];
/**
 * "Kalpitiya lagoon days" and "Leopards and Lagoons" are the only lagoon words in the route types: a lagoon thing in
 * the north-west.
 */
const LAGOON_REGION = "north-west";
/**
 * The words that promise something to do, and the planned thing that makes each true (WP1-12 review, tourism panel
 * F-19; builder, to confirm with Dulan): a safari needs a safari thing; leopards a leopard park safari; elephants a
 * wildlife thing with "elephant" in its id or name (the elephant parks, the elephant homes, Pinnawala); wildlife a
 * thing whose main tag is wildlife; the rainforest a thing with "rainforest" in its id or name, or one planned on a day
 * at a rainforest stop; "Wilpattu" the Wilpattu safari; a lagoon a thing on a lagoon (its id or name says "lagoon")
 * planned on a day at a north-west stop (not the arrival day's Negombo lagoon). A night in the region is not enough.
 */
export type Act = "safari" | "leopard" | "elephant" | "wild" | "rainforest" | "wilpattu" | "lagoon";
const ACT_CLAIMS: { re: RegExp; act: Act }[] = [
  { re: /\bsafaris?\b/gi, act: "safari" },
  { re: /\bleopards?\b/gi, act: "leopard" },
  { re: /\belephants?\b/gi, act: "elephant" },
  { re: /\bwildlife\b/gi, act: "wild" },
  { re: /\brainforest\b/gi, act: "rainforest" },
  { re: /\bwilpattu\b/gi, act: "wilpattu" },
  { re: /\blagoons?\b/gi, act: "lagoon" },
];
const WILPATTU_SAFARI = "wilpattu-leopard-safari";
/** The promises the trip's planned things keep (ACT_CLAIMS). */
export function actsPlanned(days: ItineraryDay[], k: Knowledge): Set<Act> {
  const acts = new Set<Act>();
  for (const d of days)
    for (const i of d.items) {
      if (i.kind === "free") continue;
      const id = i.thing,
        t = k.things[id],
        words = `${id} ${t?.name ?? ""}`,
        region = k.stops[d.stop]?.region;
      if (SAFARI_THINGS.includes(id)) acts.add("safari");
      if (LEOPARD_PARKS.includes(id)) acts.add("leopard");
      if (t?.tags.wild === "primary") acts.add("wild");
      if (t?.tags.wild === "primary" && /elephant/i.test(words)) acts.add("elephant");
      if (/rainforest/i.test(words) || region === "rainforest") acts.add("rainforest");
      if (id === WILPATTU_SAFARI) acts.add("wilpattu");
      if (/lagoon/i.test(words) && region === LAGOON_REGION) acts.add("lagoon");
    }
  return acts;
}

/**
 * The words of a plain line or a name that promise what the trip does not have (answer 3, the reviewer's residual of
 * I3): a region with no stay, or something to do that is not planned (`acts`; WP1-12 review, F-19). Two claims joined
 * by "or" ("a short rest in the old cities or hills") are one claim: either is enough. Without `acts` only the regions
 * are checked.
 */
export function falseClaims(line: string, stayed: Set<string>, acts?: Set<Act>): string[] {
  const at = (re: RegExp, ok: boolean) =>
    [...line.matchAll(re)].map((m) => ({ word: m[0], at: m.index!, end: m.index! + m[0].length, ok }));
  const hits = [
    ...REGION_CLAIMS.flatMap(({ re, regions }) =>
      at(
        re,
        regions.some((r) => stayed.has(r)),
      ),
    ),
    ...ACT_CLAIMS.flatMap(({ re, act }) => at(re, !acts || acts.has(act))),
  ].sort((a, b) => a.at - b.at);
  const or = (a: { end: number }, b: { at: number }) => /^\s+or\s+(the\s+)?$/i.test(line.slice(a.end, b.at));
  return hits
    .filter((h, i) => {
      if (h.ok) return false;
      const prev = hits[i - 1],
        next = hits[i + 1];
      return !((prev && prev.ok && or(prev, h)) || (next && next.ok && or(h, next)));
    })
    .map((h) => h.word);
}

/**
 * The plain line made from the regions, in route order: "in" for inland regions, "on" for a coast, said again only when
 * it changes ("14 nights on the south coast and in the hills.", "10 nights in the old cities, the hills and on the
 * south coast."; review M-1 of Dulan's answer 3).
 */
export function regionLine(nights: number, ids: string[], own: Record<string, string> = {}): string {
  const words = { ...REGION_WORDS, ...own };
  const items = ids.filter((id) => words[id]).map((id) => ({ on: /coast$/.test(id), words: words[id] }));
  if (!items.length) return `${nights} nights.`;
  const parts = items.map((x, i) =>
    i === 0 || x.on !== items[i - 1].on ? `${x.on ? "on" : "in"} ${x.words}` : x.words,
  );
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
  return `${nights} nights ${list}.`;
}

/**
 * Name and plain line (final review I3: never a false claim). The route type's own name and line when the trip's nights
 * are inside its range, its hotels fit the line ("one or two bases" means at most 2 hotels) and the line names no
 * region the trip has no stay in (answer 3: an optional stage left out). Otherwise the line is made from the regions in
 * plain words, as for short routes ("10 nights in the old cities, the hills and on the south coast."); the feeling name
 * stays when the nights are inside the range, else a neutral one. A short route is "A Short Escape" with that line (at
 * 5-6 nights the neutral name; WP1-13).
 */
function naming(r: Route, nights: number, k: Knowledge, days: ItineraryDay[]): { name: string; plainLine: string } {
  const sk = k.skeletons[r.skeleton];
  const hotels = new Set(r.bases.map((b) => b.stop).filter((s) => s !== AIRPORT)).size;
  const inRange = !!sk && nights >= sk.nights.min && nights <= sk.nights.max;
  const stayed = new Set(r.bases.map((b) => k.stops[b.stop]?.region).filter((x): x is string => !!x));
  // what the planned things keep of the words that promise something to do (WP1-12 review, F-19)
  const acts = actsPlanned(days, k);
  // the feeling name too may promise nothing that is not planned ("Leopards and Lagoons"; WP1-12, F-19; builder, to
  // confirm with Dulan)
  const name = sk && inRange && !falseClaims(sk.name, stayed, acts).length ? sk.name : OTHER_NAME;
  if (
    sk &&
    inRange &&
    (!/one or two/.test(sk.plainLine) || hotels <= 2) &&
    !falseClaims(sk.plainLine, stayed, acts).length
  )
    return { name, plainLine: sk.plainLine };
  const ids = r.skeleton.startsWith("short:")
    ? r.skeleton.slice("short:".length).split("+")
    : [...new Set(r.bases.map((b) => k.stops[b.stop]?.region).filter((x): x is string => !!x && x !== "gateway"))];
  // "the safari parks" only with a safari thing planned, "the rainforest" only with a rainforest thing; else their
  // stops by name ("in Udawalawe", "in Sinharaja"; WP1-12 review; builder, to confirm with Dulan)
  const named = (region: string, other: string) => {
    const names = [
      ...new Set(
        r.bases
          .map((b) => k.stops[b.stop])
          .filter((x) => x?.region === region)
          .map((x) => x.name),
      ),
    ];
    return names.length ? names.join(" and ") : other;
  };
  const own: Record<string, string> = {
    ...(acts.has("safari") ? {} : { wildlife: named("wildlife", "the south-east") }),
    ...(acts.has("rainforest") ? {} : { rainforest: named("rainforest", "the south-west") }),
  };
  return {
    name: !sk ? (nights <= SHORT_NAME_MAX ? SHORT_NAME : OTHER_NAME) : name,
    plainLine: regionLine(nights, ids, own),
  };
}

/**
 * Each tile the guest picked that the trip does not serve (tileServed: its kind of stop, and a planned thing for it)
 * gets a typed record (WP1-12, tourism panel F-16/F-17): "noStop" when no night is at a stop of its kind; else
 * "noneNear" when no thing for it (its main tag) near the stays suits the guest and is open on a day there (audit D
 * review, minor 3), and "noFit" when some do but none fitted the days.
 */
function tileRecords(it: Itinerary, p: Profile, k: Knowledge): Unresolved[] {
  if (p.surprise) return [];
  const stops = new Set(it.stays.filter((s) => s.nights > 0).map((s) => s.stop));
  // open or closed per day (audit D review, minor 3): near a stay's stop and open on some day of the trip there (not
  // the flight home)
  const days = it.days.slice(0, -1).filter((d) => stops.has(d.stop));
  const openNear = (x: KThing) =>
    days.some((d) => {
      const m = monthOfDay(it.start, it.month, d.n);
      return nearBase(x, d.stop) && !(m != null && closedIn(x, m));
    });
  return p.tiles
    .filter((t) => !tileServed(it, k, t))
    .map((t): Unresolved => {
      if (!tileHasStop(it, k, t)) return { kind: "tile", ref: t, reason: "noStop" };
      const near = Object.values(k.things).some((x) => x.tags[t] === "primary" && suitable(x, p, false) && openNear(x));
      return { kind: "tile", ref: t, reason: near ? "noFit" : "noneNear" };
    });
}

/** The trip's tile records and its name and plain line, counted again from its days (WP1-12). */
function refresh(it: Itinerary, r: Route, p: Profile, k: Knowledge): Itinerary {
  const next = { ...it, unresolved: it.unresolved.filter((u) => u.kind !== "tile") };
  return {
    ...next,
    ...naming(r, it.totalNights, k, it.days),
    unresolved: [...next.unresolved, ...tileRecords(next, p, k)],
  };
}

/** The id is counted from the content and the versions are set on every trip that leaves here. */
function seal(it: Omit<Itinerary, "id"> | Itinerary, k: Knowledge): Itinerary {
  const rest: Omit<Itinerary, "id"> & { id?: string } = {
    ...it,
    rulesVersion: RULES_VERSION,
    dataVersion: k.version,
    algoVersion: ALGO_VERSION,
  };
  delete rest.id;
  return { id: itineraryId(rest), ...rest };
}

/**
 * The route with one night split, scheduled and put in the Itinerary shape (as adapters/ready-trip.ts assembles one).
 */
function assemble(r: Route, nights: number[], p: Profile, k: Knowledge): Built {
  const s = scheduleDays(r, nights, p, k);
  const total = nights.reduce((a, n) => a + n, 0);
  // the first tile's stop (Dulan 2026-12-19, answer 2): a trip without one says why; planTrips shows such trips only
  // when no trip with one comes out, so the line is true when the guest sees it
  const tile = p.surprise ? null : (p.tiles[0] ?? null);
  const missFirst = !!tile && !!FIRST_TILE_STOPS[tile] && !hasFirstTileStop(s.stays, k, tile);
  const noFirst = missFirst ? [`${firstTileKey(tile)}: no trip with a night at a stop for it fits the answers`] : [];
  const firstMiss: Unresolved[] = missFirst ? [{ kind: "firstTile", ref: tile, reason: "noTripFits" }] : [];
  const raw = seal(
    {
      source: { kind: "built", skeleton: r.skeleton },
      ...naming(r, total, k, s.days),
      start: p.start,
      month: p.month,
      totalNights: total,
      stays: s.stays,
      days: s.days,
      // an unknown month makes the trip provisional (S06-06, S10-10)
      provisional: [...s.provisional, ...(p.month == null ? ["month: unknown"] : []), ...noFirst],
      substitutions: s.substitutions,
      unresolved: [...s.unresolved, ...firstMiss],
      rulesVersion: RULES_VERSION,
      dataVersion: k.version,
      algoVersion: ALGO_VERSION,
      revision: 0,
      ops: [],
    },
    k,
  );
  // operation 0 is the trip as made, with its name and tile records (WP2-05): repair logs every change after it
  const it = made(refresh(raw, r, p, k), "build", `build ${r.skeleton} ${nights.join("+")}`);
  return { itinerary: it, extras: s.extras };
}

/**
 * One itinerary for the route: the night splits of Task 5 in order, the first that passes the checker (after repair)
 * wins. null when none does; the caller skips the route. Needs `p.nights` (guestOf throws without it).
 */
export function buildItinerary(r: Route, p: Profile, k: Knowledge): Built | null {
  guestOf(p);
  for (const nights of splitNights(r, p, k)) {
    const b = fix(assemble(r, nights, p, k), r, p, k);
    if (b) return b;
  }
  return null;
}

/** The repaired itinerary with a new id and the versions set, or null (see `fix`). */
export function repair(it: Itinerary, r: Route, p: Profile, k: Knowledge): Itinerary | null {
  return fix({ itinerary: it, extras: {} }, r, p, k)?.itinerary ?? null;
}

/**
 * At most 5 rounds (S10-07, S10-08). Each round fixes the first step of the repair order that has a violation:
 * (1) dayLimit, timeline: the day's things are put in their slots again; if the day still fails, its lowest-value thing
 *     moves to another day of the same stay where it fits the time line, else it is dropped;
 * (2) openInMonth, ageLimit, kidsOnly, noHardClimbs: the thing is swapped for an open `openInstead` that suits the
 *     guest, else dropped;
 * (3) stopNights, beachStay: the nights are split again with that base's max lowered by one (or its min raised to the
 *     stop's);
 * (4) airportDays: the route is rebuilt with the airport night the rule asks for;
 * (5) any other rule, or a step that would drop a must-do (S10-09: never silently), gives null.
 */
function fix(b0: Built, r0: Route, p: Profile, k: Knowledge): Built | null {
  const g = guestOf(p);
  let b: Built = b0,
    r = r0;
  for (let round = 0; round <= MAX_ROUNDS; round++) {
    // the tile records and the name follow the days as they are now (a repair round may have dropped a thing; WP1-12)
    b = { ...b, itinerary: logged(b.itinerary, refresh(b.itinerary, r, p, k), "refresh") };
    const v = validate(b.itinerary, k, g);
    if (!v.length)
      return { itinerary: seal(b.itinerary, k), extras: round ? fitExtras(b, b0.itinerary, k, g) : b.extras };
    if (round === MAX_ROUNDS || v.some((x) => !STEPS.some((s) => s.has(x.rule)))) return null;
    const step = STEPS.find((s) => v.some((x) => s.has(x.rule)))!;
    const at = v.filter((x) => step.has(x.rule));
    let next: { b: Built; r: Route | null } | null;
    if (step === DAY) next = fixDays(b, at, p, k);
    else if (step === THING) next = fixThings(b, at, p, k);
    else if (step === NIGHTS) next = rebuild(lowerNights(r, b.itinerary, at, k), p, k);
    else next = rebuild(withAirport(r, b.itinerary, at), p, k);
    if (!next) return null;
    const before = b.itinerary;
    b = next.b;
    if (next.r) r = next.r;
    // one operation per round: the step's change with its name and tile records as they now are (WP2-05)
    const why = `repair ${step === DAY ? "day" : step === THING ? "thing" : step === NIGHTS ? "nights" : "airport"}`;
    const rules = at.map((x) => `${x.rule} ${x.at}`);
    b = { ...b, itinerary: logged(before, refresh(b.itinerary, r, p, k), why, rules) };
  }
  return null;
}

/**
 * After a repair round moved, swapped or dropped things, the extras are checked again on the final days (WP1-05, audit
 * A13; AI review finding 1): an extra stays only when one day of its stay (not the free day, not the flight home) takes
 * it, slotted, and the trip still passes the checker. The scheduler's own test is enough when no repair ran.
 */
export function fitExtras(
  b: Built,
  before: Itinerary,
  k: Knowledge,
  g: ReturnType<typeof guestOf>,
): Record<string, string[]> {
  const data = loadData(k);
  const it = b.itinerary,
    last = it.days.length;
  // only the stops whose days repair changed are checked again (the same days keep the scheduler's answer)
  const daysAt = (x: Itinerary, stop: string) => JSON.stringify(x.days.filter((d) => d.stop === stop));
  const same = (stop: string) => it.days.length === before.days.length && daysAt(it, stop) === daysAt(before, stop);
  const fits = (stop: string, id: string) =>
    it.days.some((d) => {
      if (d.stop !== stop || d.n === last || d.items.some((i) => i.kind === "free" || i.thing === id)) return false;
      const day = slotDay(
        { ...d, items: [...d.items, { thing: id, slot: "any", minutes: 0, kind: "extra" }] },
        k,
        data,
      );
      return (
        validate(
          { ...it, unresolved: withExtra(it.unresolved, id, k), days: it.days.map((x) => (x.n === d.n ? day : x)) },
          k,
          g,
        ).length === 0
      );
    });
  return Object.fromEntries(
    Object.entries(b.extras).map(([s, ids]) => [s, same(s) ? ids : ids.filter((id) => fits(s, id))]),
  );
}

/**
 * The trip's records once the guest adds the extra: a picked tile the trip could not serve ("noFit", "noneNear") is
 * served by an extra whose main tag is that tile, so its record goes (refresh counts the records again from the days);
 * "noStop" stays, a thing does not add a stay (WP1-12 review 2: repaired and unrepaired trips offer the same extras).
 */
export const withExtra = (u: Unresolved[], id: string, k: Knowledge): Unresolved[] =>
  u.filter((x) => !(x.kind === "tile" && x.reason !== "noStop" && k.things[id]?.tags[x.ref] === "primary"));

/** A must-do, or the open alternative standing in for one (its typed substitution, WP1-05). */
function guarded(it: Itinerary, p: Profile): Set<string> {
  const out = new Set(p.mustDo);
  for (const s of it.substitutions) if (p.mustDo.includes(s.ref)) out.add(s.replacedBy);
  return out;
}

const thingsIn = (it: Itinerary) =>
  it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing));

/** Which stay (index) each day of the trip belongs to; the departure day is -1. */
function stayOf(it: Itinerary): number[] {
  const out: number[] = [];
  it.stays.forEach((s, i) => {
    for (let j = 0; j < s.nights; j++) out.push(i);
  });
  return it.days.map((_, i) => out[i] ?? -1);
}

/** Drop the thing from the day, every provisional line about it ("<id>: …") and any substitution it stood in for. */
function drop(it: Itinerary, id: string, n: number, k: Knowledge): Itinerary {
  return {
    ...it,
    // the drive and train minutes follow the things: a dropped train gives the day its whole road back (WP1-08)
    days: it.days.map((d) => (d.n === n ? withTravel({ ...d, items: d.items.filter((i) => i.thing !== id) }, k) : d)),
    provisional: it.provisional.filter((x) => !x.startsWith(`${id}:`)),
    substitutions: it.substitutions.filter((s) => s.replacedBy !== id),
  };
}

/** Step (1): for each day over the limit, move or drop its lowest-value thing (one thing per day per round). */
function fixDays(b: Built, at: Violation[], p: Profile, k: Knowledge): { b: Built; r: null } | null {
  const data = loadData(k);
  let it = b.itinerary;
  const last = it.days.length;
  const setDay = (d: ItineraryDay) => {
    it = { ...it, days: it.days.map((x) => (x.n === d.n ? slotDay(d, k, data) : x)) };
  };
  for (const n of [...new Set(at.map((x) => Number(x.at.replace("day ", ""))))].sort((a, c) => a - c)) {
    // WP1-04: a day that only failed its time line may just need its things in other slots
    const only = at.filter((x) => x.at === `day ${n}`).every((x) => x.rule === "timeline");
    if (only && fitsTimeline(it.days[n - 1], k, data)) {
      setDay(it.days[n - 1]);
      continue;
    }
    const day = it.days[n - 1];
    const things = day.items.filter((i) => i.kind !== "free").map((i) => i.thing);
    // the road alone is over the limit: no thing to move
    if (!things.length) return null;
    const used = thingsIn(it);
    const id = things.map((x) => ({ x, v: thingValue(x, p, k, used) })).sort((a, c) => a.v - c.v || cmp(a.x, c.x))[0].x;
    const stays = stayOf(it);
    const item = day.items.find((i) => i.thing === id)!;
    /** The day with the thing added, counted as the checker's dayLimit counts it (roadOf, thingLoad, spreadLoad). */
    const timeOk = (d: ItineraryDay) =>
      fitsTimeline({ ...d, items: [...d.items.filter((i) => i.kind !== "free"), item] }, k, data);
    const loadWith = (d: ItineraryDay) => {
      const items = [...d.items.filter((i) => i.kind !== "free"), item];
      return spreadLoad(
        roadOf({ ...d, items }, k),
        items.map((i) => thingLoad(i.thing, d.stop, data, d.from ?? undefined)),
        1,
      );
    };
    // within the pace caps, and on a Relaxed full day (not a move day) the free reserve (as the scheduler places
    // things)
    const fitsPace = (d: ItineraryDay) => {
      const l = loadWith(d);
      const full = d.from === d.stop;
      const n = d.items.filter((i) => i.kind !== "free").length + 1;
      const capT = Math.min(p.dayCap, DAY_LIMIT) - (p.pace === "relaxed" && full ? relaxedReserve(n) : 0);
      return l.minutes <= capT && l.driving <= Math.min(p.driveCap, DRIVE_LIMIT) && timeOk(d);
    };
    // another day of the same stay, not the arrival or the departure day, not a protected free day; the train never
    // moves. First a day that keeps the pace, then one within the hard 10 h / 6 h limits. Only a day the scheduler
    // could have put it on (final review M3): near the day's stop (at it, or a side trip of at most sideTripMax), a
    // must-do listed at it, or on a travel day near the stop the day starts from.
    const t = k.things[id];
    const reach = (d: ItineraryDay) =>
      !!t &&
      (nearBase(t, d.stop) ||
        (p.mustDo.includes(id) && listedAt(t, d.stop)) ||
        (!!d.from && d.from !== d.stop && nearBase(t, d.from)));
    const targets = REPLACES_DRIVE.has(id)
      ? []
      : it.days.filter(
          (d) =>
            d.n !== n &&
            d.n !== 1 &&
            d.n !== last &&
            stays[d.n - 1] === stays[n - 1] &&
            !d.items.some((i) => i.kind === "free") &&
            reach(d),
        );
    const to = targets.find(fitsPace) ?? targets.find((d) => !loadWith(d).over && timeOk(d));
    if (to) {
      setDay({ ...day, items: day.items.filter((i) => i.thing !== id) });
      setDay({ ...to, items: sortItems([...to.items, item]) });
    } else if (guarded(it, p).has(id)) {
      return null;
    } else {
      it = drop(it, id, n, k);
      setDay(it.days[n - 1]);
    }
  }
  return { b: { itinerary: it, extras: b.extras }, r: null };
}

const WHY: Record<string, string> = {
  openInMonth: "closed in the trip's month",
  ageLimit: "not for the youngest guest's age",
  kidsOnly: "not for young children",
  noHardClimbs: "too hard for the walking you chose",
};
/** The typed reason of a swap, by the rule that failed (WP1-05). */
const SWAP: Record<string, Substitution["reason"]> = {
  openInMonth: "closed",
  ageLimit: "age",
  kidsOnly: "kids",
  noHardClimbs: "tooHard",
};

/** Step (2): swap each failing thing for its first open alternative that suits the guest, else drop it. */
function fixThings(b: Built, at: Violation[], p: Profile, k: Knowledge): { b: Built; r: null } | null {
  const data = loadData(k);
  let it = b.itinerary,
    extras = b.extras;
  for (const { rule, at: id } of at) {
    const t = k.things[id];
    // a closed stop is not a thing: routing never plans one, and repair cannot move a stay
    if (!t) return null;
    const days = it.days.filter((d) => d.items.some((i) => i.thing === id));
    if (!days.length) continue; // already swapped or dropped this round
    const inTrip = new Set(thingsIn(it));
    // never a thing already planned, nor one of the guest's own must-dos (Dulan 2026-12-29, "No second safari")
    const clash = (x: string) =>
      inTrip.has(x) ||
      p.mustDo.includes(x) ||
      [...inTrip].some((u) => u !== id && (k.things[u]?.parent === x || k.things[x]?.parent === u));
    // the scheduler's own test (openAlternative): suits the guest in the trip's month, a side trip of at most
    // sideTripMax
    const alt = openAlternative(t, days[0].stop, { ...p, month: it.month }, k, data, (x) => !clash(x));
    const guard = guarded(it, p);
    if (!alt) {
      if (guard.has(id)) return null;
      for (const d of days) it = drop(it, id, d.n, k);
      continue;
    }
    const a = k.things[alt];
    const item = (i: DayItem): DayItem => ({
      thing: alt,
      slot: a.slot ?? "any",
      minutes: a.minutes ?? labelMinutes(a.timeText),
      kind: i.kind,
    });
    let provisional = it.provisional
      .filter((x) => x !== `${id}: tickets to confirm`)
      .map((x) => (x.endsWith(`, ${id} instead`) ? x.slice(0, -`${id} instead`.length) + `${alt} instead` : x));
    // a stand-in of a stand-in keeps the must-do's own substitution, now done as `alt`
    let substitutions = it.substitutions.map((s) => (s.replacedBy === id ? { ...s, replacedBy: alt } : s));
    // the checker's mustDoKept reads the typed substitution when the alternative stands in for a must-do (WP1-05)
    if (p.mustDo.includes(id)) {
      provisional.push(`${id}: ${WHY[rule]}, ${alt} instead`);
      substitutions = [
        ...substitutions.filter((s) => s.ref !== id),
        { kind: "mustDo", ref: id, replacedBy: alt, reason: SWAP[rule], authority: "rule" },
      ];
    }
    if (a.needsBooking) provisional.push(`${alt}: tickets to confirm`);
    provisional = [...new Set(provisional)];
    // the stand-in takes its own slot of the day's time line (WP1-04)
    it = {
      ...it,
      provisional,
      substitutions,
      days: it.days.map((d) =>
        d.items.some((i) => i.thing === id)
          ? slotDay({ ...d, items: sortItems(d.items.map((i) => (i.thing === id ? item(i) : i))) }, k, data)
          : d,
      ),
    };
    extras = Object.fromEntries(Object.entries(extras).map(([s, l]) => [s, l.filter((x) => x !== alt)]));
  }
  return { b: { itinerary: it, extras }, r: null };
}

/**
 * Step (3): the route with each failing base's max lowered by one below its nights now (or its min raised to the
 * stop's).
 */
function lowerNights(r: Route, it: Itinerary, at: Violation[], k: Knowledge): Route | null {
  const nightsAt: Record<string, number> = {};
  for (const s of it.stays) nightsAt[s.stop] = (nightsAt[s.stop] ?? 0) + s.nights;
  const stops = new Set(at.map((x) => x.at));
  if (stops.has(AIRPORT)) return null; // airport nights are 1 by construction: nothing to split
  const bases = r.bases.map((b) => {
    if (!stops.has(b.stop)) return b;
    const s = k.stops[b.stop],
      n = nightsAt[b.stop] ?? 0;
    return s.minNights != null && n < s.minNights
      ? { ...b, minN: Math.max(b.minN, s.minNights) }
      : { ...b, maxN: Math.min(b.maxN, n - 1) };
  });
  if (bases.some((b) => b.minN > b.maxN)) return null;
  return { ...r, bases };
}

/**
 * Step (4): the route with the airport night the rule asks for: first for the arrival day, last for the departure day
 * or an early flight. null when the route already has it (then the day is long for another reason, and repair cannot
 * fix it).
 */
function withAirport(r: Route, it: Itinerary, at: Violation[]): Route | null {
  const lastDay = `day ${it.days.length}`;
  const first = at.some((x) => x.at === "day 1");
  const last = at.some((x) => x.at === lastDay || x.at === "last night");
  const hasFirst = r.bases[0]?.stop === AIRPORT,
    hasLast = r.bases[r.bases.length - 1]?.stop === AIRPORT;
  if ((first && hasFirst) || (last && hasLast) || (!first && !last)) return null;
  const shift = first ? 1 : 0;
  const bases = [
    ...(first ? [{ stop: AIRPORT, stage: 0, minN: 1, maxN: 1 }] : []),
    ...r.bases.map((b) => ({ ...b, stage: b.stage + shift })),
  ];
  const stageNights = [...(first ? [{ min: 1, max: 1 }] : []), ...r.stageNights];
  if (last) {
    bases.push({ stop: AIRPORT, stage: stageNights.length, minN: 1, maxN: 1 });
    stageNights.push({ min: 1, max: 1 });
  }
  return {
    ...r,
    bases,
    stageNights,
    airportNight: r.airportNight || first,
    airportLastNight: r.airportLastNight || last,
  };
}

/** Steps (3) and (4) rebuild from the changed route with its best night split; the next round checks the result. */
function rebuild(r: Route | null, p: Profile, k: Knowledge): { b: Built; r: Route } | null {
  if (!r) return null;
  const nights = splitNights(r, p, k)[0];
  return nights ? { b: assemble(r, nights, p, k), r } : null;
}
