"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRender } from "@/i18n/useRender";
import { driverStayRate, priceTrip, type HotelLevel, type PriceSettings, type TicketPrice, type TripCost } from "@/lib/pricing";

import { lineText } from "@/lib/trips/lines";
import { ButtonLink } from "@/components/ui/Button";

const C = ["bg-ink", "bg-forest", "bg-ochre", "bg-clay"];
const Chips = <T extends string>({ label, value, set, opts }: { label: string; value: T; set: (v: T) => void; opts: [T, string][] }) => (
  <div className="flex items-center gap-3">
    <span className="w-[70px] shrink-0 text-[14px] leading-tight text-mute">{label}</span>
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {opts.map(([v, l]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => set(v)} className={`min-h-[44px] rounded-full px-3.5 text-[15px] ${value === v ? "bg-ink text-white" : "bg-card"}`}>{l}</button>)}
    </div>
  </div>);

/** "Where every dollar goes" (mockup #dollar): the lead trip, live from the price engine. Controls left, the ruled price panel right. */
export function DollarCalc({ settings, trip, tripHref, nights = 7, cost, tickets }: { settings: PriceSettings; trip: string; tripHref: string; nights?: number; cost?: TripCost; tickets?: TicketPrice[] }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const t = useTranslations("DollarCalc"), tl = useTranslations("Levels"), r = useRender(formatMoney);
  const [people, setPeople] = useState("2");
  const [level, setLevel] = useState<HotelLevel>("Simple");
  const p = priceTrip({ adults: Number(people), level, cost, tickets }, nights, settings); // cost: the lead trip's km and tickets when the cost model is on
  const sum = p.lines.reduce((a, l) => a + l.amount, 0);
  const o = { heads: p.heads, up: false, level, changed: 0, kids: 0, stayRate: driverStayRate(settings) };
  return (
    <div className="grid items-center gap-[30px] md:grid-cols-2">
      <div>
        <h2 className="text-[clamp(30px,4.2vw,48px)] font-medium leading-[1.05] tracking-[-0.03em]">{t("title")}</h2>
        <p className="mt-2 text-[15px] leading-normal text-mute sm:text-lead">{t("lead", { trip })}</p>
        <div className="mt-4 grid gap-2.5">
          <Chips label={t("people")} value={people} set={setPeople} opts={[["1", t("justMe")], ["2", "2"], ["3", "3"], ["4", "4"]]} />
          <Chips label={t("hotels")} value={level} set={setLevel} opts={(["Simple", "Boutique", "Luxury"] as const).map((v): [HotelLevel, string] => [v, tl(v)])} />
        </div>
        <div className="mt-5 hidden md:block"><ButtonLink href={tripHref} large chevron>{t("try")}</ButtonLink></div>
      </div>
      <div aria-live="polite" className="rounded-[22px] bg-card p-4 sm:rounded-[28px] sm:p-7">
        <div className="mb-2 flex h-3.5 gap-[3px] overflow-hidden rounded-full" role="img" aria-label={p.lines.map((l) => `${r(lineText(l, o)[0])} ${Math.round((l.amount / sum) * 100)}%`).join(", ")}>
          {p.lines.map((l, i) => <span key={l.key} style={{ flex: l.amount }} className={`min-w-1.5 transition-[flex] ${C[i]}`} />)}
        </div>
        <table className="w-full border-collapse text-[15px] tabular-nums sm:text-base">
          <tbody>
            {p.lines.map((l, i) => { const [name, sub] = lineText(l, o).map(r); return (
              <tr key={l.key}><td className="relative border-b border-line py-3.5 pl-[19px] align-baseline"><i className={`absolute left-0 top-[21px] size-2.5 rounded-full ${C[i]}`} />{name}<small className="mt-0.5 block text-[14px] text-mute">{sub} · {Math.round((l.amount / sum) * 100)}%</small></td><td className="whitespace-nowrap border-b border-line py-3.5 text-right align-baseline">{formatMoney(l.amount)}</td></tr>); })}
            <tr className="font-medium text-forest"><td className="relative border-b border-line py-3.5 pl-[19px] align-baseline"><i className="absolute left-0 top-[21px] size-2.5 rounded-full shadow-[inset_0_0_0_2px_var(--color-lime)]" />{t("commissions")}<small className="mt-0.5 block text-[14px] font-normal text-mute">{t("never")}</small></td><td className="border-b border-line py-3.5 text-right align-baseline">{formatMoney(0)}</td></tr>
            <tr className="text-[22px] font-medium leading-none tracking-[-0.02em] sm:text-[24px]"><td className="rounded-l-2xl bg-lime px-4 py-[18px]">{t("total")}</td><td className="whitespace-nowrap rounded-r-2xl bg-lime px-4 py-[18px] text-right">{formatMoney(p.total)}</td></tr>
          </tbody>
        </table>
        <p className="mt-2.5 text-[14px] text-mute">{t("perPerson", { price: formatMoney(p.perPerson) })}</p>
      </div>
      <div className="md:hidden"><ButtonLink href={tripHref} large chevron>{t("try")}</ButtonLink></div>
    </div>
  );
}
