// The corruptions of WP1-10: each a small, named break of one base trip (base.ts) and the rule id(s) the checker must give for it.
// A case may change the trip, the guest's answers it is checked against ("the trip is wrong for this guest"), or, where no real
// fact today can break a rule (no thing has a minimum age or a variant, every road is allowed, no stop closes, no hotel is
// known), a copy of the Knowledge (`knowledge: true`), to show the rule still works when the data has such a fact.
import type { Knowledge } from "../../knowledge/types";
import type { DayItem, Itinerary, ItineraryDay, MissReason } from "../../types";
import { roadMinutes, trainMinutes } from "../count";
import type { Guest } from "../rules";

export type Ctx = { it: Itinerary; g: Guest; k: Knowledge };
export type Case = { id: string; base: string; says: string; expect: string[]; knowledge?: boolean; f: (c: Ctx) => void };

const AIRPORT = "airport";
const item = (thing: string, slot: string, kind: DayItem["kind"] = "included"): DayItem => ({ thing, slot, minutes: 120, kind });
const day = (it: Itinerary, n: number): ItineraryDay => {
  const d = it.days.find((x) => x.n === n);
  if (!d) throw new Error(`no day ${n}`);
  return d;
};
const add = (it: Itinerary, n: number, ...xs: DayItem[]) => day(it, n).items.push(...xs);
const drop = (it: Itinerary, n: number, thing: string) => {
  const d = day(it, n);
  const before = d.items.length;
  d.items = d.items.filter((i) => i.thing !== thing);
  if (d.items.length === before) throw new Error(`day ${n} has no ${thing}`);
};
const slotOf = (it: Itinerary, n: number, thing: string, slot: string) => {
  const x = day(it, n).items.find((i) => i.thing === thing);
  if (!x) throw new Error(`day ${n} has no ${thing}`);
  x.slot = slot;
};
const move = (it: Itinerary, from: number, to: number, thing: string) => {
  const x = day(it, from).items.find((i) => i.thing === thing);
  if (!x) throw new Error(`day ${from} has no ${thing}`);
  drop(it, from, thing);
  add(it, to, x);
};
/** Each day's drive and train minutes as the checker counts them: a case that changes the road breaks only what it means to. */
const roads = (it: Itinerary, k: Knowledge) => {
  for (const d of it.days) {
    d.driveMin = roadMinutes(d, k) ?? 0;
    const t = trainMinutes(d, k);
    if (t) d.trainMin = t;
    else delete d.trainMin;
  }
};
const renumber = (it: Itinerary) => it.days.forEach((d, i) => { d.n = i + 1; });
/** New stays, the days to match (each day keeps its things when it is the same day of the same stay), the roads recounted. */
const reshape = (c: Ctx, stays: [string, number][]) => {
  const old = c.it.days;
  c.it.stays = stays.map(([stop, nights]) => ({ stop, nights, transport: "driver", hotel: null }));
  const at = [...stays.flatMap(([s, n]) => Array.from({ length: n }, () => s)), AIRPORT];
  c.it.days = at.map((stop, i): ItineraryDay => {
    const from = i ? at[i - 1] : AIRPORT;
    const o = old[i];
    const keep = o && i < at.length - 1 && o.stop === stop && (o.from ?? o.stop) === from;
    return { n: i + 1, stop, from, driveMin: 0, items: keep ? o.items : [] };
  });
  c.it.totalNights = stays.reduce((a, [, n]) => a + n, 0);
  roads(c.it, c.k);
};
const unresolved = (it: Itinerary, kind: Itinerary["unresolved"][number]["kind"], ref: string, reason: MissReason, more: { via?: string; other?: string } = {}) => {
  it.unresolved = [...it.unresolved.filter((u) => !(u.kind === kind && u.ref === ref)), { kind, ref, reason, ...more }];
};

const C = (id: string, base: string, expect: string | string[], says: string, f: (c: Ctx) => void, knowledge = false): Case => ({
  id, base, says, expect: typeof expect === "string" ? [expect] : expect, knowledge, f,
});

