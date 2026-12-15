/**
 * Every answer Kotiya can get (Dulan, 2026-12-13: "test every combination"). Not in `npm test`: run with `npm run sweep`
 * (scripts/sweep.mjs runs parts of the grid side by side and joins the reports), and weekly on GitHub (.github/workflows/sweep.yml).
 *
 * The grid: every input that chooses the trip, all of it: 1–3 feeling tiles in order (or none) × group (or none) × month (or none)
 * × nights 3–35 × "How do you like to travel?" (any ticks) = 6,246,240 answers. The sample: random answers with the rest too
 * ("Anything special?", need chips, ticked extras, group size and ages, hotel level).
 * Each answer is checked against the rules in decisions.md; a broken rule is a failure, with up to 5 example answers each.
 */
import { it } from "vitest";
import { RULES } from "@/lib/kotiya-rules";
import { writeFileSync } from "node:fs";
import { getPlannerData } from "@/lib/data/planner";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { canHold, chooseTrip, fitsFor, kotiyaNights, nightsNote, NEEDS, PACES, planPrice, planQuery, SPECIALS, thingsFor, tripsFor,
  wantsAyur, type Answers, type Feel, type Pace, type PlannerTrip, type Who } from "@/lib/planner";
import { tripAllowed } from "@/lib/match";
import { BEACH } from "@/lib/trips/days";
import { oneNightNewBeach, type Stay } from "@/lib/trips/liking";
import { derive, planFromQuery } from "@/lib/trips/plan";

const PART = Number(process.env.SWEEP_PART ?? 0), PARTS = Number(process.env.SWEEP_PARTS ?? 1);
const SAMPLE = Number(process.env.SWEEP_SAMPLE ?? 0), GRID = process.env.SWEEP_GRID !== "0";
const OUT = process.env.SWEEP_OUT ?? `sweep-part-${PART}.json`;
const FEELS: Feel[] = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur"];
const WHO: (Who | undefined)[] = [undefined, "couple", "honeymoon", "family", "friends", "slow", "solo"];
const MONTHS: Answers["mon"][] = ["none", 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // months are 0–11 (January = 0), as in the planner
const MONTH_NAME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ONLY_MON = process.env.SWEEP_MON; // test one month only ("none" or 0–11)
const subsets = <T,>(xs: readonly T[]) => xs.reduce<T[][]>((all, x) => all.concat(all.map((s) => [...s, x])), [[]]);
const feelSets: Feel[][] = [[]];
for (const a of FEELS) { feelSets.push([a]); for (const b of FEELS) if (b !== a) { feelSets.push([a, b]); for (const c of FEELS) if (c !== a && c !== b) feelSets.push([a, b, c]); } }
const paceSets = subsets(PACES);
const sum = (r: Record<string | number, number>) => Object.values(r).reduce((x, k) => x + k, 0);
/** Can this stop take 1 more night? Not the airport, not a treatment stay, a beach under 6 nights (as nights-edges.test.ts). */
const roomAt = (stays: Stay[], s: Stay, xn: Record<string, number>) => s.place !== "airport" && !s.treatment && (xn[s.place] ?? 0) < RULES.addedPerStop.value &&
  !(BEACH.includes(s.place) && stays.filter((x) => x.place === s.place).reduce((n, x) => n + x.nights, 0) + (xn[s.place] ?? 0) >= RULES.beachStay.value);
/** A small seeded random, so a sample run can be repeated. */
let seed = 12345 + PART * 7919;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];

