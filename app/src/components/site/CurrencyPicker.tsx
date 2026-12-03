"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { CURRENCIES, type Currency } from "@/lib/pricing/currency";
import { setCurrency, useCurrency } from "@/lib/pricing/useMoney";
import { Sheet } from "@/components/ui/Sheet";

/** Header currency button and the "Show prices in" sheet (mockup curpick). */
export function CurrencyPicker({ className = "" }: { className?: string }) {
  const t = useTranslations("Currency"), cur = useCurrency(), [open, setOpen] = useState(false);
  return <>
    <button type="button" onClick={() => setOpen(true)} aria-label={t("button", { name: t(`names.${cur}`) })} className={`inline-flex min-h-[44px] items-center rounded-full px-3 font-medium hover:bg-tint ${className}`}>{cur}</button>
    <Sheet open={open} onClose={() => setOpen(false)} title={t("title")}>
      <div className="grid grid-cols-2 gap-2">{(Object.keys(CURRENCIES) as Currency[]).map((k) => (
        <button key={k} type="button" aria-pressed={k === cur} onClick={() => { setCurrency(k); setOpen(false); }}
          className={`grid min-h-[64px] content-center rounded-[16px] px-4 text-left ${k === cur ? "bg-ink text-white" : "bg-tint"}`}>
          <b className="text-[18px] font-semibold">{k}</b><small className="text-small opacity-80">{t(`names.${k}`)}</small></button>))}</div>
      <p className="mt-3 text-small text-mute">{t("note")}</p>
    </Sheet>
  </>;
}
