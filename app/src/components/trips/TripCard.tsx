import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { TripSummary } from "@/lib/data/catalog";
import type { HotelLevel } from "@/lib/pricing";
import type { Fit } from "@/lib/seasons";
import { useMonths } from "@/i18n/months";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import { CompareButton } from "./Compare";
import { Money } from "@/components/ui/Money";

/**
 * Trip card (easy-plan, Dulan 2026-12-01): photo with nights, feeling name, "N nights · N+1 days · plain line",
 * "Pick this if", month fit (or best months), price per person, one button "See this trip". Options live on the trip page.
 */
export function TripCard({ trip, level = "Simple", month, monthFit, monthNote }: { trip: TripSummary; level?: HotelLevel; month?: number | null; monthFit?: { fit: Fit; note: string | null }; monthNote?: string }) {
  const t = useTranslations("TripCard"), tl = useTranslations("Levels"), tf = useTranslations("Fit"), months = useMonths();
  const fitNote = monthFit ? monthFit.note ?? tf(monthFit.fit === "bad" ? "badNote" : "okNote") : "";
  const fitColor: Record<Fit, string> = { great: "bg-lime/60", ok: "bg-[#F6E7C1]", bad: "bg-[#F3D9CF]" };
  return (
    <article className={`flex min-w-0 flex-col rounded-[26px] p-2 ${trip.isPick ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-lime)]" : "bg-page"}`}>
      <div className="relative h-[170px] overflow-hidden rounded-[20px] sm:h-auto sm:aspect-[4/3]">
        {trip.image && <Image src={`/img/${trip.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-card px-3 py-1 text-[14px] font-semibold tabular-nums">{t("nights", { n: trip.nights })}</span>
        {trip.isPick && <span className="absolute right-2.5 top-2.5 rounded-full bg-lime px-[11px] py-[5px] text-[14px] font-semibold">{t("pick")}</span>}
        <span className="absolute bottom-2.5 right-3"><CompareButton trip={trip} /></span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-2.5 pt-4">
        {/* Plain, search-friendly name first; the feeling name on the line under it (Dulan, 2026-12-03) */}
        <h3 className="text-[21px] font-medium leading-tight tracking-[-0.02em] sm:text-[24px]">{trip.plainName ?? trip.name}</h3>
        <p className="text-[14px] font-medium text-mute">{trip.plainName ? <b className="font-semibold text-ink">{trip.name} · </b> : null}{t("length", { nights: trip.nights, days: trip.nights + 1 })}{trip.plainLine ? ` · ${trip.plainLine}` : ""}</p>
        {trip.pickThisIf && <p className="text-[14.5px] leading-[1.4]"><b className="font-semibold">{t("pickIf")}</b> {trip.pickThisIf}</p>}
        {trip.startStops.length > 0 && <p className="text-[14px] leading-[1.4] text-mute"><span className="mr-1 text-[14px] font-semibold text-forest">{t("startsWith")}</span>{trip.startStops.join(" · ")}</p>}
        {month != null && monthFit ? (
          <p className={cx("rounded-2xl px-3 py-2 text-small", fitColor[monthFit.fit])}>
            <b className="font-semibold">{tf(monthFit.fit, { month: months.long(month) })}</b>
            {fitNote && <span className="block">{fitNote}</span>}
            {monthNote && <span className="block">{monthNote}</span>}
          </p>
        ) : trip.bestMonthsText ? <p className="mt-1.5 text-[14px] font-semibold text-forest">{t("best", { months: trip.bestMonthsText })}</p> : null}
      </div>
        <div className="mx-3 mt-auto border-t border-line pb-2 pt-3.5">
          <p className="tabular-nums"><span className="text-small text-mute">{t("from")}</span><b className="text-[22px] font-medium"><Money usd={trip.from[level]} /></b><span className="text-small text-mute">{t("perPerson")}</span></p>
          <p className="text-small text-mute tabular-nums">{t.rich("for2", { money: () => <Money usd={trip.totalFor2[level]} />, level: tl(level) })}</p>
          <p className="text-small text-mute tabular-nums">{t.rich("noHotels", { money: () => <Money usd={trip.from.own} /> })}</p>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 px-1 pb-1 min-[900px]:grid-cols-1">
          <Link href={`/trips/${trip.slug}`} className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-lime px-2.5 text-center text-[14.5px] font-medium sm:min-h-[46px] sm:text-[17px]">{t("see")} <Icon name="chev" size={16} /></Link>
        </div>
    </article>
  );
}
