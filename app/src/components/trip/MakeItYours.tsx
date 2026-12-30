"use client";
import { NEEDS } from "@/lib/planner";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRender } from "@/i18n/useRender";
import { depositUsd, driverStayRate, get, PEAK_NOTE_MONTHS } from "@/lib/pricing";
import { Stepper } from "@/components/ui/Stepper";
import { ChipGroup } from "@/components/ui/Chip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "@/components/site/TalkToUs";
import { SendPlan } from "@/components/booking/SendPlan";
import { useTrip } from "./context";
import { LEVELS, planToQuery, type Style } from "./usePlan";
import { AddTripButton } from "@/components/basket/BasketButtons";
import { lineText, vehicleText } from "@/lib/trips/lines";
import { treatmentOptional } from "@/lib/trips/treatment";
import { extOffers } from "@/lib/trips/plan";
import { useMonths } from "@/i18n/months";
import { extKinds } from "@/lib/trips/extensions";

export function PriceLines() {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const { price, heads, plan, t, split } = useTrip(), tk = useTranslations("Trip.Make"), r = useRender(formatMoney);
  const o = { heads, up: plan.up, level: plan.level, changed: Object.keys(plan.hs).length, kids: plan.kids.length, stayRate: driverStayRate(t.settings) };
  return (
    <div>
      <dl className="grid">
        {price.lines.map((l) => { const [a, b] = lineText(l, o).map(r); return (
          <div key={l.key} className="flex items-start justify-between gap-3 border-b border-line py-3"><dt><span className="block">{a}</span><small className="text-small text-mute">{b}</small></dt><dd className="shrink-0 tabular-nums">{formatMoney(l.amount)}</dd></div>
        ); })}
      </dl>
      {/* "Trip" + "Extensions" = total (E3) */}
      {split && <dl className="mt-3 grid gap-1 tabular-nums">
        <div className="flex justify-between"><dt>{tk("splitTrip")}</dt><dd>{formatMoney(split.trip)}</dd></div>
        <div className="flex justify-between"><dt>{tk("splitExt")}</dt><dd>+ {formatMoney(split.ext)}</dd></div>
      </dl>}
      <div className="mt-3 flex items-center justify-between rounded-[16px] bg-lime px-4 py-3 text-[22px] font-medium"><span>{tk("total")}</span><span className="tabular-nums" data-total>{formatMoney(price.total)}</span></div>
      <p className="mt-2 text-small text-mute">{tk("aboutPP", { price: formatMoney(price.perPerson) })}</p>
      {/* Christmas–New Year hotel nights are priced at Book, from the arrival date (decisions.md 2026-12-11) */}
      {!plan.own && (!t.months || PEAK_NOTE_MONTHS.some((m) => t.months!.includes(m))) && <p className="mt-1 text-small text-mute">{tk("xmasNote")}</p>}
    </div>
  );
}

const Fld = ({ children }: { children: React.ReactNode }) => <div className="grid gap-2 border-b border-line py-4 last:border-0">{children}</div>;
const Lb = ({ children }: { children: React.ReactNode }) => <span className="text-small font-semibold text-mute">{children}</span>;
const Note = ({ children }: { children: React.ReactNode }) => <p className="text-small text-mute">{children}</p>;
function Check({ checked, onChange, disabled, children }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; children: React.ReactNode }) {
  return <label className="flex min-h-[44px] cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 shrink-0 accent-ink" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>;
}

