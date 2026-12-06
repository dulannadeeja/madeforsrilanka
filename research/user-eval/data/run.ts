// Our live engines on the app's real data (102 things, trip add-ons): planner, home 3 trips, add-ons, Kotiya's picks. Bench 2026-12-06.
import data from "/home/user/madeforsrilanka/app/src/db/seed/mockup-data.json";
import xsea from "/home/user/madeforsrilanka/app/src/db/seed/xsea.json";
import NEW from "/home/user/madeforsrilanka/app/src/db/seed/things-new.json";
import POP from "/home/user/madeforsrilanka/app/src/db/seed/popularity.json";
import TADD from "/home/user/madeforsrilanka/app/src/db/seed/trip-addons.json";
import { maxShorter, type Day } from "/home/user/madeforsrilanka/app/src/lib/trips/days";
import { settings, experiences } from "/home/user/madeforsrilanka/app/src/lib/pricing/test-context";
import { alsoTrips, chooseTrip, nightsDelta, planPrice, thingsFor, paceOf, swapsFor, isOff, wantsSlowPace, tooFast, type Answers, type PlannerThing, type PlannerTrip } from "/home/user/madeforsrilanka/app/src/lib/planner";
import { matchTrips, SEASONS, type MatchTrip, type MatchThing, type Season } from "/home/user/madeforsrilanka/app/src/lib/match";
import { pickThings, type PickThing } from "/home/user/madeforsrilanka/app/src/lib/thing-picks";
import { readFileSync, writeFileSync } from "fs";
const D: any = data, A: any = (TADD as any).days, P: any = (POP as any).scores, M0: any = (xsea as any).months;
const SC = JSON.parse(readFileSync(process.argv[2], "utf8"));
const NAME: Record<string,string> = {}, PLACE: Record<string,string> = {};
for (const x of D.EXP) { NAME[x.id] = x.n; PLACE[x.id] = x.pl; }
for (const x of (NEW as any).experiences) { NAME[x.id] = x.name; PLACE[x.id] = x.placeLabel; }
const nm = (id: string) => `${NAME[id] ?? id} (${PLACE[id] ?? '?'})`;
const listed = D.TRIPS.filter((t: any) => !t.hide && !t.to);
const daysOf = (t: any) => { const v = t.alt ? Object.keys(t.alt)[0] : "main";
  const raw: any[] = t.slug === "the-classic" ? D.STOPS.map((s: any, i: number) => [s.d, s.n, s.t, s.e, D.CINC[i], D.CADDS[i]]) : t.alt ? t.alt[v].d : D.TDAYS[t.slug] ?? [];
  return raw.map((d, i) => ({ dayLabel: d[0], placeText: d[1], title: d[2], effort: d[3], included: d[4] ?? [], addOns: [...(d[5] ?? []), ...((A[t.slug]?.[v]?.[String(i)]) ?? [])] })) as Day[]; };
const trips: Record<string, PlannerTrip> = {}, mtrips: MatchTrip[] = [];
for (const t of listed) { const d = daysOf(t), ft = D.FT[D.TFT[t.slug]];
  trips[t.slug] = { slug: t.slug, name: t.name, nights: t.n, maxShort: maxShorter(d), stops: "", included: d.flatMap((x) => x.included), adds: d.flatMap((x) => x.addOns), hard: d.filter((x) => x.effort === "Hard").map((x) => x.title), treatment: t.tx ? { label: t.tx[0], perPersonUsd: t.tx[1] } : null };
  mtrips.push({ slug: t.slug, nights: t.n, whoFor: D.TG[t.slug] ?? [], isPick: !!t.pick, season: ft ? { great: ft[0], ok: ft[1], okNote: ft[2]?.ok ?? null } : null, days: d.map((x) => ({ dayLabel: x.dayLabel, placeText: x.placeText, included: x.included, addOns: x.addOns })) }); }
const nw = (NEW as any).experiences;
const things: Record<string, PlannerThing> = Object.fromEntries([...D.EXP.map((x: any) => [x.id, { id: x.id, name: x.n, kids: !!x.k, effort: x.e, feelings: x.f ?? [], months: M0[x.id] ?? null, offNote: null, image: x.img, timeText: x.t }]),
  ...nw.map((x: any) => [x.id, { id: x.id, name: x.name, kids: x.goodWithKids, effort: x.effort, feelings: x.feelings, months: x.months, offNote: x.offNote, image: x.image, timeText: x.timeText }])]);
