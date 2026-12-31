import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { TripSummary } from "@/lib/data/catalog";
import type { HotelLevel } from "@/lib/pricing";
import type { Fit } from "@/lib/seasons";
import { useBestMonths, useMonths } from "@/i18n/months";
import { cx } from "@/components/ui/cx";
import { CompareButton } from "./Compare";
import { Money } from "@/components/ui/Money";

/**
 * Trip card (Dulan 2026-12-04, shorter): photo with nights, plain name, "feeling name · plain line", "Pick this if",
 * month fit (or best months), price per person and for 2. A tap anywhere opens the trip (no button). Options live on the trip page.
 */
/** `eager`: the first card on a page loads its photo first (step 8.2: it is the biggest thing on screen). */
export function TripCard({ trip, level = "Simple", month, monthFit, monthNote, eager }: { trip: TripSummary; level?: HotelLevel; month?: number | null; monthFit?: { fit: Fit; note: string | null }; monthNote?: string; eager?: boolean }) {
  const t = useTranslations("TripCard"), tl = useTranslations("Levels"), tf = useTranslations("Fit"), months = useMonths(), bestText = useBestMonths(), best = bestText(trip.bestMonths);
  const fitNote = monthFit ? monthFit.note ?? tf(monthFit.fit === "bad" ? "badNote" : "okNote") : "";
  const fitColor: Record<Fit, string> = { great: "bg-lime/60", ok: "bg-[#F6E7C1]", bad: "bg-[#F3D9CF]" };
  return (
    <article className={`relative flex min-w-0 flex-col rounded-[26px] p-2 transition-shadow hover:shadow-[0_6px_24px_rgba(20,20,15,.10)] ${trip.isPick ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-lime)]" : "bg-page"}`}>
      <div className="relative h-[170px] overflow-hidden rounded-[20px] sm:h-auto sm:aspect-[4/3]">
        {trip.image && <Image src={`/img/${trip.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" {...(eager ? { loading: "eager", fetchPriority: "high" } as const : {})} />}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-card px-3 py-1 text-[14px] font-semibold tabular-nums">{t("nights", { n: trip.nights })}</span>
        {trip.isPick && <span className="absolute right-2.5 top-2.5 rounded-full bg-lime px-[11px] py-[5px] text-[14px] font-semibold">{t("pick")}</span>}
        <span className="absolute bottom-2.5 right-3 z-10"><CompareButton trip={trip} /></span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-3.5 pb-3.5 pt-5">
        {/* Plain, search-friendly name first; the feeling name on the line under it (Dulan, 2026-12-03) */}
        {/* The title link covers the whole card, so a tap anywhere opens the trip; Compare sits above it. No "See this trip" button (Dulan, 2026-12-04) */}
        <h3 className="text-[21px] font-medium leading-tight tracking-[-0.02em] sm:text-[24px]"><Link href={`/trips/${trip.slug}`} className="after:absolute after:inset-0 after:rounded-[26px] after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-ink">{trip.plainName ?? trip.name}</Link></h3>
        <p className="text-[14px] font-medium text-mute">{trip.plainName ? <b className="font-semibold text-ink">{trip.name} · </b> : null}{trip.plainLine ?? t("length", { nights: trip.nights, days: trip.nights + 1 })}</p>
        {trip.pickThisIf && <p className="text-[14.5px] leading-[1.4]"><b className="font-semibold">{t("pickIf")}</b> {trip.pickThisIf}</p>}
        {month != null && monthFit ? (
          <p className={cx("rounded-2xl px-3 py-2 text-small", fitColor[monthFit.fit])}>
            <b className="font-semibold">{tf(monthFit.fit, { month: months.long(month) })}</b>
            {fitNote && <span className="block">{fitNote}</span>}
            {monthNote && <span className="block">{monthNote}</span>}
          </p>
        ) : best ? <p className="mt-1.5 text-[14px] font-semibold text-forest">{t("best", { months: best })}</p> : null}
      </div>
        <div className="mx-3.5 mt-auto border-t border-line pb-3 pt-4">
          <p className="tabular-nums"><span className="text-small text-mute">{t("from")}</span><b className="text-[22px] font-medium"><Money usd={trip.from[level]} /></b><span className="text-small text-mute">{t("perPerson")}</span></p>
          <p className="text-small text-mute tabular-nums">{t.rich("for2", { money: () => <Money usd={trip.totalFor2[level]} />, level: tl(level) })}</p>
        </div>
    </article>
  );
}
