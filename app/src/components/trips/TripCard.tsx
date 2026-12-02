import Image from "next/image";
import Link from "next/link";
import type { TripSummary } from "@/lib/data/catalog";
import type { HotelLevel } from "@/lib/pricing";
import { formatMoney } from "@/lib/pricing/currency";
import { FIT_WORD, MONTHS, type Fit } from "@/lib/seasons";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";

/**
 * Trip card (easy-plan, Dulan 2026-12-01): photo with nights, feeling name, "N nights · N+1 days · plain line",
 * "Pick this if", month fit (or best months), price per person, one button "See this trip". Options live on the trip page.
 */
export function TripCard({ trip, level = "Simple", month, monthFit, monthNote }: { trip: TripSummary; level?: HotelLevel; month?: number | null; monthFit?: { fit: Fit; note: string }; monthNote?: string }) {
  const fitColor: Record<Fit, string> = { great: "bg-lime/60", ok: "bg-[#F6E7C1]", bad: "bg-[#F3D9CF]" };
  return (
    <article className={`flex min-w-0 flex-col overflow-hidden rounded-[24px] ${trip.isPick ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-lime)]" : "bg-card shadow-[0_0_0_1px_var(--color-line)]"}`}>
      <div className="relative h-[170px] md:h-[210px]">
        {trip.image && <Image src={`/img/${trip.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />}
        <span className="absolute left-3 top-3 rounded-full bg-card px-3 py-1 text-small font-semibold tabular-nums">{trip.nights} nights</span>
        {trip.isPick && <span className="absolute bottom-3 left-3 rounded-full bg-lime px-3 py-1 text-small font-semibold">Our pick for a first visit</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-[22px] font-medium leading-tight tracking-tight">{trip.name}</h3>
        <p className="text-base text-mute">{trip.nights} nights · {trip.nights + 1} days{trip.plainLine ? ` · ${trip.plainLine}` : ""}</p>
        {trip.pickThisIf && <p className="text-base"><b className="font-semibold">Pick this if</b> {trip.pickThisIf}</p>}
        {month != null && monthFit ? (
          <p className={cx("rounded-2xl px-3 py-2 text-small", fitColor[monthFit.fit])}>
            <b className="font-semibold">{FIT_WORD[monthFit.fit]} {MONTHS[month]}</b>
            {monthFit.note && <span className="block">{monthFit.note}</span>}
            {monthNote && <span className="block">{monthNote}</span>}
          </p>
        ) : trip.bestMonthsText ? <p className="text-small font-semibold text-forest">Best: {trip.bestMonthsText}</p> : null}
        <div className="mt-auto border-t border-line pt-3">
          <p className="tabular-nums"><span className="text-small text-mute">From </span><b className="text-[22px] font-medium">{formatMoney(trip.from[level])}</b><span className="text-small text-mute"> per person</span></p>
          <p className="text-small text-mute tabular-nums">{formatMoney(trip.totalFor2[level])} for 2 · {level} hotels</p>
          <p className="text-small font-semibold tabular-nums">or without hotels: from {formatMoney(trip.from.own)} per person</p>
        </div>
        <Link href={`/trips/${trip.slug}`} className="mt-1 inline-flex min-h-[54px] w-full items-center justify-center gap-1.5 rounded-full bg-lime text-[17px] font-medium">See this trip <Icon name="chev" size={16} /></Link>
      </div>
    </article>
  );
}