export const CASES: Case[] = [
  // ---- the count of nights (nightsAddUp, askedNights)
  C("n7-total-8", "n7", "nightsAddUp", "the trip says 8 nights, its stays add up to 7", ({ it }) => { it.totalNights = 8; }),
  C("n7-stay-plus-1", "n7", "nightsAddUp", "a stay gets one more night (Sigiriya 4), the total stays 7", ({ it }) => { it.stays[1].nights = 4; }),
  C("swap-total-9", "swap", "nightsAddUp", "the trip says 9 nights, its stays add up to 8", ({ it }) => { it.totalNights = 9; }),
  C("n7-asked-8", "n7", "askedNights", "the guest asked for 8 nights, the trip has 7", ({ g }) => { g.nights = 8; }),
  C("swap-asked-9", "swap", "askedNights", "the guest asked for 9 nights, the trip has 8", ({ g }) => { g.nights = 9; }),
  C("n7-cut-to-6", "n7", "askedNights", "a whole, consistent 6-night trip (one Sigiriya night less) for a guest who asked 7", (c) => {
    reshape(c, [[AIRPORT, 1], ["sigiriya", 2], ["nuwara", 2], [AIRPORT, 1]]);
  }),
  C("n3-asked-4", "n3", "askedNights", "the guest asked for 4 nights, the trip has 3", ({ g }) => { g.nights = 4; }),

  // ---- known stops
  C("n7-stay-atlantis", "n7", "knownStops", "a stay at a stop we do not know", ({ it }) => { it.stays[2].stop = "atlantis"; }),
  C("n3-day-typo", "n3", "knownStops", "a day sleeps at a misspelt stop (sigirya)", ({ it }) => { day(it, 2).stop = "sigirya"; }),
  C("n3-day-capital", "n3", "knownStops", "a stop id in capitals (Sigiriya)", ({ it }) => { it.stays[1].stop = "Sigiriya"; day(it, 2).stop = "Sigiriya"; day(it, 3).from = "Sigiriya"; }),
  C("train-from-unknown", "train", ["knownStops", "roadKnown"], "a day starts from a stop we do not know", ({ it }) => { day(it, 6).from = "colombo-fort"; }),

  // ---- the days (dayCount, dayNumbers, daysFollowStays, continuity)
  C("n7-day-missing", "n7", "dayCount", "a day is removed (7 nights, 7 days)", ({ it }) => { it.days.splice(3, 1); }),
  C("n7-day-extra", "n7", "dayCount", "an extra day (7 nights, 9 days)", ({ it }) => { it.days.push({ ...structuredClone(it.days[7]), n: 9 }); }),
  C("n3-three-days", "n3", "dayCount", "3 nights, 3 days: the departure day is gone", ({ it }) => { it.days.pop(); }),
  C("family-free-day-removed", "family", "dayCount", "the free day is cut out and the days renumbered", ({ it }) => { it.days.splice(7, 1); renumber(it); }),
  C("ready-day-missing", "ready", "dayCount", "the ready trip loses a day", ({ it }) => { it.days.splice(4, 1); renumber(it); }),
  C("n7-two-day-3", "n7", "dayNumbers", "day numbers repeat (two day 3)", ({ it }) => { day(it, 4).n = 3; }),
  C("n7-from-zero", "n7", "dayNumbers", "days numbered from 0", ({ it }) => { for (const d of it.days) d.n -= 1; }),
  C("n7-swap-numbers", "n7", "dayNumbers", "day 3 and day 4 swap numbers", ({ it }) => { it.days[2].n = 4; it.days[3].n = 3; }),
  C("family-gap", "family", "dayNumbers", "the last day is numbered 12 (a gap)", ({ it }) => { it.days[10].n = 12; }),
  C("n14-numbers-reversed", "n14", "dayNumbers", "the days are numbered backwards", ({ it }) => { it.days.forEach((d, i) => { d.n = it.days.length - i; }); }),
  C("n7-stays-reordered", "n7", "daysFollowStays", "the stays say Nuwara Eliya first, the days go to Sigiriya first", ({ it }) => { it.stays = [it.stays[0], it.stays[2], it.stays[1], it.stays[3]]; }),
  C("n7-half-nights", "n7", "daysFollowStays", "nights in halves (Sigiriya 2.5, Nuwara Eliya 2.5)", ({ it }) => { it.stays[1].nights = 2.5; it.stays[2].nights = 2.5; }),
  C("n7-zero-night-stay", "n7", "daysFollowStays", "a stay of 0 nights is added", ({ it }) => { it.stays.splice(2, 0, { stop: "kandy", nights: 0, transport: "driver", hotel: null }); }),
  C("n7-last-day-not-airport", "n7", "daysFollowStays", "the last day ends in Nuwara Eliya, not at the airport", ({ it }) => { day(it, 8).stop = "nuwara"; day(it, 8).from = "nuwara"; day(it, 7).stop = "nuwara"; }),
  C("swap-day-wrong-stop", "swap", "daysFollowStays", "a Yala night's day sleeps at Kitulgala", ({ it }) => { day(it, 4).stop = "kitulgala"; }),
  C("n7-teleport", "n7", "continuity", "teleport: a full Sigiriya day starts in Kandy", ({ it }) => { day(it, 4).from = "kandy"; }),
  C("n7-day1-not-airport", "n7", "continuity", "day 1 starts at Sigiriya, not at the airport", ({ it }) => { day(it, 1).from = "sigiriya"; }),
  C("n7-move-without-from", "n7", "continuity", "the move day to Nuwara Eliya has no start (it would jump from Sigiriya)", ({ it }) => { day(it, 5).from = null; }),
  C("family-teleport", "family", "continuity", "the day to Hikkaduwa starts in Galle", ({ it }) => { day(it, 9).from = "galle"; }),
  C("ready-teleport", "ready", "continuity", "the ready trip's Ella day starts at Kandy", ({ it }) => { day(it, 5).from = "kandy"; }),

  // ---- things on a day (oneEachDay, freeDayFree, departureDayEmpty)
  C("n7-seetha-twice", "n7", "oneEachDay", "the same thing twice on one day (Seetha Amman temple, N5)", ({ it }) => { add(it, 6, item("seetha-amman", "afternoon")); }),
  C("n7-dambulla-twice", "n7", "oneEachDay", "Dambulla twice on day 3, in two slots", ({ it }) => { add(it, 3, item("dambulla", "afternoon")); }),
  C("family-whales-twice", "family", "oneEachDay", "two whale trips on one morning", ({ it }) => { add(it, 7, item("whales", "sunrise")); }),
  C("train-extra-twice", "train", "oneEachDay", "an included thing added again as an extra on the same day", ({ it }) => { add(it, 7, item("koggala-kayak", "afternoon", "extra")); }),
  C("n7-free-plus-things", "n7", "freeDayFree", "a protected free day with things on it", ({ it }) => { day(it, 3).items.unshift({ thing: "free", slot: "any", minutes: 0, kind: "free" }); }),
  C("family-free-day-snorkel", "family", "freeDayFree", "a snorkel trip on the family's free day", ({ it }) => { add(it, 8, item("snorkel", "morning")); }),
  C("kids-free-day-extra", "kids", "freeDayFree", "an extra on the free day", ({ it }) => { add(it, 8, item("madu-river", "morning", "extra")); }),
  // a thing marked as free time: the other rules skip free time, so before WP1-10 these passed the checker (a checker gap)
  C("n7-free-mark-departure", "n7", "freeDayFree", "a tuk-tuk tour marked as free time on the departure day", ({ it }) => { add(it, 8, item("colombo-tuk-tuk-tour", "any", "free")); }),
  C("n7-free-mark-hidden", "n7", "freeDayFree", "a hidden thing (cooking class) marked as free time on an empty move day", ({ it }) => { add(it, 5, item("cook", "any", "free")); }),
  C("family-free-mark-trek", "family", "freeDayFree", "the free day's mark names an 8-hour trek", ({ it }) => { day(it, 8).items = [item("knuckles-trek", "any", "free")]; }),
  C("n7-tuk-tuk-departure", "n7", "departureDayEmpty", "a Colombo tuk-tuk tour on the departure day", ({ it }) => { add(it, 8, item("colombo-tuk-tuk-tour", "morning")); }),
  C("n7-temple-to-departure", "n7", "departureDayEmpty", "Gangaramaya temple moved from day 1 to the departure day", ({ it }) => { move(it, 1, 8, "gangaramaya-temple"); }),
  C("n3-pidurangala-departure", "n3", "departureDayEmpty", "Pidurangala moved to the departure day", ({ it }) => { move(it, 3, 4, "pidurangala"); }),
  C("family-snorkel-departure", "family", "departureDayEmpty", "the Hikkaduwa snorkel moved to the flight home", ({ it }) => { move(it, 10, 11, "hikkaduwa-snorkel"); }),
  C("ready-galle-departure", "ready", "departureDayEmpty", "the ready trip's Galle visit moved to the departure day", ({ it }) => { move(it, 7, 8, "galle"); }),

  // ---- hotels and the month (knownHotel, monthRange)
  C("n7-unknown-hotel", "n7", "knownHotel", "a stay names a hotel we do not know", ({ it }) => { it.stays[1].hotel = "no-such-hotel"; }),
  C("train-empty-hotel", "train", "knownHotel", "a stay names an empty hotel id", ({ it }) => { it.stays[2].hotel = ""; }),
  C("n7-hotel-wrong-stop", "n7", "knownHotel", "a hotel we know in Kandy is named for the Sigiriya stay", ({ it, k }) => {
    k.hotels = { ...(k.hotels ?? {}), "h-kandy": { stop: "kandy" } };
    it.stays[1].hotel = "h-kandy";
  }, true),
  C("n7-month-12", "n7", "monthRange", "month 12 (months are 0 to 11)", ({ it }) => { it.month = 12; }),
  C("n7-month-minus-1", "n7", "monthRange", "month -1", ({ it }) => { it.month = -1; }),
  C("n3-month-half", "n3", "monthRange", "month 1.5", ({ it }) => { it.month = 1.5; }),
  C("n3-month-nan", "n3", "monthRange", "month NaN", ({ it }) => { it.month = Number.NaN; }),
  C("train-month-99", "train", "monthRange", "month 99", ({ it }) => { it.month = 99; }),
  C("ready-month-13", "ready", "monthRange", "the ready trip's month is 13", ({ it }) => { it.month = 13; }),

  // ---- roads (roadKnown, legAllowed, driveMinTrue, trainMinTrue)
  C("n7-leg-unknown", "n7", ["roadKnown", "legAllowed"], "the Sigiriya - Nuwara Eliya road is not in the data (never 0 minutes)", ({ k }) => {
    k.legs = k.legs.filter((l) => !([l.a, l.b].includes("sigiriya") && [l.a, l.b].includes("nuwara")));
  }, true),
  C("train-station-leg-unknown", "train", "roadKnown", "the train day Kandy -> Ella when the Kandy - Nuwara Eliya leg is unknown (was counted as 0)", ({ k }) => {
    k.legs = k.legs.filter((l) => !([l.a, l.b].includes("kandy") && [l.a, l.b].includes("nuwara")));
  }, true),
  C("n14-from-unknown", "n14", ["roadKnown", "knownStops"], "the move to Yala starts at a stop we do not know", ({ it }) => { day(it, 7).from = "tissa"; }),
  C("n7-leg-not-allowed", "n7", "legAllowed", "the Sigiriya - Nuwara Eliya road is not allowed", ({ k }) => {
    k.legs = k.legs.map((l) => ([l.a, l.b].includes("sigiriya") && [l.a, l.b].includes("nuwara") ? { ...l, allowed: false } : l));
  }, true),
  C("n14-leg-not-allowed", "n14", "legAllowed", "the Yala - Nuwara Eliya road is not allowed", ({ k }) => {
    k.legs = k.legs.map((l) => ([l.a, l.b].includes("yala") && [l.a, l.b].includes("nuwara") ? { ...l, allowed: false } : l));
  }, true),
  C("n7-drive-zero", "n7", "driveMinTrue", "drive minutes written as 0 on the 340-minute move day", ({ it }) => { day(it, 5).driveMin = 0; }),
  C("n7-drive-off-by-one", "n7", "driveMinTrue", "day 2 says 229 minutes of road for 230", ({ it }) => { day(it, 2).driveMin = 229; }),
  C("n7-drive-on-stay-day", "n7", "driveMinTrue", "a stay day says 30 minutes of road", ({ it }) => { day(it, 3).driveMin = 30; }),
  C("n7-drive-minus-1", "n7", "driveMinTrue", "drive minutes -1", ({ it }) => { day(it, 6).driveMin = -1; }),
  C("swap-drive-halved", "swap", "driveMinTrue", "the Yala -> Kitulgala day says half its road", ({ it }) => { day(it, 5).driveMin = 175; }),
  C("train-whole-road", "train", "driveMinTrue", "the train day says the whole road Kandy -> Ella (330), not the drive to the station (190; A08)", ({ it }) => { day(it, 4).driveMin = 330; }),
  C("ready-drive-zero", "ready", "driveMinTrue", "the ready trip's Yala -> Galle day says 0 minutes", ({ it }) => { day(it, 7).driveMin = 0; }),
  C("train-train-missing", "train", "trainMinTrue", "the train day has no train minutes", ({ it }) => { delete day(it, 4).trainMin; }),
  C("train-train-180", "train", "trainMinTrue", "the train day says 180 train minutes for 210", ({ it }) => { day(it, 4).trainMin = 180; }),
  C("n7-train-on-road-day", "n7", "trainMinTrue", "train minutes on a day with no train (Sigiriya -> Nuwara Eliya)", ({ it }) => { day(it, 5).trainMin = 210; }),
  C("train-train-gone", "train", ["trainMinTrue", "driveMinTrue"], "the train is taken off the train day, its minutes stay", ({ it }) => { drop(it, 4, "train"); }),
  C("ready-train-zero", "ready", "trainMinTrue", "the ready trip's train day says 0 train minutes", ({ it }) => { day(it, 4).trainMin = 0; }),

  // ---- nights per stop (stopNights, beachStay)
  C("n7-airport-2-nights", "n7", "stopNights", "2 nights at the airport on arrival (at most 1, strict)", (c) => {
    reshape(c, [[AIRPORT, 2], ["sigiriya", 2], ["nuwara", 2], [AIRPORT, 1]]);
  }),
  C("n7-sigiriya-4", "n7", "stopNights", "4 nights at Sigiriya (at most 3)", (c) => { reshape(c, [[AIRPORT, 1], ["sigiriya", 4], ["nuwara", 1], [AIRPORT, 1]]); }),
  C("n7-nuwara-3", "n7", "stopNights", "3 nights at Nuwara Eliya (at most 2)", (c) => { reshape(c, [[AIRPORT, 1], ["sigiriya", 2], ["nuwara", 3], [AIRPORT, 1]]); }),
  C("n14-ahangama-1", "n14", "stopNights", "1 night at Ahangama (at least 2)", (c) => {
    reshape(c, [[AIRPORT, 1], ["ahangama", 1], ["hiriketiya", 4], ["yala", 2], ["nuwara", 2], ["sigiriya", 3], [AIRPORT, 1]]);
  }),
  C("n7-airport-longstay-record", "n7", "stopNights", "2 airport nights with a longStay record: the airport's maximum is strict", (c) => {
    reshape(c, [[AIRPORT, 2], ["sigiriya", 2], ["nuwara", 2], [AIRPORT, 1]]);
    unresolved(c.it, "stopNights", AIRPORT, "longStay");
  }),
  C("swap-yala-4", "swap", "stopNights", "4 nights at Yala (at most 3)", (c) => { reshape(c, [[AIRPORT, 1], ["yala", 4], ["polonnaruwa", 2], [AIRPORT, 1]]); }),
  C("nofit-hikkaduwa-7", "nofit", ["beachStay", "stopNights"], "7 nights at one beach (Hikkaduwa; at most 6)", (c) => {
    reshape(c, [["hikkaduwa", 7]]); c.g.nights = 7;
  }),
  C("n14-mirissa-twice", "n14", ["beachStay", "stopNights"], "two visits to Mirissa, 4 + 3 nights", (c) => {
    reshape(c, [[AIRPORT, 1], ["mirissa", 4], ["yala", 2], ["mirissa", 3], ["sigiriya", 3], [AIRPORT, 1]]);
  }),
  C("family-mirissa-7", "family", ["beachStay", "stopNights"], "7 nights at Mirissa", (c) => { reshape(c, [[AIRPORT, 1], ["sigiriya", 2], ["mirissa", 7]]); }),

  // ---- long days (dayLimit, airportDays)
  C("n7-knuckles-on-full-day", "n7", "dayLimit", "an 8-hour trek added to a full Sigiriya day", ({ it }) => { add(it, 3, item("knuckles-trek", "afternoon")); }),
  C("n7-whales-at-sigiriya", "n7", "dayLimit", "the Mirissa whale trip planned on a Sigiriya day (its side trip is hours each way)", ({ it }) => { add(it, 3, item("whales", "afternoon")); }),
  C("n7-sigiriya-to-yala", "n7", "dayLimit", "a 460-minute drive Sigiriya -> Yala (over 6 hours)", (c) => {
    reshape(c, [[AIRPORT, 1], ["sigiriya", 3], ["yala", 2], [AIRPORT, 1]]);
  }),
  // WP1-15 (defect N3): a long label (6 h+) counts its road; Kotiya 1 counted Adam's Peak (7 h, 190 min each way) as 420 min, 0 driving
  C("n7-adams-peak-from-nuwara", "n7", "dayLimit", "Adam's Peak (7 h) on the full Nuwara Eliya day: 190 minutes each way, so 800 minutes with 380 of driving", ({ it }) => {
    drop(it, 6, "seetha-amman"); add(it, 6, item("adams-peak", "sunrise"));
  }),
  // WP1-15 review: the checker reads experiences.road_included on its own. Knuckles (8 h) is flagged: its label is the whole day from
  // Kandy, road included (interim until Dulan gives its time at the place). Without the flag its road counts: 480 + 2 x 130 = 740.
  C("needs-knuckles-unflagged", "needs", "dayLimit", "the Knuckles trek (8 h) on the full Kandy day, its flag 'road included' taken off: 130 minutes each way are added, 740 minutes", ({ it, k }) => {
    drop(it, 6, "esala-perahera"); add(it, 6, item("knuckles-trek", "morning"));
    k.things["knuckles-trek"] = { ...k.things["knuckles-trek"], roadIncluded: false };
  }, true),
  C("needs-knuckles-flagged-plus-more", "needs", "dayLimit", "the Knuckles trek (8 h, road included) added to the full Kandy day of the Esala Perahera: the label is the whole day, so with a second thing it is over 10 hours", ({ it }) => {
    add(it, 6, item("knuckles-trek", "morning"));
  }),
  C("train-jeep-on-train-day", "train", "dayLimit", "a 9-hour jeep trip on the train day", ({ it }) => { add(it, 4, item("ella-jeep", "afternoon")); }),
  C("family-move-plus-things", "family", "dayLimit", "Sigiriya + Dambulla + Pidurangala on the 360-minute day to Mirissa", ({ it }) => {
    add(it, 6, item("dambulla", "sunrise"), item("pidurangala", "morning"));
  }),
  C("n14-nuwara-to-trinco", "n14", "dayLimit", "a 500-minute drive Nuwara Eliya -> Trincomalee", (c) => {
    reshape(c, [[AIRPORT, 1], ["ahangama", 3], ["hiriketiya", 2], ["yala", 2], ["nuwara", 2], ["trinco", 3], [AIRPORT, 1]]);
  }),
  C("n7-no-airport-end", "n7", "airportDays", "the last stay is Kandy: 210 minutes to the flight home (at most 180)", (c) => {
    reshape(c, [[AIRPORT, 1], ["sigiriya", 3], ["kandy", 3]]);
  }),
  C("family-no-airport-start", "family", "airportDays", "the first night is Nuwara Eliya: 330 minutes on the arrival day", (c) => {
    reshape(c, [["nuwara", 2], ["sigiriya", 2], ["mirissa", 4], ["hikkaduwa", 2]]);
  }),
  C("nofit-early-flight", "nofit", "airportDays", "an early flight, but the last night is at Hikkaduwa", ({ g }) => { g.earlyFlight = true; }),
  C("n14-early-flight-no-airport", "n14", "airportDays", "early flight: the last airport night is given to Sigiriya", (c) => {
    reshape(c, [[AIRPORT, 1], ["ahangama", 3], ["hiriketiya", 2], ["yala", 2], ["nuwara", 2], ["sigiriya", 3], ["kandy", 1]]);
  }),
  C("kids-start-far", "kids", "airportDays", "the first night is Haputale: 370 minutes on the arrival day", (c) => {
    reshape(c, [["haputale", 2], ["udawalawe", 2], ["hikkaduwa", 3], ["galle", 1]]);
  }),

  // ---- the time line (timeline)
  // the landing day plans nothing before the afternoon (Dulan 2026-12-29, "Nothing before afternoon"; gate review M3)
  C("n14-landing-temple-morning", "n14", "landingAfternoon", "the landing day's temple visit moved to the morning", ({ it }) => { slotOf(it, 1, "gangaramaya-temple", "morning"); }),
  C("n14-whales-afternoon", "n14", "timeline", "the whale trip (fixed at sunrise) moved to the afternoon", ({ it }) => { slotOf(it, 3, "whales", "afternoon"); }),
  C("n14-yala-midday", "n14", "timeline", "the Yala safari (sunrise or afternoon) moved to midday", ({ it }) => { slotOf(it, 8, "yala", "midday"); }),
  C("n14-turtles-morning", "n14", "timeline", "the turtle watch (fixed in the evening) moved to the morning", ({ it }) => { slotOf(it, 6, "rekawa-turtle-watch", "morning"); }),
  C("train-train-afternoon", "train", "timeline", "the Ella train (fixed in the morning) moved to the afternoon", ({ it }) => { slotOf(it, 4, "train", "afternoon"); }),
  C("n7-before-arrival", "n7", "timeline", "Sigiriya at 9 am on the day the guests arrive at about 11:50", ({ it }) => { slotOf(it, 2, "sigiriya", "morning"); }),
  C("n7-unknown-slot", "n7", "timeline", "a thing in a slot that does not exist (brunch)", ({ it }) => { slotOf(it, 6, "seetha-amman", "brunch"); }),
  C("n7-ritigala-evening", "n7", "timeline", "a morning hike moved to the evening", ({ it }) => { slotOf(it, 4, "ritigala", "evening"); }),
  C("n7-ritigala-sunrise", "n7", "timeline", "a morning thing moved before its time (sunrise), into Pidurangala's slot", ({ it }) => { slotOf(it, 4, "ritigala", "sunrise"); }),
  // WP1-10 gaps (2026-12-29): a thing on two days of one trip (onceATrip); start date and month (startMonth); chip reasons proved
  // (the four known limits of WP1-10 that the checker now refuses)
  C("n14-chip-surf-no-place", "n14", "chipKept", "surf chip, the surf things taken out, 'no place on the route' (Hiriketiya is on it)", ({ it, g }) => {
    g.chips = ["chip-surf"]; drop(it, 4, "weligama-surf"); drop(it, 6, "hiriketiya"); unresolved(it, "chip", "chip-surf", "noPlaceOnRoute");
  }),
  C("n7-start-in-july", "n7", "startMonth", "the start date is in July, the month says January", ({ it }) => { it.start = "2027-07-01"; }),
  C("needs-start-31-june", "needs", "startMonth", "the start date is 31 June (not a date)", ({ it }) => { it.start = "2027-06-31"; }),
  C("n14-dambulla-two-days", "n14", "onceATrip", "Dambulla planned on two days at Sigiriya", ({ it }) => { add(it, 13, item("dambulla", "midday")); }),
  C("train-ravana-twice", "train", "onceATrip", "Ravana Falls planned on day 4 and again on day 5 (Ella)", ({ it }) => { add(it, 5, item("ravana-falls", "afternoon")); }),
  C("family-sigiriya-twice", "family", "onceATrip", "the must-do Sigiriya planned on day 5 and again on day 4", ({ it }) => { add(it, 4, item("sigiriya", "afternoon")); }),
  C("n7-start-in-march", "n7", "startMonth", "a start date in March on a January trip", ({ it }) => { it.start = "2027-03-05"; }),
  C("n7-start-not-a-date", "n7", "startMonth", "a start date that does not exist (30 February)", ({ it }) => { it.start = "2027-02-30"; it.month = 1; }),
  C("needs-other-start-day", "needs", "startMonth", "the trip starts a day after the date the guest gave (same month)", ({ it, g }) => { g.start = "2027-07-25"; it.start = "2027-07-26"; }),
  C("n7-month-not-asked", "n7", "startMonth", "a February trip for a guest who asked for January (no start date)", ({ it }) => { it.month = 1; }),
  C("family-surf-no-open-place", "family", "chipKept", "chip Surf said \"no open place\", but Weligama (near Mirissa) is open in January", ({ it, g }) => { g.chips = ["chip-surf"]; unresolved(it, "chip", "chip-surf", "noOpenPlace"); }),
  C("family-surf-not-for-group", "family", "chipKept", "chip Surf said \"not for this group\", but Weligama is good with kids and has no minimum age", ({ it, g }) => { g.chips = ["chip-surf"]; unresolved(it, "chip", "chip-surf", "notForGroup"); }),
  C("family-surf-no-place", "family", "chipKept", "chip Surf said \"no place on this route\", but Weligama is 10 minutes from Mirissa", ({ it, g }) => { g.chips = ["chip-surf"]; unresolved(it, "chip", "chip-surf", "noPlaceOnRoute"); }),
  // audit E (2026-12-28): fixed times on the road are counted too
  C("train-pinnawala-with-train", "train", "timeline", "Pinnawala (fixed morning) on the road with the Ella train (fixed morning), both at 9 am", ({ it }) => {
    drop(it, 4, "ravana-falls");
    add(it, 4, item("pinnawala", "morning"));
  }),
  C("train-fixed-midday-in-train", "train", "timeline", "a fixed midday thing on the road while the train (3.5 h from 9 am) still runs", ({ it, k }) => {
    k.things = { ...k.things, pinnawala: { ...k.things.pinnawala, slot: "midday", slotAlt: null } };
    drop(it, 4, "ravana-falls");
    add(it, 4, item("pinnawala", "midday"));
  }, true),
  C("needs-two-fixed-evenings", "needs", "timeline", "the Tooth temple and the Perahera both in the evening of one day (two fixed times)", ({ it }) => { add(it, 6, item("tooth", "evening")); }),
  C("n7-slot-overfull", "n7", "timeline", "two 2-hour things in one morning slot", ({ it }) => { slotOf(it, 3, "dambulla", "morning"); add(it, 3, item("ritigala", "morning")); }),
  C("ready-tooth-morning", "ready", "timeline", "the ready trip's Tooth temple (fixed evening) in the morning", ({ it }) => { slotOf(it, 3, "tooth", "morning"); }),

  // ---- open in the month (openInMonth)
  C("n7-minneriya-january", "n7", "openInMonth", "Minneriya (closed in January) on day 3", ({ it }) => { add(it, 3, item("minneriya", "afternoon")); }),
  C("n14-july", "n14", "openInMonth", "the trip's month set to July: whales, surf and snorkel places are closed", ({ it }) => { it.month = 6; }),
  C("needs-start-january", "needs", "openInMonth", "the start date moved to 25 January: the Perahera is closed", ({ it }) => { it.start = "2027-01-25"; }),
  C("family-june", "family", "openInMonth", "the family trip in June: whales and snorkelling are closed", ({ it }) => { it.month = 5; }),
  C("n7-stop-closed", "n7", "openInMonth", "Sigiriya (the stop) closed in January", ({ k }) => { k.stops.sigiriya = { ...k.stops.sigiriya, months: { ...k.stops.sigiriya.months, 0: { score: 0, closed: true } } }; }, true),
  C("needs-over-month-end", "needs", "openInMonth", "the Perahera (July and August) on a trip starting 25 September", ({ it }) => { it.start = "2027-09-25"; it.month = 8; }),
  C("ready-perahera-january", "ready", "openInMonth", "the Perahera added to the ready trip's Kandy day in January", ({ it }) => { add(it, 3, item("esala-perahera", "evening")); }),

  // ---- the guests (ageLimit, kidsOnly, noHardClimbs)
  C("family-whales-min-age-16", "family", "ageLimit", "whales has a minimum age of 16; the children are 8 and 7", ({ k }) => { k.things.whales = { ...k.things.whales, minAge: 16 }; }, true),
  C("n7-sigiriya-min-age", "n7", "ageLimit", "Sigiriya has a minimum age of 12; a guest is 10", ({ g, k }) => { g.ages = [35, 10]; k.things.sigiriya = { ...k.things.sigiriya, minAge: 12 }; }, true),
  // over the under-12 line only ageLimit catches it (kidsOnly is for children under 12; WP3 fix 8)
  C("n7-sigiriya-min-age-teen", "n7", "ageLimit", "Sigiriya has a minimum age of 14; a guest is 13", ({ g, k }) => { g.ages = [35, 13]; k.things.sigiriya = { ...k.things.sigiriya, minAge: 14 }; }, true),
  // Ella Rock with no minimum age on file (unknown is not safe): only kidsOnly catches it (its real age 10 is ageLimit's too)
  C("family-ella-rock", "family", "kidsOnly", "Ella Rock (not for kids, no age on file) planned for children of 8 and 7", ({ it, k }) => { k.things["ella-rock"] = { ...k.things["ella-rock"], minAge: null }; add(it, 3, item("ella-rock", "sunrise")); }, true),
  C("kids-ella-rock-planned", "kids", "kidsOnly", "Ella Rock planned after all, with its kids record left in", ({ it }) => { add(it, 3, item("ella-rock", "sunrise")); }),
  C("n7-child-added", "n7", "kidsOnly", "a child of 7 joins a trip with no-kids things", ({ it, g }) => { g.ages = [35, 33, 7]; add(it, 6, item("adams-peak", "sunrise")); }),
  C("family-knuckles", "family", "kidsOnly", "a Knuckles trek for a family with children of 8 and 7", ({ it }) => { add(it, 3, item("knuckles-trek", "morning")); }),
  C("n7-noclimb", "n7", "noHardClimbs", "\"No hard climbs\": Sigiriya (Hard) stays in", ({ g }) => { g.needs = ["noclimb"]; }),
  C("n7-easy", "n7", "noHardClimbs", "\"Easy walking\": Pidurangala and Ritigala (Moderate) stay in", ({ g }) => { g.needs = ["easy", "noclimb"]; }),
  C("needs-pidurangala", "needs", "noHardClimbs", "Pidurangala (Moderate) added for an easy-walking guest", ({ it }) => { add(it, 4, item("pidurangala", "sunrise")); }),
  C("needs-sigiriya-back", "needs", "noHardClimbs", "the must-do Sigiriya planned for an easy-walking guest", ({ it }) => { add(it, 4, item("sigiriya", "morning")); }),
  C("n14-mulkirigala-noclimb", "n14", "noHardClimbs", "\"No hard climbs\": Mulkirigala (Hard) stays in", ({ g }) => { g.needs = ["noclimb"]; }),

  // ---- the guest's stops (excludedStops, includedStops, firstTileStop)
  C("needs-exclude-nuwara", "needs", "excludedStops", "Nuwara Eliya excluded, still in the trip", ({ g }) => { g.exclude = [...(g.exclude ?? []), "nuwara"]; }),
  C("n7-exclude-sigiriya", "n7", "excludedStops", "Sigiriya excluded, still in the trip", ({ g }) => { g.exclude = ["sigiriya"]; }),
  C("n14-exclude-yala", "n14", "excludedStops", "Yala excluded, still in the trip", ({ g }) => { g.exclude = ["yala"]; }),
  C("needs-ella-back", "needs", "excludedStops", "the excluded Ella is put in the trip", (c) => {
    reshape(c, [[AIRPORT, 1], ["sigiriya", 3], ["kandy", 2], ["ella", 2], [AIRPORT, 1]]);
  }),
  C("n7-include-kandy", "n7", "includedStops", "Kandy asked for, no night there, no record", ({ g }) => { g.include = ["kandy"]; }),
  C("needs-include-yala", "needs", "includedStops", "Yala asked for too, no night there", ({ g }) => { g.include = ["kandy", "yala"]; }),
  C("n7-include-wrong-reason", "n7", "includedStops", "Kandy asked for; the record gives a must-do reason (noFit) for it", ({ it, g }) => { g.include = ["kandy"]; unresolved(it, "include", "kandy", "noFit"); }),
  C("needs-kandy-dropped", "needs", "includedStops", "the asked Kandy nights are given to Sigiriya and Nuwara Eliya", (c) => {
    reshape(c, [[AIRPORT, 1], ["sigiriya", 3], ["nuwara", 2], ["sigiriya", 2], [AIRPORT, 1]]);
  }),
  C("n7-first-beach", "n7", "firstTileStop", "first tile Beaches, no beach stop and no record", ({ g }) => { g.firstTile = "beach"; }),
  C("train-first-wild", "train", "firstTileStop", "first tile Wildlife, no safari base", ({ g }) => { g.firstTile = "wild"; }),
  C("n7-first-beach-wrong-reason", "n7", "firstTileStop", "first tile Beaches; the record gives a chip reason (noPlaceOnRoute)", ({ it, g }) => { g.firstTile = "beach"; unresolved(it, "firstTile", "beach", "noPlaceOnRoute"); }),
  C("nofit-first-hist", "nofit", "firstTileStop", "first tile Temples and kings, only Hikkaduwa", ({ g }) => { g.firstTile = "hist"; }),

  // ---- every picked tile (tileServed; WP1-12, tourism panel F-16/F-17)
  C("n7-tile-beach", "n7", "tileServed", "tiles Temples and kings + Beaches: no beach stop and no record", ({ g }) => { g.tiles = ["hist", "beach"]; }),
  C("n7-tile-beach-wrong-reason", "n7", "tileServed", "tiles Temples and kings + Beaches; the record says 'does not fit' (the beach stop is missing: only 'no stop' is true)", ({ it, g }) => { g.tiles = ["hist", "beach"]; unresolved(it, "tile", "beach", "noFit"); }),
  C("n7-tile-hist-false-record", "n7", "tileServed", "tile Temples and kings is served, but the trip says it 'does not fit'", ({ it, g }) => { g.tiles = ["hist"]; unresolved(it, "tile", "hist", "noFit"); }),
  C("n7-tile-hist-things-out", "n7", "tileServed", "tile Temples and kings: the old-city nights stay, every planned thing is taken out", ({ it, g }) => { g.tiles = ["hist"]; for (const d of it.days) d.items = []; }),
  C("n7-tile-ayur-none-near-false", "n7", "tileServed", "tiles Temples and kings + Ayurveda: 'nothing near' (the massage is near Sigiriya)", ({ it, g }) => { g.tiles = ["hist", "ayur"]; unresolved(it, "tile", "ayur", "noneNear"); }),
  C("n7-tile-ayur-no-stop-false", "n7", "tileServed", "tiles Temples and kings + Ayurveda: 'no stop' (Ayurveda has no stop kind)", ({ it, g }) => { g.tiles = ["hist", "ayur"]; unresolved(it, "tile", "ayur", "noStop"); }),
  C("train-tile-wild", "train", "tileServed", "tiles Tea hills + Wildlife: no safari base and no record", ({ g }) => { g.tiles = ["tea", "wild"]; }),
  C("family-tile-tea-free-text", "family", "tileServed", "tiles Beaches + Tea hills: nothing for tea planned in the hills, only free text to say why", ({ it, g }) => { g.tiles = ["beach", "tea"]; it.provisional.push("Tea hills: no time for a tea estate"); }),

  // "does not fit" proved on the trip's own days (audit B, 2026-12-28; were known limits)
  C("family-tile-tea-nofit-fits", "family", "tileServed", "tiles Beaches + Tea hills: nothing for tea in the hills, 'does not fit' (a tea thing fits a day of the trip at the guest's pace)", ({ it, g }) => { g.tiles = ["beach", "tea"]; unresolved(it, "tile", "tea", "noFit"); }),
  // ---- chips (chipKept)
  C("n7-surf-chip", "n7", "chipKept", "the surf chip, nothing for surf and no record", ({ g }) => { g.chips = ["chip-surf"]; }),
  C("needs-chip-record-gone", "needs", "chipKept", "the surf chip's typed record is removed", ({ it }) => { it.unresolved = it.unresolved.filter((u) => u.kind !== "chip"); }),
  C("needs-chip-wrong-reason", "needs", "chipKept", "the surf chip's record gives an asked-stop reason (noTripFits)", ({ it }) => { unresolved(it, "chip", "chip-surf", "noTripFits"); }),
  C("train-diving-chip", "train", "chipKept", "the diving chip, nothing for diving", ({ g }) => { g.chips = ["chip-diving"]; }),
  C("needs-chip-free-text", "needs", "chipKept", "the surf chip's record replaced by free text", ({ it }) => { it.unresolved = it.unresolved.filter((u) => u.kind !== "chip"); it.provisional.push("No surf on this route"); }),

  C("n14-chip-nofit-fits", "n14", "chipKept", "surf chip, the surf things taken out, 'does not fit' (Hiriketiya fits the day it was on)", ({ it, g }) => {
    g.chips = ["chip-surf"]; drop(it, 4, "weligama-surf"); drop(it, 6, "hiriketiya"); unresolved(it, "chip", "chip-surf", "noFit");
  }),
  // ---- must-dos (mustDoKept)
  C("n7-must-yala", "n7", "mustDoKept", "a must-do (Yala) not planned, no record", ({ g }) => { g.mustDo = ["yala"]; }),
  C("family-whales-removed", "family", "mustDoKept", "the must-do whale trip taken out", ({ it }) => { drop(it, 7, "whales"); }),
  C("family-whales-free-text", "family", "mustDoKept", "the whale trip taken out with only free text to say why", ({ it }) => { drop(it, 7, "whales"); it.provisional.push("Whales skipped: the sea is rough"); }),
  C("n7-must-nofit-fits", "n7", "mustDoKept", "must-do Seetha Amman taken out of its day with 'does not fit' (the same day took it; audit B, 2026-12-28)", ({ it, g }) => {
    g.mustDo = ["seetha-amman"]; drop(it, 6, "seetha-amman"); unresolved(it, "mustDo", "seetha-amman", "noFit");
  }),
  C("n14-must-yala-by-stay", "n14", "mustDoKept", "must-do Yala kept only by a night at the Yala stop (the safari taken out)", ({ it, g }) => { g.mustDo = ["yala"]; drop(it, 8, "yala"); }),
  C("nofit-closed-false", "nofit", "mustDoKept", "Sigiriya 'closed' in January (it is open)", ({ it }) => { unresolved(it, "mustDo", "sigiriya", "closed"); }),
  C("nofit-kind-chip", "nofit", "mustDoKept", "Sigiriya's record has the chip kind", ({ it }) => { it.unresolved = it.unresolved.map((u) => (u.ref === "sigiriya" ? { ...u, kind: "chip" } : u)); }),
  C("nofit-reason-not-mustdo", "nofit", "mustDoKept", "Sigiriya's record gives an asked-stop reason (noTripFits)", ({ it }) => { unresolved(it, "mustDo", "sigiriya", "noTripFits"); }),
  C("nofit-age-false", "nofit", "mustDoKept", "Sigiriya 'too young' for two adults (it has no minimum age)", ({ it }) => { unresolved(it, "mustDo", "sigiriya", "age"); }),
  C("nofit-kids-false", "nofit", "mustDoKept", "Yala 'not for kids' for two adults", ({ it }) => { unresolved(it, "mustDo", "yala", "kids"); }),
  C("nofit-toohard-false", "nofit", "mustDoKept", "Sigiriya 'too hard' for a guest with no walking need", ({ it }) => { unresolved(it, "mustDo", "sigiriya", "tooHard"); }),
  C("nofit-alreadyin-false", "nofit", "mustDoKept", "Yala 'already in the trip' with nothing named", ({ it }) => { unresolved(it, "mustDo", "yala", "alreadyIn"); }),
  C("nofit-alreadyin-not-planned", "nofit", "mustDoKept", "Sigiriya 'already in' as Pidurangala, which is not planned", ({ it }) => { unresolved(it, "mustDo", "sigiriya", "alreadyIn", { other: "pidurangala" }); }),
  C("nofit-ayur-false", "nofit", "mustDoKept", "Yala 'needs the Ayurveda tile' (it is not a treatment)", ({ it }) => { unresolved(it, "mustDo", "yala", "ayurTileOnly"); }),
  // WP1-16, Dulan 2026-12-19 (WP0 question 4, "Plan it"): a treatment the guest names as a must-do needs no Ayurveda tile
  C("nofit-ayur-named", "nofit", "mustDoKept", "the Ayurveda treatment, named as a must-do, 'needs the Ayurveda tile'", ({ it, g }) => { g.mustDo = [...g.mustDo, "ayurveda"]; unresolved(it, "mustDo", "ayurveda", "ayurTileOnly"); }),
  C("nofit-notoffered-false", "nofit", "mustDoKept", "Sigiriya 'not offered' (it is offered)", ({ it }) => { unresolved(it, "mustDo", "sigiriya", "notOffered"); }),
  C("nofit-record-wrong-ref", "nofit", "mustDoKept", "the Yala record names another thing (udawalawe)", ({ it }) => { it.unresolved = it.unresolved.map((u) => (u.ref === "yala" ? { ...u, ref: "udawalawe" } : u)); }),
  C("nofit-records-gone", "nofit", "mustDoKept", "both records removed", ({ it }) => { it.unresolved = []; }),
  C("nofit-via-not-standin", "nofit", "mustDoKept", "Yala 'not for kids' tried via Sigiriya (not its open alternative, Yala not closed)", ({ it }) => { unresolved(it, "mustDo", "yala", "kids", { via: "sigiriya" }); }),
  // gate review I1 (2026-12-29): a "does not fit" through `via` needs `via` to be a stand-in of a closed must-do
  C("family-sigiriya-nofit-via-planned", "family", "mustDoKept", "Sigiriya taken out, 'does not fit' via the planned whale trip (not its stand-in)", ({ it }) => {
    drop(it, 5, "sigiriya"); unresolved(it, "mustDo", "sigiriya", "noFit", { via: "whales" });
  }),
  C("swap-standin-not-planned", "swap", "mustDoKept", "the stand-in Hurulu is taken out; the substitution stays", ({ it }) => { drop(it, 7, "hurulu"); }),
  C("swap-reason-kids-false", "swap", "mustDoKept", "the substitution's reason is 'kids' for two adults", ({ it }) => { it.substitutions = it.substitutions.map((s) => ({ ...s, reason: "kids" })); }),
  C("swap-not-a-standin", "swap", "mustDoKept", "Minneriya 'done as' Bundala (planned, but not one of its open alternatives)", ({ it }) => { it.substitutions = it.substitutions.map((s) => ({ ...s, replacedBy: "bundala" })); }),
  C("swap-open-month", "swap", "mustDoKept", "the trip moved to July, when Minneriya is open: 'closed' is false", ({ it, g }) => { it.month = 6; g.month = 6; }),
  C("swap-substitution-gone", "swap", "mustDoKept", "the substitution is removed", ({ it }) => { it.substitutions = []; }),
  C("swap-free-text", "swap", "mustDoKept", "the substitution replaced by free text", ({ it }) => { it.substitutions = []; it.provisional.push("Minneriya is closed, Hurulu instead"); }),
  // a closed must-do is never kept by a thing planned for another reason (Dulan 2026-12-29, "No second safari")
  C("swap-standin-own-mustdo", "swap", "mustDoKept", "Minneriya 'done as' Hurulu, which the guest also named as a must-do (planned for itself)", ({ g }) => { g.mustDo = [...g.mustDo, "hurulu"]; }),
  C("needs-toohard-no-need", "needs", "mustDoKept", "Sigiriya 'too hard', but the guest has no walking need", ({ g }) => { g.needs = []; }),
  C("kids-adults-only", "kids", "mustDoKept", "Ella Rock 'not for kids', but the guests are 40, 38 and 13", ({ g }) => { g.ages = [40, 38, 13]; }),
  C("kids-record-gone", "kids", "mustDoKept", "Ella Rock's record removed", ({ it }) => { it.unresolved = []; }),
  C("ready-must-whales", "ready", "mustDoKept", "a must-do (whales) the ready trip does not plan", ({ g }) => { g.mustDo = ["whales"]; }),

  // ---- the things themselves (plannableOnly, variantOnce)
  C("n7-hidden-thing", "n7", "plannableOnly", "a hidden thing (cooking class, not live) on day 6", ({ it }) => { add(it, 6, item("cook", "afternoon")); }),
  C("n7-no-such-thing", "n7", "plannableOnly", "a thing id we do not know", ({ it }) => { add(it, 6, item("no-such-thing", "afternoon")); }),
  C("n7-draft-facts", "n7", "plannableOnly", "Seetha Amman's facts are only a draft", ({ k }) => { k.things["seetha-amman"] = { ...k.things["seetha-amman"], facts: "draft" }; }, true),
  C("n7-editorial-offer", "n7", "plannableOnly", "Dambulla is only an editorial (not offered)", ({ k }) => { k.things.dambulla = { ...k.things.dambulla, offer: "editorial" }; }, true),
  C("train-editorial-thing", "train", "plannableOnly", "the Kandy dance show (editorial, hidden) on a Kandy day", ({ it }) => { add(it, 3, item("kandy-dance-show", "evening")); }),
  C("n7-variant-with-main", "n7", "variantOnce", "Pidurangala is a variant of Sigiriya, and both are planned", ({ k }) => { k.things.pidurangala = { ...k.things.pidurangala, parent: "sigiriya" }; }, true),
  C("n14-variant-with-main", "n14", "variantOnce", "Weligama surf is a variant of Hiriketiya, and both are planned", ({ k }) => { k.things["weligama-surf"] = { ...k.things["weligama-surf"], parent: "hiriketiya" }; }, true),
];

