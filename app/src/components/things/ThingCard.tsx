"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { useSavedList } from "@/lib/useSavedList";
import type { Thing } from "@/lib/data/things";

export const SAVED_KEY = "mfsl-saved-things";
/** The badge on a card: Kotiya's pick, Easy, Kids OK or none. */
export const badgeOf = (x: Thing, pick?: boolean) => (pick ? "pick" : x.effort === "Easy" && x.older ? "easy" : x.kids ? "kids" : null);

/** A thing-to-do card: photo, badge, name, place and time, price for 1–2, and a heart to save it. */
/** `eager`: the first cards on a page load their photos first (step 8.2). */
export function ThingCard({ x, pick, className = "", eager }: { x: Thing; pick?: boolean; className?: string; eager?: boolean }) {
  const t = useTranslations("Things.card");
  const formatMoney = useMoney(); // prices in the visitor's currency
  const { has, toggle } = useSavedList(SAVED_KEY), on = has(x.id), b = badgeOf(x, pick);
  const from = x.options.length > 1;
  return (
    <article className={`relative ${className}`}>
      {/* mockup .yc: tall photo (4:5), badge, heart, name, place · time, price */}
      <Link href={`/things-to-do/${x.id}`} className="grid gap-[3px]">
        <span className="relative mb-1.5 block aspect-[4/5] overflow-hidden rounded-[16px] bg-[#26261F] sm:rounded-[20px]">
          {x.image && <Image src={`/img/${x.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition-transform duration-500 hover:scale-[1.04]" {...(eager ? { loading: "eager", fetchPriority: "high" } as const : {})} />}
          {b && <span className={`absolute left-2 top-2 rounded-full px-2 py-[3px] text-[14px] font-semibold text-ink sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 ${pick ? "bg-lime" : "bg-white"}`}>{t(b)}</span>}
        </span>
        <b className="text-[14.5px] font-medium leading-[1.3] sm:text-[16px]">{x.name}</b>
        <span className="text-[14px] text-mute">{x.placeLabel}{x.timeText ? ` · ${x.timeText}` : ""}</span>
        <span className="text-[14px] text-mute tabular-nums">{from ? t("from") : ""}{t.rich("for12", { price: formatMoney(x.fromPriceUsd), b: (c) => <b className="font-semibold text-ink">{c}</b> })}</span>
      </Link>
      <button type="button" aria-pressed={on} aria-label={t(on ? "unsave" : "save", { name: x.name })} onClick={() => toggle(x.id)}
        className={`absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-full text-[17px] leading-none backdrop-blur-md sm:right-2 sm:top-2 sm:text-[19px] ${on ? "bg-white text-[#E0463B]" : "bg-[rgba(20,20,15,.45)] text-white"}`}>{on ? "♥" : "♡"}</button>
    </article>
  );
}

/** A row of cards that scrolls sideways, with an optional "See all". */
export function ThingRow({ title, list, onAll, pick, eager = 0, bar }: { title: React.ReactNode; list: Thing[]; onAll?: () => void; pick?: boolean; eager?: number; /** a line between the title and the cards (Kotiya's picks: what they are based on) */ bar?: React.ReactNode }) {
  const t = useTranslations("Things.card");
  if (!list.length) return null;
  return (
    <section className="mt-6 sm:mt-[30px]">
      <div className="flex items-baseline justify-between gap-3"><h2 className="flex items-center gap-2.5 text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{title}</h2>
        {onAll && <button type="button" onClick={onAll} className="inline-flex min-h-[44px] items-center text-[15px] font-medium underline underline-offset-4">{t("seeAll")}</button>}</div>
      {bar}
      <div className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1.5 pt-0.5 [scrollbar-width:none] sm:gap-3.5">
        {list.map((x, i) => <ThingCard key={x.id} x={x} pick={pick} eager={i < eager} className="shrink-0 basis-[46%] snap-start sm:basis-[min(260px,62%)]" />)}
      </div>
    </section>
  );
}
