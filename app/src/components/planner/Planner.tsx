"use client";
import { AddPrice } from "@/components/ui/AddPrice";
import { RULES } from "@/lib/kotiya-rules";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { driveTime } from "@/lib/trips/days";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { MONTH_IDS, useMonths } from "@/i18n/months";
import { experiencePrice, get, PEAK_NOTE_MONTHS } from "@/lib/pricing";
import { tripsFor, alsoTrips, chooseTrip, whyTrip, isHoneymoon, chipAdds, hasSpecial, specialMet, specials, classicLoop, SPECIALS, NEEDS, needsOf, type Special, type Need, noClimb, kotiyaAsk, kotiyaNights, nightsNote, canCut, paceOf, swapsFor, tooFast, childAges, TRIP_FEELS, MAX_FEELS, HOLIDAYS, isOff, nextStep, nights, nightsDelta, people, planPrice, planQuery, stepNumber, steps, thingsFor, toFeel, GROUP, AGES, PACES, cleanAnswers, todayOf, applyPick, undoAfter, pickTripAnswers, toggleDo, wantsAyur, startTrip, type GroupStep, type Answers, type Pace, type Feel, type Step } from "@/lib/planner";
import { readAnswers, useKotiya } from "@/lib/useKotiya";
import type { PlannerData, PlannerWire } from "@/lib/data/planner";
import { fullStays } from "@/lib/trips/liking";
import { daysFor, honeymoonOnly } from "@/lib/match";
import { hasFlag } from "@/lib/trips/flags";
import { inSeason } from "@/lib/calendar";
import { Icon } from "@/components/ui/Icon";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TalkSheet } from "@/components/site/TalkToUs";
import { SendPlan } from "@/components/booking/SendPlan";
import homeData from "@/content/home-data.json";
import { treatmentOptional } from "@/lib/trips/treatment";

type Opt = [string | number, string, string?];
type PlanT = ReturnType<typeof useTranslations<"Plan">>;
const WHO_KEY: Record<string, Answers["who"]> = { friends: "friends", couples: "couple", honeymoon: "honeymoon", families: "family", slow: "slow", solo: "solo" };
const nw = (x: React.ReactNode) => <span className="whitespace-nowrap">{x}</span>;
/** "Airport drives: about 2 h 30 on arrival and about 6 h 30 at the end." (Dulan, 2026-12-06) */
export const airLine = (tp: (k: "good.airArrive" | "good.airDepart" | "good.airOne" | "good.airTwo" | "good.both", v?: Record<string, string>) => string, air: { arrive: number | null; depart: number | null } | undefined, time: (m: number) => string) => {
  const x = [air?.arrive ? tp("good.airArrive", { time: time(air.arrive) }) : "", air?.depart ? tp("good.airDepart", { time: time(air.depart) }) : ""].filter(Boolean);
  return x.length ? tp(x.length > 1 ? "good.airTwo" : "good.airOne", { list: x.length > 1 ? tp("good.both", { a: x[0], b: x[1] }) : x[0] }) : "";
};
const noSub = () => () => {};
// The plan Back puts back is kept in this tab, so a reload in the middle of a change keeps it (Dulan, 2026-12-10).
const UNDO_KEY = "mfsl-kotiya-undo";
const readUndo = (): Answers | null => { try { const v = typeof window === "undefined" ? null : sessionStorage.getItem(UNDO_KEY); return v ? (JSON.parse(v) as Answers) : null; } catch { return null; } };
const isGroup = (s: Step): s is GroupStep => s in GROUP;
const KIDS = [[2, 1], [2, 2], [2, 3], [1, 1], [1, 2], [4, 1], [4, 2], [6, 1], [6, 2]] as const;
/** The answer buttons of the simple steps (value, label). */
const rowsOf = (tp: PlanT): Partial<Record<Step, Opt[]>> => ({
  kids: KIDS.map(([a, c]) => [`${a},${c}`, tp("opt.kids", { a, c })] as Opt),
  ages: AGES.map((k) => [k, tp(`opt.ages.${k}`)] as Opt),
  size: [3, 4, 5, 6, 7, 8].map((n) => [n, tp("opt.people", { n })] as Opt),
  ssize: [[2, tp("opt.twoOfUs")], [3, tp("opt.people", { n: 3 })], [4, tp("opt.people", { n: 4 })], [6, tp("opt.fivePlus")]],
  mob: [[0, tp("opt.mob0")], [1, tp("opt.mob1")]],
  len: [...[5, 7, 10, 14].map((n) => [n, tp("opt.nights", { n })] as Opt), [21, tp("opt.weeks", { n: 3 })], [28, tp("opt.weeks", { n: 4 })], ["help", tp("opt.help")]],
  hol: HOLIDAYS.map((_, i) => [i, tp(`holiday.h${i as 0 | 1 | 2 | 3 | 4}`)] as Opt),
});
const feelLabel = (tp: PlanT, f: Feel[]) => f.map((x) => tp(`feel.${x}.name`)).join(" + ");
const Q_STEPS = ["who", "mon", "kids", "ages", "size", "ssize", "mob", "pace", "len", "hol", "feel", "sp", "do", "level"] as const;
const question = (tp: PlanT, s: Step) => ((Q_STEPS as readonly string[]).includes(s) ? tp(`q.${s as (typeof Q_STEPS)[number]}`) : "");

