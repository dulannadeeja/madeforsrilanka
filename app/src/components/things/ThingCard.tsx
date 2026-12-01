"use client";
import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/pricing";
import { useSavedList } from "@/lib/useSavedList";
import type { Thing } from "@/lib/data/things";

export const SAVED_KEY = "mfsl-saved-things";
export const badgeOf = (x: Thing, pick?: boolean) => (pick ? "Kotiya's pick" : x.effort === "Easy" && x.older ? "Easy" : x.kids ? "Kids OK" : "");
export const priceText = (x: Thing) => `${x.options.length > 1 ? "From " : ""}${formatMoney(x.fromPriceUsd)} for 1–2`;

/** A thing-to-do card: photo, badge, name, place and time, price for 1–2, and a heart to save it. */
export function ThingCard({ x, pick, className = "" }: { x: Thing; pick?: boolean; className?: string }) {
  const { has, toggle } = useSavedList(SAVED_KEY), on = has(x.id), b = badgeOf(x, pick);
  return (
    <article className={`relative ${className}`}>
      <Link href={`/things-to-do/${x.id}`} className="grid gap-1">
        <span className="relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-tint">
          {x.image && <Image src={`/img/${x.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 40vw, 80vw" className="object-cover" />}
          {b && <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-small font-semibold ${pick ? "bg-lime" : "bg-card"}`}>{b}</span>}
        </span>
        <b className="mt-1 text-[17px] font-semibold leading-snug">{x.name}</b>
        <span className="text-small text-mute">{x.placeLabel}{x.timeText ? ` · ${x.timeText}` : ""}</span>
        <span className="tabular-nums">{priceText(x)}</span>
      </Link>
      <button type="button" aria-pressed={on} aria-label={`${on ? "Remove from saved" : "Save"}: ${x.name}`} onClick={() => toggle(x.id)}
        className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-card/90 text-xl">{on ? "♥" : "♡"}</button>
    </article>
  );
}

/** A row of cards that scrolls sideways, with an optional "See all". */
export function ThingRow({ title, list, onAll, pick }: { title: React.ReactNode; list: Thing[]; onAll?: () => void; pick?: boolean }) {
  if (!list.length) return null;
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between gap-3"><h2 className="flex items-center gap-2 text-[26px] font-medium tracking-tight">{title}</h2>
        {onAll && <button type="button" onClick={onAll} className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">See all</button>}</div>
      <div className="mt-3 flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
        {list.map((x) => <ThingCard key={x.id} x={x} pick={pick} className="w-[260px] shrink-0 snap-start" />)}
      </div>
    </section>
  );
}
