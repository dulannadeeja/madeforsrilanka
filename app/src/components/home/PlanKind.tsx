"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMoney } from "@/lib/pricing/useMoney";
import { ButtonLink } from "@/components/ui/Button";
import { FEELS, type Feel } from "@/lib/planner";

type Who = { key: string; title: string; sub: string; say: string; trip: string; byFeel: Partial<Record<string, string>> };
type Pick = { name: string; nights: number; totalFor2: number };

/**
 * "Plan your kind of trip" (Dulan, 2026-12-04; mockup kindUI): replaces "Who's coming?" and "How do you want to feel?".
 * Step 1: tap your group. Step 2: tap 1 or 2 of the planner's "what calls you" tiles (optional). Then Kotiya's line and Kotiya's pick: the group's trip, or the trip for the first tile tapped
 * (home-data who[].byFeel; Dulan, 2026-12-04; families always keep a family trip)
 * and one button that opens /plan with both answers filled in.
 */
export function PlanKind({ who, picks }: { who: Who[]; picks: Record<string, Pick> }) {
  const t = useTranslations("PlanKind"), tp = useTranslations("Plan"), formatMoney = useMoney(); // prices in the visitor's currency
  const [k, setK] = useState<string | null>(null), [fs, setFs] = useState<string[]>([]);
  const w = who.find((x) => x.key === k);
  // The first tile tapped decides, when it has a trip for this group; otherwise the group's own trip.
  const byTile = w && fs[0] ? w.byFeel[fs[0]] : undefined, slug = byTile && picks[byTile] ? byTile : w?.trip, p = slug ? picks[slug] : undefined;
  const say = w && (slug !== w.trip ? t("sayTile", { tile: tp(`feel.${fs[0] as Feel}.name`) }) : w.say);
  // 1 or 2 feelings: a third tap drops the oldest.
  const toggle = (f: string) => setFs((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f].slice(-2)));
  const q = [k && `who=${k}`, fs.length && `feel=${fs.join(",")}`].filter(Boolean).join("&");
  const step = (n: number, label: string, hint?: string) => (
    <h3 className="flex flex-wrap items-baseline gap-x-2 text-[18px] font-medium tracking-[-0.015em] sm:text-[20px]">
      <span className="grid size-7 shrink-0 place-items-center self-center rounded-full bg-ink text-[14px] text-white">{n}</span>{label}
      {hint && <small className="text-[14px] font-normal text-mute">{hint}</small>}
    </h3>
  );
  // Group pictures of Kotiya, drawn by the mockup (public/img/kotiya-<key>.svg). Decorative.
  // eslint-disable-next-line @next/next/no-img-element
  const pic = (key: string, cls: string) => <img src={`/img/kotiya-${key}.svg`} alt="" className={cls} />;
  return (
    <div className="mt-5 grid gap-5 text-left sm:mt-7 sm:gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
      <div className="grid gap-5 sm:gap-6">
        <div className="grid gap-2.5">
          {step(1, t("step1"))}
          <div role="group" aria-label={t("step1")} className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {who.map((x) => (
              <button key={x.key} type="button" aria-pressed={x.key === k} onClick={() => setK(x.key)}
                className={`grid min-w-0 content-start justify-items-center gap-1 rounded-[14px] p-1 pb-2 text-center sm:rounded-[22px] sm:p-3 ${x.key === k ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-ink)]" : "bg-card shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
                <span className="block w-full max-w-[110px] rounded-[10px] bg-lime sm:rounded-[14px]">{pic(x.key, "block h-auto w-full")}</span>
                <b className="text-[14px] font-normal leading-tight sm:text-[17px]">{x.title}</b>
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2.5">
          {step(2, t("step2"), t("step2Hint"))}
          <div role="group" aria-label={t("step2")} className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-1.5 sm:gap-2.5">
            {FEELS.map(([key, image]) => { const on = fs.includes(key); return (
              <button key={key} type="button" aria-pressed={on} onClick={() => toggle(key)}
                className={`relative aspect-[4/3] overflow-hidden rounded-[14px] bg-[#26261F] text-left text-white sm:rounded-[18px] ${on ? "shadow-[0_0_0_3px_var(--color-lime)]" : ""}`}>
                <Image src={`/img/${image}.jpg`} alt="" fill sizes="(min-width: 1024px) 18vw, 33vw" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 top-[35%] bg-gradient-to-b from-transparent to-[rgba(20,20,15,.85)]" />
                {on && <span aria-hidden className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-lime text-[14px] font-semibold text-ink sm:size-7">✓</span>}
                <span className="absolute bottom-1.5 left-2 right-1.5 z-[1] grid sm:bottom-2.5 sm:left-3">
                  <b className="text-[15px] font-medium leading-[1.1] tracking-[-0.01em] sm:text-[19px]">{tp(`feel.${key}.name`)}</b>
                  <small className="hidden text-[14px] leading-tight text-[#E8E8DE] sm:block">{tp(`feel.${key}.sub`)}</small>
                </span>
              </button>); })}
          </div>
        </div>
      </div>
      <div aria-live="polite" className="grid gap-3 rounded-[22px] bg-card p-3.5 sm:gap-4 sm:rounded-[28px] sm:p-5 lg:sticky lg:top-24">
        <div className="flex items-end gap-2.5 sm:gap-3">
          <span className="w-[72px] shrink-0 rounded-[14px] bg-lime p-[3px] sm:w-[96px] sm:rounded-[18px] sm:p-1">{pic(w?.key ?? "solo", "block h-auto w-full")}</span>
          <p key={`${w?.key ?? "none"}-${slug}`} className="flex-1 rounded-[20px_20px_20px_6px] bg-page px-3.5 py-3 text-[15px] leading-normal sm:text-[16px]">{say || t("empty")}</p>
        </div>
        {w && p && <div className="grid gap-0.5 rounded-[18px] bg-page px-3.5 py-3">
          <span className="text-[14px] font-medium text-forest">{t("pick")}</span>
          <b className="text-[18px] font-medium leading-tight tracking-[-0.015em]">{t("trip", { name: p.name, nights: p.nights })}</b>
          <span className="text-[14.5px] text-mute tabular-nums">{t("from", { price: formatMoney(p.totalFor2) })}</span>
        </div>}
        <ButtonLink href={`/plan${q ? `?${q}` : ""}`} full chevron>{t("plan")}</ButtonLink>
        {w && p && <Link href={`/trips/${slug}`} className="-my-1.5 inline-flex min-h-[44px] items-center justify-center text-[15px] font-medium underline underline-offset-[3px]">{t("see", { name: p.name })}</Link>}
      </div>
    </div>
  );
}
