"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";


type Who = { key: string; title: string; sub: string; say: string; cta: string; trip: string; moments: { title: string; place: string }[] };
/** "Who's coming?" (mockup whoUI): five picture tiles; the panel shows Kotiya's words, three moments and Kotiya's pick. */
export function WhoComing({ who, picks }: { who: Who[]; picks: Record<string, { name: string; nights: number; totalFor2: number }> }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const t = useTranslations("WhoComing"), [k, setK] = useState(who[0].key);
  const w = who.find((x) => x.key === k)!, p = picks[w.trip];
  // Group pictures of Kotiya, drawn by the mockup (public/img/kotiya-<key>.svg). Decorative.
  // eslint-disable-next-line @next/next/no-img-element
  const pic = (key: string, cls: string) => <img src={`/img/kotiya-${key}.svg`} alt="" className={cls} />;
  return (
    <div className="text-left">
      <div role="tablist" aria-label={t("tabs")} className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {who.map((x) => (
          <button key={x.key} role="tab" aria-selected={x.key === k} aria-controls="wpanel" onClick={() => setK(x.key)}
            className={`grid min-w-0 content-start justify-items-center gap-1 rounded-[14px] p-1 pb-2 text-center sm:rounded-[22px] sm:p-3.5 ${x.key === k ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-ink)]" : "bg-card shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
            <span className="block w-full max-w-[120px] rounded-[10px] bg-lime sm:rounded-[14px]">{pic(x.key, "block h-auto w-full")}</span>
            <b className="text-[14px] font-normal leading-tight sm:text-[18px]">{x.title}</b>
            <small className="hidden text-[14px] text-mute sm:block">{x.sub}</small>
          </button>
        ))}
      </div>
      <div id="wpanel" role="tabpanel" className="mt-2.5 grid gap-3.5 rounded-[22px] bg-card p-3.5 sm:mt-3.5 sm:gap-4 sm:rounded-[28px] sm:p-6">
        <div className="flex items-end gap-2.5 sm:gap-3.5">
          <span className="w-[100px] shrink-0 rounded-[16px] bg-lime p-[3px] sm:w-[150px] sm:rounded-[22px] sm:p-[5px]">{pic(w.key, "block h-auto w-full")}</span>
          <p key={w.key} className="flex-1 rounded-[22px_22px_22px_6px] bg-page px-3.5 py-3 text-[15px] leading-normal sm:px-[18px] sm:py-3.5 sm:text-[17px]">{w.say}</p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3.5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-[22px]">
          <ul className="grid">{w.moments.map((m, i) => (
            <li key={m.title} className={`grid gap-0.5 py-2.5 ${i ? "border-t border-line" : "pt-0"}`}>
              <b className="text-[16px] font-medium tracking-[-0.01em] sm:text-[18px]">{m.title}</b>
              <small className="flex items-center gap-1 text-[14px] text-mute"><Icon name="pin" size={14} />{m.place}</small>
            </li>))}</ul>
          {p && <div className="grid gap-1 rounded-[22px] bg-page p-3.5 sm:px-[18px] sm:py-4">
            <span className="text-[14px] font-medium text-mute">{t("pick")}</span>
            <b className="text-[18px] font-medium leading-tight tracking-[-0.015em] sm:text-[20px]">{t("trip", { name: p.name, nights: p.nights })}</b>
            <span className="text-[14.5px] text-mute tabular-nums">{t("from", { price: formatMoney(p.totalFor2) })}</span>
            <div className="mt-2.5 grid gap-2">
              <ButtonLink href={`/plan?who=${w.key}`} full chevron>{t("withKotiya", { cta: w.cta })}</ButtonLink>
              <ButtonLink href={`/trips/${w.trip}`} variant="outline" full>{t("see", { name: p.name })}</ButtonLink>
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
}