/**
 * Known limits: breaks the checker does NOT refuse today, kept here so the report is honest and a stronger rule moves a case into
 * CASES (the suite fails when one of these starts to be refused). `why`: "given" = a reason the checker takes as given by decision
 * (decisions.md 2026-12-20, WP1-05: "does not fit" and the route-level reasons need the search to prove); "no rule" = no hard rule
 * says this today (a new rule is for Dulan to decide).
 */
export type Limit = Case & { why: "given" | "no rule" };
const L = (id: string, base: string, why: Limit["why"], says: string, f: (c: Ctx) => void, knowledge = false): Limit => ({ id, base, says, expect: [], knowledge, f, why });
export const LIMITS: Limit[] = [
  L("limit-first-tile-notripfits", "n7", "given", "first tile Beaches with 'no trip fits' (a beach trip of 7 nights fits)", ({ it, g }) => { g.firstTile = "beach"; unresolved(it, "firstTile", "beach", "noTripFits"); }),
  L("limit-include-notripfits", "n7", "given", "Kandy asked for, 'no trip fits' (one would)", ({ it, g }) => { g.include = ["kandy"]; unresolved(it, "include", "kandy", "noTripFits"); }),
  L("limit-include-needsnights", "n7", "given", "Kandy asked for, 'needs more nights' (it fits at these nights; WP1-14: one trip cannot prove it; the result check, validate/result.ts needsNightsLonger, tests it against the shown options, audit G)", ({ it, g }) => { g.include = ["kandy"]; unresolved(it, "include", "kandy", "needsNights"); }),
  L("limit-include-otheroption", "n7", "given", "Kandy asked for, 'another option has it' (the checker sees one trip; the result check, validate/result.ts includeOtherOption, tests it against the shown options, audit G)", ({ it, g }) => { g.include = ["kandy"]; unresolved(it, "include", "kandy", "otherOption"); }),
  L("limit-first-tile-otheroption", "n7", "given", "first tile Beaches, 'another option has it' (the checker sees one trip; the result check, validate/result.ts firstTileOtherOption, tests it against the shown options, audit G)", ({ it, g }) => { g.firstTile = "beach"; unresolved(it, "firstTile", "beach", "otherOption"); }),
  L("limit-longstay", "n7", "given", "3 nights at Nuwara Eliya (at most 2, not strict) with a longStay record", (c) => {
    reshape(c, [[AIRPORT, 1], ["sigiriya", 2], ["nuwara", 3], [AIRPORT, 1]]); unresolved(c.it, "stopNights", "nuwara", "longStay");
  }),
  L("limit-item-minutes", "n7", "no rule", "Sigiriya written as 0 minutes (the checker counts its own minutes, so no limit is broken)", ({ it }) => { day(it, 2).items[0].minutes = 0; }),
  // approved behaviour, not a gap: unknown effort counts as easy (Dulan 2026-12-29, "Treat as easy"; regression/t5-unknown-effort.test.ts)
  L("limit-unknown-effort", "n7", "no rule", "a guest with 'No hard climbs'; Sigiriya's effort unknown: counts as easy (Dulan 2026-12-29, \"Treat as easy\")", ({ g, k }) => {
    g.needs = ["noclimb"]; k.things.sigiriya = { ...k.things.sigiriya, effort: null };
  }, true),
];