it("every answer keeps the rules", async () => {
  const D = await getPlannerData(), TD: Record<string, TripDetail> = {};
  for (const slug of Object.keys(D.trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
  const fail: Record<string, { n: number; eg: string[] }> = {}, tripCount: Record<string, number> = {}, notes: Record<string, number> = {};
  const offSeason: Record<string, number> = {}, nightsOff: Record<string, number> = {};
  const season = Object.fromEntries(D.match.trips.map((m) => [m.slug, m.season]));
  let n = 0, priced = 0;
  const bad = (rule: string, a: Answers, more = "") => { const f = (fail[rule] ??= { n: 0, eg: [] }); f.n++; if (f.eg.length < 5) f.eg.push(JSON.stringify(a) + (more ? " → " + more : "")); };

  const check = (a: Answers, sample: boolean) => {
    n++;
    let t: PlannerTrip;
    try { t = chooseTrip(a, D.trips, D.match, D.things); } catch (e) { bad("1. Kotiya crashes", a, String(e)); return; }
    if (!t || !D.trips[t.slug]) { bad("1. no trip", a); return; }
    tripCount[t.slug] = (tripCount[t.slug] ?? 0) + 1;
    // 2. Ayurveda trips only with the Ayurveda tile; honeymoon-only trips only for honeymooners (Dulan, 2026-12-10)
    if (!tripAllowed(t, { feel: a.feel, who: a.who })) bad("2. a trip this guest may not get (Ayurveda or honeymoon only)", a, t.slug);
    // 3. The nights: a trip Kotiya counts as fitting reaches them exactly, or a tick keeps it longer (Dulan, 2026-12-11 and 2026-12-12)
    const len = a.len as number, k = kotiyaNights(a, t, D.things), nn = t.nights + k.nd + sum(k.xn) - sum(k.cut);
    const note = nightsNote(nn, len, k.keep, t);
    notes[note] = (notes[note] ?? 0) + 1;
    if (nn !== len) nightsOff[`${t.slug} ${note}`] = (nightsOff[`${t.slug} ${note}`] ?? 0) + 1;
    const trips = tripsFor(D.trips, a.mon, wantsAyur(a)), fits = fitsFor(a, trips, D.match).some((r) => r.slug === t.slug);
    if (fits && nn !== len && !k.keep) bad("3. a fitting trip misses the asked nights", a, `${t.slug} ${nn}n`);
    if (fits && !canHold(a, trips[t.slug], len)) bad("3. a trip offered at nights it cannot hold", a, t.slug);
    // 4. A new beach never gets just 1 night, unless no stop has room left (Dulan, 2026-12-12)
    const tt = trips[t.slug];
    if (tt.stays && oneNightNewBeach(tt.stays, { xn: k.xn, nd: k.nd, sug: {} }, tt.east) && tt.stays.some((s) => roomAt(tt.stays!, s, k.xn)))
      bad("4. 1 night at a new beach while a stop has room", a, `${t.slug} ${JSON.stringify({ xn: k.xn, nd: k.nd })}`);
    // 5. "No hard climbs" or "Easy walking only": a trip with a Hard day gets nc=1 (Dulan, 2026-12-06)
    const q = planQuery(a, t, D.things).toString();
    if ((a.pace?.includes("noclimb") || a.pace?.includes("easy")) && tt.hard.length && !/(^|&)nc=1(&|$)/.test(q)) bad("5. no-climb guest still gets the hard day", a, t.slug);
    // 6. The price: whole dollars, more than 0; Kotiya's price = the trip page's (every 97th answer and every sample answer)
    const p = planPrice(a, t, D.settings, D.prices, D.vehicles);
    if (!(p.total > 0) || !Number.isInteger(p.total)) bad("6. price not a whole number above 0", a, `${t.slug} ${p.total}`);
    if (sample || n % 97 === 0) {
      priced++;
      try {
        const td = TD[t.slug], d = derive(td, planFromQuery(td, q));
        if (d.price.total !== p.total) bad("6. Kotiya's price is not the trip page's", a, `${t.slug} Kotiya ${p.total}, page ${d.price.total}`);
        if (d.nights !== nn) bad("6. Kotiya's nights are not the trip page's", a, `${t.slug} Kotiya ${nn}, page ${d.nights}`);
      } catch (e) { bad("6. the trip page crashes on Kotiya's link", a, `${t.slug} ${String(e)}`); }
    }
    // Reported, not a failure: a trip chosen in a month outside its great and OK months
    const s = season[t.slug], mon = a.mon;
    if (s && typeof mon === "number" && !s.great.includes(mon) && !s.ok.includes(mon)) { const k = `${t.slug} in ${MONTH_NAME[mon]}`; offSeason[k] = (offSeason[k] ?? 0) + 1; }
    if (!sample) return;
    // 7. Need chips never change the trip; 8. a tick never changes the trip (Dulan, 2026-12-06 and 2026-12-11)
    if (a.sp?.some((x) => (NEEDS as string[]).includes(x))) {
      const b = { ...a, sp: a.sp.filter((x) => !(NEEDS as string[]).includes(x)) };
      if (chooseTrip(b, D.trips, D.match, D.things).slug !== t.slug) bad("7. a need chip changes the trip", a, t.slug);
    }
    if (a.do?.length && chooseTrip({ ...a, do: [] }, D.trips, D.match, D.things).slug !== t.slug) bad("8. a ticked extra changes the trip", a, t.slug);
  };

  const t0 = Date.now();
  if (GRID) {
    let i = 0;
    for (const feel of feelSets) for (const who of WHO) for (const mon of MONTHS) {
      if (ONLY_MON !== undefined && String(mon) !== ONLY_MON) continue;
      if (i++ % PARTS !== PART) continue; // this part's share of the grid
      for (let len = 3; len <= 35; len++) for (const pace of paceSets) {
        const a: Answers = { feel, mon, len, level: "Boutique", pace: pace as Pace[], do: [] };
        if (who) a.who = who;
        if (who === "family") { a.kids = "2,1"; a.ages = "5-12"; }
        check(a, false);
      }
    }
  }
  for (let j = 0; j < SAMPLE; j++) {
    const who = pick(WHO), a: Answers = { feel: pick(feelSets), mon: pick(MONTHS), len: 3 + Math.floor(rnd() * 33), level: pick(["Simple", "Boutique", "Luxury"] as const),
      pace: pick(paceSets) as Pace[], sp: [...SPECIALS, ...NEEDS].filter(() => rnd() < 0.15), do: [] };
    if (who) a.who = who;
    if (who === "family") { a.kids = `${1 + Math.floor(rnd() * 4)},${1 + Math.floor(rnd() * 4)}`; a.ages = pick(["u5", "5-12", "teen", "mix"] as const); }
    if (who === "friends") a.size = 2 + Math.floor(rnd() * 7);
    if (who === "slow") a.ssize = 2 + Math.floor(rnd() * 7);
    try { const t = chooseTrip(a, D.trips, D.match, D.things), can = thingsFor(a, t, D.things).list.map((x) => x.id); a.do = can.filter(() => rnd() < 0.3).slice(0, 4); } catch { /* checked below */ }
    check(a, true);
  }
  writeFileSync(OUT, JSON.stringify({ part: PART, parts: PARTS, answers: n, priced, ms: Date.now() - t0, fail, tripCount, notes, offSeason, nightsOff }));
}, 24 * 3600_000);