/** "Make it yours": who's coming, hotels, nights, extras, the price and the buttons. */
export function MakeItYours({ inSheet }: { inSheet?: boolean }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const T = useTrip(), { plan: P, set, t, price, heads, rooms, nights, seaMax, beachExtra, east } = T; // T.beach: the beach nights that fit (P.nd can be more after a route change)
  const [talk, setTalk] = useState(false), r = useRender(formatMoney);
  const tr = useTranslations("Trip"), tk = useTranslations("Trip.Make"), tl = useTranslations("Levels");
  const setStyle = (s: Style) => set(s === "Solo" ? { style: s, adults: 1, kids: [], rooms: null } : s === "Couple" || s === "Honeymoon" ? { style: s, adults: Math.max(2, P.adults) } : { style: s });
  const setNd = (nd: number) => set({ nd: Math.max(0, Math.min(seaMax, nd)) }); // never fewer than the trip's own nights (S7b)
  const ayu = get(t.settings, "extra.ayurveda_per_person_day") * 3 * P.adults;
  return (
    <div>
      {!inSheet && <h2 className="text-[26px] font-medium tracking-tight">{tr("makeItYours")}</h2>}
      <Fld>
        <Lb>{tk("who")}</Lb>
        <Stepper label={tk("adults")} unit={tk("adultUnit")} value={P.adults} min={1} max={12} onChange={(v) => set({ adults: v, style: v === 1 ? "Solo" : P.style === "Solo" ? "Couple" : v > 2 && P.style === "Couple" ? "Family" : P.style })} />
        <Stepper label={tk("children")} hint="0–17" unit={tk("childUnit")} value={P.kids.length} min={0} max={8} onChange={(v) => set({ kids: v > P.kids.length ? [...P.kids, ...Array(v - P.kids.length).fill(8)] : P.kids.slice(0, v) })} />
        {P.kids.map((a, i) => (
          <label key={i} className="flex min-h-[44px] items-center justify-between gap-3">{tk("childAge", { n: i + 1 })}
            <select value={a} onChange={(e) => set({ kids: P.kids.map((x, j) => (j === i ? +e.target.value : x)) })} className="min-h-[44px] rounded-full bg-tint px-4" aria-label={tk("ageOf", { n: i + 1 })}>
              {Array.from({ length: 18 }, (_, y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        ))}
        <Stepper label={tk("rooms")} unit={tk("roomUnit")} value={rooms} min={Math.ceil(P.adults / 2)} max={heads} onChange={(v) => set({ rooms: v })} />
        <Note><Icon name="car" size={16} className="inline align-[-3px]" /> {r(vehicleText(heads))}. <Link href="/crew" className="tap underline">{tk("seeCars")}</Link>{P.kids.length ? <>{" "}{tk("kidsNote")}</> : ""}</Note>
      </Fld>
      <Fld>
        <ChipGroup<Style> label={tk("whoFor")} value={P.style} onChange={setStyle} options={(["Couple", "Family", "Honeymoon", "Friends", "Solo"] as const).map((v) => ({ value: v, label: tk(`styles.${v}`) }))} />
        <Note>{P.style === "Honeymoon" ? tk("honeymoon", { price: formatMoney(get(t.settings, "extra.honeymoon_surprise")) }) : P.style === "Solo" ? tk("solo") : tk("others")}</Note>
      </Fld>
      <Fld>
        <ChipGroup label={tr("hotels")} value={P.own ? "own" : "we"} onChange={(v) => set({ own: v === "own" })} options={[{ value: "we", label: tr("weBook") }, { value: "own", label: tr("ownBook") }]} />
        {P.own ? <Note>{tk("ownNote", { price: formatMoney(driverStayRate(t.settings)) })}</Note> : <>
          <ChipGroup label={tk("level")} value={P.level} onChange={(v) => set({ level: v, hs: {} })} options={LEVELS.map((v) => ({ value: v, label: tl(v) }))} />
          <Note>{tk(`levelNote.${P.level}`)}</Note></>}
      </Fld>
      {extKinds(t.mainFeel).includes("beach") && <Fld>{/* a beach trip offers no beach nights (EQ1, Dulan 2026-12-30) */}
        <Stepper label={tk("nights")} unit={tk("nightUnit")} hint={T.beach > 0 ? tk("bySea", { n: T.beach }) : undefined} value={nights} min={nights - T.beach} max={nights - P.nd + seaMax} onChange={(v) => setNd(v - (nights - P.nd))} />
        {/* At most 6 nights in one beach (Dulan, 2026-12-14): only the choices the beaches can still take */}
        {/* Coastal Living takes the place of beach nights (EQ5): then only that note */}
        {T.ext.some((x) => x.kind === "coast") ? <Note>{tk("ext.coastBeach")}</Note> : <>
        <Check checked={P.nd > 0} disabled={P.nd <= 0 && seaMax < 2} onChange={(v) => setNd(v ? Math.min(2, seaMax) : 0)}>{tk("beach", { price: formatMoney(beachExtra) })}</Check>
        {seaMax < 2 && P.nd <= 0 && <Note>{tk("beachFull")}</Note>}
        <div role="group" aria-label={tk("beachGroup")} className="flex flex-wrap gap-2">
          {[2, 4, 7].filter((n) => n <= seaMax).map((n) => <button key={n} type="button" aria-pressed={P.nd === n} onClick={() => setNd(n)} className={`min-h-[44px] rounded-full px-4 ${P.nd === n ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{tr("nights", { n })}</button>)}
        </div>
        <Note>{east ? tk("east") : tk("south")}</Note>
        </>}
      </Fld>}
      <ExtStays />
      <Fld>
        <Check checked={P.mob} onChange={(v) => set({ mob: v })}>{tk("easy")}</Check>
        {P.mob && <Note>{tk("easyNote")}</Note>}
      </Fld>
      {T.landOk && <Fld>{/* Soft Landing (Dulan, 2026-12-15): an optional first night by the airport; not where Day 1 already sleeps there */}
        <Check checked={!!P.land} onChange={(v) => set({ land: v })}>{tk("land", { price: formatMoney(T.landPrice()) })}</Check>
        <Note>{P.land ? tk("landOn") : tk("landOff")}</Note>
      </Fld>}
      <Fld>
        <Check checked={P.fly} onChange={(v) => set({ fly: v })}>{tk("fly")}</Check>
        <Note>{P.fly ? tk("flyOn") : tk("flyOff")}</Note>
      </Fld>
      <Fld>
        {t.treatment && treatmentOptional(t) ? <>{/* an optional treatment (Dulan, 2026-12-13): not ticked unless the guest picked Ayurveda */}
          <Check checked={P.ayx} onChange={(v) => set({ ayx: v })}>{tk("ayuTrip", { what: t.treatment.label, price: formatMoney(t.treatment.perPersonUsd) })}</Check>
          {P.ayx && <Note>{tk("ayuTripNote")}</Note>}</> : <>
        <Check checked={P.ayx || !!t.treatment} disabled={!!t.treatment} onChange={(v) => set({ ayx: v })}>{t.treatment ? tk("ayuIn") : tk("ayuAdd", { price: formatMoney(ayu) })}</Check>
        {P.ayx && !t.treatment && <Note>{tk("ayuNote")}</Note>}</>}
      </Fld>
      <Fld>{/* needs told in the planner or here (Dulan, 2026-12-06): no price change, the crew asks each hotel */}
        {NEEDS.map((c) => <Check key={c} checked={!!P.needs?.includes(c)} onChange={(v) => set({ needs: NEEDS.filter((x) => (x === c ? v : !!P.needs?.includes(x))) })}>{tk(`needs.${c}`)}</Check>)}
        <Note>{tk("needsNote")}</Note>
      </Fld>
      <Fld>
        <ChipGroup label={tk("speaks")} value={P.lang} onChange={(v) => set({ lang: v })} options={(["English", "German"] as const).map((v) => ({ value: v, label: tk(`langs.${v}`) }))} />
        <Note>{P.lang === "German" ? tk("german") : tk("english")}</Note>
      </Fld>
      {heads <= 2 && <Fld>
        <Lb>{tk("upgrade")}</Lb>
        <button type="button" aria-pressed={P.up} onClick={() => set({ up: !P.up })} className={`grid w-[150px] gap-1 rounded-[16px] p-2 text-left ${P.up ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
          <span className="relative block aspect-[4/3] overflow-hidden rounded-[12px]"><Image src="/img/suv.jpg" alt="" fill sizes="150px" className="object-cover" /></span>
          <b className="font-semibold">{tk("luxury4x4")}</b><small className="text-small text-mute">{tk(P.up ? "added" : "upPrice", { price: formatMoney(get(t.settings, "car.upgrade_4x4")) })}</small>
        </button>
      </Fld>}
      <div className="pt-2"><PriceLines /></div>
      <p className="mt-3 flex gap-2 text-small"><Icon name="tick" size={16} className="mt-0.5 shrink-0" /><span>{tk.rich("bookingHere", { b: (x) => <b>{x}</b> })}</span></p>
      <div className="mt-3 grid gap-2">
        <ButtonLink href={`/book?trip=${t.slug}&${planToQuery(P)}`} large full chevron>{tk("bookDeposit", { n: get(t.settings, "booking.deposit_percent") })}</ButtonLink>
        <small className="text-center text-small text-mute">{tk("depositToday", { price: formatMoney(depositUsd(price.total, t.settings)) })}</small>
        <AddTripButton slug={t.slug} name={t.name} query={planToQuery(P).toString()} />
        <SendPlan variant="ink" path={`/trips/${t.slug}?${planToQuery(P)}`} q={`trip=${t.slug}&${planToQuery(P)}`} title={t.name} />
        <Button variant="outline" large full onClick={() => window.print()}>{tk("pdf")}</Button>
        <Button variant="outline" large full onClick={() => setTalk(true)}>{tr("whatsapp")}</Button>
      </div>
      <p className="mt-3 flex items-center justify-center gap-1 text-small"><Icon name="tick" size={16} /><Link href="/safety" className="inline-flex min-h-[44px] items-center underline">{tr("safety")}</Link></p>
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </div>
  );
}

/** "Add a stay after your trip" (extensions E4, DESIGN.md): a tick box a kind, its night buttons, its price or why not. */
function ExtStays() {
  const formatMoney = useMoney(), T = useTrip(), { plan: P, set, t } = T, months = useMonths();
  const tr = useTranslations("Trip"), te = useTranslations("Trip.Make.ext");
  const offers = useMemo(() => extOffers(t, P, T), [t, P, T]);
  if (!offers.length) return null;
  const picks = T.tidied.ext ?? [];
  const put = (ext: typeof picks) => set({ ext: ext.length ? ext : undefined });
  return (
    <Fld>
      <Lb>{te("title")}</Lb>
      <Note>{te("upTo")}</Note>
      {offers.map((o) => (
        <div key={o.kind} className="grid gap-2">
          <Check checked={o.picked} disabled={!o.picked && (!o.ok || o.full)}
            onChange={(v) => put(v ? [...picks, { kind: o.kind, nights: o.choices[0] }] : picks.filter((x) => x.kind !== o.kind))}>
            <span>{te("name", { kind: o.kind })}{o.price != null && <span className="tabular-nums"> · +{formatMoney(o.price)}</span>}</span>
          </Check>
          {o.ok && o.stop && <Note>{te("line", { kind: o.kind, place: t.places[o.stop]?.name ?? o.stop })}</Note>}
          {!o.ok && !o.full && <Note>{o.reason === "month" && P.mon != null ? te("month", { month: months.long(P.mon) }) : te("far")}</Note>}
          {o.full && <Note>{te("full")}</Note>}
          {o.picked && o.choices.length > 1 && <div role="group" aria-label={te("group", { kind: o.kind })} className="flex flex-wrap gap-2">
            {o.choices.map((n) => <button key={n} type="button" aria-pressed={o.nights === n} onClick={() => put(picks.map((x) => (x.kind === o.kind ? { ...x, nights: n } : x)))}
              className={`min-h-[44px] rounded-full px-4 ${o.nights === n ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{tr("nights", { n })}</button>)}
          </div>}
        </div>
      ))}
    </Fld>
  );
}