/** What Kotiya says before each question (the mockup's kSay). */
function say(tp: PlanT, s: Step, a: Answers, month: (m: number) => string, solo = ""): [string, string] {
  if (s === "who") return [question(tp, s), tp("say.who")];
  if (s === "mob" || s === "pace") { const w = say(tp, "mon", a, month)[1]; return [question(tp, "pace"), `${w ? w + " " : ""}${a.who === "solo" && solo ? solo + " " : ""}${tp("say.pace")}`]; }
  if (s === "mon") return [question(tp, s), a.mob === 1 ? tp("say.mon.easy") : a.who === "honeymoon" ? tp("say.mon.honeymoon") : a.who === "couple" ? tp("say.mon.couple") : a.who === "solo" ? tp("say.mon.solo") : a.who === "family" ? tp("say.mon.family") : a.who === "slow" ? tp("say.mon.slow") : tp("say.mon.friends")];
  const pre: Partial<Record<Step, string>> = { kids: tp("say.kids"), ages: tp("say.ages"), size: tp("say.size"), ssize: tp("say.ssize"),
    len: a.mon === "none" ? tp("say.lenNone") : typeof a.mon === "number" ? tp("say.lenMonth", { month: month(a.mon) }) : "", hol: tp("say.hol"),
    feel: a.len === "help" ? tp("say.feelHelp", { n: String(nights(a)) }) : tp("say.feel", { n: String(nights(a)) }),
    sp: a.feel ? tp(a.feel.length > 1 ? "say.spMix" : "say.spOne", { feels: feelLabel(tp, a.feel) }) : "",
    do: a.feel ? (a.sp?.length ? tp("say.spNoted") + " " : "") + tp(a.feel.length > 1 ? "say.doMix" : "say.doOne", { feels: feelLabel(tp, a.feel) }) : "",
    level: a.do?.length ? tp("say.levelPicks") : tp("say.levelNone") };
  return [question(tp, s), pre[s] ?? ""];
}

