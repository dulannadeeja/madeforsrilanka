"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useSavedList } from "@/lib/useSavedList";
import type { Thing } from "@/lib/data/things";
import { Sheet } from "@/components/ui/Sheet";
import { PinMap } from "@/components/ui/PinMap";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ThingCard, ThingRow, SAVED_KEY } from "./ThingCard";
import { pinsOf } from "@/lib/things-pins";
import data from "@/content/things-data.json";

type F = { feel: string; kids: boolean; easy: boolean; day: boolean; max: number };
const NONE: F = { feel: "all", kids: false, easy: false, day: false, max: 0 };
const match = (x: Thing, f: F) => (f.feel === "all" || x.feelings.includes(f.feel)) && (!f.kids || x.kids) && (!f.easy || x.effort === "Easy") && (!f.max || x.fromPriceUsd <= f.max) && (!f.day || x.isDayTrip);
const Opt = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) =>
  <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[44px] rounded-full px-4 font-medium ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{children}</button>;

/** Things to do (mockup thingsUI, Dulan 2026-11-29): themed rows, then all of them with filters and a map. */
export function ThingsBrowser({ things, children }: { things: Thing[]; children?: React.ReactNode }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const [f, setF] = useState<F>(NONE), [sheet, setSheet] = useState(false), [map, setMap] = useState(false);
  const saved = useSavedList(SAVED_KEY), mine = things.filter((x) => saved.has(x.id));
  const L = things.filter((x) => match(x, f));
  const active: [keyof F, string][] = [];
  if (f.feel !== "all") active.push(["feel", data.feelings.find((c) => c[0] === f.feel)?.[1] ?? f.feel]);
  if (f.kids) active.push(["kids", "Kids OK"]); if (f.easy) active.push(["easy", "Easy only"]);
  if (f.max) active.push(["max", `Up to ${formatMoney(f.max)}`]); if (f.day) active.push(["day", "Day trips only"]);
  const seeAll = (p: Partial<F>) => { setF({ ...NONE, ...p }); setMap(false); document.getElementById("all")?.scrollIntoView({ behavior: "smooth" }); };
  useEffect(() => { if (!mine.length) return; document.body.dataset.barall = ""; return () => { delete document.body.dataset.barall; }; }, [mine.length]);
  const picks = [...things].sort((a, b) => Number(b.isDayTrip) - Number(a.isDayTrip)).slice(0, 3);
  return (
    <>
      <ThingRow title={<><span className="grid size-[30px] place-items-center rounded-full bg-lime sm:size-10"><Image src="/img/kotiya-head.svg" alt="" width={32} height={32} className="size-6 sm:size-8" /></span>Kotiya&apos;s picks</>} list={picks} pick />
      {children}
      <ThingRow title="Wildlife" list={things.filter((x) => x.feelings.includes("wild"))} onAll={() => seeAll({ feel: "wild" })} />
      <ThingRow title="With kids" list={things.filter((x) => x.kids && x.effort !== "Hard")} onAll={() => seeAll({ kids: true })} />
      <ThingRow title="Easy and slow" list={things.filter((x) => x.effort === "Easy" && x.older)} onAll={() => seeAll({ easy: true })} />

      <section id="all" className="mt-10 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-[20px] font-medium leading-tight tracking-[-0.02em] sm:text-[24px]">All {things.length} things to do</h2>
          <div className="flex gap-2"><Button variant="outline" onClick={() => setSheet(true)}>Filters{active.length ? ` (${active.length})` : ""}</Button>
            <Button variant={map ? "ink" : "outline"} aria-pressed={map} onClick={() => setMap(!map)}>{map ? "List" : "Map"}</Button></div>
        </div>
        {active.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">
          {active.map(([k, l]) => <button key={k} type="button" onClick={() => setF({ ...f, [k]: NONE[k] })} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-tint px-4">{l} <span aria-hidden>×</span><span className="sr-only">remove</span></button>)}
          <button type="button" onClick={() => setF(NONE)} className="inline-flex min-h-[44px] items-center px-2 underline">Clear all</button></div>}
        <p className="mt-2.5 text-[14px] text-mute tabular-nums" aria-live="polite">{L.length} {L.length === 1 ? "thing" : "things"}</p>
        {map ? <div className="mt-3"><PinMap pins={pinsOf(L)} ariaLabel="Map of the things to do" className="h-[460px] overflow-hidden rounded-[24px] bg-[#EEF1E6]" /></div>
          : L.length ? <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-[18px] sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-[22px] lg:grid-cols-4">{L.map((x) => <ThingCard key={x.id} x={x} />)}</div>
          : <p className="mt-3 rounded-[20px] bg-card p-5">Nothing matches. Try fewer filters.</p>}
      </section>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters">
        <div className="grid gap-5">
          <div><b className="text-small text-mute">Feeling</b><div className="mt-2 flex flex-wrap gap-2">{data.feelings.map(([k, l]) => <Opt key={k} on={f.feel === k} onClick={() => setF({ ...f, feel: k })}>{l}</Opt>)}</div></div>
          <div><b className="text-small text-mute">Who and how</b><div className="mt-2 flex flex-wrap gap-2">
            <Opt on={f.kids} onClick={() => setF({ ...f, kids: !f.kids })}>Kids OK</Opt><Opt on={f.easy} onClick={() => setF({ ...f, easy: !f.easy })}>Easy only</Opt><Opt on={f.day} onClick={() => setF({ ...f, day: !f.day })}>Day trips with pickup</Opt></div></div>
          <div><b className="text-small text-mute">Price for 1–2</b><div className="mt-2 flex flex-wrap gap-2">{data.priceCaps.map((p) => <Opt key={p} on={f.max === p} onClick={() => setF({ ...f, max: p })}>{p ? `Up to ${formatMoney(p)}` : "Any"}</Opt>)}</div></div>
          <Button large full onClick={() => setSheet(false)}>Show {L.length} things</Button>
          <button type="button" onClick={() => setF(NONE)} className="mx-auto inline-flex min-h-[44px] items-center underline">Clear all</button>
        </div>
      </Sheet>

      {mine.length > 0 && <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5">
        <span className="min-w-0"><b className="block">Saved ({mine.length})</b><small className="block truncate text-small text-mute">{mine.slice(0, 2).map((x) => x.name).join(" · ")}{mine.length > 2 ? " …" : ""}</small></span>
        <span className="flex shrink-0 gap-2">{mine.some((x) => x.isDayTrip) && <span className="hidden min-[480px]:block">{/* no room on small phones */}<ButtonLink href={`/things-to-do/${mine.find((x) => x.isDayTrip)!.id}#book`} variant="outline">Book day trips</ButtonLink></span>}
          <ButtonLink href={`/plan?want=${mine.map((x) => x.id).join(",")}`} chevron>Add to a trip</ButtonLink></span>
      </div>}
      <p className="mt-10 text-small text-mute">Best months are a guide. Day trips pick you up from your hotel on the south coast. <Link href="/places" className="tap underline">Places to visit</Link></p>
    </>
  );
}
