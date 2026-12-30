"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { MONTH_IDS, useMonths } from "@/i18n/months";
import { get } from "@/lib/pricing";
import { SPECIALS, NEEDS, needsOf, todayOf, type Special, type Need, TRIP_FEELS, MAX_FEELS, HOLIDAYS, nextStep, nights, people, planPrice, stepNumber, steps, toFeel, GROUP, PACES, cleanAnswers, applyPick, undoAfter, startTrip, type GroupStep, type Answers, type Pace, type Feel, type Step } from "@/lib/planner";
import { fromPlanner } from "@/lib/kotiya/serve/from-planner";
import type { PickCard } from "@/lib/data/planner-cards";
import { cardsFor, picksFor, planTrip, type Planned } from "@/app/plan/actions";
import { readAnswers, useKotiya } from "@/lib/useKotiya";
import type { PlannerData, PlannerWire } from "@/lib/data/planner";
import { fullStays } from "@/lib/trips/liking";
import { Icon } from "@/components/ui/Icon";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TalkSheet } from "@/components/site/TalkToUs";
import homeData from "@/content/home-data.json";

type Opt = [string | number, string, string?];
type PlanT = ReturnType<typeof useTranslations<"Plan">>;
const WHO_KEY: Record<string, Answers["who"]> = { friends: "friends", couples: "couple", honeymoon: "honeymoon", families: "family", slow: "slow", solo: "solo" };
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
// The last Kotiya 2.0 plan of this browser (switchover S5): a reload or another hotel level shows its cards without planning again.
const PLAN_KEY = "mfsl-kotiya-plan";
const readPlan = (): { key: string; id: string } | null => { try { const v = localStorage.getItem(PLAN_KEY); return v ? (JSON.parse(v) as { key: string; id: string }) : null; } catch { return null; } };
const keepPlan = (v: { key: string; id: string }) => { try { localStorage.setItem(PLAN_KEY, JSON.stringify(v)); } catch { /* private mode: planned again on a reload */ } };
type Got = { ask: string } & Planned;
const KIDS = [[2, 1], [2, 2], [2, 3], [1, 1], [1, 2], [4, 1], [4, 2], [6, 1], [6, 2]] as const;
/** The answer buttons of the simple steps (value, label). */
const rowsOf = (tp: PlanT): Partial<Record<Step, Opt[]>> => ({
  kids: KIDS.map(([a, c]) => [`${a},${c}`, tp("opt.kids", { a, c })] as Opt),
  size: [3, 4, 5, 6, 7, 8].map((n) => [n, tp("opt.people", { n })] as Opt),
  ssize: [[2, tp("opt.twoOfUs")], [3, tp("opt.people", { n: 3 })], [4, tp("opt.people", { n: 4 })], [6, tp("opt.fivePlus")]],
  mob: [[0, tp("opt.mob0")], [1, tp("opt.mob1")]],
  len: [...[5, 7, 10, 14].map((n) => [n, tp("opt.nights", { n })] as Opt), [21, tp("opt.weeks", { n: 3 })], [28, tp("opt.weeks", { n: 4 })], ["help", tp("opt.help")]],
  hol: HOLIDAYS.map((_, i) => [i, tp(`holiday.h${i as 0 | 1 | 2 | 3 | 4}`)] as Opt),
});
const feelLabel = (tp: PlanT, f: Feel[]) => f.map((x) => tp(`feel.${x}.name`)).join(" + ");
const Q_STEPS = ["who", "mon", "kids", "kage", "size", "ssize", "mob", "pace", "len", "hol", "feel", "sp", "do", "level"] as const;
const question = (tp: PlanT, s: Step) => ((Q_STEPS as readonly string[]).includes(s) ? tp(`q.${s as (typeof Q_STEPS)[number]}`) : "");

