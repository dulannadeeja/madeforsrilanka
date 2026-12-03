"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { experiencePrice, get } from "@/lib/pricing";
import { chooseTrip, childAges, FEELS, HOLIDAYS, isOff, MONTHS, nextStep, nights, nightsDelta, people, planPrice, planQuery, stepNumber, steps, thingsFor,
  type Answers, type Feel, type Step } from "@/lib/planner";
import { useKotiya } from "@/lib/useKotiya";
import type { PlannerData } from "@/lib/data/planner";
import { Icon } from "@/components/ui/Icon";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TalkSheet } from "@/components/site/TalkToUs";
import { SendPlan } from "@/components/booking/SendPlan";
import homeData from "@/content/home-data.json";

type Opt = [string | number, string, string?];
const WHO_KEY: Record<string, Answers["who"]> = { friends: "friends", couples: "couple", families: "family", slow: "slow", solo: "solo" };
const ROWS: Partial<Record<Step, { q: string; o: Opt[] }>> = {
  hm: { q: "Is this your honeymoon?", o: [[1, "Yes, it is"], [0, "No"]] },
  kids: { q: "How many of you?", o: [["2,1", "2 adults, 1 child"], ["2,2", "2 adults, 2 children"], ["2,3", "2 adults, 3 children"], ["1,1", "1 adult, 1 child"], ["1,2", "1 adult, 2 children"], ["4,1", "4 adults, 1 child"], ["4,2", "4 adults, 2 children"], ["6,1", "6 adults, 1 child"], ["6,2", "6 adults, 2 children"]] },
  ages: { q: "How old are the children?", o: [["u5", "Under 5"], ["5-12", "5 to 12"], ["teen", "Teenagers"], ["mix", "A mix"]] },
  size: { q: "How many of you?", o: [3, 4, 5, 6, 7, 8].map((n) => [n, `${n} people`] as Opt) },
  ssize: { q: "How many of you?", o: [[2, "The two of us"], [3, "3 people"], [4, "4 people"], [6, "5 or more"]] },
  mob: { q: "Any trouble with walking or stairs?", o: [[0, "No, we walk fine"], [1, "Yes, keep walking easy"]] },
  len: { q: "How many nights in Sri Lanka?", o: [[5, "5 nights"], [7, "7 nights"], [10, "10 nights"], [12, "12 nights"], [14, "14 nights"], [21, "3 weeks"], [28, "4 weeks"], ["help", "Help me choose"]] },
  hol: { q: "How long is your whole holiday, with flights?", o: HOLIDAYS.map((h, i) => [i, h[0]] as Opt) },
};
const feelLabel = (f: Feel[]) => f.map((x) => FEELS.find((z) => z[0] === x)?.[1]).join(" + ");

/** What Kotiya says before each question (the mockup's kSay). */
function say(s: Step, a: Answers): [string, string] {
  if (s === "who") return ["Who's coming?", "Ayubowan! I'm Kotiya. A few quick taps and I'll build your trip, with every price. No place names needed."];
  if (s === "mob") { const w = say("mon", a)[1]; return [ROWS.mob!.q, `${w ? w + " " : ""}One quick one, so I plan the right pace.`]; }
  if (s === "mon") return ["When do you arrive?", a.mob === 1 ? "Easy walking it is." : a.who === "couple" ? (a.hm ? "Congratulations!" : "Two of you, lovely.") : a.who === "solo" ? "A solo trip, brave and fun." : a.who === "family" ? "Your driver-guide will plan the days around them." : a.who === "slow" ? "Easy days it is." : "Great group."];
  const pre: Partial<Record<Step, string>> = { hm: "A couple, lovely.", kids: "A family trip, lovely.", ages: "Thanks.", size: "Friends, fun!", ssize: "No rush. Lovely.",
    len: a.mon === "none" ? "That's fine." : typeof a.mon === "number" ? `${MONTHS[a.mon]}, lovely.` : "", hol: "No problem.",
    feel: a.len === "help" ? `Then ${nights(a)} nights here is just right. I kept time for your flights.` : `${nights(a)} nights, good choice.`,
    do: a.feel ? `${feelLabel(a.feel)}${a.feel.length > 1 ? ", a nice mix." : " it is."} Pick any. Or skip.` : "",
    level: `${a.do?.length ? "Lovely picks." : "No problem."} Last one.` };
  const q: Partial<Record<Step, string>> = { feel: "How should your days feel?", do: "Anything you'd love to do?", level: "Which hotels?" };
  return [q[s] ?? ROWS[s]?.q ?? "", pre[s] ?? ""];
}

