"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { driverStayRate, get } from "@/lib/pricing";
import { ChipGroup } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName } from "./context";
import { LEVELS } from "./usePlan";

const gmap = (hotel: string, place: string) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${hotel}, ${place}, Sri Lanka`);

/** Where you stay: whole-trip hotel level with prices, then each stop's hotel, or "I'll book my own" (Dulan, 2026-12-01). */
export function WhereYouStay() {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const tr = useTranslations("Trip"), ts = useTranslations("Trip.Stay"), tl = useTranslations("Levels");
  const T = useTrip(), { plan: P, set, t, stay, rooms, nights, levelPrice, rate } = T;
  const stops = Object.keys(stay), changed = Object.keys(P.hs).length;
  const n = Object.values(stay).reduce((a, b) => a + b, 0), stayRate = driverStayRate(t.settings);
  const nameLink = (p: string) => t.places[p]?.isPage ? <Link href={`/places/${p}`} className="tap underline underline-offset-4">{placeName(t, p)}</Link> : placeName(t, p);
  return (
    <section id="hstay" className="scroll-mt-40">
      <h2 className="text-[30px] font-medium tracking-tight">{ts("title")}</h2>
      <div className="mt-3"><ChipGroup label={tr("hotels")} value={P.own ? "own" : "we"} onChange={(v) => set({ own: v === "own" })} options={[{ value: "we", label: tr("weBook") }, { value: "own", label: tr("ownBook") }]} /></div>
      {P.own ? (
        <div className="mt-4 grid gap-3 rounded-[24px] bg-card p-5">
          <p>{ts("ownIntro")}</p>
          <ul className="grid gap-1">{stops.map((p) => <li key={p} className="flex justify-between gap-3 border-b border-line py-2"><b className="font-semibold">{nameLink(p)}</b><span>{p === "airport" && (P.fly || T.land) ? ts(P.fly && T.land ? "landAndFlight" : P.fly ? "beforeFlight" : "afterLanding", { nights: tr("nights", { n: stay[p] }) }) : tr("nights", { n: stay[p] })}</span></li>)}</ul>
          <ul className="grid list-disc gap-1 pl-5">
            <li>{ts("ownPrice", { price: formatMoney(stayRate), n })}</li>
            <li>{ts("sendHotels")}</li>
            <li>{ts("within", { km: get(t.settings, "own_hotels.free_km"), price: formatMoney(get(t.settings, "own_hotels.extra_per_km") * 100) })}</li>
          </ul>
        </div>
      ) : <>
        <p className="mt-4 text-small">{ts.rich("allHotels", { b: (x) => <b>{x}</b> })}</p>
        <div role="group" aria-label={ts("levelGroup")} className="mt-2 grid grid-cols-3 gap-2">
          {LEVELS.map((v) => { const pp = levelPrice(v), on = v === P.level; return (
            <button key={v} type="button" aria-pressed={on} onClick={() => set({ level: v, hs: {} })} className={`grid min-h-[44px] gap-0.5 rounded-[16px] bg-card p-3 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
              <span className="font-semibold">{tl(v)}</span><b className="text-[clamp(16px,2.4vw,20px)] font-medium tabular-nums">{formatMoney(pp)}</b><small className="text-small text-mute">{ts("aboutDay", { price: formatMoney(Math.round(pp / (nights + 1))) })}</small>
            </button>); })}
        </div>
        {changed > 0 && <p className="mt-2 text-small">{ts("changed", { n: changed })}</p>}
        <p className="mt-2 text-small text-mute">{ts("single")}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {stops.filter((p) => t.hotels[p]).map((p) => {
            const cur = P.hs[p] ?? P.level, hn = t.hotels[p][cur] ?? "", partner = /partner/i.test(hn), img = t.places[p]?.image;
            return (
              <article key={p} className="overflow-hidden rounded-[20px] bg-card">
                <div className="relative aspect-[16/9] bg-tint">{img && <Image src={`/img/${img}.jpg`} alt="" fill sizes="(min-width: 640px) 40vw, 100vw" className="object-cover" />}<span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{ts("photoOf", { place: placeName(t, p) })}</span></div>
                <div className="grid gap-1 p-4">
                  <span className="text-small text-mute">{nameLink(p)} · {p === "airport" && (P.fly || T.land) ? ts(P.fly && T.land ? "landAndFlight" : P.fly ? "beforeFlight" : "afterLanding", { nights: tr("nights", { n: stay[p] }) }) : tr("nights", { n: stay[p] })}</span>
                  <b className="text-[17px] font-semibold">{hn}</b><small className="text-small text-mute">{ts(P.hs[p] ? "orSimilarChanged" : "orSimilar", { level: tl(cur) })}</small>
                  {partner ? <span className="text-small text-mute">{ts("partner")}</span> :
                    <a href={gmap(hn, placeName(t, p))} target="_blank" rel="noopener" className="inline-flex min-h-[44px] items-center gap-1 text-small underline"><Icon name="pin" size={16} /> {ts("gmaps")}</a>}
                  <div role="group" aria-label={ts("hotelIn", { place: placeName(t, p) })} className="mt-1 grid grid-cols-3 gap-1.5">
                    {LEVELS.map((v) => { const d = (rate(v) - rate(cur)) * stay[p] * rooms, on = v === cur; return (
                      <button key={v} type="button" aria-pressed={on} onClick={() => set({ hs: v === P.level ? Object.fromEntries(Object.entries(P.hs).filter(([k]) => k !== p)) : { ...P.hs, [p]: v } })}
                        className={`grid min-h-[48px] place-items-center rounded-[12px] px-1 text-[15px] leading-tight ${on ? "bg-ink text-white" : "bg-tint"}`}>
                        {tl(v)}{!on && <small className="text-small tabular-nums">{d > 0 ? "+" : "−"}{formatMoney(Math.abs(d))}</small>}
                      </button>); })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-3 text-small text-mute">{ts("example")}</p>
      </>}
    </section>
  );
}