const mthings: Record<string, MatchThing> = Object.fromEntries(Object.values(things).map((x) => [x.id, { name: x.name, feelings: x.feelings, months: x.months }]));
const M = { trips: mtrips, things: mthings };
const pick: PickThing[] = [...D.EXP.map((x: any) => ({ id: x.id, feelings: x.f ?? [], months: M0[x.id] ?? null, kids: !!x.k, effort: x.e, image: x.img, region: x.rg, popularity: P[x.id] ?? 0, peakMonths: null })),
  ...nw.map((x: any) => ({ id: x.id, feelings: x.feelings, months: x.months, peakMonths: x.peakMonths, kids: x.goodWithKids, effort: x.effort, image: x.image, region: x.region, popularity: P[x.id] ?? 0 }))];
const KM = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const out = SC.map((g: any) => {
  const h = g.home ?? {}, home = h.feel?.length ? matchTrips({ feel: h.feel, who: h.who || null, when: h.when && h.when !== "none" ? h.when : null }, mtrips, mthings).map((r: any) => ({ trip: r.slug, name: listed.find((x: any) => x.slug === r.slug)?.name, nights: listed.find((x: any) => x.slug === r.slug)?.n, role: r.role,
    why: r.why.map((y: any) => `${y.day} ${"name" in y ? y.name : y.coast + " coast nights at " + y.place}${y.add ? " (add-on)" : ""}`), note: r.note, onlyIn: r.only ? r.only.map((m: number) => KM[m]).join("–") : null })) : [];
  const a: Answers = { ...g.planner, level: g.planner.level ?? "Boutique", do: [] };
  const t = chooseTrip(a, trips, M), nd = nightsDelta(a, t), pr = planPrice(a, t, settings, experiences);
  const tf = thingsFor(a, t, things), d = daysOf(listed.find((x: any) => x.slug === t.slug)), mt = mtrips.find((x) => x.slug === t.slug)!, pace = paceOf(mt.days, mt.nights, t.nights + nd);
  const off = [...new Set(t.included)].filter((id) => things[id] && isOff(things[id], a.mon)), sw = swapsFor(off, things, a.mon).filter((x) => !t.included.includes(x.id));
  const ppl = a.who === "solo" ? 1 : a.who === "couple" ? 2 : a.who === "family" ? Number(a.kids!.split(",")[0]) + Number(a.kids!.split(",")[1]) : a.who === "friends" ? a.size! : a.ssize!;
  const fit = (s: any) => s ? { great: s[0].map((m: number) => KM[m]), ok: s[1].map((m: number) => KM[m]) } : "all year";
  return { id: g.id, answers: g.planner, homeAsked: h,
    homeTrips: home,
    planner: { trip: t.slug, name: t.name, baseNights: t.nights, nights: t.nights + nd, nightsNote: nd > 0 ? `${nd} extra beach nights added` : nd < 0 ? `${-nd} nights taken off (beach first, then longest stay)` : null,
      alsoGood: alsoTrips(a, trips, M).map((x) => `${x.name} · ${x.nights} nights`), people: ppl,
      priceTotalUsd: pr.total, pricePerPersonUsd: pr.perPerson, perPersonPerNightUsd: Math.round(pr.perPerson / (t.nights + nd)), priceNote: `${a.level ?? "Boutique"} hotels; hotel prices and some others are samples`,
      hotelChanges: pace.stops - 1, mostlyOneNight: tooFast(pace), slowPaceRuleApplies: wantsSlowPace(a),
      notRunningThatMonth: off.map(nm), openNearbyInstead: sw.map((x) => nm(x.id)), hardDays: t.hard,
      season: fit(D.FT[D.TFT[t.slug]]), whoFor: D.TG[t.slug] ?? [],
      days: d.map((x) => ({ day: x.dayLabel, place: x.placeText, line: x.title, effort: x.effort, included: x.included.map(nm), canAdd: x.addOns.map(nm) })),
      kotiyaWouldAdd: tf.good.map(nm), allAddable: tf.list.map((x: any) => nm(x.id)) },
    kotiyaPicks: pickThings({ feel: a.feel ?? [], mon: typeof a.mon === "number" ? a.mon : undefined, who: a.who }, pick).map((x) => ({ thing: nm(x.id), effort: x.effort, kids: x.kids, runs: x.months ? x.months.map((m: number) => KM[m]).join(",") : "all year" })) };
});
writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log(out.length, "guests run");