/** Kotiya, the trip planner (website/kotiya-plan.md; mockup #plan): one question at a time, then one ready trip with every price. No sign-up. */
export function Planner({ data, preset }: { data: PlannerData; preset: { who?: string; feel?: string; trip?: string; want?: string } }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const { answers: saved, save } = useKotiya();
  const [sel, setSel] = useState<Feel[] | null>(null), [dsel, setDsel] = useState<string[] | null>(null), [talk, setTalk] = useState(false);
  const top = useRef<HTMLDivElement>(null), done = useRef(false);
  // Presets from links: Who's coming (home), a feeling (dream board), a trip's nights (trip page), saved things to do.
  // the dark price bar on phones: lift the "Talk to us" button above it
  const planning = !!nextStep(saved);
  useEffect(() => { if (!planning) return; document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, [planning]);
  useEffect(() => {
    if (done.current) return; done.current = true;
    const a: Answers = { ...saved }, who = preset.who && WHO_KEY[preset.who];
    let changed = false;
    if (who && a.who === undefined) { a.who = who; changed = true; }
    if (preset.trip && a.len === undefined && data.trips[preset.trip]) { a.len = data.trips[preset.trip].nights; changed = true; }
    if (changed) save(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const a = saved, nx = nextStep(a);
  // Dream board feelings → Kotiya feelings (beach and nights out are "Social", history is "Real local").
  const feelPre = preset.feel ? ({ wild: "wild", calm: "calm", rom: "rom", adv: "adv", beach: "soc", night: "soc", nights: "soc", soc: "soc", hist: "loc", loc: "loc" } as Record<string, Feel>)[preset.feel] : undefined;
  const curSel = sel ?? a.feel ?? (feelPre ? [feelPre] : []);
  const set = (p: Partial<Answers>) => { save({ ...a, ...p }); setSel(null); setDsel(null); requestAnimationFrame(() => { if (innerWidth < 900) top.current?.scrollIntoView({ block: "start" }); }); };
  const edit = (s: Step) => { const st = steps(a), i = st.indexOf(s === "hol" ? "len" : s); if (i < 0) return; const n = { ...a }; st.slice(i).forEach((x) => delete n[x]); if (s === "len" || s === "hol") delete n.hol; save(n); setSel(null); setDsel(null); };
  const reset = () => { save({}); setSel(null); setDsel(null); };
  const t = chooseTrip(a, data.trips), T = data.trips[t.slug], nd = nightsDelta(a, t), n0 = nights(a);
  const priced = n0 ? planPrice({ ...a, level: a.level ?? "Boutique" }, t, data.settings, data.prices) : null;
  const [ad, ch] = people(a), heads = ad + ch;
  const xp = (id: string) => (data.prices[id] ? experiencePrice(data.prices[id], Math.min(8, heads)) : 0);
  const back = steps(a).filter((s) => a[s] !== undefined).pop();
  const [num, of] = stepNumber(a);
  const [q, pre] = nx ? say(nx, a) : ["Here's your trip!", "Every price is shown. Nothing to pay yet."];
  const things = thingsFor(a, t, data.things);
  const wantPre = preset.want ? preset.want.split(",").filter((id) => things.list.some((x) => x.id === id)) : [];
  const curDo = dsel ?? a.do ?? wantPre;

  const rowBtn = (s: Step, v: string | number, label: string, small?: string) => (
    <button key={String(v)} type="button" onClick={() => set({ [s]: v } as Partial<Answers>)} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[16px] bg-card px-4 py-3 text-left shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-tint">
      <span className="grid"><b className="font-semibold">{label}</b>{small && <small className="text-small text-mute">{small}</small>}</span><Icon name="chev" />
    </button>);

  let body: React.ReactNode = null;
  if (!nx) body = null;
  else if (nx === "who") body = (
    // mockup: five picture tiles with Kotiya's group pictures (like Who's coming? on the home page)
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">{homeData.who.map((w) => (
      <button key={w.key} type="button" onClick={() => set({ who: WHO_KEY[w.key] })} className="grid min-w-0 content-start justify-items-center gap-1 rounded-[14px] bg-card p-1 pb-2 text-center shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-tint sm:rounded-[22px] sm:p-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="block w-full max-w-[120px] rounded-[10px] bg-lime sm:rounded-[14px]"><img src={`/img/kotiya-${w.key}.svg`} alt="" className="block h-auto w-full" /></span>
        <b className="text-[14px] font-normal leading-tight sm:text-[18px]">{w.title}</b><small className="hidden text-[14px] text-mute sm:block">{w.sub}</small>
      </button>))}</div>);
  else if (nx === "mon") body = (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {MONTHS.map((m, i) => <button key={m} type="button" onClick={() => set({ mon: i })} className="min-h-12 rounded-[14px] bg-card font-semibold shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-tint">{m.slice(0, 3)}</button>)}
      <button type="button" onClick={() => set({ mon: "none" })} className="col-span-3 min-h-12 rounded-[14px] bg-card font-semibold shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-tint sm:col-span-4">Not sure yet</button>
    </div>);
  else if (nx === "feel") body = (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{FEELS.map(([k, l, s, img]) => { const on = curSel.includes(k); return (
        <button key={k} type="button" aria-pressed={on} onClick={() => setSel(on ? curSel.filter((x) => x !== k) : [...curSel, k].slice(-2))}
          className={`relative grid min-h-[120px] items-end overflow-hidden rounded-[18px] p-3 text-left text-white ${on ? "ring-4 ring-ink" : ""}`}>
          <Image src={`/img/${img}.jpg`} alt="" fill sizes="(min-width: 640px) 200px, 45vw" className="object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
          {on && <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-lime text-ink" aria-hidden>✓</span>}
          <span className="relative grid"><b className="font-semibold">{l}</b><small className="text-small">{s}</small></span>
        </button>); })}</div>
      <button type="button" aria-pressed={!!a.ayur} onClick={() => save({ ...a, ayur: !a.ayur })} className={`inline-flex min-h-[46px] w-fit items-center gap-2 rounded-full px-4 ${a.ayur ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
        <span aria-hidden>{a.ayur ? "✓" : "+"}</span>I&apos;d like Ayurveda treatment days</button>
      <Button variant="ink" large disabled={!curSel.length} onClick={() => set({ feel: curSel })} className="disabled:opacity-50">{curSel.length ? `Continue with ${feelLabel(curSel)}` : "Pick one or two"} <Icon name="chev" /></Button>
    </div>);
  else if (nx === "do") { const sum = things.list.filter((x) => curDo.includes(x.id)).reduce((s, x) => s + xp(x.id), 0); body = (
    <div className="grid gap-3">
      {things.included.length > 0 && <p className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" /><span><b>Already in {T.name}:</b> {things.included.map((x) => x.name).join(", ")}</span></p>}
      {!things.list.length && <p>{a.who === "slow" ? "The gentle highlights are already in your trip. Nothing extra to add." : "Nothing extra fits this trip and month. Your trip already has the best of it."}</p>}
      <div className="grid gap-2 sm:grid-cols-2">{things.list.map((x) => { const on = curDo.includes(x.id); return (
        <button key={x.id} type="button" aria-pressed={on} onClick={() => setDsel(on ? curDo.filter((y) => y !== x.id) : [...curDo, x.id])}
          className={`flex min-h-16 items-center gap-3 rounded-[18px] bg-card p-2 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
          <span className="relative size-16 shrink-0 overflow-hidden rounded-[12px] bg-tint">{x.image && <Image src={`/img/${x.image}.jpg`} alt="" fill sizes="64px" className="object-cover" />}</span>
          <span className="grid min-w-0 flex-1"><b className="font-semibold leading-snug">{x.name}</b><small className="text-small text-mute tabular-nums">+{formatMoney(xp(x.id))}{x.timeText ? ` · ${x.timeText}` : ""}</small>
            {things.good.includes(x.id) && <small className="w-fit rounded-full bg-lime px-2 text-small font-semibold">Kotiya&apos;s pick</small>}</span>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint" aria-hidden>{on ? "✓" : "+"}</span>
        </button>); })}</div>
      <Button variant="ink" large onClick={() => set({ do: curDo })}>{curDo.length ? `Add ${curDo.length} · +${formatMoney(sum)}` : things.list.length ? "Skip, maybe later" : "Continue"} <Icon name="chev" /></Button>
    </div>); }
  else if (nx === "level") body = <div className="grid gap-2">{(["Simple", "Boutique", "Luxury"] as const).map((l) =>
    rowBtn("level", l, l, l === "Simple" ? `clean 3-star, pool where possible · about ${formatMoney(get(data.settings, "hotel.Simple.per_room_night"))} a room a night` : `about ${formatMoney(get(data.settings, `hotel.${l}.per_room_night`))}`))}</div>;
  else body = <div className="grid gap-2">{ROWS[nx]!.o.map(([v, l, s]) => rowBtn(nx, v, l, s ?? (nx === "len" && a.who === "slow" && (v === 10 || v === 14) ? "Good for a slow pace" : undefined)))}</div>;

  const whoText = a.who === undefined ? "" : a.who === "couple" ? `A couple${a.hm === 1 ? ", honeymoon" : ""}` : a.who === "family" ? (a.kids ? `${ad} adult${ad > 1 ? "s" : ""}, ${ch} ${ch > 1 ? "children" : "child"}` : "Family with kids")
    : a.who === "friends" ? (a.size ? `${a.size} friends` : "Friends") : a.who === "slow" ? (a.ssize ? `${a.ssize === 2 ? "Two of us" : `${ad} people`}, slow and easy` : "Slow and easy") : "Just me";
  const rows: [Step, string, string][] = [["who", "Who", whoText], ["mon", "When", a.mon === undefined ? "" : a.mon === "none" ? "Not sure yet" : MONTHS[a.mon]], ["len", "Nights", n0 ? `${n0} nights` : ""],
    ["feel", "Feeling", a.feel ? feelLabel(a.feel) + (a.ayur ? " + Ayurveda" : "") : ""], ["do", "To do", a.do === undefined ? "" : a.do.length ? `${a.do.length} picked` : "Nothing extra"], ["level", "Hotels", a.level ?? ""]];
  const priceLine = <><span className="text-[14px] text-white/70">{priced ? (a.level ? "Total" : "With Boutique hotels for now") : "Price shows when you pick nights"}</span><b className="text-[22px] font-medium tabular-nums text-lime">{priced ? formatMoney(priced.total) : "–"}</b></>;
  // mockup: a dark panel beside the questions on computers; on phones only a dark price bar at the bottom
  const summary = (<>
    <aside aria-label="Your trip so far" className={`hidden rounded-[24px] bg-[#14140F] p-5 text-white lg:sticky lg:top-24 ${nx ? "lg:block" : "lg:block"}`}>
      <h2 className="text-[17px] font-semibold">Your trip so far</h2>
      <div className="mt-2 grid">{rows.map(([s, l, v]) => (
        <button key={s} type="button" disabled={!v} onClick={() => edit(s)} aria-label={v ? `Change ${l.toLowerCase()}: ${v}` : undefined}
          className="flex min-h-[44px] items-center justify-between gap-3 border-b border-white/15 text-left text-[14.5px]"><span className="text-white/70">{l}</span><b className="font-semibold">{v || "–"}</b></button>))}</div>
      <p className="mt-3 flex items-baseline justify-between gap-3">{priceLine}</p>
    </aside>
    {nx && <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 rounded-t-[22px] bg-[#14140F] px-4 pb-[calc(14px+env(safe-area-inset-bottom,0px))] pt-3.5 text-white lg:hidden">{priceLine}</div>}
  </>);

  const nn = t.nights + nd, hard = a.who === "slow" || a.mob === 1 ? t.hard : [];
  const offIds = [...new Set([...t.included, ...(a.do ?? [])])].filter((id) => data.things[id] && isOff(data.things[id], a.mon));
  const sug = things.good.filter((id) => !(a.do ?? []).includes(id)).slice(0, 2);
  const query = planQuery({ ...a, level: a.level ?? "Boutique" }, t);
  const result = !nx && priced && (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-[24px] bg-card">
        {T.image && <div className="relative aspect-[16/7]"><Image src={`/img/${T.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" /><span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">Sample photo</span></div>}
        <div className="grid gap-2 p-5">
          <p className="text-[26px] font-medium tracking-tight">{T.name} · {nn} nights</p>
          {n0 && t.nights !== n0 && <p className="text-mute">{nn === n0 ? `Set to your ${n0} nights: ${nd > 0 ? `${nd} extra nights by the sea` : `${-nd} fewer rest nights`}.` : `The closest we can make it is ${nn} nights. Change it on the trip page.`}</p>}
          <p>{T.stops}</p>
          {hard.length > 0 && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />One hard day: {hard.join(", ")}. Tell us and we swap it for an easy morning.</p>}
          <p className="text-mute">{feelLabel(a.feel ?? [])} · {a.level} hotels · {heads} {heads === 1 ? "person" : "people"}{ch ? ` (${ch} ${ch > 1 ? "children" : "child"})` : ""}{typeof a.mon === "number" ? ` · arriving in ${MONTHS[a.mon]}` : ""}{a.hm === 1 ? " · honeymoon cake and flowers" : ""}</p>
          <p className="text-[34px] font-medium tabular-nums">{formatMoney(priced.total)} <small className="text-base font-normal text-mute">total · about {formatMoney(priced.perPerson)} each</small></p>
          <p className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />Car, driver-guide and every km · hotels · tickets and site guides{a.do?.length ? " · things you picked" : ""}</p>
          {offIds.length > 0 && typeof a.mon === "number" && <p className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />Not running in {MONTHS[a.mon]}: {offIds.map((id) => data.things[id].name).join(", ")}. Your driver-guide plans something else that day.</p>}
          {((a.do?.length ?? 0) > 0 || sug.length > 0) && <div className="grid gap-2 rounded-[18px] bg-tint p-3">
            <p className="flex items-center gap-2 font-semibold"><Image src="/img/kotiya-head.svg" alt="" width={28} height={28} />{a.do?.length ? "Things you picked" : "I'd add these"}</p>
            <div className="flex flex-wrap gap-2">{[...(a.do ?? []), ...sug].map((id) => { const on = (a.do ?? []).includes(id); return (
              <button key={id} type="button" aria-pressed={on} onClick={() => save({ ...a, do: on ? (a.do ?? []).filter((x) => x !== id) : [...(a.do ?? []), id] })}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-left ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
                <span aria-hidden>{on ? "✓" : "+"}</span>{data.things[id]?.name} <b className="tabular-nums">+{formatMoney(xp(id))}</b></button>); })}</div>
            {(a.do?.length ?? 0) > 0 && sug.length > 0 && <p className="text-small text-mute">The ones with + are my ideas for you.</p>}
          </div>}
          {ch > 0 && <p className="text-small text-mute">Children&apos;s prices use sample ages ({childAges(a).join(", ")}). Set the real ages on the trip page.</p>}
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            <ButtonLink href={`/trips/${t.slug}?${query}`} variant="ink" large chevron>See my full trip</ButtonLink>
            <ButtonLink href={`/book?trip=${t.slug}&${query}`} large>Book with {get(data.settings, "booking.deposit_percent")}% deposit</ButtonLink>
            <SendPlan path={`/trips/${t.slug}?${query}`} q={`trip=${t.slug}&${query}`} title={t.name} />
            <Button variant="outline" large onClick={() => setTalk(true)}>Talk to a real person</Button>
          </div>
          <button type="button" onClick={reset} className="mx-auto inline-flex min-h-[44px] items-center underline">Start again</button>
        </div>
      </div>
    </div>);

  return (
    <div ref={top} className="mx-auto grid max-w-[1180px] scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-5 px-4 pb-24 pt-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          {back ? <button type="button" onClick={() => edit(back)} className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> Back</button>
            : <Link href="/" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> Home</Link>}
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-tint" aria-hidden><i className="block h-full bg-ink transition-[width]" style={{ width: `${nx ? ((num - 1) / of) * 100 : 100}%` }} /></div>
          <span className="text-small font-semibold tabular-nums">{nx ? (a.who === undefined ? "Step 1" : `Step ${num} of ${of}`) : "Done"}</span>
        </div>
        {/* mockup: Kotiya in a lime box, the question in a speech bubble */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span className="w-[72px] shrink-0 rounded-[18px] bg-lime p-1 sm:w-[104px] sm:rounded-[22px] sm:p-1.5"><Image src="/img/kotiya.svg" alt="Kotiya, our leopard guide" width={96} height={96} className="h-auto w-full motion-safe:animate-[bounce_1s_ease-out_1]" key={nx ?? "done"} /></span>
          <div className="min-w-0 flex-1 rounded-[22px_22px_22px_6px] bg-page px-3.5 py-3 sm:px-5 sm:py-4">{pre && <p className="text-[14.5px] text-mute sm:text-[15px]">{pre}</p>}<h1 className="text-[clamp(22px,3.2vw,34px)] font-medium leading-tight tracking-tight">{q}</h1></div>
        </div>
        <div aria-live="polite">{body}{result}</div>
        {nx && <p className="text-center text-small text-mute">Ends with your trip and every price. No sign-up.</p>}
      </div>
      {summary}
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </div>
  );
}
