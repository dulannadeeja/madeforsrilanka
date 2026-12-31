"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { kotiyaLink } from "@/lib/trips/kotiya-link";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useBestMonths } from "@/i18n/months";

import type { TripDetail } from "@/lib/data/trip";
import { PhotoGallery } from "@/components/ui/PhotoGallery";
import { JumpTabs } from "@/components/ui/JumpTabs";
import { RouteMap } from "@/components/ui/RouteMap";
import { Sheet } from "@/components/ui/Sheet";
import { Icon } from "@/components/ui/Icon";
import { TripCard } from "@/components/trips/TripCard";
import { Ctx } from "./context";
import { usePlan } from "./usePlan";
import { DayList } from "./DayList";
import { WhereYouStay } from "./WhereYouStay";
import { FitBox, GoodToKnow, GuideBox, Included } from "./TripInfo";
import { MakeItYours } from "./MakeItYours";
import { PhoneDetails } from "./PhoneDetails";
import { StopSheet } from "./StopSheet";
import { FullMap } from "./FullMap";

/** The trip page (website/fresh-short.html, "Trip page, 9 parts", Dulan 2026-12-01). Everything follows one plan; the price is the price engine's. */
export function TripView({ t }: { t: TripDetail }) {
  const tr = useTranslations("Trip"), tv = useTranslations("Trip.View"), tl = useTranslations("Levels"), bestText = useBestMonths();
  const formatMoney = useMoney(); // prices in the visitor's currency
  const plan = usePlan(t);
  const [stop, setStop] = useState<string | null>(null), [map, setMap] = useState<number | null>(null), [sheet, setSheet] = useState(false);
  const ctx = { ...plan, t, openStop: setStop, openMap: (d = 0) => setMap(d) };
  const { rows, route, nights, price, plan: P, set } = plan;
  const kidsN = P.kids.length;
  const group = kidsN ? tv("adultsKids", { adults: P.adults, kids: kidsN }) : tv("people", { n: P.adults });

  // Lift the "Talk to us" button above the price bar on phones.
  useEffect(() => { document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, []);

  const photos = [t.image, ...route.placeIds.filter((p) => p !== "airport").map((p) => t.places[p]?.image)].filter((v, i, a): v is string => !!v && a.indexOf(v) === i).slice(0, 5);
  const highlights = [...new Set(rows.flatMap((r) => r.included))].map((id) => t.experiences[id]).filter(Boolean).slice(0, 5);
  const goDay = (stopIndex: number) => {
    const r = rows.find((x) => x.to === route.placeIds[stopIndex]);
    const el = r && document.getElementById(`day-${r.i}`);
    if (!el) return;
    el.querySelector("details")?.setAttribute("open", "");
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const variants = t.routes.length > 1 ? t.routes : [];

  return (
    <Ctx.Provider value={ctx}>
      <section id="top" className="mx-auto max-w-[1280px] scroll-mt-40 px-4 pt-6">
        {/* Plain, search-friendly name first; the feeling name on the line under it (Dulan, 2026-12-03) */}
        <h1 className="text-[clamp(36px,5vw,72px)] font-medium leading-[.98] tracking-[-0.035em]">{t.plainName ?? t.name}</h1>
        <p className="mt-2 text-lead text-mute">{t.plainName ? <b className="font-semibold text-ink">{t.name} · </b> : null}{tv("length", { nights, days: nights + 1 })}{t.plainLine ? ` · ${t.plainLine}` : ""}</p>
        <div className="relative mt-4">
          <PhotoGallery photos={photos.map((p) => ({ src: `/img/${p}.jpg` }))} />
          {t.isMostLoved && <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-lime px-3 py-1 text-small font-semibold">{tv("mostLoved")}</span>}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-small">
          <li className="flex items-center gap-1.5"><Icon name="car" size={16} />{tv("facts.car")}</li>
          <li className="flex items-center gap-1.5"><Icon name="tick" size={16} />{tv("length", { nights, days: nights + 1 })}</li>
          <li className="flex items-center gap-1.5"><Icon name="pin" size={16} />{tv("facts.pickup")}</li>
          <li className="flex items-center gap-1.5"><Icon name="chat" size={16} />{tv("facts.lang")}</li>
          <li className="flex items-center gap-1.5"><Icon name="tick" size={16} />{tv("facts.move")}</li>
        </ul>
        <p className="mt-4 max-w-[62ch] text-lead text-mute">{tv("lead", { nights, middle: t.lead ?? (t.bestFor ? tv("bestFor", { who: t.bestFor }) : "") })}</p>
        {bestText(t.bestMonths) && <p className="mt-2 text-small font-semibold">{tv("bestMonths", { months: bestText(t.bestMonths) })}</p>}
        {variants.length > 0 && <div role="group" aria-label={tv("route")} className="mt-3 flex flex-wrap gap-2">
          {variants.map((v) => <button key={v.variant} type="button" aria-pressed={P.variant === v.variant} onClick={() => set({ variant: v.variant, nd: P.nd, adds: [] })} className={`min-h-[44px] rounded-full px-4 font-medium ${P.variant === v.variant ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{v.label ?? v.variant}</button>)}
        </div>}
        {highlights.length > 0 && <div className="mt-4"><h2 className="text-small font-semibold">{tv("highlights")}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">{highlights.map((x) => <li key={x.id} className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-card px-4 shadow-[inset_0_0_0_1px_var(--color-line)]"><Icon name="tick" size={16} />{x.placeId && t.places[x.placeId]?.isPage ? <Link href={`/places/${x.placeId}`} className="tap underline underline-offset-4">{x.name}</Link> : x.name}</li>)}</ul>
        </div>}
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[20px] bg-lime p-3 pl-4">
          <span className="grid size-11 place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={36} height={36} /></span>
          <p className="min-w-0 flex-1 basis-[200px]">{tv("kotiya")}</p>
          <Link href={kotiyaLink(t.mainFeel, P)} className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{tv("planKotiya")} <Icon name="chev" size={16} /></Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 tabular-nums md:grid-cols-4">
          {([[nights, "nights"], [route.placeIds.length, "stops"], [1, "guide"], ["24/7", "help"]] as const).map(([a, k]) => <div key={k} className="rounded-[20px] bg-card p-4"><b className="text-[30px] font-medium">{a}</b><span className="block text-small text-mute">{tv(`stats.${k}`)}</span></div>)}
        </div>
      </section>

      <div className="mt-6 print:hidden"><JumpTabs tabs={[{ id: "top", label: tv("tabs.overview") }, { id: "days", label: tv("tabs.days") }, { id: "hstay", label: tv("tabs.hotels") }, { id: "tgood", label: tv("tabs.good"), alt: "tdet" }]} /></div>

      <div className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] gap-4 px-4 pb-32 pt-4 lg:grid-cols-[minmax(0,1fr)_410px] lg:items-start lg:pb-20">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <div className="hidden sm:block"><FitBox /></div>
          <div id="days" className="relative scroll-mt-40 overflow-hidden rounded-[24px] bg-card p-1.5 print:hidden">
            <RouteMap ids={route.placeIds} ariaLabel={tr("routeMap", { name: t.name })} onStop={goDay} key={route.variant} />
            <button type="button" onClick={() => setMap(0)} className="absolute bottom-4 left-4 z-10 inline-flex min-h-[46px] items-center gap-1.5 rounded-full bg-ink px-5 font-medium text-white"><Icon name="pin" size={16} /> {tv("viewMap")}</button>
          </div>
          <DayList />
          <PhoneDetails />
          <WhereYouStay />
          <div className="hidden sm:block"><Included /></div>
          <div className="hidden sm:block"><GuideBox /></div>
          <div className="hidden sm:block"><GoodToKnow /></div>
        </div>
        <aside aria-label={tr("makeItYours")} className="hidden rounded-[28px] bg-card p-5 lg:sticky lg:top-[132px] lg:block lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto"><MakeItYours /></aside>
      </div>

      {t.similar.length > 0 && <section className="mx-auto max-w-[1280px] px-4 pb-32 lg:pb-20 print:hidden">
        <h2 className="text-[22px] font-medium tracking-tight sm:text-[30px]">{tv("similar")}</h2>
        <div className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-3">{t.similar.map((x) => <div key={x.slug} className="flex shrink-0 basis-[84%] snap-start sm:basis-auto [&>article]:w-full"><TripCard trip={x} /></div>)}</div>
      </section>}

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 lg:hidden print:hidden">
        <div className="min-w-0"><div className="text-[22px] font-medium tabular-nums">{formatMoney(price.perPerson)}<small className="text-small font-normal">{tv("perPerson")}</small></div>
          <small className="block truncate text-small text-mute">{tv.rich("forGroup", { money: () => <span className="tabular-nums">{formatMoney(price.total)}</span>, group, hotels: P.own ? tv("ownHotels") : tl(P.level) })}</small></div>
        <button type="button" onClick={() => setSheet(true)} className="inline-flex min-h-[54px] shrink-0 items-center rounded-full bg-lime px-6 text-[17px] font-medium"><span className="hidden sm:inline">{tv("bookLong")}</span><span className="sm:hidden">{tv("book")}</span></button>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title={tr("makeItYours")}><MakeItYours inSheet /></Sheet>
      <StopSheet stop={stop} onClose={() => setStop(null)} />
      <FullMap key={map ?? "x"} open={map !== null} day={map ?? 0} onClose={() => setMap(null)} />
    </Ctx.Provider>
  );
}
