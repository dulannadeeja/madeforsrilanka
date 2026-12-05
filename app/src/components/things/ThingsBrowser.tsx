"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { useSavedList } from "@/lib/useSavedList";
import type { Thing } from "@/lib/data/things";
import { Sheet } from "@/components/ui/Sheet";
import { PinMap } from "@/components/ui/PinMap";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ThingCard, ThingRow, SAVED_KEY } from "./ThingCard";
import { pinsOf } from "@/lib/things-pins";
import data from "@/content/things-data.json";
import { FEELS, FEEL_TAGS, type Feel } from "@/lib/planner";

type F = { feel: string; kids: boolean; easy: boolean; day: boolean; max: number };
const NONE: F = { feel: "all", kids: false, easy: false, day: false, max: 0 };
const match = (x: Thing, f: F) => (f.feel === "all" || (FEEL_TAGS[f.feel as Feel] ?? []).some((g) => x.feelings.includes(g))) && (!f.kids || x.kids) && (!f.easy || x.effort === "Easy") && (!f.max || x.fromPriceUsd <= f.max) && (!f.day || x.isDayTrip);
const Opt = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) =>
  <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[44px] rounded-full px-4 font-medium ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{children}</button>;

/** Things to do (mockup thingsUI, Dulan 2026-11-29): themed rows, then all of them with filters and a map. */
export function ThingsBrowser({ things, children }: { things: Thing[]; children?: React.ReactNode }) {
  const t = useTranslations("Things.browser"), tt = useTranslations("Things"), tp = useTranslations("Plan");
  // The filter uses the planner's 6 "what calls you" tiles (Dulan, 2026-12-04).
  const feelings: [string, string][] = [["all", t("allFeel")], ...FEELS.map(([k]): [string, string] => [k, tp(`feel.${k}.name`)])];
  const formatMoney = useMoney(); // prices in the visitor's currency
  const [f, setF] = useState<F>(NONE), [sheet, setSheet] = useState(false), [map, setMap] = useState(false);
  const saved = useSavedList(SAVED_KEY), mine = things.filter((x) => saved.has(x.id));
  const L = things.filter((x) => match(x, f));
  const active: [keyof F, string][] = [];
  if (f.feel !== "all") active.push(["feel", feelings.find((c) => c[0] === f.feel)?.[1] ?? f.feel]);
  if (f.kids) active.push(["kids", t("kids")]); if (f.easy) active.push(["easy", t("easy")]);
  if (f.max) active.push(["max", t("upTo", { price: formatMoney(f.max) })]); if (f.day) active.push(["day", t("dayOnly")]);
  const seeAll = (p: Partial<F>) => { setF({ ...NONE, ...p }); setMap(false); document.getElementById("all")?.scrollIntoView({ behavior: "smooth" }); };
  useEffect(() => { if (!mine.length) return; document.body.dataset.barall = ""; return () => { delete document.body.dataset.barall; }; }, [mine.length]);
  const picks = [...things].sort((a, b) => Number(b.isDayTrip) - Number(a.isDayTrip)).slice(0, 3);
  return (
    <>
      <ThingRow title={<><span className="grid size-[30px] place-items-center rounded-full bg-lime sm:size-10"><Image src="/img/kotiya-head.svg" alt="" width={32} height={32} className="size-6 sm:size-8" /></span>{t("picks")}</>} list={picks} pick eager={2} />
      {children}
      <ThingRow title={t("wild")} list={things.filter((x) => x.feelings.includes("wild"))} onAll={() => seeAll({ feel: "wild" })} />
      <ThingRow title={t("withKids")} list={things.filter((x) => x.kids && x.effort !== "Hard")} onAll={() => seeAll({ kids: true })} />
      <ThingRow title={t("easySlow")} list={things.filter((x) => x.effort === "Easy" && x.older)} onAll={() => seeAll({ easy: true })} />

      <section id="all" className="mt-10 scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-[20px] font-medium leading-tight tracking-[-0.02em] sm:text-[24px]">{t("all", { n: things.length })}</h2>
          <div className="flex gap-2"><Button variant="outline" onClick={() => setSheet(true)}>{active.length ? t("filtersN", { n: active.length }) : t("filters")}</Button>
            <Button variant={map ? "ink" : "outline"} aria-pressed={map} onClick={() => setMap(!map)}>{map ? t("list") : t("map")}</Button></div>
        </div>
        {active.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">
          {active.map(([k, l]) => <button key={k} type="button" onClick={() => setF({ ...f, [k]: NONE[k] })} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-tint px-4">{l} <span aria-hidden>×</span><span className="sr-only">{t("remove")}</span></button>)}
          <button type="button" onClick={() => setF(NONE)} className="inline-flex min-h-[44px] items-center px-2 underline">{t("clearAll")}</button></div>}
        <p className="mt-2.5 text-[14px] text-mute tabular-nums" aria-live="polite">{t("shown", { n: L.length })}</p>
        {map ? <div className="mt-3"><PinMap pins={pinsOf(L)} ariaLabel={t("mapShown")} className="h-[460px] overflow-hidden rounded-[24px] bg-[#EEF1E6]" /></div>
          : L.length ? <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-[18px] sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-[22px] lg:grid-cols-4">{L.map((x) => <ThingCard key={x.id} x={x} />)}</div>
          : <p className="mt-3 rounded-[20px] bg-card p-5">{t("none")}</p>}
      </section>

      <Sheet open={sheet} onClose={() => setSheet(false)} title={t("filters")}>
        <div className="grid gap-5">
          <div><b className="text-small text-mute">{t("feeling")}</b><div className="mt-2 flex flex-wrap gap-2">{feelings.map(([k, l]) => <Opt key={k} on={f.feel === k} onClick={() => setF({ ...f, feel: k })}>{l}</Opt>)}</div></div>
          <div><b className="text-small text-mute">{t("whoHow")}</b><div className="mt-2 flex flex-wrap gap-2">
            <Opt on={f.kids} onClick={() => setF({ ...f, kids: !f.kids })}>{t("kids")}</Opt><Opt on={f.easy} onClick={() => setF({ ...f, easy: !f.easy })}>{t("easy")}</Opt><Opt on={f.day} onClick={() => setF({ ...f, day: !f.day })}>{t("dayPickup")}</Opt></div></div>
          <div><b className="text-small text-mute">{t("price")}</b><div className="mt-2 flex flex-wrap gap-2">{data.priceCaps.map((p) => <Opt key={p} on={f.max === p} onClick={() => setF({ ...f, max: p })}>{p ? t("upTo", { price: formatMoney(p) }) : t("any")}</Opt>)}</div></div>
          <Button large full onClick={() => setSheet(false)}>{t("show", { n: L.length })}</Button>
          <button type="button" onClick={() => setF(NONE)} className="mx-auto inline-flex min-h-[44px] items-center underline">{t("clearAll")}</button>
        </div>
      </Sheet>

      {mine.length > 0 && <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5">
        <span className="min-w-0"><b className="block">{t("saved", { n: mine.length })}</b><small className="block truncate text-small text-mute">{mine.slice(0, 2).map((x) => x.name).join(" · ")}{mine.length > 2 ? " …" : ""}</small></span>
        <span className="flex shrink-0 gap-2">{mine.some((x) => x.isDayTrip) && <span className="hidden min-[480px]:block">{/* no room on small phones */}<ButtonLink href={`/things-to-do/${mine.find((x) => x.isDayTrip)!.id}#book`} variant="outline">{t("bookDay")}</ButtonLink></span>}
          <ButtonLink href={`/plan?want=${mine.map((x) => x.id).join(",")}`} chevron>{t("addTrip")}</ButtonLink></span>
      </div>}
      <p className="mt-10 text-small text-mute">{t("foot")} <Link href="/places" className="tap underline">{tt("placesToVisit")}</Link></p>
    </>
  );
}
