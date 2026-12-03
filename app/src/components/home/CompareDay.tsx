"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";

const TYPICAL = [["gems", "x"], ["temple", "d"], ["spice", "x"], ["buffet", "d"], ["hotel", "d"]] as const;
const OURS = ["falls", "temple", "tea", "lunch", "sunset"] as const;
const ROWS = ["route", "road", "shopping", "guide", "changes", "price", "group"] as const;
const usbg = "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)]";
const Dot = ({ k }: { k: "ok" | "x" | "d" }) => k === "ok"
  ? <span className="grid size-[19px] shrink-0 place-items-center rounded-full bg-lime"><Icon name="tick" size={12} /></span>
  : k === "x" ? <span className="grid size-[19px] shrink-0 place-items-center rounded-full text-clay shadow-[inset_0_0_0_1.5px_var(--color-clay)]"><Icon name="close" size={11} /></span>
  : <span className="size-[19px] shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--color-sand)]" />;

/** "One day, two ways" (mockup .cmp): a typical tour next to ours; on phones a switch shows one at a time. Then "see all 7 differences". */
export function CompareDay() {
  const t = useTranslations("CompareDay"), [ours, setOurs] = useState(true);
  const card = (us: boolean) => (
    <section aria-label={us ? t("withUsDay") : t("typicalDay")} className={`rounded-[24px] px-[18px] pb-2.5 pt-4 ${us ? usbg : "bg-tint"} ${us === ours ? "" : "max-md:hidden"}`}>
      <div className="flex items-baseline justify-between gap-2.5 border-b border-line pb-2"><b className="text-[16px] font-semibold">{us ? t("withUs") : t("typicalTour")}</b><span className={`text-[14px] ${us ? "text-mute" : "text-[#5A5A51]"}`}>{t("daySample")}</span></div>
      <ul>{(us ? OURS.map((x) => [x, "ok"] as const) : TYPICAL).map(([x, k]) => (
        <li key={x} className={`flex items-center gap-2.5 border-b border-line py-[9px] text-[14.5px] last:border-b-0 md:text-[15px] ${k === "x" ? "text-clay line-through decoration-[1.5px]" : k === "d" ? "text-[#5A5A51]" : ""}`}>
          <Dot k={k} />{k === "x" && <span className="sr-only">{t("commission")}</span>}{k === "ok" ? t(`ours.${x as (typeof OURS)[number]}`) : t(`typical.${x as (typeof TYPICAL)[number][0]}`)}</li>))}</ul>
    </section>);
  return (
    <div className="mx-auto max-w-[980px] text-left">
      <h3 className="mb-[18px] mt-11 text-center text-[clamp(22px,2.4vw,28px)] font-medium leading-[1.15] tracking-[-0.025em]">{t("title")}</h3>
      <div role="group" aria-label={t("choose")} className="mx-auto mb-3 grid max-w-[360px] grid-cols-2 rounded-full bg-tint p-1 md:hidden">
        {([[t("typicalShort"), false], [t("withUs"), true]] as const).map(([l, v]) => <button key={l} type="button" aria-pressed={ours === v} onClick={() => setOurs(v)} className={`min-h-[44px] rounded-full text-[15px] font-medium ${ours === v ? "bg-ink text-white" : ""}`}>{l}</button>)}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 md:grid-cols-2">{card(false)}{card(true)}</div>
      <p className="mt-3 text-center text-[14px] text-mute">{t("note")}</p>
      <details className="group mt-11">
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-center gap-3 rounded-full bg-page px-5 py-2.5 text-center text-[16.5px] font-medium group-open:mb-3 [&::-webkit-details-marker]:hidden">
          {t("all")}<span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-card"><Icon name="plus" size={14} className="group-open:hidden" /><Icon name="minus" size={14} className="hidden group-open:block" /></span>
        </summary>
        <div role="table" aria-label={t("table")} className="rounded-[28px] bg-page px-[18px] pb-3.5 pt-2">
          <div role="row" className="grid grid-cols-2 gap-x-2.5 md:grid-cols-[150px_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-4">
            <span role="columnheader" className="hidden md:block"><span className="sr-only">{t("topic")}</span></span>
            <span role="columnheader" className="border-b border-line py-3 text-[15px] font-medium text-mute">{t("typicalTour")}</span>
            <span role="columnheader" className={`rounded-t-[18px] border-b border-line px-3.5 py-3 text-[15px] font-semibold ${usbg}`}>{t("withUs")}</span>
          </div>
          {ROWS.map((k, i) => (
            <div role="row" key={k} className="grid grid-cols-2 gap-x-2.5 md:grid-cols-[150px_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-4">
              <span role="rowheader" className="col-span-2 pb-1 pt-3.5 text-[15px] font-medium [background:linear-gradient(90deg,transparent_calc(50%+5px),color-mix(in_srgb,var(--color-lime)_22%,#fff)_0)] md:col-span-1 md:border-b md:border-line md:py-[13px] md:[background:none]">{t(`rows.${k}.topic`)}</span>
              <span role="cell" className={`grid grid-cols-[18px_minmax(0,1fr)] gap-2 py-[13px] text-[15px] text-mute ${i < ROWS.length - 1 ? "border-b border-line" : ""}`}><i className="pt-1 text-clay"><Icon name="close" size={13} /></i><span>{t(`rows.${k}.them`)}</span></span>
              <span role="cell" className={`grid grid-cols-[20px_minmax(0,1fr)] gap-[9px] px-3.5 py-[13px] text-[15px] ${usbg} ${i < ROWS.length - 1 ? "border-b border-line" : "rounded-b-[18px]"}`}><i className="mt-px grid size-5 place-items-center rounded-full bg-lime"><Icon name="tick" size={12} /></i><span><b className="block font-medium">{t(`rows.${k}.us`)}</b><small className="mt-0.5 block text-[14px] leading-[1.35] text-mute">{t(`rows.${k}.note`)}</small></span></span>
            </div>))}
        </div>
      </details>
    </div>
  );
}