/** What Kotiya says before each question (the mockup's kSay). */
function say(tp: PlanT, s: Step, a: Answers, month: (m: number) => string, solo = ""): [string, string] {
  if (s === "who") return [question(tp, s), tp("say.who")];
  if (s === "mob" || s === "pace") { const w = say(tp, "mon", a, month)[1]; return [question(tp, "pace"), `${w ? w + " " : ""}${a.who === "solo" && solo ? solo + " " : ""}${tp("say.pace")}`]; }
  if (s === "mon") return [question(tp, s), a.mob === 1 ? tp("say.mon.easy") : a.who === "honeymoon" ? tp("say.mon.honeymoon") : a.who === "couple" ? tp("say.mon.couple") : a.who === "solo" ? tp("say.mon.solo") : a.who === "family" ? tp("say.mon.family") : a.who === "slow" ? tp("say.mon.slow") : tp("say.mon.friends")];
  const pre: Partial<Record<Step, string>> = { kids: tp("say.kids"), kage: tp("say.kage"), size: tp("say.size"), ssize: tp("say.ssize"),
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
  const tp = useTranslations("Plan"), tl = useTranslations("Levels"), ty = useTranslations("YourTrip"), tr = useTranslations("Kotiya2"), tk = useTranslations("Trip.Make"), months = useMonths();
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
  const [editing, setEditing] = useState<Step | null>(null), [dropped, setDropped] = useState<Feel | null>(null), [kg, setKg] = useState<(number | null)[] | null>(null);
  const [picks, setPicks] = useState<{ ask: string; list: PickCard[] } | null>(null), [got, setGot] = useState<Got | null>(null), asked = useRef(""), [again, setAgain] = useState(0);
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
  const set = (p: Partial<Answers>) => { moved.current = true; const n = applyPick(a, p); save(n);
    setUndo(undoAfter(!!editing, undo, a, n));
    setEditing(editing && p.len === "help" && a.hol !== undefined ? "hol" : null); setDropped(null); setSel(null); setDsel(null); setPsel(null); setSsel(null); setLnum(null); setGn(null); setKg(null); requestAnimationFrame(() => { if (innerWidth < 900) top.current?.scrollIntoView({ block: "start" }); }); };
  // Change one answer from "Your trip so far" (Dulan, 2026-12-10): tapping a row only opens that question, with the
  // current answer marked; nothing is removed. A new pick changes that answer; answers that depend on it are asked next:
  // a new group's follow-up questions, the holiday length for "Help me choose".
  const clear = () => { setDropped(null); setSel(null); setDsel(null); setPsel(null); setSsel(null); setLnum(null); setGn(null); setKg(null); };
  const edit = (s: Step) => { moved.current = true; clear(); setEditing(s === "hol" ? "len" : s);
    if (s === "len" && typeof a.len === "number" && !ROWS.len!.some(([v]) => v === a.len)) setLnum(a.len);
    requestAnimationFrame(() => { if (innerWidth < 1024) top.current?.scrollIntoView({ block: "start" }); }); };
  // Back: while looking at a question from "Your trip so far", go back to the trip, nothing changed; otherwise take the last answer back.
  const goBack = (s: Step) => { moved.current = true; clear(); if (editing) { setEditing(null); return; }
    if (undo && nextStep(a)) { save(undo); setUndo(null); return; }
    const k: Step = s === "hol" ? "len" : s, n = { ...a }; delete n[k]; delete n.tpick; if (k === "len") delete n.hol; save(n); };
  // Is this the answer the guest had before changing it? (marked with a ring)
  const was = (s: Step, v: unknown) => editing === s && a[s] === v;
  // "Ask us on WhatsApp" and "Message us" open the "Talk to us" sheet (Dulan, 2026-12-10).
  const talkLink = (x: React.ReactNode) => <button type="button" onClick={() => setTalk(true)} className="inline-flex min-h-[44px] items-center text-ink underline underline-offset-2">{x}</button>;
  const reset = () => { moved.current = true; save({}); clear(); setEditing(null); setUndo(null); };
  // Kotiya 2.0 (switchover S5, Dulan 2026-12-30): "Anything you'd love to do?" lists its picks; after the last answer it
  // plans on the server and the planner shows its 1-3 trips as cards, each opening its Your trip page.
  const alsoIds = [...new Set([...(a.do ?? []), ...(preset.want ?? "").split(",").filter(Boolean)])];
  const pickAsk = nx === "do" ? JSON.stringify([fromPlanner({ ...a, do: [] }), alsoIds]) : "", pickWant = useRef("");
  pickWant.current = pickAsk; // only the reply for the answers shown now is kept (an older, slower reply is not)
  useEffect(() => { if (!pickAsk || picks?.ask === pickAsk) return; const got = (list: PickCard[]) => { if (pickWant.current === pickAsk) setPicks({ ask: pickAsk, list }); };
    picksFor({ ...a, do: [] }, alsoIds).then(got).catch(() => got([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pickAsk stands for the answers the list depends on
  }, [pickAsk]);
  const k2 = nx ? null : fromPlanner(a), level = a.level ?? "Boutique", planAsk = k2 ? `${JSON.stringify(k2)}|${level}|${again}` : "";
  useEffect(() => {
    if (!planAsk || asked.current === planAsk) return;
    asked.current = planAsk;
    const key = JSON.stringify(k2), kept = readPlan(), fresh = () => planTrip(a, level);
    (kept?.key === key ? cardsFor(kept.id, level).then((r) => ("error" in r ? fresh() : r)) : fresh())
      .catch((): Planned => ({ error: "notReady" }))
      .then((r) => { if ("id" in r) keepPlan({ key, id: r.id }); if (asked.current === planAsk) setGot({ ask: planAsk, ...r }); });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- planAsk stands for the answers and the level
  }, [planAsk]);
  const plan = got && got.ask === planAsk ? got : null, cards = plan && "cards" in plan ? plan.cards : null;
  const [ad, ch] = people(a), heads = ad + ch, n0 = nights(a);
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
  const list = picks && picks.ask === pickAsk ? picks.list : null;
  const wantPre = preset.want ? preset.want.split(",").filter((id) => list?.some((x) => x.id === id)) : [];
  // a tick that is no longer planned (hidden or gone) is not counted and goes with the next answer
  const curDo = (dsel ?? a.do ?? wantPre).filter((id) => !list || list.some((x) => x.id === id));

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
  else if (nx === "do") { const sum = (list ?? []).filter((x) => curDo.includes(x.id)).reduce((s2, x) => s2 + x.price, 0); body = !list ? <p role="status" className="text-mute">{tp("k2.looking")}</p> : (
    <div className="grid gap-3">
      {!list.length && <p>{tp("k2.noPicks")}</p>}
      <div className="grid gap-2 sm:grid-cols-2">{list.map((x) => { const on = curDo.includes(x.id); return (
        <button key={x.id} type="button" aria-pressed={on} onClick={() => setDsel(on ? curDo.filter((y) => y !== x.id) : [...curDo, x.id])}
          className={`flex min-h-16 items-center gap-3 rounded-[18px] bg-card p-2 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
          <span className="relative size-16 shrink-0 overflow-hidden rounded-[12px] bg-tint">{x.image && <Image src={`/img/${x.image}.jpg`} alt="" fill sizes="64px" className="object-cover" />}</span>
          <span className="grid min-w-0 flex-1"><b className="font-semibold leading-snug">{x.name}</b><small className="text-small text-mute tabular-nums">{x.price > 0 ? tp("forGroup", { price: formatMoney(x.price), n: heads }) : tp("k2.free")}{x.timeText ? ` · ${x.timeText}` : ""}</small></span>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint" aria-hidden>{on ? "✓" : "+"}</span>
        </button>); })}</div>
      {curDo.length > 0 && <p className="text-mute">{tp("k2.mustDo")}</p>}
      <Button variant="ink" large onClick={() => set({ do: curDo })}>{curDo.length ? tp("addN", { n: curDo.length, price: formatMoney(sum) }) : list.length ? tp("skip") : tp("continue")} <Icon name="chev" /></Button>
    </div>); }
  else if (nx === "kage") { // each child's age, 0-17 (Dulan, 2026-12-30)
    const cur = kg ?? Array.from({ length: ch }, (_, i) => a.kage?.[i] ?? null);
    body = (
      <div className="grid gap-3">
        <div className="grid gap-2 sm:grid-cols-2">{cur.map((v, i) => (
          <label key={i} className="flex min-h-14 items-center justify-between gap-3 rounded-[16px] bg-card px-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
            <b className="font-semibold">{tp("k2.child", { n: i + 1 })}</b>
            <select value={v ?? ""} onChange={(e) => setKg(cur.map((x, j) => (j === i ? (e.target.value === "" ? null : Number(e.target.value)) : x)))} className="min-h-11 rounded-[12px] bg-tint px-3 text-base font-semibold">
              <option value="">{tp("k2.pickAge")}</option>
              {Array.from({ length: 18 }, (_, y) => <option key={y} value={y}>{tp("k2.age", { n: y })}</option>)}
            </select>
          </label>))}</div>
        <Button variant="ink" large disabled={cur.some((x) => x === null)} onClick={() => set({ kage: cur as number[] })} className="disabled:opacity-50">{tp("continue")} <Icon name="chev" /></Button>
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
  const priceLine = <><span className="text-[14px] text-white/70">{cards ? (a.level ? tp("total") : tp("withBoutique")) : tp("priceLater")}</span><b className="text-[22px] font-medium tabular-nums text-lime">{cards ? formatMoney(cards[0].total) : "–"}</b></>;
  // mockup: a dark panel beside the questions on computers; on phones only a dark price bar at the bottom
  const summary = (<>
    <aside aria-label={tp("soFar")} className={`hidden rounded-[24px] bg-[#14140F] p-5 text-white lg:sticky lg:top-24 ${nx ? "lg:block" : "lg:block"}`}>
      <h2 className="text-[17px] font-semibold">{tp("soFar")}</h2>
      <div className="mt-2 grid">{rowList(true)}</div>
      <p className="mt-3 flex items-baseline justify-between gap-3">{priceLine}</p>
    </aside>
    {nx && <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 rounded-t-[22px] bg-[#14140F] px-4 pb-[calc(14px+env(safe-area-inset-bottom,0px))] pt-3.5 text-white lg:hidden">{priceLine}</div>}
  </>);

  const tk2 = tr, err = plan && "error" in plan ? plan.error : null;
  const result = !nx && (
    <div className="grid gap-3">
      {!plan && <p role="status" aria-live="polite" className="rounded-[24px] bg-card p-5 text-[18px]">{tp("k2.planning")}</p>}
      {err && <div role="alert" className="grid gap-3 rounded-[24px] bg-card p-5">
        <p>{err === "tooMany" ? tp("k2.tooMany") : tp("k2.failed")}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="ink" large onClick={() => setAgain(again + 1)}>{tp("k2.tryAgain")}</Button>
          <Button variant="outline" large onClick={() => setTalk(true)}>{tp("talk")}</Button>
        </div></div>}
      {cards && <>
        <p aria-live="polite" className="text-mute">{tp("k2.lead", { n: cards.length })}</p>
        <ul className="grid gap-3">{cards.map((c, i) => (
          <li key={c.href} className="overflow-hidden rounded-[24px] bg-card">
            {c.photo && <div className="relative aspect-[16/7]"><Image src={c.photo} alt="" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" /><span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{tp("samplePhoto")}</span></div>}
            <div className="grid gap-2 p-5">
              <small className="w-fit rounded-full bg-lime px-2.5 py-0.5 text-small font-semibold">{ty("role", { role: c.role })}</small>
              <h2 className="text-[24px] font-medium leading-tight tracking-tight">{c.name}</h2>
              <p>{c.plainLine}</p>
              <p className="text-mute">{tp("k2.facts", { n: c.nights, places: c.places.slice(0, 4).join(", ") + (c.places.length > 4 ? " " + tp("andMore", { n: c.places.length - 4 }) : "") })}</p>
              {c.reasons.length > 0 && <ul className="grid gap-1">{c.reasons.map((x, j) => <li key={j} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" /><span>{tk2(`reason.${x.key}` as "reason.tiles", x.params as never)}</span></li>)}</ul>}
              <p className="text-[28px] font-medium tabular-nums">{formatMoney(c.total)} <small className="text-base font-normal text-mute">{tp("k2.forAll", { n: heads, level: tl(level) })}</small></p>
              <ButtonLink href={c.href} variant={i === 0 ? "ink" : "outline"} large chevron>{tp("k2.see")}</ButtonLink>
            </div>
          </li>))}</ul>
        <div aria-label={tp("soFar")} role="group" className="grid rounded-[16px] bg-tint px-4 py-2 lg:hidden"><h2 className="pt-1.5 text-[17px] font-semibold">{tp("soFar")}</h2>{rowList(false)}</div>
        {(() => { // "Good to know" (Dulan, 2026-12-06): the needs the guest ticked are in bold
          const nd = needsOf(a), li = (c: Need, text: string) => <li className={nd.includes(c) ? "font-semibold" : ""}>{text}</li>;
          return <div className="grid gap-2 rounded-[16px] bg-tint px-4 py-3.5">
            <h3 className="text-[17px] font-semibold">{tp("good.title")}</h3>
            {nd.length > 0 && <p className="text-mute">{tp("good.told", { list: nd.map((c) => tp(`opt.sp.${c}`).toLowerCase()).join(", ") })}</p>}
            <ul className="grid list-disc gap-1.5 pl-5">
              {li("vegan", tp("good.food"))}
              {li("pool", tp(`good.pool${level}`) + " " + tp("good.poolAsk"))}
              {li("stepfree", tp("good.stepfree"))}
              <li>{tp.rich("good.links", { safety: (x) => <Link href="/safety" className="underline underline-offset-2">{x}</Link>, faq: (x) => <Link href="/#basics" className="underline underline-offset-2">{x}</Link> })}</li>
            </ul></div>; })()}
        <Button variant="outline" large onClick={() => setTalk(true)}>{tp("talk")}</Button>
      </>}
      {!nx && <button type="button" onClick={reset} className="mx-auto inline-flex min-h-[44px] items-center underline">{tp("again")}</button>}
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