/** Kotiya, the trip planner (website/kotiya-plan.md; mockup #plan): one question at a time, then one ready trip with every price. No sign-up. */
export function Planner({ wire, preset }: { wire: PlannerWire; preset: { who?: string; feel?: string; trip?: string; want?: string; mon?: string } }) {
  // The page sends each stay's things without feelings and popularity (smaller); they come back from `things` here.
  const data: PlannerData = useMemo(() => ({ ...wire, trips: Object.fromEntries(Object.entries(wire.trips).map(([k, t]) => [k, { ...t, stays: t.stays && fullStays(t.stays, wire.things),
    ...(t.routes ? { routes: t.routes.map((r) => ({ ...r, trip: { ...r.trip, stays: r.trip.stays && fullStays(r.trip.stays as unknown as Parameters<typeof fullStays>[0], wire.things) } })) } : {}) }])) }) as PlannerData, [wire]);
  const tp = useTranslations("Plan"), tl = useTranslations("Levels"), tk = useTranslations("Trip.Make"), tdr = useTranslations("Drive"), months = useMonths();
  const ROWS = rowsOf(tp);
  const formatMoney = useMoney(); // prices in the visitor's currency
  const { answers: raw, save, raw: rawText } = useKotiya();
  // Until this browser's saved answers are read, show no question, so "Who's coming?" does not flash on a reload (Dulan, 2026-12-10).
  // The class hides only when plan/page.tsx found a saved plan (`.kwait`).
  const ready = useSyncExternalStore(noSub, () => true, () => false);
  // An answer that no longer exists today is dropped, so Kotiya asks that question again (Dulan, 2026-12-09).
  const today = useMemo(() => todayOf(data.trips), [data.trips]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- rawText stands for the saved answers
  const saved = useMemo(() => cleanAnswers(raw, today), [rawText, today]);
  // Keep the cleaned answers once they are read from this browser.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- rawText stands for the saved answers
  useEffect(() => { if (JSON.stringify(saved) !== JSON.stringify(raw)) save(saved); }, [rawText, today]);
  const [sel, setSel] = useState<Feel[] | null>(null), [dsel, setDsel] = useState<string[] | null>(null), [psel, setPsel] = useState<Pace[] | null>(null), [ssel, setSsel] = useState<(Special | Need)[] | null>(null), [lnum, setLnum] = useState<number | null>(null), [gn, setGn] = useState<number[] | null>(null), [talk, setTalk] = useState(false);
  const [editing, setEditing] = useState<Step | null>(null), [dropped, setDropped] = useState<Feel | null>(null);
  // The plan before a change from "Your trip so far" that asks new questions: Back puts it back (Dulan, 2026-12-10).
  const [undo, setUndoState] = useState<Answers | null>(readUndo);
  const setUndo = (u: Answers | null) => { setUndoState(u); try { if (u) sessionStorage.setItem(UNDO_KEY, JSON.stringify(u)); else sessionStorage.removeItem(UNDO_KEY); } catch { /* private mode: kept on this page only */ } };
  const top = useRef<HTMLDivElement>(null), done = useRef(false), qh = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  // Presets from links: group, feelings and month (home "Plan your kind of trip"), a trip's nights (trip page), saved things to do.
  // the dark price bar on phones: lift the "Talk to us" button above it
  const planning = !!nextStep(saved);
  // No floating "Talk to us" pill on the planner on phones: it covered answers and the price (Dulan, 2026-12-10).
  useEffect(() => { document.body.dataset.notalk = ""; return () => { delete document.body.dataset.notalk; }; }, []);
  useEffect(() => { if (!planning) return; document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, [planning]);
  useEffect(() => {
    if (done.current) return; done.current = true;
    // Read this browser's saved plan now: on a page load the first render still shows no answers, and a link
    // only fills answers that are empty; it never replaces a saved plan (Dulan, 2026-12-10).
    const a: Answers = cleanAnswers(readAnswers(), today), who = preset.who && WHO_KEY[preset.who];
    let changed = false;
    if (who && a.who === undefined) { a.who = who; changed = true; }
    if (preset.trip && a.len === undefined && data.trips[preset.trip]) { a.len = data.trips[preset.trip].nights; changed = true; }
    // Home "When?" (Dulan, 2026-12-05): the season chip's first month; the guest can change it here.
    const mon = Number(preset.mon);
    if (preset.mon && Number.isInteger(mon) && mon >= 0 && mon <= 11 && a.mon === undefined) { a.mon = mon; changed = true; }
    if (changed) save(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // After each answer, Back, a row tap or Start again, focus goes to the new question, so keyboards go on from there and
  // screen readers read it (Dulan, 2026-12-10). Not on page load.
  useEffect(() => { if (moved.current) { moved.current = false; qh.current?.focus(); } });
  // Tapping a row in "Your trip so far" only opens that question; the answer changes only when the guest picks (Dulan, 2026-12-10).
  const a = saved, nx = editing ?? nextStep(a);
  // Home "Plan your kind of trip" feelings, up to 3 (Dulan, 2026-12-10).
  const feelPre = [...new Set((preset.feel ?? "").split(",").map(toFeel).filter((f): f is Feel => !!f))].slice(0, MAX_FEELS);
  const curSel = sel ?? a.feel ?? feelPre, curPace = psel ?? a.pace ?? [], curSp = ssel ?? a.sp ?? [];
  // "Help me choose" again asks the holiday length again, the old one marked (Dulan, 2026-12-10).
  const set = (p: Partial<Answers>) => { moved.current = true; const n = applyPick(a, p, data.trips, data.match, data.things); save(n);
    setUndo(undoAfter(!!editing, undo, a, n));
    setEditing(editing && p.len === "help" && a.hol !== undefined ? "hol" : null); setDropped(null); setSel(null); setDsel(null); setPsel(null); setSsel(null); setLnum(null); setGn(null); requestAnimationFrame(() => { if (innerWidth < 900) top.current?.scrollIntoView({ block: "start" }); }); };
  // Change one answer from "Your trip so far" (Dulan, 2026-12-10): tapping a row only opens that question, with the
  // current answer marked; nothing is removed. A new pick changes that answer; answers that depend on it are asked next:
  // a new group's follow-up questions, the holiday length for "Help me choose".
  const clear = () => { setDropped(null); setSel(null); setDsel(null); setPsel(null); setSsel(null); setLnum(null); setGn(null); };
  const edit = (s: Step) => { moved.current = true; clear(); setEditing(s === "hol" ? "len" : s);
    if (s === "len" && typeof a.len === "number" && !ROWS.len!.some(([v]) => v === a.len)) setLnum(a.len);
    requestAnimationFrame(() => { if (innerWidth < 1024) top.current?.scrollIntoView({ block: "start" }); }); };
  // Back: while looking at a question from "Your trip so far", go back to the trip, nothing changed; otherwise take the last answer back.
  const goBack = (s: Step) => { moved.current = true; clear(); if (editing) { setEditing(null); return; }
    if (undo && nextStep(a)) { save(undo); setUndo(null); return; }
    const k: Step = s === "hol" ? "len" : s, n = { ...a }; delete n[k]; delete n.tpick; if (k === "len") delete n.hol; save(n); };
  // Is this the answer the guest had before changing it? (marked with a ring)
  const was = (s: Step, v: unknown) => editing === s && a[s] === v;
  // A tapped "Also good" trip keeps the extras it also offers, plus its "Anything special?" ones (Dulan, 2026-12-10).
  const pickTrip = (slug: string) => save(pickTripAnswers(a, slug, data.trips, data.things));
  // "Ask us on WhatsApp" and "Message us" open the "Talk to us" sheet (Dulan, 2026-12-10).
  const talkLink = (x: React.ReactNode) => <button type="button" onClick={() => setTalk(true)} className="inline-flex min-h-[44px] items-center text-ink underline underline-offset-2">{x}</button>;
  const reset = () => { moved.current = true; save({}); clear(); setEditing(null); setUndo(null); };
  const t = chooseTrip(a, data.trips, data.match, data.things), also = alsoTrips(a, data.trips, data.match, data.things), T = tripsFor(data.trips, a.mon, wantsAyur(a))[t.slug], nd = nightsDelta(a, t), split = kotiyaNights(a, t, data.things), n0 = nights(a);
  /** Up to 3 place names, then "and N more" (Dulan, 2026-12-11). */
  const placeList = (ids: string[]) => ids.slice(0, 3).map((p) => data.stayPlaces[p] ?? p).join(", ") + (ids.length > 3 ? " " + tp("andMore", { n: ids.length - 3 }) : "");
  /** Where the extra nights go (Dulan, 2026-12-11): at the stops the guest likes (named), by the sea, or both. */
  const howMore = ({ nd: sea, xn }: { nd: number; xn: Record<string, number> }) => {
    const at = Object.entries(xn).filter(([, k]) => k > 0).sort((x, y) => y[1] - x[1]), st = at.reduce((x, [, k]) => x + k, 0), on = st ? tp("moreAt", { n: st, places: placeList(at.map(([p]) => p)) }) : "";
    return on && sea > 0 ? tp("extraBoth", { stops: on, sea: tp("extraSea", { n: sea }) }) : on || tp("extraSea", { n: sea });
  };
  /** Where the nights come off: the stays cut, by route day (Dulan, 2026-12-11). */
  const howFewer = ({ cut }: { cut: Record<number, number> }) => {
    const at = (T.stays ?? []).filter((x) => (cut[x.day] ?? 0) > 0).sort((x, y) => cut[y.day] - cut[x.day]), n = at.reduce((x, st) => x + cut[st.day], 0);
    return n ? tp("fewerAt", { n, places: placeList([...new Set(at.map((x) => x.place))]) }) : tp("fewerRest", { n: -nd });
  };
  const priced = n0 ? planPrice({ ...a, level: a.level ?? "Boutique" }, t, data.settings, data.prices, data.vehicles) : null;
  const [ad, ch] = people(a), heads = ad + ch;
  const xp = (id: string) => (data.prices[id] ? experiencePrice(data.prices[id], heads) : 0);
  const back = steps(a).filter((s) => a[s] !== undefined).pop();
  // The bar always shows the real progress (full once every answer is in), also while a question is open from the card (Dulan, 2026-12-10).
  const [num, of] = stepNumber(a), left = nextStep(a);
  // The last missing answer says "Last question"; when answers were given out of order (a changed group asks its
  // follow-up question), "n left" instead of a step number that would not match (Dulan, 2026-12-10).
  const missing = steps(a).filter((s) => a[s] === undefined).length;
  const stepLabel = missing === 1 ? tp("lastQ") : left && steps(a).indexOf(left) !== num - 1 ? tp("nLeft", { n: missing }) : tp("stepOf", { num, of });
  // Solo prices, said early (Dulan, 2026-12-06): the car, driver-guide and room cost the same for 1 or 2.
  const classic = startTrip(data.trips), soloNight = classic ? Math.round(planPrice({ who: "solo", len: classic.nights, level: "Simple", do: [] }, classic, data.settings, data.prices, data.vehicles).total / classic.nights) : 0;
  const [q, pre] = nx ? say(tp, nx, a, months.long, soloNight ? tp("say.soloCost", { price: formatMoney(soloNight) }) : "") : [tp("q.done"), tp("say.done")];
  const things = thingsFor(a, t, data.things);
  const wantPre = preset.want ? preset.want.split(",").filter((id) => things.list.some((x) => x.id === id)) : [];
  const curDo = dsel ?? a.do ?? [...new Set([...chipAdds(a, t, data.things), ...wantPre])]; // a ticked "Anything special?" thing starts ticked

  const rowBtn = (s: Step, v: string | number, label: string, small?: string) => (
    <button key={String(v)} type="button" aria-current={was(s, v) || undefined} onClick={() => set({ [s]: v } as Partial<Answers>)} className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-[16px] bg-card px-4 py-3 text-left hover:bg-tint ${was(s, v) ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
      <span className="grid"><b className="font-semibold">{label}</b>{small && <small className="text-small text-mute">{small}</small>}</span><Icon name="chev" />
    </button>);

  let body: React.ReactNode = null;
  if (!nx) body = null;
  else if (nx === "who") body = (
    // mockup: five picture tiles with Kotiya's group pictures (like Who's coming? on the home page)
    <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2.5">{homeData.who.map((w) => (
      <button key={w.key} type="button" aria-current={was("who", WHO_KEY[w.key]) || undefined} onClick={() => set({ who: WHO_KEY[w.key] })} className={`grid min-w-0 content-start justify-items-center gap-1 rounded-[14px] bg-card p-1 pb-2 text-center hover:bg-tint sm:rounded-[22px] sm:p-3.5 ${was("who", WHO_KEY[w.key]) ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="block w-full max-w-[120px] rounded-[10px] bg-lime sm:rounded-[14px]"><img src={`/img/kotiya-${w.key}.svg`} alt="" className="block h-auto w-full" /></span>
        <b className="text-[14px] font-normal leading-tight sm:text-[18px]">{w.title}</b><small className="hidden text-[14px] text-mute sm:block">{w.sub}</small>
      </button>))}</div>);
  else if (nx === "mon") body = (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {MONTH_IDS.map((m, i) => <button key={m} type="button" aria-current={was("mon", i) || undefined} onClick={() => set({ mon: i })} className={`min-h-12 rounded-[14px] bg-card font-semibold hover:bg-tint ${was("mon", i) ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>{months.short(i)}</button>)}
      <button type="button" aria-current={was("mon", "none") || undefined} onClick={() => set({ mon: "none" })} className={`col-span-3 min-h-12 rounded-[14px] bg-card font-semibold hover:bg-tint sm:col-span-4 ${was("mon", "none") ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>{tp("opt.notSure")}</button>
    </div>);
  else if (nx === "pace") body = ( // "How do you like to travel?": tick any, or none (Dulan, 2026-12-06)
    <div className="grid gap-3">
      <div className="grid gap-2">{PACES.map((k) => { const on = curPace.includes(k); return (
        <button key={k} type="button" aria-pressed={on} onClick={() => setPsel(on ? curPace.filter((x) => x !== k) : [...curPace, k])}
          className={`flex min-h-14 items-center gap-3 rounded-[18px] bg-card px-4 text-left font-semibold ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tint" aria-hidden>{on ? "✓" : ""}</span>{tp(`opt.pace.${k}`)}</button>); })}</div>
      <Button variant="ink" large onClick={() => set({ pace: curPace, mob: curPace.includes("easy") ? 1 : 0 })}>{curPace.length ? tp("continue") : tp("opt.paceNone")} <Icon name="chev" /></Button>
    </div>);
  else if (nx === "sp") body = ( // "Anything special?": tick any, or skip (Dulan, 2026-12-06)
    <div className="grid gap-3">
      <div className="grid gap-2">{[...SPECIALS, ...NEEDS].map((k) => { const on = curSp.includes(k); return (
        <button key={k} type="button" aria-pressed={on} onClick={() => setSsel(on ? curSp.filter((x) => x !== k) : [...curSp, k])}
          className={`flex min-h-14 items-center gap-3 rounded-[18px] bg-card px-4 text-left font-semibold ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tint" aria-hidden>{on ? "✓" : ""}</span>{tp(`opt.sp.${k}`)}</button>); })}</div>
      <Button variant="ink" large onClick={() => set(editing && JSON.stringify(curSp) === JSON.stringify(a.sp) ? { sp: curSp } : { sp: curSp, do: undefined })}>{curSp.length ? tp("continue") : tp("spSkip")} <Icon name="chev" /></Button>
    </div>);
  else if (nx === "feel") body = (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{TRIP_FEELS.map(([k, img]) => { const on = curSel.includes(k); return (
        <button key={k} type="button" aria-pressed={on} onClick={() => { setSel(on ? curSel.filter((x) => x !== k) : [...curSel, k].slice(-MAX_FEELS)); setDropped(!on && curSel.length >= MAX_FEELS ? curSel[0] : null); }}
          className={`relative grid min-h-[120px] items-end overflow-hidden rounded-[18px] p-3 text-left text-white ${k === "ayur" ? "col-span-2 sm:col-span-3" : ""} ${on ? "ring-4 ring-ink" : ""}`}>
          <Image src={`/img/${img}.jpg`} alt="" fill sizes="(min-width: 640px) 200px, 45vw" className="object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 to-transparent" />
          {on && <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-lime text-ink" aria-hidden>✓</span>}
          <span className="relative grid"><b className="font-semibold">{tp(`feel.${k}.name`)}</b><small className="text-small">{tp(`feel.${k}.sub`)}</small></span>
        </button>); })}</div>
      {/* a fourth feeling takes off the first one, and says so (Dulan, 2026-12-10) */}
      <p aria-live="polite" className="text-mute empty:hidden">{dropped && tp("feelSwap", { feel: tp(`feel.${dropped}.name`) })}</p>
      <Button variant="ink" large disabled={!curSel.length} onClick={() => set({ feel: curSel })} className="disabled:opacity-50">{curSel.length ? tp("continueWith", { feels: feelLabel(tp, curSel) }) : tp("pickOne")} <Icon name="chev" /></Button>
    </div>);
  else if (nx === "do") { const sum = things.list.filter((x) => curDo.includes(x.id)).reduce((s, x) => s + xp(x.id), 0); body = (
    <div className="grid gap-3">
      {things.included.length > 0 && <p className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" /><span>{tp.rich("already", { b: (x) => <b>{x}</b>, list: things.included.map((x) => x.name).join(", ") })}</span></p>}
      {!things.list.length && <p>{a.who === "slow" ? tp("slowNothing") : tp("nothing")}</p>}
      <div className="grid gap-2 sm:grid-cols-2">{things.list.map((x) => { const on = curDo.includes(x.id); return (
        <button key={x.id} type="button" aria-pressed={on} onClick={() => setDsel(on ? curDo.filter((y) => y !== x.id) : [...curDo, x.id])}
          className={`flex min-h-16 items-center gap-3 rounded-[18px] bg-card p-2 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
          <span className="relative size-16 shrink-0 overflow-hidden rounded-[12px] bg-tint">{x.image && <Image src={`/img/${x.image}.jpg`} alt="" fill sizes="64px" className="object-cover" />}</span>
          <span className="grid min-w-0 flex-1"><b className="font-semibold leading-snug">{x.name}</b><small className="text-small text-mute tabular-nums">{tp("forGroup", { price: formatMoney(xp(x.id)), n: heads })}{x.timeText ? ` · ${x.timeText}` : ""}</small>
            {things.good.includes(x.id) && <small className="w-fit rounded-full bg-lime px-2 text-small font-semibold">{tp("kotiyaPick")}</small>}</span>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint" aria-hidden>{on ? "✓" : "+"}</span>
        </button>); })}</div>
      <Button variant="ink" large onClick={() => set({ do: curDo })}>{curDo.length ? tp("addN", { n: curDo.length, price: formatMoney(sum) }) : things.list.length ? tp("skip") : tp("continue")} <Icon name="chev" /></Button>
    </div>); }
  else if (nx === "level") body = <div className="grid gap-2">{(["Simple", "Boutique", "Luxury"] as const).map((l) =>
    rowBtn("level", l, tl(l), tp("levelLine", { note: tk(`levelNote.${l}`).replace(/\.$/, ""), price: formatMoney(get(data.settings, `hotel.${l}.per_room_night`)) })))}</div>;
  else if (nx === "len" && lnum !== null) body = ( // any number of nights, 3–35 (Dulan, 2026-12-06)
    <div className="grid gap-4">
      <div role="group" aria-label={tp("q.len")} className="flex items-center justify-center gap-6">
        <button type="button" aria-label={tp("lessNight")} disabled={lnum <= 3} onClick={() => setLnum(lnum - 1)} className="grid size-14 place-items-center rounded-full bg-card text-[28px] shadow-[inset_0_0_0_1px_var(--color-line)] disabled:opacity-35">−</button>
        <b aria-live="polite" className="min-w-[6ch] text-center text-[28px] font-medium tabular-nums">{tp("opt.nights", { n: lnum })}</b>
        <button type="button" aria-label={tp("moreNight")} disabled={lnum >= 35} onClick={() => setLnum(lnum + 1)} className="grid size-14 place-items-center rounded-full bg-card text-[28px] shadow-[inset_0_0_0_1px_var(--color-line)] disabled:opacity-35">+</button>
      </div>
      <Button variant="ink" large onClick={() => set({ len: lnum, hol: undefined })}>{tp("continueNights", { n: lnum })} <Icon name="chev" /></Button>
    </div>);
  else if (nx === "len") body = <div className="grid gap-2">{ROWS.len!.filter(([v]) => v !== "help").map(([v, l, s]) => rowBtn("len", v, l, s ?? (a.who === "slow" && (v === 10 || v === 14) ? tp("opt.slowGood") : undefined)))}
    <button type="button" onClick={() => { moved.current = true; setLnum(typeof a.len === "number" ? a.len : 10); }} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[16px] bg-card px-4 py-3 text-left shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-tint">
      <span className="grid"><b className="font-semibold">{tp("opt.otherNights")}</b><small className="text-small text-mute">{tp("opt.otherNightsSmall")}</small></span><Icon name="chev" /></button>
    {rowBtn("len", "help", tp("opt.help"))}</div>;
  else if (isGroup(nx) && gn) { // "Another size": any group up to 8 adults and 6 children (Dulan, 2026-12-06)
    const L = GROUP[nx], kidsStep = nx === "kids", [ga, gc = 0] = gn;
    const bump = (i: number, d: number, [lo, hi]: readonly [number, number]) => setGn(gn.map((v, j) => (j === i ? Math.min(hi, Math.max(lo, v + d)) : v)));
    const counter = (label: string, i: number, v: number, r: readonly [number, number]) => (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <b className="font-semibold">{label}</b>
        <div role="group" aria-label={label} className="flex items-center gap-6">
          <button type="button" aria-label={tp("lessOne", { what: label })} disabled={v <= r[0]} onClick={() => bump(i, -1, r)} className="grid size-14 place-items-center rounded-full bg-card text-[28px] shadow-[inset_0_0_0_1px_var(--color-line)] disabled:opacity-35">−</button>
          <b aria-live="polite" className="min-w-[2ch] text-center text-[28px] font-medium tabular-nums">{v}</b>
          <button type="button" aria-label={tp("moreOne", { what: label })} disabled={v >= r[1]} onClick={() => bump(i, 1, r)} className="grid size-14 place-items-center rounded-full bg-card text-[28px] shadow-[inset_0_0_0_1px_var(--color-line)] disabled:opacity-35">+</button>
        </div>
      </div>);
    const label = kidsStep ? tp("opt.kids", { a: ga, c: gc }) : tp("opt.people", { n: ga });
    body = (
      <div className="grid gap-4">
        {kidsStep ? <>{counter(tp("gAdults"), 0, ga, L.a)}{counter(tp("gKids"), 1, gc, GROUP.kids.c)}</> : counter(tp("gPeople"), 0, ga, L.a)}
        <p className="text-mute">{kidsStep ? tp.rich("gMoreKids", { a: GROUP.kids.a[1], c: GROUP.kids.c[1], talk: talkLink }) : tp.rich("gMore", { n: L.a[1], talk: talkLink })}</p>
        <Button variant="ink" large onClick={() => set(kidsStep ? { kids: `${ga},${gc}` } : { [nx]: ga })}>{tp("continueGroup", { label })} <Icon name="chev" /></Button>
      </div>);
  }
  else body = <div className="grid gap-2">{ROWS[nx]!.map(([v, l, s]) => rowBtn(nx, v, l, s))}
    {isGroup(nx) && <button type="button" onClick={() => { moved.current = true; setGn([...GROUP[nx].start]); }} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[16px] bg-card px-4 py-3 text-left shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-tint">
      <span className="grid"><b className="font-semibold">{tp("opt.otherSize")}</b><small className="text-small text-mute">{tp(nx === "kids" ? "opt.otherSizeKids" : "opt.otherSizeSmall")}</small></span><Icon name="chev" /></button>}</div>;

  const whoText = a.who === undefined ? "" : a.who === "honeymoon" ? tp("who.honeymoon") : a.who === "couple" ? tp("who.couple") : a.who === "family" ? (a.kids ? tp("opt.kids", { a: ad, c: ch }) : tp("who.family"))
    : a.who === "friends" ? (a.size ? tp("who.friendsN", { n: a.size }) : tp("who.friends")) : a.who === "slow" ? (a.ssize ? (a.ssize === 2 ? tp("who.slowTwo") : tp("who.slowN", { n: ad })) : tp("who.slow")) : tp("who.solo");
  // "Travel style" and "Special" rows (Dulan, 2026-12-10): one pick by name, more as "2 picked", none as "None".
  const many = <K extends string>(v: K[] | undefined, name: (k: K) => string) => (v === undefined ? "" : v.length === 1 ? name(v[0]) : v.length ? tp("picked", { n: v.length }) : tp("rowNone"));
  const rows: [Step, string, string][] = [["who", tp("row.who"), whoText], ["pace", tp("row.pace"), many(a.pace, (k) => tp(`opt.pace.${k}`))], ["mon", tp("row.mon"), a.mon === undefined ? "" : a.mon === "none" ? tp("opt.notSure") : months.long(a.mon)], ["len", tp("row.len"), n0 ? tp("opt.nights", { n: n0 }) : ""],
    ["feel", tp("row.feel"), a.feel ? feelLabel(tp, a.feel) : ""], ["sp", tp("row.sp"), many(a.sp, (k) => tp(`opt.sp.${k}`))], ["do", tp("row.do"), a.do === undefined ? "" : a.do.length ? tp("picked", { n: a.do.length }) : tp("nothingExtra")], ["level", tp("row.level"), a.level ? tl(a.level) : ""]];
  // The answer rows: dark in the side panel on computers, light on the finished trip on phones (Dulan, 2026-12-10).
  const rowList = (dark: boolean) => rows.map(([s, l, v]) => (
    <button key={s} type="button" disabled={!v} onClick={() => edit(s)}
      className={`flex min-h-[44px] items-center justify-between gap-3 border-b text-left text-[14.5px] ${dark ? "border-white/15 [--focus:white]" : "border-line last:border-b-0"}`}>
      <span className={dark ? "text-white/70" : "text-mute"}>{l} </span><span className="flex items-center gap-1.5"><b className="font-semibold">{v || "–"}</b>{v && <span className="sr-only">{tp("change")}</span>}{!dark && <Icon name="chev" size={16} />}</span></button>));
  const priceLine = <><span className="text-[14px] text-white/70">{priced ? (a.level ? tp("total") : tp("withBoutique")) : tp("priceLater")}</span><b className="text-[22px] font-medium tabular-nums text-lime">{priced ? formatMoney(priced.total) : "–"}</b></>;
  // mockup: a dark panel beside the questions on computers; on phones only a dark price bar at the bottom
  const summary = (<>
    <aside aria-label={tp("soFar")} className={`hidden rounded-[24px] bg-[#14140F] p-5 text-white lg:sticky lg:top-24 ${nx ? "lg:block" : "lg:block"}`}>
      <h2 className="text-[17px] font-semibold">{tp("soFar")}</h2>
      <div className="mt-2 grid">{rowList(true)}</div>
      <p className="mt-3 flex items-baseline justify-between gap-3">{priceLine}</p>
    </aside>
    {nx && <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 rounded-t-[22px] bg-[#14140F] px-4 pb-[calc(14px+env(safe-area-inset-bottom,0px))] pt-3.5 text-white lg:hidden">{priceLine}</div>}
  </>);

  const nn = t.nights + nd, note = n0 ? nightsNote(nn, n0, split.keep, t) : "set", mt = data.match.trips.find((x) => x.slug === T.slug), pace = mt ? paceOf(daysFor(mt, typeof a.mon === "number" ? [a.mon] : null), mt.nights, nn, { stays: T.stays, ask: kotiyaAsk(a, T), east: T.east }) : null, hard = (a.who === "slow" || a.mob === 1) && !noClimb(a) ? t.hard : [];
  const offIds = [...new Set([...t.included, ...(a.do ?? [])])].filter((id) => data.things[id] && isOff(data.things[id], a.mon));
  const swaps = swapsFor(offIds, data.things, a.mon).filter((x) => !t.included.includes(x.id) && !(a.do ?? []).includes(x.id));
  const extraIds = Object.values(split.sug).map((ids) => ids[0]), sug = things.good.filter((id) => !(a.do ?? []).includes(id) && !extraIds.includes(id)).slice(0, 2); // the extra day wins over "I'd add these"
  const query = planQuery({ ...a, level: a.level ?? "Boutique" }, t, data.things);
  const result = !nx && priced && (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-[24px] bg-card">
        {T.image && <div className="relative aspect-[16/7]"><Image src={`/img/${T.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" /><span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{tp("samplePhoto")}</span></div>}
        <div className="grid gap-2 p-5">
          <p className="text-[26px] font-medium tracking-tight">{tp("tripNights", { trip: T.name, n: nn })}</p>
          {(() => { // Kotiya's reasons (Dulan, 2026-12-14: guests see them too; DESIGN.md "Why this trip")
            const w = whyTrip(a, data.trips, data.match), honey = isHoneymoon(a) && honeymoonOnly(t);
            const parts = [...w.tiles.map((f) => `${tp(`feel.${f}.name`)} ✓`), ...(w.month && typeof a.mon === "number" ? [tp(`why.${w.month}`, { month: months.long(a.mon) })] : []), ...(honey ? [tp("why.honey")] : [])];
            return w.how !== "pick" && w.how !== "start" && parts.length > 0 && <p className="text-mute" data-testid="kotiya-why">{tp("why.lead")} {parts.join(" · ")}</p>;
          })()}
          {n0 && t.nights !== n0 && (note === "set" || note === "closest") && <p className="text-mute">{note === "set" ? tp("setTo", { n: n0, how: nd > 0 ? howMore(split) : howFewer(split) }) : tp("closest", { n: nn })}</p>}
          {n0 && t.nights !== n0 && note === "keep" && split.keep && <p className="text-mute">{tp("keepFor", { thing: data.things[split.keep.thing]?.name ?? split.keep.thing, n: split.keep.nights })}</p>}
          {n0 && t.nights !== n0 && note === "fixed" && <p className="text-mute">{hasFlag(t, "ayur-shortest") ? tp("ayurShortest", { n: nn }) : tp("fixedMin", { trip: T.name, n: nn })}</p>}
          {n0 && t.nights !== n0 && note === "fixedMax" && <p className="text-mute">{tp("fixedMax", { trip: T.name, n: nn })}</p>}
          {n0 && nd > 0 && Object.entries(split.sug).map(([place, ids]) => { const id = ids[0], on = (a.do ?? []).includes(id); return (
            <div key={place} className="flex flex-wrap items-center gap-x-3 gap-y-1"><p id={`extra-${place}`}>{tp("extraDay", { place: data.stayPlaces[place] ?? place, thing: data.things[id]?.name ?? id })}</p>
              <button type="button" aria-pressed={on} aria-describedby={`extra-${place}`} onClick={() => save(toggleDo(a, id, true))}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-left ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
                <span aria-hidden>{on ? "✓" : "+"}</span>{on ? tp("extraAdded") : tp("extraAdd")} <AddPrice usd={xp(id)} /></button></div>); })}
          {n0 && t.treatment && (wantsAyur(a) || !treatmentOptional(t)) && nd < 0 && nn !== n0 && (() => { // why a cure trip can't be shorter, and a shorter cure trip (Dulan, 2026-12-06)
            const o = Object.values(data.trips).find((x) => x.treatment && x.slug !== t.slug && x.nights - canCut(a, x) <= n0 && n0 <= x.nights + RULES.maxLonger.value);
            // The Retreat's fixedMin line above already says its shortest length (Dulan, 2026-12-12): only the other cure trip here.
            if (note === "fixed" && !o) return null;
            return <p className="text-mute">{note !== "fixed" && <>{tp("cureMin", { n: nn, cure: t.treatment.label })} </>}{o && <>{tp.rich("cureOther", { n: n0, cure: o.treatment!.label, trip: () => <button type="button" onClick={() => pickTrip(o.slug)} className="min-h-[44px] text-ink underline underline-offset-2">{o.name}</button> })}</>}</p>; })()}
          <p>{T.stops}</p>
          {also.length > 0 && <p className="text-mute">{tp("alsoGood")}{" "}{also.map((x, i) => <span key={x.slug}>{i > 0 && ", "}<button type="button" onClick={() => pickTrip(x.slug)} className="min-h-[44px] text-ink underline underline-offset-[3px]">{tp("tripNights", { trip: x.name, n: x.nights })}</button></span>)}</p>}
          {(() => { // "Anything special?" (Dulan, 2026-12-06)
            const sp = specials(a), nm = (c: Special) => tp(`opt.sp.${c}`), has = sp.filter((c) => specialMet(a, t, c, data.things)), miss = sp.filter((c) => !has.includes(c));
            const none = miss.filter((c) => !Object.values(data.trips).some((x) => hasSpecial(a, x, c, data.things) || x.chip === c)), ask = miss.filter((c) => !none.includes(c));
            return <>
              {has.length > 0 && <p className="text-mute">{tp("spHas", { list: has.map(nm).join(", ") })}</p>}
              {ask.length > 0 && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{tp("spAsk", { list: ask.map(nm).join(", ") })}</p>}
              {none.length > 0 && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{tp.rich("spNone", { list: none.map(nm).join(", "), talk: talkLink })}</p>}
              {a.sp?.includes("been") && !classicLoop(t) && <p className="text-mute">{tp("spBeen")}</p>}
            </>; })()}
          {typeof a.mon === "number" && mt?.season?.ok.includes(a.mon) && ( // the month note in an "OK" month (Dulan, 2026-12-06)
            <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{tp("monthNote", { month: months.long(a.mon), note: (mt.season.okNote ?? tp("okRain")).replace(/^./, (c) => c.toLowerCase()) })}{(mt.seasonType === "W" || mt.seasonType === "G") && inSeason("east-end-note", a.mon) ? " " + tp("eastEnd", { month: months.long(a.mon) }) : ""}</p>)}
          {noClimb(a) && t.hardInc.length > 0 && <p className="text-mute">{tp("noClimb")}</p>}
          {pace && <p className="text-mute">{tp("moves", { n: pace.stops - 1, m: pace.nights })}{tooFast(pace) ? " " + tp("fewerMoves") : ""}</p>}
          {hard.length > 0 && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{tp("oneHard", { list: hard.join(", ") })}</p>}
          <p className="text-mute">{tp("line", { feels: feelLabel(tp, a.feel ?? []), level: a.level ? tl(a.level) : "", people: tp("opt.people", { n: heads }) })}{ch ? tp("kidsIn", { n: ch }) : ""}{typeof a.mon === "number" ? tp("arriving", { month: months.long(a.mon) }) : ""}{a.who === "honeymoon" ? tp("hmCake") : ""}</p>
          <div aria-label={tp("soFar")} role="group" className="grid rounded-[16px] bg-tint px-4 py-2 lg:hidden"><h2 className="pt-1.5 text-[17px] font-semibold">{tp("soFar")}</h2>{rowList(false)}</div>
          <p className="text-[34px] font-medium tabular-nums">{formatMoney(priced.total)} <small className="text-base font-normal text-mute">{tp("totalEach", { price: formatMoney(priced.perPerson) })}</small></p>
          {typeof a.mon === "number" && PEAK_NOTE_MONTHS.includes(a.mon) && <p className="text-mute">{tk("xmasNote")}</p>}{/* priced at Book (decisions.md 2026-12-11) */}
          {a.who === "solo" && <p className="text-mute">{tp("soloLine", { night: formatMoney(Math.round(priced.total / nn)), duo: formatMoney(planPrice({ ...a, who: "couple", level: a.level ?? "Boutique" }, t, data.settings, data.prices, data.vehicles).perPerson) })}</p>}
          {(() => { // "Good to know" (Dulan, 2026-12-06): facts we have; the needs the guest ticked are in bold
            const nd = needsOf(a), li = (c: Need, text: string) => <li className={nd.includes(c) ? "font-semibold" : ""}>{text}</li>;
            return <div className="mt-1 grid gap-2 rounded-[16px] bg-tint px-4 py-3.5">
              <h3 className="text-[17px] font-semibold">{tp("good.title")}</h3>
              {nd.length > 0 && <p className="text-mute">{tp("good.told", { list: nd.map((c) => tp(`opt.sp.${c}`).toLowerCase()).join(", ") })}</p>}
              <ul className="grid list-disc gap-1.5 pl-5">
                {(t.longest || t.airport?.arrive || t.airport?.depart) && <li>{t.longest && <>{tp.rich("good.drive", { from: t.longest.from, to: t.longest.to, time: driveTime(t.longest.minutes, tdr), nw })}{" "}</>}{airLine(tp, t.airport, (m) => driveTime(m, tdr))} {tp("good.stops")}</li>}
                {li("vegan", tp("good.food"))}
                {li("pool", tp(`good.pool${a.level ?? "Boutique"}`) + " " + tp("good.poolAsk"))}
                {li("stepfree", tp("good.stepfree"))}
                <li>{tp.rich("good.links", { safety: (x) => <Link href="/safety" className="underline underline-offset-2">{x}</Link>, faq: (x) => <Link href="/#basics" className="underline underline-offset-2">{x}</Link> })}</li>
              </ul></div>; })()}
          <p className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{a.do?.length ? tp("includesPicked") : tp("includes")}</p>
          {offIds.length > 0 && typeof a.mon === "number" && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{tp("notRunning", { month: months.long(a.mon), list: offIds.map((id) => data.things[id].name).join(", ") })}{swaps.length > 0 && " " + tp("swapNote", { list: swaps.map((x) => x.place && !x.name.includes(x.place) ? `${x.name} (${x.place})` : x.name).join(", ") })}</p>}
          {(t.swap?.length ?? 0) > 0 && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{tp("yalaSwap")}</p>}
          {((a.do?.length ?? 0) > 0 || sug.length > 0) && <div className="grid gap-2 rounded-[18px] bg-tint p-3">
            <p className="flex items-center gap-2 font-semibold"><Image src="/img/kotiya-head.svg" alt="" width={28} height={28} />{a.do?.length ? tp("youPicked") : tp("wouldAdd")}</p>
            <div className="flex flex-wrap gap-2">{[...(a.do ?? []), ...sug].map((id) => { const on = (a.do ?? []).includes(id); return (
              <button key={id} type="button" aria-pressed={on} onClick={() => save(toggleDo(a, id))}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-left ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
                <span aria-hidden>{on ? "✓" : "+"}</span>{data.things[id]?.name} <AddPrice usd={xp(id)} /></button>); })}</div>
            {/* phones: the total right under the extras, as it changes (Dulan, 2026-12-10) */}
            <p aria-live="polite" className="font-semibold tabular-nums lg:hidden">{tp("totalNow", { price: formatMoney(priced.total) })}</p>
            {(a.do?.length ?? 0) > 0 && sug.length > 0 && <p className="text-small text-mute">{tp("ideas")}</p>}
          </div>}
          {ch > 0 && <p className="text-small text-mute">{tp("childAges", { ages: childAges(a).join(", ") })}</p>}
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            <ButtonLink href={`/trips/${t.slug}?${query}`} variant="ink" large chevron>{tp("seeFull")}</ButtonLink>
            <ButtonLink href={`/book?trip=${t.slug}&${query}`} large>{tp("bookDeposit", { n: get(data.settings, "booking.deposit_percent") })}</ButtonLink>
            <SendPlan path={`/trips/${t.slug}?${query}`} q={`trip=${t.slug}&${query}`} title={t.name} />
            <Button variant="outline" large onClick={() => setTalk(true)}>{tp("talk")}</Button>
          </div>
          <button type="button" onClick={reset} className="mx-auto inline-flex min-h-[44px] items-center underline">{tp("again")}</button>
        </div>
      </div>
    </div>);

  return (
    <div ref={top} className={`${ready ? "" : "kwait"} mx-auto grid max-w-[1180px] scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-5 px-4 pb-24 pt-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start`}>
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          {back ? <button type="button" onClick={() => goBack(back)} className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {tp("back")}</button>
            : <Link href="/" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {tp("home")}</Link>}
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-tint" aria-hidden><i className="block h-full bg-ink transition-[width]" style={{ width: `${left ? ((num - 1) / of) * 100 : 100}%` }} /></div>
          <span className="text-small font-semibold tabular-nums">{editing ? tp("changing") : nx ? (a.who === undefined ? tp("step1") : stepLabel) : tp("done")}</span>
        </div>
        {/* mockup: Kotiya in a lime box, the question in a speech bubble */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span className="w-[72px] shrink-0 rounded-[18px] bg-lime p-1 sm:w-[104px] sm:rounded-[22px] sm:p-1.5"><Image src="/img/kotiya.svg" alt={tp("kotiyaAlt")} width={96} height={96} className="h-auto w-full motion-safe:animate-[bounce_1s_ease-out_1]" key={nx ?? "done"} /></span>
          <div className="min-w-0 flex-1 rounded-[22px_22px_22px_6px] bg-page px-3.5 py-3 sm:px-5 sm:py-4">{pre && <p className="text-[14.5px] text-mute sm:text-[15px]">{pre}</p>}<h1 ref={qh} tabIndex={-1} className="text-[clamp(22px,3.2vw,34px)] font-medium leading-tight tracking-tight focus:outline-none">{q}</h1></div>
        </div>
        <div>{body}{result}</div>
        {nx && <p className="text-center text-small text-mute">{tp("ends")}</p>}
      </div>
      {summary}
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </div>
  );
}
