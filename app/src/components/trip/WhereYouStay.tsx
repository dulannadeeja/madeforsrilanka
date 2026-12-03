"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { get } from "@/lib/pricing";
import { ChipGroup } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName } from "./context";
import { LEVELS } from "./usePlan";

const gmap = (hotel: string, place: string) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${hotel}, ${place}, Sri Lanka`);

/** Where you stay: whole-trip hotel level with prices, then each stop's hotel, or "I'll book my own" (Dulan, 2026-12-01). */
export function WhereYouStay() {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const T = useTrip(), { plan: P, set, t, stay, rooms, nights, levelPrice, rate } = T;
  const stops = Object.keys(stay), changed = Object.keys(P.hs).length;
  const n = Object.values(stay).reduce((a, b) => a + b, 0), stayRate = get(t.settings, "driver.stay_per_night");
  const nameLink = (p: string) => t.places[p]?.isPage ? <Link href={`/places/${p}`} className="tap underline underline-offset-4">{placeName(t, p)}</Link> : placeName(t, p);
  return (
    <section id="hstay" className="scroll-mt-40">
      <h2 className="text-[30px] font-medium tracking-tight">Where you stay</h2>
      <div className="mt-3"><ChipGroup label="Hotels" value={P.own ? "own" : "we"} onChange={(v) => set({ own: v === "own" })} options={[{ value: "we", label: "We book them" }, { value: "own", label: "I'll book my own" }]} /></div>
      {P.own ? (
        <div className="mt-4 grid gap-3 rounded-[24px] bg-card p-5">
          <p>Book any hotel near these stops. Pick one with a driver room if you can; we arrange your driver-guide&apos;s room and meals either way.</p>
          <ul className="grid gap-1">{stops.map((p) => <li key={p} className="flex justify-between gap-3 border-b border-line py-2"><b className="font-semibold">{nameLink(p)}</b><span>{stay[p]} night{stay[p] > 1 ? "s" : ""}{p === "airport" && P.fly ? " · before your flight" : ""}</span></li>)}</ul>
          <ul className="grid list-disc gap-1 pl-5">
            <li>Your price has no hotels. It adds the driver-guide&apos;s stay: {formatMoney(stayRate)} a night × {n} nights.</li>
            <li>Send us your hotels in My booking, up to 14 days before you arrive.</li>
            <li>Hotels within about {get(t.settings, "own_hotels.free_km")} km of a stop: no change. Further away: we tell you the extra driving cost before you pay ({formatMoney(get(t.settings, "own_hotels.extra_per_km") * 100)} per 100 km).</li>
          </ul>
        </div>
      ) : <>
        <p className="mt-4 text-small"><b>All hotels</b> · price per person</p>
        <div role="group" aria-label="Hotel level for the whole trip" className="mt-2 grid grid-cols-3 gap-2">
          {LEVELS.map((v) => { const pp = levelPrice(v), on = v === P.level; return (
            <button key={v} type="button" aria-pressed={on} onClick={() => set({ level: v, hs: {} })} className={`grid min-h-[44px] gap-0.5 rounded-[16px] bg-card p-3 text-left ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
              <span className="font-semibold">{v}</span><b className="text-[clamp(16px,2.4vw,20px)] font-medium tabular-nums">{formatMoney(pp)}</b><small className="text-small text-mute">about {formatMoney(Math.round(pp / (nights + 1)))} a day</small>
            </button>); })}
        </div>
        {changed > 0 && <p className="mt-2 text-small">{changed} stop{changed > 1 ? "s" : ""} changed below. {changed > 1 ? "They keep" : "It keeps"} your choice.</p>}
        <p className="mt-2 text-small text-mute">Or change single hotels below. The price updates at once.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {stops.filter((p) => t.hotels[p]).map((p) => {
            const cur = P.hs[p] ?? P.level, hn = t.hotels[p][cur] ?? "", partner = /partner/i.test(hn), img = t.places[p]?.image;
            return (
              <article key={p} className="overflow-hidden rounded-[20px] bg-card">
                <div className="relative aspect-[16/9] bg-tint">{img && <Image src={`/img/${img}.jpg`} alt="" fill sizes="(min-width: 640px) 40vw, 100vw" className="object-cover" />}<span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">Photo of {placeName(t, p)} · hotel photos coming</span></div>
                <div className="grid gap-1 p-4">
                  <span className="text-small text-mute">{nameLink(p)} · {stay[p]} night{stay[p] > 1 ? "s" : ""}{p === "airport" && P.fly ? " · before your flight" : ""}</span>
                  <b className="text-[17px] font-semibold">{hn}</b><small className="text-small text-mute">or similar · {cur}{P.hs[p] ? " · changed" : ""}</small>
                  {partner ? <span className="text-small text-mute">A family-run guesthouse we know well</span> :
                    <a href={gmap(hn, placeName(t, p))} target="_blank" rel="noopener" className="inline-flex min-h-[44px] items-center gap-1 text-small underline"><Icon name="pin" size={16} /> Photos & reviews on Google Maps</a>}
                  <div role="group" aria-label={`Hotel in ${placeName(t, p)}`} className="mt-1 grid grid-cols-3 gap-1.5">
                    {LEVELS.map((v) => { const d = (rate(v) - rate(cur)) * stay[p] * rooms, on = v === cur; return (
                      <button key={v} type="button" aria-pressed={on} onClick={() => set({ hs: v === P.level ? Object.fromEntries(Object.entries(P.hs).filter(([k]) => k !== p)) : { ...P.hs, [p]: v } })}
                        className={`grid min-h-[48px] place-items-center rounded-[12px] px-1 text-[15px] leading-tight ${on ? "bg-ink text-white" : "bg-tint"}`}>
                        {v}{!on && <small className="text-small tabular-nums">{d > 0 ? "+" : "−"}{formatMoney(Math.abs(d))}</small>}
                      </button>); })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-3 text-small text-mute">Example hotels, or similar. We confirm the real ones within 24 hours of booking.</p>
      </>}
    </section>
  );
}
